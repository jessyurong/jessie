/**
 * Single source of truth for the Gemini request settings used by the mascot.
 *
 * The model string and generation config used to be duplicated in the browser
 * fallback, the Express proxy and the Vercel function. That made it easy for
 * one path to drift (for example, keeping a non-default temperature after the
 * move from gemini-2.0-flash to a Gemini 3.x model).
 *
 * Gemini 3.x recommends leaving temperature/top-p/top-k at their defaults,
 * and its thinking tokens count toward maxOutputTokens. gemini-3.5-flash-lite
 * already defaults to minimal thinking, so just leave enough output headroom
 * that a short answer is never truncated mid-sentence.
 *
 * The ".js" extension is required: this file is imported by the Vercel function,
 * which runs as native ESM (see api/mascot-chat.ts).
 */

import { SYSTEM_PROMPT } from './system-prompt.js';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const TEXT_GENERATION_CONFIG = {
  systemInstruction: SYSTEM_PROMPT,
  maxOutputTokens: 512,
} as const;

export const AUDIO_GENERATION_CONFIG = {
  systemInstruction: SYSTEM_PROMPT,
  maxOutputTokens: 512,
  responseMimeType: 'application/json',
} as const;
