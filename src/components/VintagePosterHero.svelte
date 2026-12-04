<script lang="ts">
  import YugoWordmark from './YugoWordmark.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  let tiltX = $state(0);
  let tiltY = $state(0);

  // Live Melbourne (Australia/Melbourne) clock hands
  let hourDeg = $state(300);
  let minDeg = $state(60);
  let secDeg = $state(210);
  let clockDropped = $state(false);

  const melbFormatter =
    typeof Intl !== 'undefined'
      ? new Intl.DateTimeFormat('en-AU', {
          timeZone: 'Australia/Melbourne',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: false,
        })
      : null;

  function updateMelbourneClock() {
    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    let s = now.getSeconds();
    if (melbFormatter) {
      const parts = melbFormatter.formatToParts(now);
      for (const p of parts) {
        if (p.type === 'hour') h = Number(p.value) % 24;
        else if (p.type === 'minute') m = Number(p.value);
        else if (p.type === 'second') s = Number(p.value);
      }
    }
    const ms = now.getMilliseconds();
    const smoothSec = s + ms / 1000;
    const smoothMin = m + smoothSec / 60;
    const smoothHour = (h % 12) + smoothMin / 60;
    secDeg = smoothSec * 6;
    minDeg = smoothMin * 6;
    hourDeg = smoothHour * 30;
  }

  $effect(() => {
    updateMelbourneClock();
    const dropTimer = window.setTimeout(() => {
      clockDropped = true;
    }, 90);
    let raf = 0;
    const tick = () => {
      updateMelbourneClock();
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(dropTimer);
      window.cancelAnimationFrame(raf);
    };
  });

  function onMove(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    tiltX = -ny * 3.0;
    tiltY = nx * 4.0;
  }

  function onLeave() {
    tiltX = 0;
    tiltY = 0;
  }

  // Dial numbers 1..12 arranged around center (0,0) with radius 74
  const DIAL_NUMS = Array.from({ length: 12 }, (_, idx) => {
    const num = idx + 1;
    const rad = ((num * 30 - 90) * Math.PI) / 180;
    return {
      num,
      x: Math.cos(rad) * 70,
      y: Math.sin(rad) * 70 + 7,
    };
  });

  // Unused baseUrl kept in props for consistent hero signature
  void baseUrl;
</script>

<section
  id="nostalgia"
  class="v6-poster-hero"
  aria-label="01 Nostalgia — 1970s Yugoslavia Symmetrical Poster with Hanging Iskra Clock, K67 Kiosk & Yellow Fićo"
>
  <h1 class="sr-only">The Ćevapi Project — 1970s Yugoslavia Poster Edition</h1>

  <div class="v6-poster-hero__grid">
    <!-- Left / Primary: Symmetrical 1970s Archival Poster (NO numbers: Hanging Iskra Clock top-left, K67 & Fićo bottom-right) -->
    <div
      class="v6-poster-hero__frame-wrap"
      onpointermove={onMove}
      onpointerleave={onLeave}
      role="presentation"
    >
      <figure
        class="v6-poster-hero__print"
        style={`transform: perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg);`}
      >
        <!-- Aged newspaper / poster paper stock & foxing vignette -->
        <div class="v6-poster-hero__paper-bg" aria-hidden="true"></div>

        <!-- Top Jugoplastika-style header wordmark printed inside the poster -->
        <div class="v6-poster-hero__poster-wordmark" aria-hidden="true">
          <YugoWordmark
            maskId="v6-poster-yugo"
            color="#2b1810"
            label="thecevapiproject"
            outerStroke={14.5}
            innerStroke={4.8}
          />
        </div>

        <!-- Vector 1970s S-Ribbon + Hanging Live Iskra Clock (top-left) + K67 & Yellow Fićo (bottom-right) -->
        <svg
          class="v6-poster-hero__svg"
          viewBox="0 0 764 1024"
          aria-label="Symmetrical 1970s retro poster with 4-colour curved stripe, hanging orange Iskra wall clock top-left, and yellow Fićo with red K67 kiosk bottom-right"
        >
          <defs>
            <linearGradient id="v6ClockBezel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ff7a2b" />
              <stop offset="50%" stop-color="#f2571c" />
              <stop offset="100%" stop-color="#c93c0f" />
            </linearGradient>
            <radialGradient id="v6ClockDial" cx="42%" cy="38%" r="65%">
              <stop offset="0%" stop-color="#ffb15c" />
              <stop offset="68%" stop-color="#ff7d30" />
              <stop offset="100%" stop-color="#e85819" />
            </radialGradient>
            <filter id="v6ClockShadow" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx="6" dy="14" stdDeviation="11" flood-color="#2b1810" flood-opacity="0.28" />
            </filter>
          </defs>

          <!-- 4-Colour 1970s Curved S-Ribbon sweeping symmetrically between Clock (top-left) and K67+Fićo (bottom-right) -->
          <g class="v6-poster-hero__ribbon" fill="none" stroke-width="26">
            <!-- Teal (outer) -->
            <path
              d="M 784 218 L 495 218 C 360 218, 300 288, 250 400 L 146 632 C 86 768, 152 910, 312 910 L 784 910"
              stroke="#4A8B82"
            />
            <!-- Burnt Orange -->
            <path
              d="M 784 252 L 502 252 C 384 252, 330 314, 283 418 L 179 650 C 127 766, 184 876, 322 876 L 784 876"
              stroke="#D95D39"
            />
            <!-- Mustard -->
            <path
              d="M 784 286 L 510 286 C 408 286, 360 340, 316 436 L 212 668 C 168 764, 216 842, 332 842 L 784 842"
              stroke="#E5A93B"
            />
            <!-- Deep Espresso (inner) -->
            <path
              d="M 784 320 L 518 320 C 432 320, 390 366, 349 454 L 245 686 C 209 762, 248 808, 342 808 L 784 808"
              stroke="#2B1810"
            />
          </g>

          <!-- TOP-LEFT SYMMETRY ANCHOR: Hanging Live Orange Iskra Wall Clock on Twin Dark Ropes -->
          <g
            class="v6-poster-hero__clock-rig"
            class:is-dropped={clockDropped}
            transform="translate(216, 362)"
          >
            <!-- Twin dark hanging ropes descending cleanly from top edge -->
            <line x1="-46" y1="-560" x2="-46" y2="-100" stroke="#2B1810" stroke-width="6.5" />
            <line x1="46" y1="-560" x2="46" y2="-100" stroke="#2B1810" stroke-width="6.5" />

            <!-- Rounded-square glossy orange Iskra wall clock -->
            <g filter="url(#v6ClockShadow)">
              <rect
                x="-106"
                y="-106"
                width="212"
                height="212"
                rx="34"
                fill="url(#v6ClockBezel)"
                stroke="#2B1810"
                stroke-width="4"
              />
              <rect
                x="-90"
                y="-90"
                width="180"
                height="180"
                rx="22"
                fill="url(#v6ClockDial)"
                stroke="#fde2b8"
                stroke-width="3"
                opacity="0.96"
              />
              <!-- Subtle specular plastic shine arc -->
              <path
                d="M -78 -78 Q 0 -92 78 -78"
                fill="none"
                stroke="#fff7ea"
                stroke-width="3"
                stroke-linecap="round"
                opacity="0.55"
              />

              <!-- Dial Numbers 1..12 -->
              {#each DIAL_NUMS as item}
                <text
                  x={item.x}
                  y={item.y}
                  text-anchor="middle"
                  fill="#2B1810"
                  font-family="'Space Grotesk', sans-serif"
                  font-weight="700"
                  font-size="20"
                >
                  {item.num}
                </text>
              {/each}

              <!-- Vintage Iskra wordmark on dial -->
              <text
                x="0"
                y="-34"
                text-anchor="middle"
                fill="#2B1810"
                font-family="'IBM Plex Mono', monospace"
                font-weight="700"
                font-size="11"
                letter-spacing="1.4"
              >
                iskra
              </text>
              <text
                x="0"
                y="45"
                text-anchor="middle"
                fill="#2B1810"
                font-family="'IBM Plex Mono', monospace"
                font-weight="600"
                font-size="7.5"
                letter-spacing="1.5"
                opacity="0.72"
              >
                MELBOURNE · LIVE
              </text>

              <!-- Live Melbourne Hands -->
              <g transform={`rotate(${hourDeg})`}>
                <rect x="-4.2" y="-48" width="8.4" height="58" rx="3" fill="#2B1810" />
              </g>
              <g transform={`rotate(${minDeg})`}>
                <rect x="-3" y="-68" width="6" height="80" rx="2.5" fill="#2B1810" />
              </g>
              <g transform={`rotate(${secDeg})`}>
                <rect x="-1.4" y="-76" width="2.8" height="92" rx="1.4" fill="#FAF6EE" />
              </g>
              <circle cx="0" cy="0" r="8" fill="#2B1810" />
              <circle cx="0" cy="0" r="3" fill="#E5A93B" />
            </g>
          </g>

          <!-- BOTTOM-RIGHT SYMMETRY ANCHOR: Yellow Fićo + Red K67 Kiosk with Rising Smoke -->
          <g class="v6-poster-hero__k67-group" transform="translate(334, 594)">
            <!-- Continuous rising charcoal grill smoke -->
            <g class="v6-poster-hero__smoke">
              <path
                class="v6-poster-hero__smoke-stream v6-poster-hero__smoke-stream--a"
                d="M 272 30 C 262 4, 286 -20, 274 -52 C 266 -74, 280 -96, 272 -120"
                fill="none"
                stroke="#2B1810"
                stroke-width="2.8"
                stroke-linecap="round"
                stroke-dasharray="36 22"
              />
              <path
                class="v6-poster-hero__smoke-stream v6-poster-hero__smoke-stream--b"
                d="M 277 28 C 290 2, 264 -26, 282 -58 C 290 -78, 274 -98, 286 -122"
                fill="none"
                stroke="#2B1810"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-dasharray="28 28"
              />
              <circle class="v6-poster-hero__puff v6-poster-hero__puff--1" cx="272" cy="22" r="6.5" fill="#2B1810" />
              <circle class="v6-poster-hero__puff v6-poster-hero__puff--2" cx="275" cy="22" r="8" fill="#2B1810" />
              <circle class="v6-poster-hero__puff v6-poster-hero__puff--3" cx="270" cy="22" r="6" fill="#2B1810" />
            </g>

            <!-- K67 Chimney -->
            <rect x="267" y="30" width="10" height="26" fill="#2B1810" />

            <!-- Red K67 Modular Kiosk -->
            <rect
              x="148"
              y="54"
              width="202"
              height="18"
              rx="2.5"
              fill="#D95D39"
              stroke="#2B1810"
              stroke-width="3"
            />
            <rect
              x="162"
              y="72"
              width="174"
              height="108"
              fill="#D95D39"
              stroke="#2B1810"
              stroke-width="3"
            />
            <rect x="163.5" y="73.5" width="171" height="10" fill="#7A2E14" opacity="0.45" />
            <line x1="204" y1="72" x2="204" y2="180" stroke="#2B1810" stroke-width="2.4" />
            <line x1="296" y1="72" x2="296" y2="180" stroke="#2B1810" stroke-width="2.4" />
            <line x1="162" y1="142" x2="336" y2="142" stroke="#2B1810" stroke-width="2.4" />
            <!-- Serving window -->
            <rect x="210" y="86" width="80" height="50" fill="#2B1810" />
            <rect x="256" y="120" width="11" height="16" fill="#F6F1E3" />
            <rect x="271" y="112" width="13" height="24" fill="#F6F1E3" />
            <rect x="162" y="170" width="174" height="10" fill="#2B1810" />

            <!-- Yellow Fićo (Zastava 750) -->
            <path
              d="M 18 164 C 15 148, 26 130, 44 116 C 62 103, 92 99, 124 100 C 148 102, 162 113, 174 128 L 208 133 C 218 135, 223 144, 223 157 L 223 166 L 18 166 Z"
              fill="#E5A93B"
              stroke="#2B1810"
              stroke-width="3.2"
              stroke-linejoin="round"
            />
            <path
              d="M 54 130 C 63 116, 82 109, 100 109 L 100 130 Z"
              fill="#F6F1E3"
              stroke="#2B1810"
              stroke-width="2.6"
              stroke-linejoin="round"
            />
            <path
              d="M 107 109 L 136 109 C 150 111, 160 119, 166 130 L 107 130 Z"
              fill="#F6F1E3"
              stroke="#2B1810"
              stroke-width="2.6"
              stroke-linejoin="round"
            />
            <line x1="104" y1="130" x2="104" y2="165" stroke="#2B1810" stroke-width="2.2" />
            <line x1="30" y1="141" x2="215" y2="141" stroke="#2B1810" stroke-width="2" />
            <line x1="112" y1="136" x2="122" y2="136" stroke="#2B1810" stroke-width="2.6" stroke-linecap="round" />
            <rect x="215" y="139" width="7" height="11" rx="2.5" fill="#F6F1E3" stroke="#2B1810" stroke-width="2.2" />
            <rect x="10" y="158" width="11" height="6" rx="2" fill="#2B1810" />
            <rect x="218" y="158" width="11" height="6" rx="2" fill="#2B1810" />
            <circle cx="62" cy="164" r="17" fill="#2B1810" />
            <circle cx="62" cy="164" r="8.5" fill="#F6F1E3" stroke="#E5A93B" stroke-width="2.4" />
            <circle cx="185" cy="164" r="17" fill="#2B1810" />
            <circle cx="185" cy="164" r="8.5" fill="#F6F1E3" stroke="#E5A93B" stroke-width="2.4" />

            <!-- Ground line -->
            <line x1="0" y1="181" x2="368" y2="181" stroke="#2B1810" stroke-width="3.2" stroke-linecap="round" />
          </g>

          <!-- Clean bottom colophon (NO numbers) -->
          <text
            x="382"
            y="988"
            text-anchor="middle"
            fill="#2B1810"
            font-family="'IBM Plex Mono', monospace"
            font-weight="600"
            font-size="14"
            letter-spacing="1.6"
            opacity="0.82"
          >
            thecevapiproject / YUGOSLAVIA / MELBOURNE
          </text>
        </svg>

        <!-- Fine printed grain over poster -->
        <div class="v6-poster-hero__paper-grain" aria-hidden="true"></div>
      </figure>
    </div>

    <!-- Right: Calm Open-Space Editorial Colophon (NO giant numbers) -->
    <div class="v6-poster-hero__copy">
      <span class="v6-poster-hero__meta">ARCHIVE PRINT · THE ĆEVAPI PROJECT</span>

      <p class="v6-poster-hero__lead">
        1970s Yugoslavia nostalgia. Bold colours, plastic shine, hardwood charcoal &amp; zero delivery apps.
      </p>

      <div class="v6-poster-hero__mini-stripes" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </div>

      <p class="v6-poster-hero__address mono">
        15 DHANGA DJEEMBANA WALK &middot; QUEEN VICTORIA MARKET &middot; WALK-IN ONLY
      </p>

      <div class="v6-poster-hero__actions">
        <a href="#the-cevapi" class="v6-poster-hero__btn v6-poster-hero__btn--primary">
          THE ĆEVAPI &darr;
        </a>
        <a href="#retail" class="v6-poster-hero__btn">
          PANTRY &amp; MERCH
        </a>
      </div>
    </div>
  </div>

  <a href="#the-cevapi" class="v6-poster-hero__scroll" aria-label="Scroll to The Ćevapi section">
    <span>SCROLL</span>
    <span class="v6-poster-hero__scroll-arrow" aria-hidden="true">&darr;</span>
  </a>
</section>

<style lang="scss">
  .v6-poster-hero {
    position: relative;
    width: 100%;
    min-height: 100vh;
    min-height: 100svh;
    background: #f6f1e3;
    color: #2b1810;
    display: grid;
    place-items: center;
    padding: clamp(5.5rem, 11vh, 7.5rem) clamp(1.25rem, 4vw, 3rem) clamp(4.2rem, 8vh, 5.5rem);
    overflow: hidden;

    &__grid {
      width: min(100%, 1060px);
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      align-items: center;
      gap: clamp(2.2rem, 6vw, 5.5rem);

      @media (max-width: 860px) {
        grid-template-columns: 1fr;
        justify-items: center;
        text-align: center;
        gap: 2.2rem;
      }
    }

    &__frame-wrap {
      display: flex;
      justify-content: center;
      width: 100%;
    }

    &__print {
      position: relative;
      margin: 0;
      width: min(100%, 440px);
      max-height: 75svh;
      aspect-ratio: 764 / 1024;
      background: #f2e9d4;
      border-radius: 3px;
      overflow: hidden;
      box-shadow:
        0 28px 60px -24px rgba(43, 24, 16, 0.36),
        0 6px 18px -6px rgba(43, 24, 16, 0.16),
        0 0 0 1px rgba(43, 24, 16, 0.1);
      transition: transform 0.25s ease-out, box-shadow 0.25s ease-out;
      will-change: transform;

      @media (max-width: 860px) {
        width: min(86vw, 360px);
        max-height: 60svh;
      }
    }

    &__paper-bg {
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse at 50% 48%, rgba(251, 246, 232, 0.45) 40%, rgba(164, 121, 68, 0.22) 86%, rgba(108, 69, 32, 0.34) 100%),
        linear-gradient(180deg, transparent 49.4%, rgba(43, 24, 16, 0.05) 49.9%, rgba(255, 250, 238, 0.2) 50.2%, transparent 50.8%);
      box-shadow: inset 0 0 42px rgba(96, 62, 26, 0.18);
    }

    &__poster-wordmark {
      position: absolute;
      top: 4.5%;
      left: 6.5%;
      right: 6.5%;
      z-index: 3;
      pointer-events: none;
    }

    &__svg {
      position: relative;
      z-index: 2;
      display: block;
      width: 100%;
      height: 100%;
      mix-blend-mode: multiply;
    }

    &__clock-rig {
      transform: translate(216px, -180px);
      transition: transform 2.1s cubic-bezier(0.22, 1, 0.36, 1);

      &.is-dropped {
        transform: translate(216px, 362px);
      }
    }

    &__smoke-stream {
      opacity: 0.56;
      animation: v6StreamRise 3.2s linear infinite;

      &--b {
        opacity: 0.34;
        animation-duration: 4.1s;
        animation-delay: -1.4s;
      }
    }

    &__puff {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: v6PuffRise 4.8s ease-out infinite;

      &--2 {
        animation-delay: -1.6s;
      }

      &--3 {
        animation-delay: -3.2s;
      }
    }

    @keyframes v6StreamRise {
      from {
        stroke-dashoffset: 0;
      }
      to {
        stroke-dashoffset: 116;
      }
    }

    @keyframes v6PuffRise {
      0% {
        transform: translate(0, 0) scale(0.55);
        opacity: 0;
      }
      18% {
        opacity: 0.22;
      }
      55% {
        transform: translate(-10px, -58px) scale(1.4);
        opacity: 0.14;
      }
      100% {
        transform: translate(8px, -122px) scale(2.2);
        opacity: 0;
      }
    }

    &__paper-grain {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      opacity: 0.11;
      mix-blend-mode: multiply;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23p)' fill='%233d2412'/%3E%3C/svg%3E");
      background-repeat: repeat;
      background-size: 220px 220px;
    }

    &__copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1.45rem;
      max-width: 440px;

      @media (max-width: 860px) {
        align-items: center;
      }
    }

    &__meta {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: #7a2e14;
    }

    &__lead {
      margin: 0;
      font-family: 'Space Grotesk', sans-serif;
      font-size: clamp(1.22rem, 2.1vw, 1.72rem);
      font-weight: 500;
      line-height: 1.42;
      letter-spacing: -0.02em;
      color: #2b1810;
    }

    &__mini-stripes {
      display: flex;
      flex-direction: column;
      gap: 3px;
      width: 104px;

      span {
        display: block;
        height: 3px;
        width: 100%;
      }

      span:nth-child(1) {
        background: #4a8b82;
      }
      span:nth-child(2) {
        background: #7a2e14;
      }
      span:nth-child(3) {
        background: #d95d39;
      }
      span:nth-child(4) {
        background: #e5a93b;
      }
    }

    &__address {
      margin: 0;
      font-size: 0.75rem;
      line-height: 1.65;
      letter-spacing: 0.1em;
      color: rgba(43, 24, 16, 0.7);
    }

    &__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      margin-top: 0.25rem;

      @media (max-width: 860px) {
        justify-content: center;
      }
    }

    &__btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.7rem 1.25rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.76rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-decoration: none;
      color: #2b1810;
      background: transparent;
      border: 1px solid rgba(43, 24, 16, 0.32);
      transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;

      &:hover {
        border-color: #d95d39;
        color: #d95d39;
      }

      &--primary {
        background: #2b1810;
        color: #f6f1e3;
        border-color: #2b1810;

        &:hover {
          background: #d95d39;
          border-color: #d95d39;
          color: #f6f1e3;
        }
      }
    }

    &__scroll {
      position: absolute;
      bottom: 1.2rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 6;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 0.16rem;
      text-decoration: none;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.65rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      color: rgba(43, 24, 16, 0.5);
      transition: color 0.16s ease, transform 0.16s ease;

      &:hover {
        color: #7a2e14;
        transform: translate(-50%, 2px);
      }
    }

    &__scroll-arrow {
      font-size: 0.88rem;
      line-height: 1;
    }
  }
</style>
