<script lang="ts">
  import { siteMode } from '../lib/siteMode.svelte';
  import YugoWordmark from './YugoWordmark.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  const STUDIO_SLIDES = [
    { image: 'images/nostalgia-k67-kiosk.webp', label: 'K67 Red Modular Kiosk' },
    { image: 'images/nostalgia-jugoplastika-chairs.webp', label: 'Jugoplastika Terrace Chairs' },
    { image: 'images/nostalgia-cockta-poster.webp', label: 'Cockta 11-Herb Soda' },
    { image: 'images/fico-real-hood.webp', label: 'Ochre Zastava 750 Fićo' },
    { image: 'images/nostalgia-toy-gun.webp', label: 'Retro Toy Dart Pistol' },
    { image: 'images/smoke-embers-bg.webp', label: 'Hardwood Charcoal Smoke' },
    { image: 'images/nostalgia-tetrapak-yogurt.webp', label: 'Origigi Tetra Pak Jogurt' },
    { image: 'images/nostalgia-rotary-phone.webp', label: 'Iskra ETA Rotary Phone' },
  ] as const;

  let videoPaused = $state(false);
  let videoEl = $state<HTMLVideoElement | null>(null);
  let activeSlide = $state(0);

  const isStudio = $derived(siteMode.current === 'option2');

  $effect(() => {
    if (!isStudio || videoPaused) return;
    const id = window.setInterval(() => {
      activeSlide = (activeSlide + 1) % STUDIO_SLIDES.length;
    }, 950);
    return () => window.clearInterval(id);
  });

  function toggleMotion() {
    videoPaused = !videoPaused;
    if (!videoEl) return;
    if (videoPaused) {
      videoEl.pause();
    } else {
      videoEl.play().catch(() => {});
    }
  }
</script>

<section class="k-hero" class:k-hero--studio={isStudio} id="top">
  {#if !isStudio}
    <div class="k-hero__ticker">
      <div class="container">
        <span class="mono">
          RETAIL &amp; WHOLESALE DROPPING JANUARY · QUEEN VICTORIA MARKET · ORIGIGI COMING 2026
        </span>
      </div>
    </div>
  {/if}

  <!-- Kinetic 3D Flying Nostalgia Video + Option 2 Pure Visual Storyboard -->
  <div
    class="k-hero__backdrop"
    aria-hidden={!isStudio}
    onclick={() => isStudio && toggleMotion()}
  >
    {#if isStudio}
      <div class="k-hero__storyboard">
        {#each STUDIO_SLIDES as slide, i}
          <div
            class="k-hero__slide"
            class:is-active={i === activeSlide}
            style={`background-image: url('${asset(slide.image)}');`}
          ></div>
        {/each}
      </div>
    {/if}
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

  {#if isStudio}
    <h1 class="sr-only">thecevapiproject — Vintage 1970s Yugoslavia Nostalgia</h1>
  {:else}
    <div class="container k-hero__stage">
      <div class="k-hero__top-meta">
        <span class="kicker">MELBOURNE · EST. 1964 · NO SHORTCUTS</span>

        <button type="button" class="k-hero__ctrl-btn" onclick={toggleMotion}>
          {videoPaused ? 'PLAY MOTION ▶' : 'PAUSE MOTION ❚❚'}
        </button>
      </div>

      <!-- Option 1: Clean Central Plastic-Shine Burgundy Emblem Placard -->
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
  {/if}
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
      background: #120306;
    }

    &__video {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.82;
      mix-blend-mode: normal;
    }

    &__tint {
      position: absolute;
      inset: 0;
      z-index: 2;
      background: linear-gradient(
        180deg,
        rgba(18, 3, 6, 0.28) 0%,
        rgba(13, 13, 13, 0.1) 52%,
        rgba(18, 3, 6, 0.38) 100%
      );
    }

    &__stage {
      position: relative;
      z-index: 10;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem 0 1.4rem;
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
      width: min(100%, 800px);
      background: #5e0f1d;
      border: 3px solid #0d0d0d;
      box-shadow:
        inset 0 2px 0 rgba(255, 255, 255, 0.34),
        10px 10px 0 #0d0d0d;
      padding: clamp(1.15rem, 2.8vw, 2.1rem);
      display: grid;
      gap: clamp(0.85rem, 2vw, 1.3rem);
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
      font-size: clamp(1.65rem, 4.1vw, 3.35rem);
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

    &--studio {
      background: #0d0d0d;

      .k-hero__backdrop {
        background: #0d0d0d;
        cursor: pointer;
      }

      .k-hero__video {
        opacity: 0.16;
        mix-blend-mode: screen;
      }

      .k-hero__tint {
        background: linear-gradient(
          180deg,
          rgba(13, 13, 13, 0.22) 0%,
          rgba(13, 13, 13, 0.04) 45%,
          rgba(13, 13, 13, 0.28) 100%
        );
      }

      .k-hero__slide {
        opacity: 0;
        transform: scale(1.03);
        transition: opacity 0.2s ease, transform 0.95s ease;

        &.is-active {
          opacity: 1;
          transform: scale(1);
        }
      }
    }

    &__storyboard {
      position: absolute;
      inset: 0;
      z-index: 0;
    }

    &__slide {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      opacity: 0;
      transform: scale(1.04);
      transition: opacity 0.42s ease, transform 2.2s ease;

      &.is-active {
        opacity: 0.88;
        transform: scale(1);
      }
    }
  }

  .k-studio-center {
    display: grid;
    gap: 1.1rem;
    justify-items: center;
    text-align: center;
    margin-block: auto;
    padding: 1rem 0;

    &__badge {
      display: inline-flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem 1.4rem;
      background: #0d0d0d;
      color: #ffffff;
      border: 2px solid #ffffff;
      padding: 0.42rem 0.85rem;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    &__wordmark {
      width: min(100%, 960px);
      filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.75));
    }

    &__caption {
      background: rgba(13, 13, 13, 0.86);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.28);
      padding: 0.48rem 0.9rem;
      font-size: clamp(0.76rem, 1.3vw, 0.9rem);
      max-width: 60ch;
      margin: 0;
    }
  }

  .k-studio-dots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;
  }

  .k-studio-dot {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 0.34rem 0.56rem;
    border: 2px solid #ffffff;
    background: rgba(13, 13, 13, 0.78);
    color: #ffffff;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;

    &.is-active,
    &:hover {
      background: #ffffff;
      color: #0d0d0d;
      transform: translateY(-2px);
    }
  }
</style>
