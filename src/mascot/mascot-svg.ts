/**
 * JESSiE-BOT — SVG mascot markup
 * Floating head-only AI mascot: rounded helmet, dark face screen, cyan LEDs.
 * Expression layers are pre-drawn and cross-faded by CSS state selectors.
 * Legacy IDs are kept as hidden hooks so existing selectors stay valid.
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
      <linearGradient id="bot-shell-grad" x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="55%" stop-color="#f1f5f9"/>
        <stop offset="100%" stop-color="#d8e2ec"/>
      </linearGradient>
      <radialGradient id="bot-face-grad" cx="38%" cy="24%" r="88%">
        <stop offset="0%" stop-color="#14366a"/>
        <stop offset="55%" stop-color="#0b2144"/>
        <stop offset="100%" stop-color="#06152f"/>
      </radialGradient>
      <radialGradient id="bot-led-grad" cx="38%" cy="30%" r="72%">
        <stop offset="0%" stop-color="#d9fbff"/>
        <stop offset="34%" stop-color="#5fe1ff"/>
        <stop offset="72%" stop-color="#22a7ee"/>
        <stop offset="100%" stop-color="#0f6fbd"/>
      </radialGradient>
      <radialGradient id="bot-shadow-grad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(8, 22, 48, 0.38)"/>
        <stop offset="60%" stop-color="rgba(8, 22, 48, 0.18)"/>
        <stop offset="100%" stop-color="rgba(8, 22, 48, 0)"/>
      </radialGradient>
    </defs>

    <!-- Soft shadow under the floating head -->
    <ellipse class="bot-ground-glow" cx="60" cy="158" rx="34" ry="9" fill="url(#bot-shadow-grad)"/>
    <ellipse class="bot-ground-shadow" cx="60" cy="158" rx="22" ry="3.5" fill="rgba(14,33,71,0.14)"/>

    <!-- Legacy hooks: kept (hidden) so no existing selector breaks -->
    <g id="bot-body" class="bot-hidden-hook"></g>
    <g id="bot-arms" class="bot-hidden-hook">
      <g id="bot-arm-left"></g>
      <g id="bot-arm-right"></g>
    </g>
    <g id="bot-legs" class="bot-hidden-hook">
      <g id="bot-leg-left"></g>
      <g id="bot-leg-right"></g>
    </g>
    <g id="bot-tail" class="bot-hidden-hook"></g>

    <!-- ═══ HEAD ═══ -->
    <g id="bot-head">
      <g id="bot-head-inner">
        <!-- Cyan indicator on top (legacy antenna/core hooks) -->
        <g id="bot-antenna">
          <circle class="bot-core-ring" cx="60" cy="20" r="7" fill="none" stroke="#59d6ff" stroke-width="1.1"/>
          <circle id="bot-core-led" class="bot-antenna-ball led" cx="60" cy="20" r="3.4" fill="url(#bot-led-grad)"/>
        </g>

        <!-- Rounded side modules -->
        <g id="bot-ear-left" class="side-module">
          <ellipse cx="12" cy="80" rx="10" ry="18" fill="#173b6b" stroke="#0d2450" stroke-width="1.2"/>
          <ellipse class="bot-ear-ring" cx="12" cy="80" rx="6.6" ry="13" fill="none" stroke="#4fd3ff" stroke-width="2.1"/>
          <circle class="bot-led-a led" cx="12" cy="68" r="1.5" fill="#bff0ff"/>
        </g>
        <g id="bot-ear-right" class="side-module">
          <ellipse cx="108" cy="80" rx="10" ry="18" fill="#173b6b" stroke="#0d2450" stroke-width="1.2"/>
          <ellipse class="bot-ear-ring" cx="108" cy="80" rx="6.6" ry="13" fill="none" stroke="#4fd3ff" stroke-width="2.1"/>
          <circle class="bot-led-b led" cx="108" cy="68" r="1.5" fill="#bff0ff"/>
        </g>

        <!-- Listening waves beside the right module -->
        <g id="bot-sound-waves" opacity="0">
          <path d="M115 68Q120 80 115 92" stroke="#4fd3ff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path d="M118 62Q124 80 118 98" stroke="#79c5ff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path d="M121 56Q128 80 121 104" stroke="#a6dbff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Helmet shell -->
        <rect x="10" y="28" width="100" height="104" rx="50" fill="url(#bot-shell-grad)" stroke="#c2d4e4" stroke-width="1.3"/>
        <path d="M28 43Q60 27 92 43" stroke="#fff" stroke-width="3" opacity=".8" fill="none" stroke-linecap="round"/>
        <ellipse cx="60" cy="126" rx="34" ry="5" fill="#9db6cc" opacity=".18"/>

        <!-- Large glossy dark-navy face screen -->
        <rect class="bot-face-screen" x="20" y="40" width="80" height="72" rx="34"
              fill="url(#bot-face-grad)" stroke="#071630" stroke-width="1.5"/>
        <path class="screen-glint" d="M30 50Q44 41 60 42" stroke="#9fe4ff" stroke-width="2.4" opacity=".18" fill="none" stroke-linecap="round"/>
        <path class="bot-error-accent" d="M27 54Q33 46 41 44" stroke="#ff6b7a" stroke-width="2" fill="none" stroke-linecap="round"/>

        <!-- Eyes: pre-drawn expression layers, cross-faded by CSS -->
        <g id="bot-eyes">
          <g id="bot-eye-left">
            <g class="eye-art">
              <rect class="eye eye-normal led" x="34" y="62" width="14" height="18" rx="7" fill="url(#bot-led-grad)"/>
              <path class="eye eye-happy led" d="M34 71Q41 62 48 71" fill="none" stroke="#6fe6ff" stroke-width="3.2" stroke-linecap="round"/>
              <rect class="eye eye-think led" x="34" y="66" width="14" height="9" rx="4.5" fill="url(#bot-led-grad)"/>
              <circle class="eye eye-surprise led" cx="41" cy="71" r="10.5" fill="url(#bot-led-grad)"/>
              <path class="eye eye-sleepy led" d="M34 72Q41 76 48 72" fill="none" stroke="#6fe6ff" stroke-width="3" stroke-linecap="round"/>
            </g>
          </g>
          <g id="bot-eye-right">
            <g class="eye-art">
              <rect class="eye eye-normal led" x="72" y="62" width="14" height="18" rx="7" fill="url(#bot-led-grad)"/>
              <path class="eye eye-happy led" d="M72 71Q79 62 86 71" fill="none" stroke="#6fe6ff" stroke-width="3.2" stroke-linecap="round"/>
              <rect class="eye eye-think led" x="72" y="66" width="14" height="9" rx="4.5" fill="url(#bot-led-grad)"/>
              <circle class="eye eye-surprise led" cx="79" cy="71" r="10.5" fill="url(#bot-led-grad)"/>
              <path class="eye eye-sleepy led" d="M72 72Q79 76 86 72" fill="none" stroke="#6fe6ff" stroke-width="3" stroke-linecap="round"/>
            </g>
          </g>
        </g>

        <!-- Expression brows -->
        <path class="bot-brow bot-brow-think" d="M35 57Q41 54 47 57" fill="none" stroke="#7fdcff" stroke-width="1.6" stroke-linecap="round"/>
        <path class="bot-brow bot-brow-think" d="M73 57Q79 54 85 57" fill="none" stroke="#7fdcff" stroke-width="1.6" stroke-linecap="round"/>
        <path class="bot-brow bot-brow-confused-left" d="M34 56L48 59" fill="none" stroke="#7fdcff" stroke-width="1.8" stroke-linecap="round"/>
        <path class="bot-brow bot-brow-confused-right" d="M72 60L86 56" fill="none" stroke="#7fdcff" stroke-width="1.8" stroke-linecap="round"/>
        <path class="bot-brow bot-brow-error" d="M35 59L47 56" fill="none" stroke="#7fdcff" stroke-width="1.8" stroke-linecap="round"/>
        <path class="bot-brow bot-brow-error" d="M73 56L85 59" fill="none" stroke="#7fdcff" stroke-width="1.8" stroke-linecap="round"/>

        <!-- Small cyan LED mouth -->
        <g id="bot-mouth">
          <path id="bot-mouth-closed" class="mouth mouth-normal led" d="M56 100Q60 103 64 100" fill="none" stroke="#6fe6ff" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse id="bot-mouth-open" class="mouth mouth-open led" cx="60" cy="101" rx="5" ry="4" fill="#6fe6ff" opacity="0"/>
          <ellipse id="bot-teeth" class="mouth mouth-glint" cx="59" cy="99.5" rx="1.6" ry=".9" fill="#e8fdff" opacity="0"/>
          <path class="mouth mouth-happy led" d="M53 98Q60 106 67 98" fill="none" stroke="#6fe6ff" stroke-width="2.6" stroke-linecap="round"/>
          <path class="mouth mouth-think led" d="M57 102L64 101" fill="none" stroke="#6fe6ff" stroke-width="2.2" stroke-linecap="round"/>
          <path class="mouth mouth-confused led" d="M56 103Q61 99 65 102" fill="none" stroke="#6fe6ff" stroke-width="2.2" stroke-linecap="round"/>
          <path class="mouth mouth-error led" d="M56 104Q60 100 64 104" fill="none" stroke="#6fe6ff" stroke-width="2.2" stroke-linecap="round"/>
        </g>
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
