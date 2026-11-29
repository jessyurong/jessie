/**
 * JESSiE-BOT — SVG mascot markup
 * Cute round white/light-blue robot. Based on the reference image (CUTE_AI_ROBOT).
 * All parts are individually addressable via ID for animation.
 */

export function buildMascotHTML(): string {
  return /* html */ `
<div class="jessiebot-wrap" id="jessiebot-wrap" role="button" tabindex="0" aria-label="JESSiE-BOT: tap for a quote, hold to talk">
  <!-- Speech bubble (idle / tap quotes) -->
  <div class="jessiebot-bubble" id="jessiebot-bubble" aria-live="polite">
    <span id="jessiebot-bubble-text"></span>
  </div>

  <!-- Voice-chat bubble log (user + robot messages) -->
  <div class="jessiebot-chat" id="jessiebot-chat" aria-live="polite">
    <div class="jessiebot-chat-head">
      <span class="jessiebot-chat-title">JESSiE-BOT</span>
      <span class="jessiebot-chat-status"><i></i> online</span>
    </div>
    <div class="jessiebot-chat-log" id="jessiebot-chat-log"></div>
  </div>

  <!-- Main mascot SVG -->
  <div class="jessiebot-bot" id="jessiebot-bot">
  <svg
    class="jessiebot-svg"
    id="jessiebot-svg"
    viewBox="0 0 120 180"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="JESSiE-BOT, Jessie's AI mascot"
    role="img"
  >
    <defs>
      <radialGradient id="bot-head-grad" cx="38%" cy="28%" r="85%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="55%" stop-color="#f2f7fc"/>
        <stop offset="100%" stop-color="#cbddef"/>
      </radialGradient>
      <linearGradient id="bot-face-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#e6f0f9"/>
      </linearGradient>
      <radialGradient id="bot-body-grad" cx="35%" cy="28%" r="90%">
        <stop offset="0%" stop-color="#e4f3fd"/>
        <stop offset="45%" stop-color="#a9d4f2"/>
        <stop offset="100%" stop-color="#6aaee3"/>
      </radialGradient>
      <linearGradient id="bot-white-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#d3e3f2"/>
      </linearGradient>
      <linearGradient id="bot-foot-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c3e3f8"/>
        <stop offset="100%" stop-color="#6aaee3"/>
      </linearGradient>
      <!-- Eye: dark navy on top, bright cyan glow at the bottom -->
      <radialGradient id="bot-eye-grad" cx="50%" cy="92%" r="85%">
        <stop offset="0%" stop-color="#7ae8ff"/>
        <stop offset="30%" stop-color="#2eaaf2"/>
        <stop offset="62%" stop-color="#0f4a9a"/>
        <stop offset="85%" stop-color="#0a2347"/>
        <stop offset="100%" stop-color="#081630"/>
      </radialGradient>
      <radialGradient id="bot-contact-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(8, 22, 48, 0.42)"/>
        <stop offset="55%" stop-color="rgba(8, 22, 48, 0.22)"/>
        <stop offset="100%" stop-color="rgba(8, 22, 48, 0)"/>
      </radialGradient>
      <filter id="bot-eye-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="0.5" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="bot-soft-glow" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="1.6"/>
      </filter>
    </defs>

    <!-- ═══ SHADOW (ground) ═══ -->
    <ellipse class="bot-ground-glow" cx="60" cy="177" rx="38" ry="10" fill="url(#bot-contact-shadow)"/>
    <ellipse class="bot-ground-shadow" cx="60" cy="176" rx="28" ry="5" fill="rgba(14,33,71,0.16)"/>

    <!-- ═══ LEGS ═══ -->
    <g id="bot-legs">
      <g id="bot-leg-left">
        <rect x="39" y="146" width="17" height="14" rx="7" fill="url(#bot-white-grad)" stroke="#b9d0e4" stroke-width=".8"/>
        <ellipse cx="47.5" cy="163" rx="11.5" ry="8.5" fill="url(#bot-foot-grad)" stroke="#5a9bd0" stroke-width=".8"/>
        <ellipse cx="47.5" cy="169.5" rx="7" ry="1.8" fill="#6fe0ff" opacity=".85" filter="url(#bot-soft-glow)"/>
        <ellipse cx="43" cy="159" rx="4" ry="2" fill="#fff" opacity=".55"/>
      </g>
      <g id="bot-leg-right">
        <rect x="64" y="146" width="17" height="14" rx="7" fill="url(#bot-white-grad)" stroke="#b9d0e4" stroke-width=".8"/>
        <ellipse cx="72.5" cy="163" rx="11.5" ry="8.5" fill="url(#bot-foot-grad)" stroke="#5a9bd0" stroke-width=".8"/>
        <ellipse cx="72.5" cy="169.5" rx="7" ry="1.8" fill="#6fe0ff" opacity=".85" filter="url(#bot-soft-glow)"/>
        <ellipse cx="68" cy="159" rx="4" ry="2" fill="#fff" opacity=".55"/>
      </g>
    </g>

    <!-- ═══ TAIL (unused in this design, kept so animations don't break) ═══ -->
    <g id="bot-tail"></g>

    <!-- ═══ BODY ═══ -->
    <g id="bot-body">
      <path d="M24 122C24 100 40 90 60 90C80 90 96 100 96 122C96 142 82 153 60 153C38 153 24 142 24 122Z"
            fill="url(#bot-body-grad)" stroke="#6aaee3" stroke-width="1"/>
      <ellipse cx="60" cy="149" rx="26" ry="4" fill="#3f7fbd" opacity=".22"/>
      <path d="M30 113c2-8 8-14 16-17" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none" stroke-linecap="round"/>
      <path d="M92 118c-1 10-6 18-14 22" stroke="#e8f6ff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/>
      <path d="M84 129h5M84 133h5M84 137h4" stroke="#5a9bd0" stroke-width="1" stroke-linecap="round" opacity=".5"/>
      <!-- Head shadow on the body -->
      <ellipse cx="60" cy="102" rx="34" ry="8" fill="#3a78b5" opacity=".28"/>
      <!-- Belly button with glowing core -->
      <ellipse cx="60" cy="127" rx="8" ry="6.5" fill="#fff" stroke="#b9d6ee" stroke-width=".8"/>
      <ellipse cx="58" cy="124.5" rx="4" ry="1.5" fill="#eef6fd"/>
      <circle id="bot-core-led" cx="60" cy="128" r="2.2" fill="#3ec3ff"/>
      <circle class="bot-core-ring" cx="60" cy="128" r="3.6" fill="none" stroke="#4dabff" stroke-width=".6"/>
    </g>

    <!-- ═══ HEAD ═══ -->
    <g id="bot-head" style="transform-origin: 60px 65px;">
      <g id="bot-head-inner">

        <!-- Antenna with glowing tip -->
        <g id="bot-antenna">
          <path d="M66 30Q70 19 75 11" stroke="#b9cfe2" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M66.8 29Q70.6 19.5 75 12" stroke="#fff" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".8"/>
          <circle cx="75.5" cy="8" r="6" fill="#4fd3ff" opacity=".4" filter="url(#bot-soft-glow)"/>
          <circle class="bot-antenna-ball" cx="75.5" cy="8" r="3.6" fill="#59d6ff" stroke="#c9f2ff" stroke-width=".8"/>
          <circle cx="74.3" cy="6.8" r="1.1" fill="#fff" opacity=".9"/>
        </g>

        <!-- Head shell -->
        <path d="M14 66C14 40 34 26 60 26C86 26 106 40 106 66C106 88 88 102 60 102C32 102 14 88 14 66Z"
              fill="url(#bot-head-grad)" stroke="#c3d8ea" stroke-width="1"/>
        <ellipse cx="60" cy="99" rx="28" ry="3" fill="#7fa6c8" opacity=".22"/>
        <path d="M38 31Q60 25 84 33" stroke="#cfe0ee" stroke-width=".8" fill="none"/>

        <!-- Ears: white discs with glowing cyan rings -->
        <g id="bot-ear-left">
          <ellipse cx="15" cy="66" rx="9" ry="14" fill="#4cc3ff" opacity=".5" filter="url(#bot-soft-glow)"/>
          <ellipse class="bot-ear-ring" cx="15" cy="66" rx="9" ry="14" fill="#fff" stroke="#4cc3ff" stroke-width="2.4"/>
          <ellipse cx="15" cy="66" rx="5.5" ry="9.5" fill="url(#bot-head-grad)" stroke="#d5e6f4" stroke-width=".8"/>
          <circle class="bot-led-a" cx="15" cy="53" r="1.2" fill="#bff0ff"/>
        </g>
        <g id="bot-ear-right">
          <ellipse cx="105" cy="66" rx="9" ry="14" fill="#4cc3ff" opacity=".5" filter="url(#bot-soft-glow)"/>
          <ellipse class="bot-ear-ring" cx="105" cy="66" rx="9" ry="14" fill="#fff" stroke="#4cc3ff" stroke-width="2.4"/>
          <ellipse cx="105" cy="66" rx="5.5" ry="9.5" fill="url(#bot-head-grad)" stroke="#d5e6f4" stroke-width=".8"/>
          <circle class="bot-led-b" cx="105" cy="53" r="1.2" fill="#bff0ff"/>
        </g>

        <!-- Sound waves beside the right ear (listening) -->
        <g id="bot-sound-waves" opacity="0">
          <path d="M 117 54 Q 123 66 117 78" stroke="#4dabff" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 121 48 Q 129 66 121 84" stroke="#79c5ff" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M 125 42 Q 135 66 125 90" stroke="#a6dbff" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Face plate -->
        <rect x="23" y="41" width="74" height="51" rx="23" fill="url(#bot-face-grad)" stroke="#c6dbec" stroke-width="1.4"/>
        <rect x="25.5" y="43.5" width="69" height="46" rx="21" fill="none" stroke="#fff" stroke-width="1" opacity=".9"/>

        <!-- Eyes -->
        <g id="bot-eyes" filter="url(#bot-eye-glow)">
          <g id="bot-eye-left">
            <ellipse cx="43.5" cy="64.5" rx="10" ry="12.5" fill="#0a1b38" stroke="#2c86d4" stroke-width="1.2"/>
            <ellipse cx="43.5" cy="64.5" rx="9" ry="11.5" fill="url(#bot-eye-grad)"/>
            <ellipse cx="40.3" cy="59" rx="3.4" ry="4.2" fill="#fff" opacity=".95"/>
            <circle cx="47.5" cy="70.5" r="1.5" fill="#fff" opacity=".85"/>
            <circle cx="39.5" cy="72" r=".9" fill="#c9f2ff" opacity=".8"/>
          </g>
          <g id="bot-eye-right">
            <ellipse cx="76.5" cy="64.5" rx="10" ry="12.5" fill="#0a1b38" stroke="#2c86d4" stroke-width="1.2"/>
            <ellipse cx="76.5" cy="64.5" rx="9" ry="11.5" fill="url(#bot-eye-grad)"/>
            <ellipse cx="73.3" cy="59" rx="3.4" ry="4.2" fill="#fff" opacity=".95"/>
            <circle cx="80.5" cy="70.5" r="1.5" fill="#fff" opacity=".85"/>
            <circle cx="72.5" cy="72" r=".9" fill="#c9f2ff" opacity=".8"/>
          </g>
        </g>

        <!-- Cheeks -->
        <ellipse class="bot-blush" cx="33" cy="79" rx="5" ry="2.8" fill="#ff9fbf"/>
        <ellipse class="bot-blush" cx="87" cy="79" rx="5" ry="2.8" fill="#ff9fbf"/>

        <!-- Mouth -->
        <g id="bot-mouth">
          <path id="bot-mouth-closed" d="M54.5 79Q60 84 65.5 79" stroke="#102445" stroke-width="2" fill="none" stroke-linecap="round"/>
          <ellipse id="bot-mouth-open" cx="60" cy="80.5" rx="5.2" ry="4" fill="#102445" opacity="0"/>
          <ellipse id="bot-teeth" cx="60" cy="82.4" rx="2.8" ry="1.3" fill="#ff8fa8" opacity="0"/>
        </g>

        <!-- Glossy highlight on the shell -->
        <path d="M30 44C34 34 46 29 58 29" stroke="#fff" stroke-width="3" opacity=".75" fill="none" stroke-linecap="round"/>
      </g>
    </g>

    <!-- ═══ ARMS (drawn after the head so the hand can cover the ear when listening) ═══ -->
    <g id="bot-arms">
      <g id="bot-arm-left" style="transform-origin: 30px 100px;">
        <ellipse cx="23" cy="120" rx="7.5" ry="17" transform="rotate(21 23 120)" fill="url(#bot-white-grad)" stroke="#b9d0e4" stroke-width=".8"/>
        <ellipse cx="17" cy="134" rx="6.2" ry="5.5" fill="url(#bot-foot-grad)" stroke="#5a9bd0" stroke-width=".8"/>
        <circle cx="30" cy="102" r="5.2" fill="url(#bot-foot-grad)" stroke="#5a9bd0" stroke-width=".8"/>
        <circle cx="28.5" cy="100.5" r="1.3" fill="#fff" opacity=".8"/>
      </g>
      <g id="bot-arm-right" style="transform-origin: 90px 100px;">
        <ellipse cx="97" cy="120" rx="7.5" ry="17" transform="rotate(-21 97 120)" fill="url(#bot-white-grad)" stroke="#b9d0e4" stroke-width=".8"/>
        <ellipse cx="103" cy="134" rx="6.2" ry="5.5" fill="url(#bot-foot-grad)" stroke="#5a9bd0" stroke-width=".8"/>
        <circle cx="90" cy="102" r="5.2" fill="url(#bot-foot-grad)" stroke="#5a9bd0" stroke-width=".8"/>
        <circle cx="88.5" cy="100.5" r="1.3" fill="#fff" opacity=".8"/>
      </g>
    </g>

  </svg>
    <!-- Robot-talk sound waves (shown while speaking) -->
    <div class="jessiebot-soundwave" id="jessiebot-soundwave" aria-hidden="true">
      <i></i><i></i><i></i><i></i><i></i>
    </div>
  </div>

  <!-- Tap hint label -->
  <div class="jessiebot-hint" id="jessiebot-hint">
    <span>tap & hold to talk</span>
  </div>

  <!-- Voice UI pill -->
  <div class="jessiebot-voice-ui" id="jessiebot-voice-ui" aria-live="polite">
    <div class="jessiebot-voice-dot" id="jessiebot-voice-dot"></div>
    <span id="jessiebot-voice-label">Listening...</span>
  </div>
</div>
`;
}
