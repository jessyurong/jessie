/**
 * Quick smoke test for the mascot chat proxy.
 *
 *   BASE_URL=http://localhost:3001 npm run smoke
 *   BASE_URL=https://your-site.vercel.app npm run smoke
 *
 * The audio fixture is a short silent-ish WAV. Gemini will probably say it
 * could not hear anything, but a 200 with a reply proves the whole request
 * path (upload, MIME detection, JSON parsing) is alive.
 */

const baseUrl = (process.env.BASE_URL || 'http://localhost:3001').replace(/\/$/, '');

function tinyWavBase64(): string {
  const sampleRate = 16_000;
  const sampleCount = sampleRate / 4;
  const buffer = Buffer.alloc(44 + sampleCount * 2);

  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + sampleCount * 2, 4);
  buffer.write('WAVE', 8, 'ascii');
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16);      // PCM chunk size
  buffer.writeUInt16LE(1, 20);       // PCM
  buffer.writeUInt16LE(1, 22);       // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);       // block align
  buffer.writeUInt16LE(16, 34);      // bits per sample
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(sampleCount * 2, 40);

  for (let i = 0; i < sampleCount; i++) {
    const sample = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 2000);
    buffer.writeInt16LE(sample, 44 + i * 2);
  }
  return buffer.toString('base64');
}

async function post(path: string, body: unknown): Promise<{ status: number; data: unknown }> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const raw = await res.text();
  try {
    return { status: res.status, data: JSON.parse(raw) as unknown };
  } catch {
    return { status: res.status, data: raw };
  }
}

function hasReply(data: unknown): boolean {
  return !!data && typeof data === 'object' && typeof (data as { reply?: unknown }).reply === 'string';
}

async function main(): Promise<void> {
  console.log(`Smoke testing ${baseUrl}`);
  let failed = false;

  const health = await fetch(`${baseUrl}/api/health`);
  const healthBody = await health.text();
  console.log(`GET /api/health -> ${health.status} ${healthBody}`);
  if (!health.ok) failed = true;

  const text = await post('/api/mascot-chat', { message: 'Say hi in one short sentence.' });
  console.log(`POST /api/mascot-chat (text) -> ${text.status}`, text.data);
  if (text.status !== 200 || !hasReply(text.data)) failed = true;

  const audio = await post('/api/mascot-chat', { audio: tinyWavBase64(), mimeType: 'audio/wav' });
  console.log(`POST /api/mascot-chat (audio) -> ${audio.status}`, audio.data);
  if (audio.status !== 200 || !hasReply(audio.data)) failed = true;

  if (failed) {
    console.error('\nSmoke test FAILED. Check the Vercel env var GEMINI_API_KEY and that the latest commit is deployed.');
    process.exitCode = 1;
  } else {
    console.log('\nSmoke test passed.');
  }
}

void main();
