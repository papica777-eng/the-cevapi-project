<script lang="ts">
  import { siteMode } from '../lib/siteMode.svelte';
  import YugoWordmark from './YugoWordmark.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  const STUDIO_SLIDES = [
    {
      num: '01',
      tag: 'LJUBLJANA · 1967',
      title: 'K67 MODULAR KIOSK',
      caption: 'Saša Mächtig fiberglass icon — hot charcoal served out the hatch.',
      image: 'images/nostalgia-k67-kiosk.webp',
    },
    {
      num: '02',
      tag: 'ADRIATIC · 1953',
      title: 'COCKTA · 11 HERBS',
      caption: 'Dog-rose, lemon peel and caramel fizz beside every somun plate.',
      image: 'images/nostalgia-cockta-poster.webp',
    },
    {
      num: '03',
      tag: 'ZAGREB · 1978',
      title: 'ORIGIGI TETRA PAK',
      caption: 'Triangular 0.25L cardboard geometry torn open ice cold every dawn.',
      image: 'images/nostalgia-tetrapak-yogurt.webp',
    },
    {
      num: '04',
      tag: 'SPLIT · 1974',
      title: 'JUGOPLASTIKA SHELL',
      caption: 'Molded terrace chairs in plastic shine — built to outlast decades.',
      image: 'images/nostalgia-jugoplastika-chairs.webp',
    },
    {
      num: '05',
      tag: 'BELGRADE · 1976',
      title: 'CALL FOR COFFEE',
      caption: 'No delivery apps, no shortcuts — walk in or ring the QVM line.',
      image: 'images/nostalgia-rotary-phone.webp',
    },
    {
      num: '06',
      tag: 'YUGO TOY · 1982',
      title: 'SHOOT THE NEXT ĆEVAPI',
      caption: 'Red & blue plastic dart pistol — pure street nostalgia.',
      image: 'images/nostalgia-toy-gun.webp',
    },
  ] as const;

  let videoPaused = $state(false);
  let videoEl = $state<HTMLVideoElement | null>(null);
  let activeSlide = $state(0);

  const isStudio = $derived(siteMode.current === 'option2');
  const currentSlide = $derived(STUDIO_SLIDES[activeSlide]);

  $effect(() => {
    if (!isStudio || videoPaused) return;
    const id = window.setInterval(() => {
      activeSlide = (activeSlide + 1) % STUDIO_SLIDES.length;
    }, 2200);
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
  <div class="k-hero__ticker">
    <div class="container">
      <span class="mono">
        {#if isStudio}
          OPTION 02 · STUDIO KINETIC · OPENSEASON × THEMAJORS · QUEEN VICTORIA MARKET
        {:else}
          RETAIL &amp; WHOLESALE DROPPING JANUARY · QUEEN VICTORIA MARKET · ORIGIGI COMING 2026
        {/if}
      </span>
    </div>
  </div>

  <!-- Kinetic 3D Flying Nostalgia Video + Option 2 Poster Storyboard Layer -->
  <div class="k-hero__backdrop" aria-hidden="true">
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

  <div class="container k-hero__stage">
    <div class="k-hero__top-meta">
      <span class="kicker">
        {#if isStudio}
          {currentSlide.num} / 06 · {currentSlide.tag}
        {:else}
          MELBOURNE · EST. 1964 · NO SHORTCUTS
        {/if}
      </span>

      <button type="button" class="k-hero__ctrl-btn" onclick={toggleMotion}>
        {#if isStudio}
          {videoPaused ? 'PLAY STORYBOARD ▶' : 'PAUSE STORYBOARD ❚❚'}
        {:else}
          {videoPaused ? 'PLAY MOTION ▶' : 'PAUSE MOTION ❚❚'}
        {/if}
      </button>
    </div>

    {#if isStudio}
      <!-- Option 2: OpenSeason-Style Full-Bleed Billboard & Monumental Wordmark -->
      <div class="k-studio-center">
        <div class="k-studio-center__badge mono">
          <span>NO FOOD PICS · PURE 1970s–80s NOSTALGIA</span>
          <span>{currentSlide.title}</span>
        </div>

        <div class="k-studio-center__wordmark">
          <YugoWordmark
            maskId="hero-studio-yugo"
            color="#ffffff"
            label="thecevapiproject"
            outerStroke={14.5}
            innerStroke={4.2}
          />
        </div>

        <p class="k-studio-center__caption mono">{currentSlide.caption}</p>

        <div class="k-studio-dots" role="tablist" aria-label="Nostalgia storyboard slides">
          {#each STUDIO_SLIDES as slide, i}
            <button
              type="button"
              role="tab"
              aria-selected={i === activeSlide}
              class="k-studio-dot"
              class:is-active={i === activeSlide}
              onclick={() => (activeSlide = i)}
            >
              {slide.num}
            </button>
          {/each}
        </div>
      </div>
    {:else}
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
    {/if}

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

      .k-hero__ticker {
        background: #ffffff;
        color: #0d0d0d;
      }

      .k-hero__backdrop {
        background: #0d0d0d;
      }

      .k-hero__video {
        opacity: 0.24;
        mix-blend-mode: screen;
      }

      .k-hero__tint {
        background: linear-gradient(
          180deg,
          rgba(13, 13, 13, 0.42) 0%,
          rgba(13, 13, 13, 0.22) 48%,
          rgba(13, 13, 13, 0.78) 100%
        );
      }

      .k-hero__coord {
        background: #ffffff;
        color: #0d0d0d;
        border-color: #0d0d0d;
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
