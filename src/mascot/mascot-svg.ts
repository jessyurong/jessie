/**
 * JESSiE-BOT — SVG mascot markup
 * Confident, slightly rugged round robot in deep blues / navy / cyan.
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
      <radialGradient id="bot-head-grad" cx="36%" cy="26%" r="82%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="55%" stop-color="#f1f7fc"/>
        <stop offset="100%" stop-color="#c7dcec"/>
      </radialGradient>
      <linearGradient id="bot-face-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#e7f1fa"/>
      </linearGradient>
      <linearGradient id="bot-body-grad" x1="0" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stop-color="#9fd0f5"/>
        <stop offset="52%" stop-color="#4f95d9"/>
        <stop offset="100%" stop-color="#244f8f"/>
      </linearGradient>
      <linearGradient id="bot-foot-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6db0e6"/>
        <stop offset="100%" stop-color="#244f8f"/>
      </linearGradient>
      <!-- Eye: navy on top, bright cyan glow at the bottom -->
      <radialGradient id="bot-eye-grad" cx="50%" cy="94%" r="86%">
        <stop offset="0%" stop-color="#8deeff"/>
        <stop offset="28%" stop-color="#2ebcf2"/>
        <stop offset="58%" stop-color="#10509f"/>
        <stop offset="82%" stop-color="#0a2347"/>
        <stop offset="100%" stop-color="#07152f"/>
      </radialGradient>
      <radialGradient id="bot-contact-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(8, 22, 48, 0.42)"/>
        <stop offset="55%" stop-color="rgba(8, 22, 48, 0.22)"/>
        <stop offset="100%" stop-color="rgba(8, 22, 48, 0)"/>
      </radialGradient>
    </defs>

    <!-- ═══ SHADOW (ground) ═══ -->
    <ellipse class="bot-ground-glow" cx="60" cy="177" rx="38" ry="10" fill="url(#bot-contact-shadow)"/>
    <ellipse class="bot-ground-shadow" cx="60" cy="176" rx="28" ry="5" fill="rgba(14,33,71,0.16)"/>

    <!-- ═══ LEGS + FEET ═══ -->
    <g id="bot-legs">
      <g id="bot-leg-left">
        <rect x="40" y="145" width="14" height="14" rx="6" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".8"/>
        <ellipse cx="47" cy="164" rx="11" ry="8" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".9"/>
        <ellipse cx="47" cy="169" rx="7" ry="1.9" fill="#4fd3ff" opacity=".28"/>
        <ellipse cx="47" cy="169" rx="5.4" ry="1.1" fill="#8be9ff" opacity=".9"/>
        <path d="M41 159 Q47 156 53 159" stroke="#dff1ff" stroke-width="1.4" opacity=".5" fill="none" stroke-linecap="round"/>
      </g>
      <g id="bot-leg-right">
        <rect x="66" y="145" width="14" height="14" rx="6" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".8"/>
        <ellipse cx="73" cy="164" rx="11" ry="8" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".9"/>
        <ellipse cx="73" cy="169" rx="7" ry="1.9" fill="#4fd3ff" opacity=".28"/>
        <ellipse cx="73" cy="169" rx="5.4" ry="1.1" fill="#8be9ff" opacity=".9"/>
        <path d="M67 159 Q73 156 79 159" stroke="#dff1ff" stroke-width="1.4" opacity=".5" fill="none" stroke-linecap="round"/>
      </g>
    </g>

    <!-- Kept for the animation hooks; unused in this silhouette. -->
    <g id="bot-tail"></g>

    <!-- ═══ BODY ═══ -->
    <g id="bot-body">
      <path d="M60 90C80 90 97 103 97 124C97 143 81 153 60 153C39 153 23 143 23 124C23 103 40 90 60 90Z"
            fill="url(#bot-body-grad)" stroke="#1b4378" stroke-width="1.2"/>
      <path d="M34 108C38 99 46 95 55 94" stroke="#e2f2ff" stroke-width="2.6" opacity=".55" fill="none" stroke-linecap="round"/>
      <path d="M88 114C90 124 86 135 79 141" stroke="#122e59" stroke-width="2" opacity=".3" fill="none" stroke-linecap="round"/>
      <!-- Navy belt line -->
      <path d="M29 137Q60 145 91 137" stroke="#122e59" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M30 140Q60 148 90 140" stroke="#9fd0f5" stroke-width="1" opacity=".7" fill="none"/>
      <!-- Navy vents -->
      <g stroke="#122e59" stroke-width="2" stroke-linecap="round" opacity=".85">
        <path d="M78 117h8"/><path d="M78 122h8"/><path d="M79 127h7"/>
      </g>
      <!-- Head shadow on the body -->
      <ellipse cx="60" cy="101" rx="33" ry="7" fill="#122e59" opacity=".22"/>
      <!-- Belly plate + glowing core -->
      <ellipse cx="60" cy="126" rx="10.5" ry="8.5" fill="#122e59" stroke="#4f95d9" stroke-width="1"/>
      <circle class="bot-core-ring" cx="60" cy="126" r="4" fill="none" stroke="#59d6ff" stroke-width=".8"/>
      <circle id="bot-core-led" cx="60" cy="126" r="2.4" fill="#59d6ff"/>
    </g>

    <!-- ═══ HEAD ═══ -->
    <g id="bot-head">
      <g id="bot-head-inner">
        <!-- Antenna -->
        <g id="bot-antenna">
          <path d="M60 29Q63 18 68 12" stroke="#244f8f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M60.8 28Q64 18.5 68 13" stroke="#c7e9ff" stroke-width=".8" opacity=".8" fill="none" stroke-linecap="round"/>
          <circle cx="68" cy="10" r="5.5" fill="#4fd3ff" opacity=".28"/>
          <circle class="bot-antenna-ball" cx="68" cy="10" r="3.4" fill="#59d6ff" stroke="#c9f2ff" stroke-width=".8"/>
          <circle cx="66.9" cy="8.9" r="1" fill="#fff" opacity=".9"/>
        </g>

        <!-- Head shell -->
        <circle cx="60" cy="65" r="44" fill="url(#bot-head-grad)" stroke="#b9d0e4" stroke-width="1.2"/>
        <path d="M30 39Q60 22 88 38" stroke="#fff" stroke-width="3" opacity=".75" fill="none" stroke-linecap="round"/>
        <ellipse cx="60" cy="102" rx="29" ry="4" fill="#7fa6c8" opacity=".2"/>

        <!-- Headphone-style ear cups -->
        <g id="bot-ear-left">
          <ellipse cx="14" cy="66" rx="10" ry="16" fill="#0d2450" stroke="#244f8f" stroke-width="1.2"/>
          <ellipse class="bot-ear-ring" cx="14" cy="66" rx="7.4" ry="12.5" fill="none" stroke="#4fd3ff" stroke-width="2.2"/>
          <ellipse cx="14" cy="66" rx="4.6" ry="9" fill="#122e59"/>
          <circle class="bot-led-a" cx="14" cy="54" r="1.2" fill="#bff0ff"/>
        </g>
        <g id="bot-ear-right">
          <ellipse cx="106" cy="66" rx="10" ry="16" fill="#0d2450" stroke="#244f8f" stroke-width="1.2"/>
          <ellipse class="bot-ear-ring" cx="106" cy="66" rx="7.4" ry="12.5" fill="none" stroke="#4fd3ff" stroke-width="2.2"/>
          <ellipse cx="106" cy="66" rx="4.6" ry="9" fill="#122e59"/>
          <circle class="bot-led-b" cx="106" cy="54" r="1.2" fill="#bff0ff"/>
        </g>

        <!-- Sound waves beside the right ear (listening) -->
        <g id="bot-sound-waves" opacity="0">
          <path d="M111 58Q116 66 111 74" stroke="#4fd3ff" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M114 52Q120 66 114 80" stroke="#79c5ff" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M117 46Q123 66 117 86" stroke="#a6dbff" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Face plate -->
        <rect x="24" y="39" width="72" height="53" rx="22" fill="url(#bot-face-grad)" stroke="#b9d0e4" stroke-width="1.4"/>
        <rect x="26.5" y="41.5" width="67" height="48" rx="19.5" fill="none" stroke="#fff" stroke-width="1" opacity=".95"/>

        <!-- Eyes: slanted flat lids, navy top, cyan bottom, upper-left catch-light -->
        <g id="bot-eyes">
          <g id="bot-eye-left">
            <path d="M34 61L53 64Q55 64.5 54.5 69Q52 76 44 76Q36 76 34.5 69Z"
                  fill="url(#bot-eye-grad)" stroke="#081630" stroke-width="1"/>
            <path d="M33.5 59.8L53.8 62.8" stroke="#081630" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="39" cy="60.5" rx="3" ry="3.8" fill="#fff" opacity=".95"/>
            <circle cx="48" cy="70.5" r="1.2" fill="#d6f7ff" opacity=".85"/>
          </g>
          <g id="bot-eye-right">
            <path d="M86 61L67 64Q65 64.5 65.5 69Q68 76 76 76Q84 76 85.5 69Z"
                  fill="url(#bot-eye-grad)" stroke="#081630" stroke-width="1"/>
            <path d="M86.5 59.8L66.2 62.8" stroke="#081630" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="71" cy="60.5" rx="3" ry="3.8" fill="#fff" opacity=".95"/>
            <circle cx="80" cy="70.5" r="1.2" fill="#d6f7ff" opacity=".85"/>
          </g>
        </g>

        <!-- Small smirk — no pink, no blush -->
        <g id="bot-mouth">
          <path id="bot-mouth-closed" d="M55 81.5Q60 85 66 80" stroke="#0b2244" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <ellipse id="bot-mouth-open" cx="60.5" cy="82" rx="5" ry="3.4" fill="#0b2244" opacity="0"/>
          <ellipse id="bot-teeth" cx="60.5" cy="83.2" rx="2.6" ry="1" fill="#f4fbff" opacity="0"/>
        </g>
      </g>
    </g>

    <!-- ═══ ARMS: drawn after the head so the hand can cover the ear ═══ -->
    <g id="bot-arms">
      <g id="bot-arm-left">
        <ellipse cx="23" cy="120" rx="7.5" ry="17" transform="rotate(21 23 120)" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".9"/>
        <ellipse cx="17" cy="134" rx="6.2" ry="5.5" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".9"/>
        <circle cx="30" cy="102" r="5" fill="#4f95d9" stroke="#1b4378" stroke-width=".9"/>
        <circle cx="28.6" cy="100.6" r="1.2" fill="#dff1ff" opacity=".8"/>
      </g>
      <g id="bot-arm-right">
        <ellipse cx="97" cy="120" rx="7.5" ry="17" transform="rotate(-21 97 120)" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".9"/>
        <ellipse cx="103" cy="134" rx="6.2" ry="5.5" fill="url(#bot-foot-grad)" stroke="#1b4378" stroke-width=".9"/>
        <circle cx="90" cy="102" r="5" fill="#4f95d9" stroke="#1b4378" stroke-width=".9"/>
        <circle cx="88.6" cy="100.6" r="1.2" fill="#dff1ff" opacity=".8"/>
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
