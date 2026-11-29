/**
 * Lightweight protection for the public mascot API.
 *
 * The rate limit is per warm serverless instance. That is intentionally a
 * cheap first line of defence, not a replacement for a shared store
 * (Upstash/Vercel KV) if the bot ever gets enough traffic that this is not
 * enough.
 */

/** ~3 MB of binary audio after base64 decoding. */
export const MAX_AUDIO_BASE64_CHARS = 4_000_000;
export const MAX_TEXT_CHARS = 2_000;

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 1_000;

export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfter: number };

export function checkRateLimit(key: string, limit = 20, windowMs = 60_000): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      // Drop expired entries before giving up on new keys.
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
      if (buckets.size >= MAX_BUCKETS) buckets.clear();
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (bucket.count >= limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }

  bucket.count += 1;
  return { ok: true };
}

/** Best-effort client key for Vercel/Express without trusting a raw body field. */
export function getClientKey(forwardedFor: unknown, fallback: string): string {
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    return forwardedFor.split(',')[0].trim();
  }
  if (Array.isArray(forwardedFor) && forwardedFor.length) {
    return String(forwardedFor[0]).split(',')[0].trim();
  }
  return fallback;
}

/**
 * MediaRecorder can label its blob incorrectly (e.g. "audio/mp4;codecs=opus"
 * for WebM/Opus bytes). Read the container header instead of trusting the
 * label. Works both in the browser and on the server because the payload is
 * already base64 by then.
 */
export function detectAudioMimeFromBase64(base64: string, fallback = 'audio/m4a'): string {
  try {
    // 32 base64 characters decode to 24 bytes: enough for every header below.
    const binary = atob(base64.slice(0, 32));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const magic = (start: number, length: number): string =>
      String.fromCharCode(...bytes.slice(start, start + length));

    if (magic(0, 4) === '\x1aE\xdf\xa3') return 'audio/webm'; // EBML / WebM
    if (magic(4, 4) === 'ftyp') return 'audio/mp4';            // ISO BMFF / M4A
    if (magic(0, 4) === 'OggS') return 'audio/ogg';
    if (magic(0, 4) === 'RIFF' && magic(8, 4) === 'WAVE') return 'audio/wav';
  } catch {
    // Malformed base64 — the caller's label is the only thing we have.
  }
  return fallback;
}

/** Only retry a different audio label when the rejection is about the format. */
export function isAudioFormatError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err ?? '');
  return /mime|media type|unsupported.*(audio|format|media)|audio.*(unsupported|invalid|malformed|decode)|invalid.*(audio|mime|media|format)|could not (decode|process).*audio/i.test(message);
}

/** Try the detected container first, then the two most likely alternatives. */
export function audioMimeCandidates(preferred: string): string[] {
  const base = preferred || 'audio/m4a';
  const alternatives = ['audio/m4a', 'audio/webm', 'audio/mp4', 'audio/ogg']
    .filter((type) => type !== base);
  return [base, ...alternatives].slice(0, 3);
}

/** Turn a raw Gemini SDK error into a short, user-safe explanation. */
export function describeGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const details = err && typeof err === 'object' ? err as { status?: unknown; code?: unknown } : {};
  const status = typeof details.status === 'number' ? details.status :
    typeof details.code === 'number' ? details.code : 0;

  if (status === 401 || /api[ _-]?key|unauthenticated|permission denied/i.test(raw)) {
    return 'The Gemini API key is invalid or missing. Check GEMINI_API_KEY in your deployment settings.';
  }
  if (status === 429 || /quota|rate limit|resource exhausted|too many requests/i.test(raw)) {
    return 'Gemini is rate limited right now. Please wait a moment and try again.';
  }
  if (status === 400 || /mime|media type|unsupported|invalid.*(audio|json|request)|bad request/i.test(raw)) {
    return 'Gemini rejected the request. Please try again with a shorter message.';
  }
  if (/network|fetch failed|timeout|deadline|socket|econn/i.test(raw)) {
    return 'Gemini is unreachable right now. Please try again in a moment.';
  }
  return 'Gemini could not answer right now. Please try again in a moment.';
}
