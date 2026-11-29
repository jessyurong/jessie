/**
 * JESSiE-BOT — Main controller
 * Orchestrates movement, bubbles, interactions, and voice chat.
 */

import './mascot.css';
import { buildMascotHTML } from './mascot-svg';
import { MascotAnimator } from './mascot-anims';
import { startVoiceChat, finishVoiceChat, stopVoiceChat, type VoiceState } from './mascot-ai';
import { unlockSpeech, isRobotSpeaking, primeSpeechVoices } from './robot-voice';

const TAP_QUOTES: string[] = [
  'Hey, take care of yourself!',
  'Ouch! That tickles!',
  'Hey there!',
  'Okay okay, do you have a question?',
  'Check out my projects below!',
  'Why did you poke me?',
  'I am busy, but go ahead.',
  'Hold me for one second to start a voice chat.',
];

const IDLE_QUOTES: string[] = [
  'Check out my projects below.',
  'Need a web app? Talk to me.',
  'I am a full-stack developer: React, TypeScript, and PostgreSQL.',
  'Try holding me to start a voice chat.',
  'Have an idea? Let us build something.',
  'Representing Mabinay.',
  'I am quiet here, but I am ready.',
  'Ask me anything about Jessie.',
];

// ── Movement system ──────────────────────────────────────────────
const WALK_SPEED_PX_PER_SECOND = 34;
/** Fallback only — the real width comes from the rendered wrapper. */
const BOT_WIDTH_PX = 176;
const EDGE_MARGIN = 20;

export function initMascot(): void {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  // The robot lives in screen-space, not inside the scaled hero frame.
  // That keeps it visible and correctly sized on narrow screens.
  const stage = document.getElementById('stage');
  if (!stage) return;

  // Guard against hot-reload double-init: duplicate IDs break every lookup.
  if (document.getElementById('jessiebot-wrap')) return;

  stage.insertAdjacentHTML('beforeend', buildMascotHTML());

  const wrap = document.getElementById('jessiebot-wrap') as HTMLElement | null;
  if (!wrap) return;
  const wrapEl: HTMLElement = wrap;

  const bubble = document.getElementById('jessiebot-bubble') as HTMLElement;
  const bubbleText = document.getElementById('jessiebot-bubble-text') as HTMLElement;
  const hintEl = document.getElementById('jessiebot-hint') as HTMLElement;
  const voiceUI = document.getElementById('jessiebot-voice-ui') as HTMLElement;
  const voiceLabel = document.getElementById('jessiebot-voice-label') as HTMLElement;
  const chatEl = document.getElementById('jessiebot-chat') as HTMLElement | null;
  const chatLog = document.getElementById('jessiebot-chat-log') as HTMLElement | null;
  const headInner = document.getElementById('bot-head-inner');

  const animator = new MascotAnimator(wrap);

  // ── Position + walking state ─────────────────────────────────
  let posX = EDGE_MARGIN;
  let direction: 1 | -1 = 1;
  let walking = !reducedMotion;
  let raf: number | null = null;
  let lastFrame = 0;

  // Interaction state must exist before walk() can inspect it.
  let pressTimer: ReturnType<typeof setTimeout> | null = null;
  let isLongPress = false;
  let isHolding = false;
  const LONG_PRESS_MS = 300;

  // Voice session tracking: invalidates stale async callbacks (old recognition
  // results or late Gemini replies) whenever a new session starts or cancels.
  let voiceSession = 0;
  let voiceState: VoiceState = 'idle';

  function getMaxX(): number {
    const width = wrapEl.offsetWidth || BOT_WIDTH_PX;
    return Math.max(EDGE_MARGIN, (window.innerWidth * 0.5) - width - EDGE_MARGIN);
  }

  /** Keep the chat bubble inside the viewport even when the bot hugs an edge. */
  function updateBubbleShift(): void {
    const rect = wrapEl.getBoundingClientRect();
    const mid = rect.left + rect.width / 2;
    // Measure the widest anchored element instead of hardcoding a width, so the
    // panel can grow (bigger fonts) without sliding off the screen.
    const widest = Math.max(
      chatEl?.offsetWidth ?? 0,
      bubble.offsetWidth || 0,
      rect.width,
    );
    const half = widest / 2 + 6;
    const min = half + 10;
    const max = window.innerWidth - half - 10;
    // When the panel is about as wide as the screen there is no room to nudge
    // it: centre it on the viewport instead of leaving it hanging off-screen.
    const clamped = max >= min
      ? Math.min(max, Math.max(min, mid))
      : window.innerWidth / 2;
    wrapEl.style.setProperty('--bubble-shift', `${(clamped - mid).toFixed(1)}px`);
  }

  function isPageHidden(): boolean {
    return document.body.classList.contains('sheet-open') ||
      document.body.classList.contains('is-case');
  }

  function resumeWalk(): void {
    if (reducedMotion) {
      walking = false;
      animator.setState('idle');
      return;
    }
    walking = true;
    animator.setState('walk');
    animator.startRandomActions();
  }

  /** Return to walking only when the robot is free and actually on screen. */
  function maybeResumeWalk(): void {
    if (isHolding || isPageHidden()) return;
    resumeWalk();
  }

  function walk(ts: number): void {
    raf = requestAnimationFrame(walk);

    if (!walking || isHolding || animator.getState() !== 'walk') {
      lastFrame = ts;
      return;
    }

    const dt = lastFrame ? Math.min(0.05, (ts - lastFrame) / 1000) : 1 / 60;
    lastFrame = ts;
    posX += WALK_SPEED_PX_PER_SECOND * dt * direction;

    const maxX = getMaxX();
    if (posX >= maxX) { posX = maxX; direction = -1; animator.setFacing('left'); applyLook(); }
    if (posX <= EDGE_MARGIN) { posX = EDGE_MARGIN; direction = 1; animator.setFacing('right'); applyLook(); }

    wrapEl.style.transform = `translate3d(${posX}px, 0, 0)`;
    updateBubbleShift();
  }

  // ── Cursor-aware head look ───────────────────────────────────
  let lookX = 0;
  let lookY = 0;
  let lookTargetX = 0;
  let lookTargetY = 0;
  let lookRaf: number | null = null;

  function applyLook(): void {
    if (!headInner) return;
    // The robot is mirrored while walking left, so mirror the look vector too.
    const flip = direction === 1 ? 1 : -1;
    const x = lookX * flip;
    headInner.style.transform =
      `translate(${x.toFixed(2)}px, ${lookY.toFixed(2)}px) rotate(${(x * 0.5).toFixed(2)}deg)`;
  }

  function renderLook(): void {
    lookX += (lookTargetX - lookX) * 0.14;
    lookY += (lookTargetY - lookY) * 0.14;
    applyLook();

    if (Math.abs(lookTargetX - lookX) > 0.01 || Math.abs(lookTargetY - lookY) > 0.01) {
      lookRaf = requestAnimationFrame(renderLook);
    } else {
      lookRaf = null;
    }
  }

  function resetLook(): void {
    lookTargetX = 0;
    lookTargetY = 0;
    lookX = 0;
    lookY = 0;
    if (lookRaf) {
      cancelAnimationFrame(lookRaf);
      lookRaf = null;
    }
    if (headInner) headInner.style.transform = '';
  }

  function onPointerMove(e: PointerEvent): void {
    if (reducedMotion || e.pointerType !== 'mouse' || !headInner) return;

    const rect = wrapEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.32;
    const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.5)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.55)));

    lookTargetX = nx * 1.8;
    lookTargetY = ny * 1.2;

    if (!lookRaf) lookRaf = requestAnimationFrame(renderLook);
  }

  // ── Bubble system ─────────────────────────────────────────────
  let bubbleTimer: ReturnType<typeof setTimeout> | null = null;
  let typewriterTimer: ReturnType<typeof setTimeout> | null = null;
  let hintHideTimer: ReturnType<typeof setTimeout> | null = null;
  let idleBubbleTimer: ReturnType<typeof setTimeout> | null = null;
  let idleBubbleStart: ReturnType<typeof setTimeout> | null = null;
  let mouthSyncTimer: ReturnType<typeof setInterval> | null = null;
  // Visual-only adapter for the "message received" bounce.
  let messagePopTimer: ReturnType<typeof setTimeout> | null = null;

  function showBubble(text: string, durationMs = 4500, isAI = false): void {
    if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = null; }
    if (typewriterTimer) { clearTimeout(typewriterTimer); typewriterTimer = null; }

    bubble.classList.toggle('ai-response', isAI);
    bubbleText.textContent = '';
    bubble.classList.add('visible');

    let i = 0;
    function type(): void {
      if (i < text.length) {
        bubbleText.textContent += text[i];
        i++;
        typewriterTimer = setTimeout(type, 28);
      }
    }
    type();

    bubbleTimer = setTimeout(() => {
      bubble.classList.remove('visible');
      bubbleTimer = null;
    }, durationMs);
  }

  // ── Voice-chat bubble log ─────────────────────────────────────
  let chatHideTimer: ReturnType<typeof setTimeout> | null = null;
  let chatDeadline = 0;
  let typingEl: HTMLElement | null = null;

  function openChat(): void {
    if (!chatEl || !chatLog) return;
    if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = null; }
    bubble.classList.remove('visible');
    if (chatHideTimer) { clearTimeout(chatHideTimer); chatHideTimer = null; }
    chatDeadline = 0;
    chatLog.innerHTML = '';
    typingEl = null;
    chatEl.classList.add('visible');
  }

  function closeChatSoon(delay = 14000): void {
    if (!chatEl) return;
    // Never shorten an already-running countdown: the TTS finishing used to
    // reset a long reply's timer to 9s, so the answer vanished too early.
    const deadline = Date.now() + delay;
    if (chatHideTimer && chatDeadline >= deadline) return;
    if (chatHideTimer) clearTimeout(chatHideTimer);
    chatDeadline = deadline;
    chatHideTimer = setTimeout(() => {
      chatEl?.classList.remove('visible');
      chatHideTimer = null;
      chatDeadline = 0;
    }, delay);
  }

  function chatPush(role: 'user' | 'bot', text: string): HTMLElement {
    const msg = document.createElement('div');
    msg.className = `jessiebot-chat-msg ${role}`;
    msg.textContent = text;
    if (chatLog) {
      chatLog.appendChild(msg);
      chatLog.scrollTop = chatLog.scrollHeight;
    }
    return msg;
  }

  function chatTyping(on: boolean): void {
    if (!chatLog) return;
    if (on && !typingEl) {
      typingEl = chatPush('bot', '');
      typingEl.classList.add('typing');
      typingEl.innerHTML = '<i></i><i></i><i></i>';
    } else if (!on && typingEl) {
      typingEl.remove();
      typingEl = null;
    }
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function scheduleIdleBubble(): void {
    idleBubbleTimer = setTimeout(() => {
      const state = animator.getState();
      if (!isPageHidden() && !isHolding && !isRobotSpeaking() &&
          !chatEl?.classList.contains('visible') &&
          (state === 'walk' || state === 'idle')) {
        const quote = IDLE_QUOTES[Math.floor(Math.random() * IDLE_QUOTES.length)];
        showBubble(quote, 5000);
      }
      scheduleIdleBubble();
    }, 14000 + Math.random() * 12000);
  }

  // ── Tap / Long Press ──────────────────────────────────────────
  function cancelVoice(): void {
    voiceSession++;
    voiceState = 'idle';
    stopVoiceChat();
    chatTyping(false);
    voiceUI.classList.remove('visible');
    closeChatSoon(4000);
    maybeResumeWalk();
  }

  function onPressStart(): void {
    if (isHolding || isPageHidden()) return;
    if (voiceState === 'thinking' || voiceState === 'talking') cancelVoice();
    isHolding = true;
    isLongPress = false;
    walking = false;
    if (animator.getState() === 'walk') animator.setState('idle');

    // Push-to-talk: the mic AND speech synthesis must be unlocked
    // SYNCHRONOUSLY inside the press gesture so they work on iOS WebKit
    // (Safari and Chrome on iOS). A quick tap cancels on release; no UI shows.
    unlockSpeech();
    beginVoiceSession();

    pressTimer = setTimeout(() => {
      if (!isHolding) return;
      isLongPress = true;
      revealListeningUI();
    }, LONG_PRESS_MS);
  }

  function onPressEnd(): void {
    // A touch + synthetic mouse pair, or a window-level mouseup arriving after
    // the element's own mouseup, must not run the tap branch a second time.
    if (!isHolding) return;
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }

    const wasLongPress = isLongPress;
    isHolding = false;

    if (!wasLongPress) {
      // Quick tap: abort the recording and show only a random bubble.
      cancelVoice();
      onTap();
      return;
    }

    // Release ends the hold: stop recording and let Gemini answer.
    finishVoiceChat();

    // If the session already failed during the hold (mic denied / no audio),
    // nothing will ever emit an "idle" event. Resume walking here instead of
    // leaving the robot frozen.
    if (voiceState === 'idle') maybeResumeWalk();
  }

  function onCancelHold(): void {
    if (!isHolding) return;
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    isHolding = false;
    isLongPress = false;
    // The press was aborted (drag-off / system gesture) — drop the session.
    if (voiceState === 'listening') cancelVoice();
    else if (voiceState === 'idle') resumeWalk();
  }

  function onTap(): void {
    // A tap always shows a random bubble; it also cancels any active session.
    if (voiceState !== 'idle') cancelVoice();
    chatEl?.classList.remove('visible');
    const quote = TAP_QUOTES[Math.floor(Math.random() * TAP_QUOTES.length)];
    showBubble(quote, 3000);
    walking = false;
    animator.setState('react', () => {
      maybeResumeWalk();
    });
  }

  function beginVoiceSession(): void {
    const session = ++voiceSession;
    const alive = () => session === voiceSession;

    startVoiceChat({
      onStateChange: (state) => {
        if (!alive()) return;
        voiceState = state;
        if (state === 'thinking') {
          voiceLabel.textContent = 'Thinking...';
          animator.setState('thinking');
          chatTyping(true);
        } else if (state === 'talking') {
          voiceLabel.textContent = 'Talking...';
          animator.setState('talking');
          chatTyping(false);
        } else if (state === 'idle') {
          chatTyping(false);
          voiceUI.classList.remove('visible');
          closeChatSoon();
          maybeResumeWalk();
        }
      },
      onTranscript: (text) => {
        if (!alive()) return;
        chatTyping(false);
        chatPush('user', text);
        voiceLabel.textContent = `You: "${text.slice(0, 40)}${text.length > 40 ? '…' : ''}"`;
      },
      onResponse: (text) => {
        if (!alive()) return;
        chatTyping(false);
        chatPush('bot', text);
        closeChatSoon(Math.max(16000, text.length * 110));
        // Visual adapter only: bounce the head when a reply lands. AI/chat
        // behaviour is untouched.
        wrapEl.classList.remove('message-pop');
        void wrapEl.offsetWidth; // restart the CSS animation cleanly
        wrapEl.classList.add('message-pop');
        if (messagePopTimer) clearTimeout(messagePopTimer);
        messagePopTimer = setTimeout(() => {
          wrapEl.classList.remove('message-pop');
          messagePopTimer = null;
        }, 520);
      },
      onError: (msg) => {
        if (!alive()) return;
        chatTyping(false);
        // Errors used to be pushed into a hidden chat panel. Open it so the
        // user can actually see what went wrong.
        openChat();
        chatPush('bot', msg);
        closeChatSoon(6000);
        voiceUI.classList.remove('visible');
        // Visual adapter: show the error expression, then resume as before.
        walking = false;
        animator.setState('error', () => maybeResumeWalk());
      },
    });
  }

  // Called once the hold passes the threshold. The mic is already live from
  // onPressStart; this only reveals the listening UI so a quick tap never
  // flashes it.
  function revealListeningUI(): void {
    if (voiceState !== 'listening') return;
    walking = false;
    animator.stopRandomActions();
    animator.setState('listening');
    voiceUI.classList.add('visible');
    voiceLabel.textContent = 'Listening...';
    hintEl.classList.add('hidden');
    openChat();
    chatPush('bot', 'I am listening...');
  }

  // ── Motion preference ─────────────────────────────────────────
  function onMotionPreferenceChange(): void {
    reducedMotion = motionQuery.matches;
    if (reducedMotion) {
      animator.stopRandomActions();
      walking = false;
      animator.setState('idle');
      resetLook();
    } else if (!isPageHidden()) {
      resumeWalk();
    }
  }

  // ── Bind interaction ──────────────────────────────────────────
  wrap.addEventListener('touchstart', (e) => { e.preventDefault(); onPressStart(); }, { passive: false });
  wrap.addEventListener('touchend', (e) => { e.preventDefault(); onPressEnd(); }, { passive: false });
  wrap.addEventListener('touchcancel', onCancelHold);
  wrap.addEventListener('mousedown', onPressStart);
  wrap.addEventListener('mouseup', onPressEnd);
  // A mouse can be released outside the robot while still held down; finish
  // the push-to-talk on window mouseup instead of silently dropping the audio.
  wrap.addEventListener('mouseleave', (e) => { if (e.buttons === 0) onCancelHold(); });
  window.addEventListener('mouseup', onPressEnd);
  wrap.addEventListener('contextmenu', (e) => e.preventDefault());
  wrap.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!isHolding) onPressStart();
  });
  wrap.addEventListener('keyup', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (isHolding) onPressEnd();
  });
  wrap.addEventListener('blur', () => {
    if (isHolding) onCancelHold();
  });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', updateBubbleShift);
  motionQuery.addEventListener('change', onMotionPreferenceChange);

  // Mouth sync while speaking
  mouthSyncTimer = setInterval(() => {
    const talking = isRobotSpeaking();
    if (talking && animator.getState() !== 'talking') {
      animator.setState('talking');
      walking = false;
    } else if (!talking && animator.getState() === 'talking') {
      maybeResumeWalk();
    }
  }, 80);

  // Pause when the tab/app is in the background (battery + privacy).
  function onVisibilityChange(): void {
    if (document.hidden) {
      cancelVoice();
      animator.stopRandomActions();
      walking = false;
    } else {
      maybeResumeWalk();
    }
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Hide the mascot while the detail sheet or a case is open.
  let wasHidden = isPageHidden();
  const observer = new MutationObserver(() => {
    const hidden = isPageHidden();
    if (hidden === wasHidden) return;
    wasHidden = hidden;

    if (hidden) {
      voiceSession++;
      voiceState = 'idle';
      stopVoiceChat();
      voiceUI.classList.remove('visible');
      bubble.classList.remove('visible');
      chatEl?.classList.remove('visible');
      animator.stopRandomActions();
      walking = false;
      resetLook();
    } else {
      maybeResumeWalk();
    }
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // ── Start ─────────────────────────────────────────────────────
  // Warm up the voice list early so the first reply uses the good voice.
  primeSpeechVoices();
  updateBubbleShift();
  hintHideTimer = setTimeout(() => { hintEl.classList.add('hidden'); }, 6000);

  if (reducedMotion) {
    animator.setState('idle');
    wrap.style.transform = `translate3d(${posX}px, 0, 0)`;
  } else {
    animator.setState('walk');
    animator.setFacing('right');
    animator.startRandomActions();
    raf = requestAnimationFrame(walk);
  }

  idleBubbleStart = setTimeout(() => {
    showBubble('Tap and hold me to chat.', 4000);
    scheduleIdleBubble();
  }, 4000);

  // ── Cleanup on page unload ───────────────────────────────────
  window.addEventListener('beforeunload', () => {
    animator.destroy();
    stopVoiceChat();
    if (raf) cancelAnimationFrame(raf);
    if (lookRaf) cancelAnimationFrame(lookRaf);
    if (bubbleTimer) clearTimeout(bubbleTimer);
    if (typewriterTimer) clearTimeout(typewriterTimer);
    if (hintHideTimer) clearTimeout(hintHideTimer);
    if (idleBubbleTimer) clearTimeout(idleBubbleTimer);
    if (idleBubbleStart) clearTimeout(idleBubbleStart);
    if (chatHideTimer) clearTimeout(chatHideTimer);
    if (mouthSyncTimer) clearInterval(mouthSyncTimer);
    if (messagePopTimer) clearTimeout(messagePopTimer);
    if (pressTimer) clearTimeout(pressTimer);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('mouseup', onPressEnd);
    window.removeEventListener('resize', updateBubbleShift);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    motionQuery.removeEventListener('change', onMotionPreferenceChange);
    observer.disconnect();
  });
}
