/// <reference types="node" />
/**
 * Vercel serverless function — JESSiE-BOT Gemini proxy.
 * Reads GEMINI_API_KEY from Vercel Environment Variables (server-side only).
 * The client calls POST /api/mascot-chat, so the key never reaches the browser.
 *
 * NOTE: keep the ".js" extension on every relative import below (even though the
 * files on disk are .ts). package.json sets "type": "module" and tsconfig emits
 * ESNext, so Vercel runs this file as native ESM. Node's ESM resolver refuses
 * extensionless specifiers and the function dies at load time with
 * FUNCTION_INVOCATION_FAILED before the handler can return a JSON error.
 */

import { AUDIO_INSTRUCTION } from '../shared/system-prompt.js';
import {
  GEMINI_MODEL,
  AUDIO_GENERATION_CONFIG,
  TEXT_GENERATION_CONFIG,
} from '../shared/gemini-config.js';
import {
  MAX_AUDIO_BASE64_CHARS,
  MAX_TEXT_CHARS,
  audioMimeCandidates,
  checkRateLimit,
  detectAudioMimeFromBase64,
  describeGeminiError,
  getClientKey,
  isAudioFormatError,
} from '../shared/api-guards.js';

type AudioResult = { transcript: string; reply: string };

function parseAudioReply(raw: string): AudioResult {
  let text = (raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try {
    const parsed = JSON.parse(text) as { transcript?: unknown; reply?: unknown };
    if (typeof parsed.reply === 'string') {
      return {
        transcript: typeof parsed.transcript === 'string' ? parsed.transcript : 'Voice message',
        reply: parsed.reply,
      };
    }
  } catch {
    // Not JSON — try labelled text instead.
  }
  const transcript = text.match(/TRANSCRIPT:\s*(.*)/i)?.[1]?.trim() || 'Voice message';
  const reply = text.match(/REPLY:\s*([\s\S]*)/i)?.[1]?.trim() || text;
  return { transcript, reply: reply || 'Sorry, I did not catch that. Please try again.' };
}

// Minimal shapes — avoids requiring @vercel/node just for types.
type VercelLikeRequest = {
  method?: string;
  body?: unknown;
  query?: Record<string, string | string[]>;
  headers?: Record<string, string | string[] | undefined>;
};

type VercelLikeResponse = {
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => void;
  setHeader?: (name: string, value: string) => void;
  headersSent?: () => boolean;
};

type GenAIClass = typeof import('@google/genai')['GoogleGenAI'];

/**
 * Load the SDK inside the request instead of at module scope. A broken
 * dependency used to turn every call into an opaque Vercel
 * FUNCTION_INVOCATION_FAILED; now it becomes a JSON error we can actually see.
 */
async function loadGenAI(): Promise<GenAIClass | null> {
  try {
    const mod = await import('@google/genai');
    return mod.GoogleGenAI;
  } catch (err) {
    console.error('[mascot-chat] SDK load failed', err);
    return null;
  }
}

function parseMessage(body: unknown): string | null {
  if (!body) return null;
  if (typeof body === 'string') {
    try {
      return parseMessage(JSON.parse(body));
    } catch {
      return null;
    }
  }
  if (typeof body === 'object' && 'message' in body) {
    const value = (body as { message?: unknown }).message;
    return typeof value === 'string' && value.trim() ? value : null;
  }
  return null;
}

async function handleRequest(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Basic abuse protection. Per warm instance only — add Upstash/KV if the
  // bot ever gets enough traffic that this is not enough.
  const clientKey = getClientKey(req.headers?.['x-forwarded-for'], 'unknown');
  const limit = checkRateLimit(`chat:${clientKey}`);
  if (!limit.ok) {
    res.setHeader?.('Retry-After', String(limit.retryAfter));
    res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    return;
  }

  // Voice message: Gemini transcribes the audio and answers in one call.
  const audioBody = req.body && typeof req.body === 'object' ? req.body as { audio?: unknown; mimeType?: unknown } : null;
  if (audioBody && typeof audioBody.audio === 'string' && audioBody.audio.length > 0) {
    if (audioBody.audio.length > MAX_AUDIO_BASE64_CHARS) {
      res.status(413).json({ error: 'Voice message is too long. Please keep it under 30 seconds.' });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      return;
    }
    // The bytes tell the truth; recorder labels do not.
    const label = typeof audioBody.mimeType === 'string'
      ? audioBody.mimeType.split(';')[0].trim().toLowerCase()
      : '';
    const preferred = detectAudioMimeFromBase64(audioBody.audio, label || 'audio/m4a');
    const GoogleGenAI = await loadGenAI();
    if (!GoogleGenAI) {
      res.status(500).json({ error: 'Chat service could not load the Gemini SDK. Check the deployment logs.' });
      return;
    }
    const ai = new GoogleGenAI({ apiKey });
    let lastError: unknown = null;

    for (const mimeType of audioMimeCandidates(preferred)) {
      try {
        const result = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [{
            role: 'user',
            parts: [
              { inlineData: { mimeType, data: audioBody.audio } },
              { text: AUDIO_INSTRUCTION },
            ],
          }],
          config: AUDIO_GENERATION_CONFIG,
        });
        res.status(200).json(parseAudioReply(result.text ?? ''));
        return;
      } catch (err) {
        lastError = err;
        if (!isAudioFormatError(err)) break;
      }
    }

    console.error('[mascot-chat audio]', lastError);
    res.status(500).json({ error: describeGeminiError(lastError) });
    return;
  }

  const message = parseMessage(req.body);
  if (!message) {
    res.status(400).json({ error: 'Missing message' });
    return;
  }
  if (message.length > MAX_TEXT_CHARS) {
    res.status(413).json({ error: 'Message is too long.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
    return;
  }

  const GoogleGenAI = await loadGenAI();
  if (!GoogleGenAI) {
    res.status(500).json({ error: 'Chat service could not load the Gemini SDK. Check the deployment logs.' });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: message }] }],
      config: TEXT_GENERATION_CONFIG,
    });
    res.status(200).json({ reply: result.text || 'Sorry, I did not catch that. Please try again.' });
  } catch (err) {
    console.error('[mascot-chat]', err);
    res.status(500).json({ error: describeGeminiError(err) });
  }
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
): Promise<void> {
  try {
    await handleRequest(req, res);
  } catch (err) {
    console.error('[mascot-chat] unhandled error', err);
    try {
      if (!res.headersSent?.()) {
        res.status(500).json({ error: 'Chat service crashed. Check the deployment logs for details.' });
      }
    } catch {
      // The response is already gone; nothing else we can do here.
    }
  }
}
