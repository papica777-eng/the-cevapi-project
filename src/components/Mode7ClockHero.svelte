<script lang="ts">
  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  type DialTarget = 'nostalgia' | 'cevapi' | 'wholesale';

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let activeSection = $state<DialTarget | null>(null);
  let soundEnabled = $state(true);

  // Real-time Melbourne (Australia/Melbourne) hands
  let hoursDeg = $state(300);
  let minutesDeg = $state(60);
  let secondsDeg = $state(210);

  // Normalized mouse parallax (-1..1), scroll curtain parallax & grand opening state
  let mouseX = $state(0);
  let mouseY = $state(0);
  let scrollY = $state(0);
  let opened = $state(false);

  let touchStartX = 0;

  const SECTION_ANGLES: Record<DialTarget, number> = {
    nostalgia: 270,
    cevapi: 360,
    wholesale: 450,
  };

  const SECTION_IDS: Record<DialTarget, string> = {
    nostalgia: 'nostalgia',
    cevapi: 'the-cevapi',
    wholesale: 'retail',
  };

  // 60 radial ticks every 6°, major tick every 30°
  const TICKS = Array.from({ length: 60 }, (_, i) => {
    const major = i % 5 === 0;
    const rad = ((i * 6 - 90) * Math.PI) / 180;
    const rOuter = 214;
    const rInner = major ? 198 : 206;
    return {
      x1: 220 + Math.cos(rad) * rInner,
      y1: 220 + Math.sin(rad) * rInner,
      x2: 220 + Math.cos(rad) * rOuter,
      y2: 220 + Math.sin(rad) * rOuter,
      major,
    };
  });

  // 60 fine minute ticks inside the Iskra clock face
  const FACE_TICKS = Array.from({ length: 60 }, (_, i) => {
    const major = i % 5 === 0;
    const rad = ((i * 6 - 90) * Math.PI) / 180;
    const rOuter = 94;
    const rInner = major ? 85 : 89;
    return {
      x1: 100 + Math.cos(rad) * rInner,
      y1: 100 + Math.sin(rad) * rInner,
      x2: 100 + Math.cos(rad) * rOuter,
      y2: 100 + Math.sin(rad) * rOuter,
      major,
    };
  });

  const OBJECTS = [
    {
      key: 'yogurt',
      src: 'images/nostalgia-tetrapak-yogurt.webp',
      alt: 'Vintage triangular Tetra Pak yogurt',
      cls: 'obj-tl',
      target: 'nostalgia' as DialTarget,
      px: -18,
      py: -18,
      rot: -7,
    },
    {
      key: 'k67',
      src: 'images/nostalgia-k67-kiosk.webp',
      alt: 'Red K67 modular kiosk',
      cls: 'obj-tr',
      target: 'cevapi' as DialTarget,
      px: 22,
      py: -14,
      rot: 5,
    },
    {
      key: 'toygun',
      src: 'images/nostalgia-toy-gun.webp',
      alt: '1970s Yugoslav retro plastic toy pistol',
      cls: 'obj-bl',
      target: 'nostalgia' as DialTarget,
      px: -14,
      py: 20,
      rot: 8,
    },
    {
      key: 'cockta',
      src: 'images/nostalgia-cockta-poster.webp',
      alt: 'Vintage Cockta bottle',
      cls: 'obj-br',
      target: 'wholesale' as DialTarget,
      px: 20,
      py: 16,
      rot: -6,
    },
  ];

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

  let audioCtx: AudioContext | null = null;

  function playMechanicalTick() {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.028);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch {
      // Audio blocked until first user gesture
    }
  }

  function updateClock() {
    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    let s = now.getSeconds();
    if (melbFormatter) {
      for (const p of melbFormatter.formatToParts(now)) {
        if (p.type === 'hour') h = Number(p.value) % 24;
        else if (p.type === 'minute') m = Number(p.value);
        else if (p.type === 'second') s = Number(p.value);
      }
    }
    secondsDeg = s * 6;
    minutesDeg = m * 6 + s * 0.1;
    hoursDeg = (h % 12) * 30 + m * 0.5;
  }

  $effect(() => {
    updateClock();
    const openTimer = window.setTimeout(() => {
      opened = true;
    }, 80);
    const id = window.setInterval(updateClock, 1000);
    return () => {
      window.clearTimeout(openTimer);
      window.clearInterval(id);
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
    };
  });

  function handleMouseMove(e: MouseEvent) {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  function focusDial(target: DialTarget | null) {
    if (target && target !== activeSection) playMechanicalTick();
    activeSection = target;
  }

  function scrollToTarget(target: DialTarget) {
    focusDial(target);
    const id = target === 'nostalgia' ? 'the-cevapi' : SECTION_IDS[target];
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  function onDialTouchStart(e: TouchEvent) {
    touchStartX = e.touches[0]?.clientX ?? 0;
  }

  function onDialTouchEnd(e: TouchEvent) {
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (Math.abs(dx) < 28) return;
    const order: DialTarget[] = ['nostalgia', 'cevapi', 'wholesale'];
    const curIdx = activeSection ? order.indexOf(activeSection) : 1;
    const nextIdx = dx > 0 ? Math.min(2, curIdx + 1) : Math.max(0, curIdx - 1);
    focusDial(order[nextIdx]);
  }

  const displayMinuteDeg = $derived(activeSection ? SECTION_ANGLES[activeSection] : minutesDeg);
</script>

<svelte:window onmousemove={handleMouseMove} bind:scrollY={scrollY} />

<section
  class="mode7-hero"
  class:is-opened={opened}
  id="nostalgia"
  aria-label="01 Nostalgia — Interactive Iskra Clock Dial"
>
  <h1 class="sr-only">The Ćevapi Project — Interactive Iskra Clock</h1>

  <!-- 1970s Origigi Grease-Paper Theater Curtains (part open on load + open further on scroll) -->
  <div
    class="m7-curtain m7-curtain--left"
    style={opened
      ? `background-image: url(${asset('images/origigi-grease-paper.webp')}); transform: translateX(calc(-86% - ${Math.min(scrollY * 0.28, 160)}px));`
      : `background-image: url(${asset('images/origigi-grease-paper.webp')}); transform: translateX(0);`}
    aria-hidden="true"
  ></div>
  <div
    class="m7-curtain m7-curtain--right"
    style={opened
      ? `background-image: url(${asset('images/origigi-grease-paper.webp')}); transform: translateX(calc(86% + ${Math.min(scrollY * 0.28, 160)}px));`
      : `background-image: url(${asset('images/origigi-grease-paper.webp')}); transform: translateX(0);`}
    aria-hidden="true"
  ></div>

  <div class="m7-stage">
    <div class="m7-dial-wrap" ontouchstart={onDialTouchStart} ontouchend={onDialTouchEnd}>
      <!-- Fine radial ticks every 6° + crisp dashed outer ring -->
      <svg class="m7-ticks" viewBox="0 0 440 440" aria-hidden="true">
        <circle
          cx="220"
          cy="220"
          r="214"
          fill="none"
          stroke="rgba(26,24,22,0.42)"
          stroke-width="1.2"
          stroke-dasharray="2 5"
        />
        {#each TICKS as t}
          <line
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? 'rgba(26,24,22,0.72)' : 'rgba(26,24,22,0.32)'}
            stroke-width={t.major ? 1.8 : 1}
            stroke-linecap="round"
          />
        {/each}
      </svg>

      <!-- 3 navigation points on the dial -->
      <button
        type="button"
        class="dial-label pos-left"
        class:active={activeSection === 'nostalgia'}
        onmouseenter={() => focusDial('nostalgia')}
        onmouseleave={() => focusDial(null)}
        onclick={() => scrollToTarget('nostalgia')}
      >
        <span class="num">01</span><span class="text">NOSTALGIA</span><span class="dot"></span>
      </button>

      <button
        type="button"
        class="dial-label pos-top"
        class:active={activeSection === 'cevapi'}
        onmouseenter={() => focusDial('cevapi')}
        onmouseleave={() => focusDial(null)}
        onclick={() => scrollToTarget('cevapi')}
      >
        <span class="num">02</span><span class="text">THE ĆEVAPI</span><span class="dot"></span>
      </button>

      <button
        type="button"
        class="dial-label pos-right"
        class:active={activeSection === 'wholesale'}
        onmouseenter={() => focusDial('wholesale')}
        onmouseleave={() => focusDial(null)}
        onclick={() => scrollToTarget('wholesale')}
      >
        <span class="dot"></span><span class="num">03</span><span class="text">WHOLESALE</span>
      </button>

      <!-- Glossy 1970s Orange Iskra Wall Clock dropping down from above on twin dark ropes -->
      <div class="iskra-clock" class:is-dropped={opened}>
        <div class="iskra-ropes" aria-hidden="true">
          <span></span><span></span>
        </div>
        <div class="iskra-face">
          <svg class="iskra-face-ticks" viewBox="0 0 200 200" aria-hidden="true">
            {#each FACE_TICKS as ft}
              <line
                x1={ft.x1}
                y1={ft.y1}
                x2={ft.x2}
                y2={ft.y2}
                stroke={ft.major ? '#1a1410' : 'rgba(26,20,16,0.38)'}
                stroke-width={ft.major ? 2 : 1}
                stroke-linecap="round"
              />
            {/each}
          </svg>

          <span class="brand">iskra</span>
          <span class="sub-brand">MELBOURNE · LIVE</span>

          {#each [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as num, i}
            <span class="clock-num" style={`--i: ${i}`}>
              <span class="clock-num__upright">{num}</span>
            </span>
          {/each}

          <div class="hands">
            <div class="hand hour" style={`transform: rotate(${hoursDeg}deg);`}></div>
            <div
              class="hand minute"
              class:snapping={activeSection !== null}
              style={`transform: rotate(${displayMinuteDeg}deg);`}
            ></div>
            <div class="hand second" style={`transform: rotate(${secondsDeg}deg);`}></div>
            <div class="center-pin"></div>
          </div>
        </div>
      </div>

      <!-- 4 real photorealistic WebP nostalgia objects popping out around the dial -->
      {#each OBJECTS as o, idx}
        <button
          type="button"
          class={`m7-obj ${o.cls}`}
          class:is-popped={opened}
          style={`--pop-delay: ${460 + idx * 120}ms; transform: translate(${mouseX * o.px}px, ${mouseY * o.py}px) rotate(${o.rot}deg);`}
          onclick={() => scrollToTarget(o.target)}
          onmouseenter={() => focusDial(o.target)}
          onmouseleave={() => focusDial(null)}
          aria-label={o.alt}
        >
          <img
            src={asset(o.src)}
            alt={o.alt}
            width="320"
            height="320"
            loading="eager"
            decoding="async"
          />
        </button>
      {/each}
    </div>

    <div class="m7-mobile-pills" role="group" aria-label="Dial Navigation">
      <button
        type="button"
        class:active={activeSection === 'nostalgia'}
        onclick={() => scrollToTarget('nostalgia')}
      >
        01 NOSTALGIA
      </button>
      <button
        type="button"
        class:active={activeSection === 'cevapi'}
        onclick={() => scrollToTarget('cevapi')}
      >
        02 THE ĆEVAPI
      </button>
      <button
        type="button"
        class:active={activeSection === 'wholesale'}
        onclick={() => scrollToTarget('wholesale')}
      >
        03 WHOLESALE
      </button>
    </div>
  </div>

  <div class="m7-footer">
    <p>
      1970s Yugoslavia nostalgia. Bold colours, plastic shine,<br />
      hardwood charcoal &amp; zero delivery apps.
    </p>
    <button type="button" class="scroll-cue" onclick={() => scrollToTarget('cevapi')}>
      SCROLL &darr;
    </button>
  </div>

  <button
    type="button"
    class="m7-sound-btn"
    aria-pressed={soundEnabled}
    onclick={() => (soundEnabled = !soundEnabled)}
    title={soundEnabled ? 'Mute analog dial click' : 'Enable analog dial click'}
  >
    {soundEnabled ? 'TICK ON' : 'MUTED'}
  </button>
</section>

<style lang="scss">
  $bg-cream: #f6f1e7;
  $ink: #1a1816;
  $burgundy: #5e0f1d;
  $iskra-orange: #e86b24;

  .mode7-hero {
    position: relative;
    min-height: 100vh;
    min-height: 100svh;
    background-color: $bg-cream;
    color: $ink;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: clamp(5.2rem, 10vh, 6.4rem) clamp(1.25rem, 3.5vw, 2.5rem) 1.6rem;
    overflow: hidden;
    border-bottom: 1px solid rgba($ink, 0.1);
  }

  .m7-curtain {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 52vw;
    background-size: 160px auto;
    background-repeat: repeat;
    z-index: 20;
    pointer-events: none;
    will-change: transform;
    transition: transform 1.35s cubic-bezier(0.22, 1, 0.36, 1);

    &--left {
      left: 0;
      border-right: 3px solid $burgundy;
      box-shadow: 12px 0 32px rgba(26, 24, 22, 0.24);
    }

    &--right {
      right: 0;
      border-left: 3px solid $burgundy;
      box-shadow: -12px 0 32px rgba(26, 24, 22, 0.24);
    }

    @media (max-width: 768px) {
      display: none;
    }
  }

  .m7-stage {
    position: relative;
    flex: 1;
    display: grid;
    place-items: center;
    margin: 0.5rem 0;
  }

  .m7-dial-wrap {
    --dial: min(440px, 60vh);
    position: relative;
    width: var(--dial);
    height: var(--dial);
    display: grid;
    place-items: center;
  }

  .m7-ticks {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .dial-label {
    position: absolute;
    z-index: 4;
    background: none;
    border: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.48rem;
    cursor: pointer;
    color: $ink;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.76rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    white-space: nowrap;
    transition: color 0.25s ease;

    .num {
      opacity: 0.45;
      font-size: 0.7rem;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: $ink;
      transition: transform 0.25s ease, background-color 0.25s ease;
    }

    &:hover,
    &.active {
      color: $burgundy;

      .dot {
        background: $iskra-orange;
        transform: scale(1.6);
        box-shadow: 0 0 0 4px rgba(232, 107, 36, 0.22);
      }
    }

    &.pos-top {
      top: -3.2rem;
      left: 50%;
      transform: translateX(-50%);
      flex-direction: column;
      gap: 0.26rem;
    }

    &.pos-left {
      right: calc(100% + 1.1rem);
      top: 50%;
      transform: translateY(-50%);
    }

    &.pos-right {
      left: calc(100% + 1.1rem);
      top: 50%;
      transform: translateY(-50%);
    }
  }

  /* Glossy 3D-beveled 1970s Iskra Wall Clock dropping from above */
  .iskra-clock {
    position: relative;
    z-index: 3;
    width: 58%;
    aspect-ratio: 1;
    border-radius: 20%;
    padding: 7.5%;
    background: linear-gradient(145deg, #ff8534 0%, #ea631c 48%, #ba420c 100%);
    box-shadow:
      0 28px 46px -10px rgba(26, 24, 22, 0.28),
      0 8px 18px rgba(26, 24, 22, 0.14),
      inset 0 3px 5px rgba(255, 245, 225, 0.55),
      inset 0 -5px 8px rgba(102, 26, 0, 0.38);
    display: grid;
    place-items: center;
    transform: translateY(-115vh);
    transition: transform 1.65s cubic-bezier(0.22, 1, 0.36, 1) 0.22s;

    &.is-dropped {
      transform: translateY(0);
    }
  }

  .iskra-ropes {
    position: absolute;
    bottom: 98%;
    left: 28%;
    right: 28%;
    height: 60vh;
    display: flex;
    justify-content: space-between;
    pointer-events: none;

    span {
      display: block;
      width: 3px;
      height: 100%;
      background: #2b1810;
    }
  }

  .iskra-face {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 14%;
    background: radial-gradient(circle at 38% 32%, #ff9d4d 0%, #f17428 65%, #d65514 100%);
    box-shadow:
      inset 0 6px 14px rgba(42, 16, 4, 0.28),
      inset 0 -2px 6px rgba(255, 232, 196, 0.35);
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, transparent 42%);
      pointer-events: none;
    }

    .iskra-face-ticks {
      position: absolute;
      inset: 3%;
      width: 94%;
      height: 94%;
      pointer-events: none;
    }

    .brand {
      position: absolute;
      top: 29%;
      left: 50%;
      transform: translateX(-50%);
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.62rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #14100d;
    }

    .sub-brand {
      position: absolute;
      bottom: 28%;
      left: 50%;
      transform: translateX(-50%);
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.44rem;
      font-weight: 600;
      letter-spacing: 0.12em;
      color: rgba(20, 16, 13, 0.72);
      white-space: nowrap;
    }

    .clock-num {
      position: absolute;
      inset: 11%;
      text-align: center;
      transform: rotate(calc(var(--i) * 30deg));
      pointer-events: none;
    }

    .clock-num__upright {
      display: inline-block;
      font-family: 'Space Grotesk', sans-serif;
      font-size: clamp(0.76rem, 1.25vw, 0.96rem);
      font-weight: 800;
      color: #14100d;
      line-height: 1;
      transform: rotate(calc(var(--i) * -30deg));
    }
  }

  .hands {
    position: absolute;
    inset: 0;
  }

  .hand {
    position: absolute;
    bottom: 50%;
    left: 50%;
    transform-origin: 50% 100%;
    background: #0e0c0b;
    box-shadow: 1px 3px 4px rgba(0, 0, 0, 0.3);
  }

  .hour {
    width: 3.8%;
    height: 23%;
    margin-left: -1.9%;
    border-radius: 3px 3px 2px 2px;
  }

  .minute {
    width: 2.6%;
    height: 33%;
    margin-left: -1.3%;
    border-radius: 3px 3px 2px 2px;
    transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease;

    &.snapping {
      background: #fffaf0;
      box-shadow: 0 0 0 1px rgba(14, 12, 11, 0.6), 1px 3px 4px rgba(0, 0, 0, 0.3);
    }
  }

  .second {
    width: 1%;
    height: 37%;
    margin-left: -0.5%;
    background: #fff4e0;
    box-shadow: none;
  }

  .center-pin {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 6%;
    height: 6%;
    background: #0e0c0b;
    border: 2px solid #f4a917;
    border-radius: 50%;
    transform: translate(-50%, -50%);
  }

  /* 4 Real Photorealistic WebP Objects tucked tightly around the dial ring */
  .m7-obj {
    position: absolute;
    z-index: 2;
    background: transparent;
    border: 0;
    padding: 0;
    width: 27%;
    aspect-ratio: 1;
    cursor: pointer;
    opacity: 0;
    transition:
      transform 0.22s ease-out,
      opacity 0.45s ease var(--pop-delay, 500ms);

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 16px;
      border: 2px solid rgba(255, 250, 240, 0.9);
      filter: drop-shadow(0 22px 28px rgba(26, 24, 22, 0.22));
      transform: scale(0.28);
      transition: transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) var(--pop-delay, 500ms);
      user-select: none;
      pointer-events: none;
    }

    &.is-popped {
      opacity: 1;

      img {
        transform: scale(1);
      }
    }

    &:hover img {
      transform: scale(1.08) rotate(4deg);
      transition-delay: 0ms;
    }

    &.obj-tl {
      top: -6%;
      left: -20%;
    }
    &.obj-tr {
      top: -6%;
      right: -20%;
    }
    &.obj-bl {
      bottom: -8%;
      left: -20%;
    }
    &.obj-br {
      bottom: -8%;
      right: -20%;
    }
  }

  .m7-mobile-pills {
    display: none;
  }

  .m7-footer {
    text-align: center;
    z-index: 10;

    p {
      margin: 0 auto 0.7rem;
      font-family: 'Space Grotesk', sans-serif;
      font-size: clamp(0.92rem, 1.3vw, 1.05rem);
      line-height: 1.52;
      color: $ink;
    }

    .scroll-cue {
      background: none;
      border: 0;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.15em;
      opacity: 0.58;
      color: $ink;
      cursor: pointer;

      &:hover {
        opacity: 1;
        color: $burgundy;
      }
    }
  }

  .m7-sound-btn {
    position: absolute;
    right: clamp(5.4rem, 9vw, 8.8rem);
    bottom: 1.4rem;
    z-index: 10;
    background: transparent;
    border: 1px solid rgba($ink, 0.2);
    color: rgba($ink, 0.72);
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.64rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    padding: 0.34rem 0.58rem;
    cursor: pointer;

    &:hover {
      border-color: $burgundy;
      color: $burgundy;
    }
  }

  @media (max-width: 768px) {
    .mode7-hero {
      padding: 5rem 1rem 1.4rem;
    }

    .m7-dial-wrap {
      --dial: min(76vw, 290px);
    }

    .dial-label.pos-left,
    .dial-label.pos-right {
      display: none;
    }

    .dial-label.pos-top {
      top: -2.8rem;
    }

    .m7-obj {
      width: 24%;

      img {
        border-radius: 12px;
      }

      &.obj-tl {
        top: -5%;
        left: -10%;
      }
      &.obj-tr {
        top: -5%;
        right: -10%;
      }
      &.obj-bl {
        bottom: -6%;
        left: -10%;
      }
      &.obj-br {
        bottom: -6%;
        right: -10%;
      }
    }

    .m7-mobile-pills {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.45rem;
      margin-top: 1.8rem;

      button {
        background: transparent;
        border: 1px solid rgba($ink, 0.22);
        color: $ink;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 0.66rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        padding: 0.36rem 0.62rem;
        cursor: pointer;

        &.active {
          border-color: $iskra-orange;
          color: $iskra-orange;
        }
      }
    }

    .m7-sound-btn {
      display: none;
    }
  }
</style>
