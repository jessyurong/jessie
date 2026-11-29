/**
 * JESSiE-BOT — Speech engine
 *
 * Speaks Gemini's replies with a natural, realistic voice.
 *  - iOS unlocks speech synthesis only from a real user gesture, so the press
 *    handler calls unlockSpeech() synchronously. The actual speak() happens
 *    later (after the API reply) and would otherwise be silent on iPhone.
 *  - Short Web Audio earcons still announce listening / thinking states.
 */

type AudioContextCtor = typeof AudioContext;

export type RobotSpeakCallbacks = {
  onStart?: () => void;
  onEnd?: () => void;
  /** Fired on every word boundary — useful for mouth sync / sound waves. */
  onBoundary?: () => void;
};

let audioCtx: AudioContext | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speaking = false;
let speechUnlocked = false;
/** Invalidated by stopRobotVoice() so a late reply can never speak over a new session. */
let speechGeneration = 0;

// ── Web Audio helpers (earcons only) ──────────────────────────────

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor: AudioContextCtor | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

/** One short, band-passed square-wave chirp — a UI state sound. */
function blip(ctx: AudioContext, freq: number, duration = 0.085, volume = 0.045): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'square';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(90, freq * 0.62), now + duration);

  filter.type = 'bandpass';
  filter.frequency.value = 1100;
  filter.Q.value = 1.1;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** UI "earcons" for non-verbal states. */
export function playEarcon(kind: 'wake' | 'listen' | 'think' | 'done'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (kind === 'listen') {
    blip(ctx, 520, 0.09, 0.05);
    setTimeout(() => blip(ctx, 780, 0.11, 0.045), 90);
  } else if (kind === 'think') {
    blip(ctx, 300, 0.12, 0.04);
    setTimeout(() => blip(ctx, 240, 0.14, 0.035), 120);
  } else if (kind === 'wake') {
    blip(ctx, 330, 0.08, 0.04);
    setTimeout(() => blip(ctx, 494, 0.12, 0.04), 90);
  } else {
    blip(ctx, 660, 0.07, 0.04);
    setTimeout(() => blip(ctx, 880, 0.1, 0.04), 80);
  }
}

// ── Speech ────────────────────────────────────────────────────────

/**
 * Must be called synchronously from a tap/hold gesture. iOS Safari and
 * Chrome-on-iOS otherwise refuse to speak anything started after an async
 * network request. A silent utterance unlocks the speech queue for this page.
 */
export function unlockSpeech(): void {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth) return;

  getAudioContext();
  preferPlaybackOutput();
  try { synth.getVoices(); } catch { /* ignore */ }

  if (!speechUnlocked) {
    speechUnlocked = true;
    try {
      const warmup = new SpeechSynthesisUtterance(' ');
      warmup.volume = 0;
      warmup.rate = 10;
      synth.speak(warmup);
    } catch { /* ignore */ }
  }
  try { synth.resume(); } catch { /* ignore */ }
}

/** Prefer a natural / neural / high-quality English voice. */
function pickNaturalVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const english = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  const pool = english.length ? english : voices;
  if (!pool.length) return undefined;

  // Known-good voices first. These are the ones that actually sound like a
  // person on each platform; everything else is a fallback.
  const PREFERRED: Array<[RegExp, number]> = [
    [/google (us|uk) english/i, 16],
    [/microsoft (aria|jenny|guy|emma|brian|ava|andrew|sonia|ryan|libby).*(online|natural)/i, 16],
    [/natural|neural|premium|enhanced/i, 13],
    [/siri/i, 12],
    [/google/i, 9],
    [/samantha|karen|moira|tessa|serena|allison|susan|zoe|ava|aria|jenny|daniel|alex/i, 6],
  ];

  // Novelty / low-fidelity engines that are hard to understand.
  const AVOID =
    /(espeak|pico|compact|eloquence|zarvox|albert|bahh|bells|bubbles|cellos|fred|jester|organ|superstar|trinoids|whisper|wobble|deranged|hysterical|good news|bad news|novelty)/i;

  const score = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    let s = 0;
    for (const [re, bonus] of PREFERRED) {
      if (re.test(name)) { s += bonus; break; }
    }
    if (AVOID.test(name)) s -= 50;
    if (/^en[-_]us$/i.test(v.lang)) s += 3;
    if (!v.localService) s += 2;   // network voices are usually the clear ones
    if (v.default) s += 1;
    return s;
  };

  const ranked = [...pool].sort((a, b) => score(b) - score(a));
  const best = ranked[0];
  // If every English voice is a novelty engine, let the platform default speak
  // instead of picking something unintelligible.
  return best && score(best) > 0 ? best : undefined;
}

/**
 * Some browsers only expose voices after a `voiceschanged` event. Warm the list
 * up at page load so the very first reply does not fall back to the default,
 * often robotic, system voice.
 */
export function primeSpeechVoices(): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const synth = window.speechSynthesis;
  try { synth.getVoices(); } catch { /* ignore */ }
  try {
    synth.addEventListener('voiceschanged', () => { try { synth.getVoices(); } catch { /* ignore */ } });
  } catch { /* ignore */ }
}

/**
 * iOS keeps the audio session in record mode after the mic closes, which routes
 * speech to the earpiece (muffled and quiet). Asking for "playback" puts the
 * reply on the loudspeaker at full volume.
 */
function preferPlaybackOutput(): void {
  const session = (navigator as unknown as { audioSession?: { type?: string } }).audioSession;
  if (!session) return;
  try { session.type = 'playback'; } catch { /* not supported */ }
}

/** Voices can arrive asynchronously on first load; wait briefly if needed. */
function getVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const immediate = synth.getVoices();
  if (immediate.length) return Promise.resolve(immediate);

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try { synth.removeEventListener('voiceschanged', finish); } catch { /* ignore */ }
      resolve(synth.getVoices());
    };
    try { synth.addEventListener('voiceschanged', finish); } catch { /* ignore */ }
    setTimeout(finish, 800);
  });
}

/** Speak a reply with a clear, natural voice. Returns immediately. */
export function speakRobot(text: string, callbacks: RobotSpeakCallbacks = {}): void {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth) {
    callbacks.onEnd?.();
    return;
  }

  unlockSpeech();
  const generation = ++speechGeneration;

  void getVoicesAsync().then((voices) => {
    // A newer session cancelled this reply while we waited for voices.
    if (generation !== speechGeneration) {
      callbacks.onEnd?.();
      return;
    }
    // Cancel only when a reply is still queued. Calling cancel() right before
    // speak() makes Chrome swallow the first syllable, which is exactly the
    // "unclear voice" symptom.
    const busy = synth.speaking || synth.pending;
    if (busy) {
      try { synth.cancel(); } catch { /* ignore */ }
    }
    try { synth.resume(); } catch { /* ignore */ }
    preferPlaybackOutput();

    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickNaturalVoice(voices);
    // Some engines reject the voice assignment; never let that silence the reply.
    if (voice) {
      try { utter.voice = voice; } catch { /* use lang fallback below */ }
    }
    utter.lang = voice?.lang ?? 'en-US';
    utter.pitch = 1;      // natural, not mechanical
    utter.rate = 0.95;    // a touch slower than default: easier to follow
    utter.volume = 1;

    let finished = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      // A stale utterance must not clear the state of a newer session.
      if (generation !== speechGeneration) return;
      speaking = false;
      if (activeUtterance === utter) activeUtterance = null;
      callbacks.onEnd?.();
    };

    // Some engines fire neither onend nor onerror (notably iOS after cancel).
    // Always settle the UI, and keep extending the deadline while words arrive.
    const armWatchdog = () => {
      if (watchdog) clearTimeout(watchdog);
      watchdog = setTimeout(finish, Math.max(8000, text.length * 90));
    };

    utter.onstart = () => {
      if (finished || generation !== speechGeneration) return;
      speaking = true;
      callbacks.onStart?.();
      armWatchdog();
    };
    utter.onboundary = () => {
      if (finished || generation !== speechGeneration) return;
      callbacks.onBoundary?.();
      armWatchdog();
    };
    utter.onend = finish;
    utter.onerror = finish;

    activeUtterance = utter;
    const start = () => {
      if (finished || generation !== speechGeneration) { finish(); return; }
      try {
        synth.speak(utter);
      } catch {
        finish();
        return;
      }
      armWatchdog();
    };
    // Give a cancelled utterance a beat to clear so the opening word is intact.
    if (busy) setTimeout(start, 80);
    else start();
  }).catch(() => {
    if (generation === speechGeneration) callbacks.onEnd?.();
  });
}

export function stopRobotVoice(): void {
  speechGeneration++;
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  speaking = false;
  activeUtterance = null;
}

export function isRobotSpeaking(): boolean {
  return speaking;
}
