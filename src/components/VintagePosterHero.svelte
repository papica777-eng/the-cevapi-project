<script lang="ts">
  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let tiltX = $state(0);
  let tiltY = $state(0);

  function onMove(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    tiltX = -ny * 3.5;
    tiltY = nx * 4.5;
  }

  function onLeave() {
    tiltX = 0;
    tiltY = 0;
  }
</script>

<section
  id="nostalgia"
  class="v6-poster-hero"
  aria-label="01 Nostalgia — 1976 Yugoslavia K67 & Yellow Fićo Poster Edition"
>
  <h1 class="sr-only">The Ćevapi Project — 1976 Yugoslavia Poster Edition</h1>

  <div class="v6-poster-hero__grid">
    <!-- Left / Primary: Framed 1976 Ljubljana K67 & Yellow Fićo Archival Print -->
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
        <img
          src={asset('images/poster-1976-k67-fico.webp')}
          alt="thecevapiproject 1976 Yugoslavia Ljubljana retro 4-stripe poster featuring yellow Fićo car and red K67 charcoal kiosk"
          width="764"
          height="1024"
          decoding="async"
          fetchpriority="high"
        />
      </figure>
    </div>

    <!-- Right: Calm Open-Space Editorial Colophon -->
    <div class="v6-poster-hero__copy">
      <div class="v6-poster-hero__kicker">
        <span class="v70-num">01</span>
        <span class="v6-poster-hero__slash">/</span>
        <span class="v70-num v70-num--year">1976</span>
        <span class="v6-poster-hero__meta">ARCHIVE PRINT · EST. 1964</span>
      </div>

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
      margin: 0;
      width: min(100%, 440px);
      max-height: 74svh;
      aspect-ratio: 764 / 1024;
      background: #f4eedc;
      border-radius: 3px;
      overflow: hidden;
      box-shadow:
        0 28px 60px -24px rgba(43, 24, 16, 0.34),
        0 6px 18px -6px rgba(43, 24, 16, 0.16),
        0 0 0 1px rgba(43, 24, 16, 0.08);
      transition: transform 0.25s ease-out, box-shadow 0.25s ease-out;
      will-change: transform;

      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      @media (max-width: 860px) {
        width: min(86vw, 360px);
        max-height: 58svh;
      }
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

    &__kicker {
      display: inline-flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0.45rem;

      @media (max-width: 860px) {
        justify-content: center;
      }
    }

    &__slash {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.8rem;
      font-weight: 700;
      color: #7a2e14;
    }

    &__meta {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: #7a2e14;
      margin-left: 0.35rem;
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
