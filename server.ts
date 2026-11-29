/**
 * Express API server — Mascot AI proxy
 * Keeps the GEMINI_API_KEY out of the client bundle.
 * Run alongside Vite dev server or as a production middleware.
 */

import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { AUDIO_INSTRUCTION } from './shared/system-prompt';
import {
  GEMINI_MODEL,
  AUDIO_GENERATION_CONFIG,
  TEXT_GENERATION_CONFIG,
} from './shared/gemini-config';
import {
  MAX_AUDIO_BASE64_CHARS,
  MAX_TEXT_CHARS,
  audioMimeCandidates,
  checkRateLimit,
  detectAudioMimeFromBase64,
  describeGeminiError,
  getClientKey,
  isAudioFormatError,
} from './shared/api-guards';

// README tells people to use .env.local; accept both that and plain .env.
dotenv.config({ path: ['.env.local', '.env'] });

const app = express();
// Voice messages are sent as base64 audio; raise the default 100kb limit.
app.use(express.json({ limit: '8mb' }));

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

app.post('/api/mascot-chat', async (req: Request, res: Response): Promise<void> => {
  const body = req.body as { message?: string; audio?: string; mimeType?: string };

  // Basic abuse protection for this public endpoint.
  const clientKey = getClientKey(req.headers['x-forwarded-for'], req.ip || 'local');
  const limit = checkRateLimit(`chat:${clientKey}`);
  if (!limit.ok) {
    res.setHeader('Retry-After', String(limit.retryAfter));
    res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
    return;
  }

  // Voice message: Gemini transcribes the audio and answers in one call.
  if (typeof body.audio === 'string' && body.audio.length > 0) {
    if (body.audio.length > MAX_AUDIO_BASE64_CHARS) {
      res.status(413).json({ error: 'Voice message is too long. Please keep it under 30 seconds.' });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      return;
    }
    // Trust the bytes, not the recorder label: iOS and Chrome disagree about
    // what their blobs are actually called.
    const label = typeof body.mimeType === 'string'
      ? body.mimeType.split(';')[0].trim().toLowerCase()
      : '';
    const preferred = detectAudioMimeFromBase64(body.audio, label || 'audio/m4a');
    const ai = new GoogleGenAI({ apiKey });
    let lastError: unknown = null;

    for (const mimeType of audioMimeCandidates(preferred)) {
      try {
        const result = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [{
            role: 'user',
            parts: [
              { inlineData: { mimeType, data: body.audio } },
              { text: AUDIO_INSTRUCTION },
            ],
          }],
          config: AUDIO_GENERATION_CONFIG,
        });
        res.json(parseAudioReply(result.text ?? ''));
        return;
      } catch (err) {
        lastError = err;
        // Only a rejected format is worth retrying; auth/quota errors are not.
        if (!isAudioFormatError(err)) break;
      }
    }

    console.error('[mascot-chat audio]', lastError);
    res.status(500).json({ error: describeGeminiError(lastError) });
    return;
  }

  const { message } = body;
  if (!message || typeof message !== 'string') {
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

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: message }] }],
      config: TEXT_GENERATION_CONFIG,
    });
    res.json({ reply: result.text ?? 'Sorry, I did not catch that. Please try again.' });
  } catch (err) {
    console.error('[mascot-chat]', err);
    res.status(500).json({ error: describeGeminiError(err) });
  }
});

// Health check
app.get('/api/health', (_req, res) => { res.json({ ok: true }); });

const PORT = parseInt(process.env.PORT ?? '3001', 10);
app.listen(PORT, () => {
  console.log(`[JESSiE-BOT API] running on http://localhost:${PORT}`);
});

export default app;
