<script lang="ts">
  import YugoWordmark from './YugoWordmark.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let videoPaused = $state(false);
  let videoEl = $state<HTMLVideoElement | null>(null);

  function toggleVideo() {
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
      videoPaused = false;
    } else {
      videoEl.pause();
      videoPaused = true;
    }
  }
</script>

<section class="k-hero" id="top">
  <div class="k-hero__ticker">
    <div class="container">
      <span class="mono">RETAIL &amp; WHOLESALE DROPPING JANUARY · QUEEN VICTORIA MARKET · ORIGIGI COMING 2026</span>
    </div>
  </div>

  <!-- Kinetic 3D Flying Nostalgia Video Ambient Layer -->
  <div class="k-hero__backdrop" aria-hidden="true">
    <video
      bind:this={videoEl}
      autoplay
      muted
      loop
      playsinline
      preload="auto"
      poster={asset('images/smoke-embers-bg.webp')}
      class="k-hero__video"
    >
      <source src={asset('media/hero-nostalgia-kinetic.mp4')} type="video/mp4" />
    </video>
    <div class="k-hero__tint"></div>
  </div>

  <div class="container k-hero__stage">
    <div class="k-hero__top-meta">
      <span class="kicker">MELBOURNE · EST. 1964 · NO SHORTCUTS</span>

      <button type="button" class="k-hero__ctrl-btn" onclick={toggleVideo}>
        {videoPaused ? 'PLAY MOTION ▶' : 'PAUSE MOTION ❚❚'}
      </button>
    </div>

    <!-- Clean Central Plastic-Shine Burgundy Emblem Placard -->
    <div class="k-hero__centerpiece">
      <div class="k-hero__placard plastic-shine">
        <div class="k-hero__placard-top mono">
          <span>VINTAGE YUGOSLAVIA</span>
          <span>SINCE 1964</span>
        </div>

        <div class="k-hero__yugo-wrap">
          <YugoWordmark maskId="hero-yugo" color="#f4a917" label="thecevapiproject" />
        </div>

        <h1 class="k-hero__headline">
          BOLD COLOURS.<br />
          <span>PLASTIC SHINE.</span><br />
          CHARCOAL CRAFT.
        </h1>

        <p class="k-hero__sub mono">
          1970s–80s street nostalgia, falling ORIGIGI Tetra Pak &amp; January pantry drops.
        </p>
      </div>
    </div>

    <div class="k-hero__bottom">
      <div class="k-hero__anchors">
        <a href="#nostalgia" class="btn btn--amber btn--sm">01 NOSTALGIA &darr;</a>
        <a href="#the-cevapi" class="btn btn--cream btn--sm">02 THE ĆEVAPI &darr;</a>
        <a href="#retail" class="btn btn--magma btn--sm">03 WHOLESALE / RETAIL &darr;</a>
      </div>
      <span class="mono k-hero__coord">15 DHANGA DJEEMBANA WALK · MELBOURNE</span>
    </div>
  </div>
</section>

<style lang="scss">
  .k-hero {
    position: relative;
    min-height: 100svh;
    background: #5e0f1d;
    color: #fbf9f4;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-bottom: 2px solid #0d0d0d;

    &__ticker {
      position: relative;
      z-index: 12;
      margin-top: 4.35rem;
      background: #f4a917;
      color: #0d0d0d;
      border-top: 2px solid #0d0d0d;
      border-bottom: 2px solid #0d0d0d;
      padding: 0.42rem 0;
      text-align: center;

      span {
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
    }

    &__backdrop {
      position: absolute;
      inset: 0;
      z-index: 1;
    }

    &__video {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.44;
      mix-blend-mode: screen;
    }

    &__tint {
      position: absolute;
      inset: 0;
      z-index: 2;
      background:
        radial-gradient(circle at 50% 42%, rgba(238, 75, 43, 0.2), transparent 62%),
        linear-gradient(180deg, rgba(94, 15, 29, 0.46) 0%, rgba(13, 13, 13, 0.56) 100%);
    }

    &__stage {
      position: relative;
      z-index: 10;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.35rem;
      padding: 1.25rem 0 1.85rem;
    }

    &__top-meta {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
    }

    &__ctrl-btn {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      background: #fbf9f4;
      color: #0d0d0d;
      border: 2px solid #0d0d0d;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5), 2px 2px 0 #0d0d0d;
      padding: 0.38rem 0.72rem;
      cursor: pointer;

      &:hover {
        background: #f4a917;
      }
    }

    &__centerpiece {
      display: grid;
      place-items: center;
      padding: 0.5rem 0;
    }

    &__placard {
      width: min(100%, 880px);
      background: linear-gradient(148deg, #741527 0%, #5e0f1d 55%, #ee4b2b 135%);
      border: 3px solid #0d0d0d;
      box-shadow:
        inset 0 2px 0 rgba(255, 255, 255, 0.42),
        10px 10px 0 #0d0d0d;
      padding: clamp(1.35rem, 4vw, 3rem);
      display: grid;
      gap: clamp(1rem, 2.5vw, 1.65rem);
      text-align: center;
    }

    &__placard-top {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #f4a917;
      border-bottom: 1.5px solid rgba(251, 249, 244, 0.28);
      padding-bottom: 0.65rem;
    }

    &__yugo-wrap {
      position: relative;
      z-index: 2;
      width: min(100%, 720px);
      margin-inline: auto;
      padding: 0.35rem 0;
    }

    &__headline {
      position: relative;
      z-index: 2;
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(1.75rem, 4.8vw, 3.85rem);
      line-height: 0.94;
      letter-spacing: -0.03em;
      color: #f6f1e7;
      text-shadow: 3px 3px 0 rgba(13, 13, 13, 0.45);

      span {
        color: #f4a917;
      }
    }

    &__sub {
      position: relative;
      z-index: 2;
      margin: 0 auto;
      max-width: 52ch;
      font-size: clamp(0.76rem, 1.3vw, 0.88rem);
      color: rgba(246, 241, 231, 0.94);
    }

    &__bottom {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.9rem;
    }

    &__anchors {
      display: flex;
      flex-wrap: wrap;
      gap: 0.58rem;
    }

    &__coord {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      background: #0d0d0d;
      color: #f4a917;
      padding: 0.34rem 0.68rem;
      border: 1.5px solid rgba(251, 249, 244, 0.35);
    }
  }
</style>
