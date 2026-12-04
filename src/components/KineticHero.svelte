<script lang="ts">
  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let videoEl = $state<HTMLVideoElement | null>(null);
  let soundOn = $state(false);

  function toggleSound() {
    soundOn = !soundOn;
    if (videoEl) {
      videoEl.muted = !soundOn;
      if (soundOn) {
        videoEl.play().catch(() => {});
      }
    }
  }
</script>

<section class="n-hero" id="nostalgia" aria-label="01 Nostalgia — Falling 1970s Yugoslavia Objects">
  <h1 class="sr-only">The Ćevapi Project — 1970s Yugoslavia Nostalgia</h1>

  <video
    bind:this={videoEl}
    autoplay
    muted={!soundOn}
    loop
    playsinline
    preload="auto"
    poster={asset('images/hero-nostalgia-poster.webp')}
    class="n-hero__video"
  >
    <source src={asset('media/hero-nostalgia-falling.webm')} type="video/webm" />
    <source src={asset('media/hero-nostalgia-falling.mp4')} type="video/mp4" />
  </video>

  <div class="n-hero__veil" aria-hidden="true"></div>

  <div class="n-hero__statement">
    <p>
      <mark>
        1970s Yugoslavia nostalgia. Bold colours, plastic shine, hardwood charcoal &amp; zero delivery apps.
      </mark>
    </p>
  </div>

  <button
    type="button"
    class="n-hero__sound-btn"
    aria-pressed={soundOn}
    aria-label={soundOn ? 'Mute video sound' : 'Turn video sound on'}
    onclick={toggleSound}
  >
    {soundOn ? 'SOUND ON' : 'SOUND OFF'}
  </button>
</section>

<style lang="scss">
  .n-hero {
    position: relative;
    width: 100%;
    height: 100vh;
    height: 100svh;
    min-height: 540px;
    background: #f5f2ea;
    overflow: hidden;
    display: grid;
    place-items: center;
    border-bottom: 3px solid #0d0d0d;

    &__video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: 1;
    }

    &__veil {
      position: absolute;
      inset: 0;
      z-index: 2;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(13, 13, 13, 0.14) 0%,
        rgba(13, 13, 13, 0.05) 55%,
        rgba(13, 13, 13, 0.24) 100%
      );
      pointer-events: none;
    }

    &__statement {
      position: relative;
      z-index: 5;
      pointer-events: none;
      max-width: min(92vw, 780px);
      padding-inline: 1rem;
      text-align: center;

      p {
        margin: 0;
      }

      mark {
        background: #233dff;
        color: #ffffff;
        font-family: 'Syne', sans-serif;
        font-weight: 800;
        font-size: clamp(1.35rem, 3.6vw, 2.85rem);
        line-height: 1.32;
        letter-spacing: -0.025em;
        padding: 0.22rem 0.65rem;
        box-decoration-break: clone;
        -webkit-box-decoration-break: clone;
      }
    }

    &__sound-btn {
      position: absolute;
      right: 1.4rem;
      bottom: 1.4rem;
      z-index: 8;
      background: rgba(13, 13, 13, 0.86);
      color: #f4a917;
      border: 2px solid #0d0d0d;
      box-shadow: 3px 3px 0 #0d0d0d;
      padding: 0.44rem 0.82rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;

      &:hover,
      &[aria-pressed='true'] {
        background: #f4a917;
        color: #0d0d0d;
        transform: translate(-1px, -1px);
      }

      @media (max-width: 480px) {
        right: 1rem;
        bottom: 1rem;
      }
    }
  }
</style>
