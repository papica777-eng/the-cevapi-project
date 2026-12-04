<script lang="ts">
  import { HERO_SLIDES } from '../data/business';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let activeIndex = $state(0);
  let paused = $state(false);
  let reducedMotion = $state(false);

  const activeSlide = $derived(HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0]);

  $effect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = mq.matches;
    if (mq.matches) {
      paused = true;
    }

    const id = window.setInterval(() => {
      if (!paused && !reducedMotion) {
        activeIndex = (activeIndex + 1) % HERO_SLIDES.length;
      }
    }, 2400);

    return () => window.clearInterval(id);
  });

  function togglePlayback() {
    paused = !paused;
  }

  function selectSlide(idx: number) {
    activeIndex = idx;
    paused = true;
  }
</script>

<section class="k-hero paper-grain" id="top">
  <!-- Magma-style Top Announcement Ticker -->
  <div class="k-hero__ticker">
    <div class="k-hero__ticker-inner container">
      <span class="mono">RETAIL &amp; WHOLESALE DROPPING JANUARY · QUEEN VICTORIA MARKET · ORIGIGI WOOD-FIRED COMING 2026</span>
    </div>
  </div>

  <!-- Full-bleed Kinetic Cycling Visual Stage (only active slide mounted -> zero duplicate DOM images) -->
  <div class="k-hero__backdrop" aria-hidden="true">
    {#key activeSlide.id}
      {#if activeSlide.type === 'video'}
        <video
          autoplay
          muted
          loop
          playsinline
          preload="auto"
          poster={activeSlide.poster ? asset(activeSlide.poster) : undefined}
          class="k-hero__media"
        >
          <source src={asset(activeSlide.src)} type="video/mp4" />
        </video>
      {:else}
        <img
          src={asset(activeSlide.src)}
          alt=""
          width={activeSlide.width}
          height={activeSlide.height}
          class="k-hero__media"
        />
      {/if}
    {/key}
    <div class="k-hero__scrim"></div>
  </div>

  <!-- Centered Pizzeria Magma Portrait Showcase + Oversized Display Type -->
  <div class="container k-hero__stage">
    <div class="k-hero__top-meta">
      <span class="kicker kicker--ink">{activeSlide.kicker}</span>
      <div class="k-hero__controls">
        <button type="button" class="k-hero__ctrl-btn" onclick={togglePlayback}>
          {paused ? 'PLAY REEL ▶' : 'PAUSE REEL ❚❚'}
        </button>
      </div>
    </div>

    <div class="k-hero__centerpiece">
      <div class="k-hero__portrait-frame">
        <video
          autoplay
          muted
          loop
          playsinline
          preload="auto"
          poster={asset('images/hero-cevapi-real.webp')}
          class="k-hero__portrait-video"
        >
          <source src={asset('media/terrace-jugoplastika-grill.mp4')} type="video/mp4" />
        </video>
        <div class="k-hero__portrait-tint" aria-hidden="true"></div>
      </div>

      <div class="k-hero__headline-wrap">
        <p class="k-hero__super mono">MELBOURNE · EST. 1964 · VINTAGE BALKAN NOSTALGIA</p>
        <h1 class="k-hero__title">
          THE ĆEVAPI<br />
          <span>PROJECT</span>
        </h1>
        <p class="k-hero__caption">{activeSlide.caption}</p>
      </div>
    </div>

    <!-- Bottom Navigation Pills & Rapid Reel Pips (No Hot-Food Ordering CTAs) -->
    <div class="k-hero__bottom">
      <div class="k-hero__anchors">
        <a href="#nostalgia" class="btn btn--amber btn--sm">01 NOSTALGIA &darr;</a>
        <a href="#the-cevapi" class="btn btn--cream btn--sm">02 THE ĆEVAPI &darr;</a>
        <a href="#retail" class="btn btn--magma btn--sm">03 WHOLESALE / RETAIL &darr;</a>
      </div>

      <div class="k-hero__pips" role="tablist" aria-label="Kinetic hero frames">
        {#each HERO_SLIDES as slide, i}
          <button
            type="button"
            role="tab"
            aria-selected={i === activeIndex}
            aria-label={`Show frame ${i + 1}: ${slide.kicker}`}
            class="k-hero__pip"
            class:is-active={i === activeIndex}
            onclick={() => selectSlide(i)}
          >
            0{i + 1}
          </button>
        {/each}
      </div>
    </div>
  </div>
</section>

<style lang="scss">
  .k-hero {
    position: relative;
    min-height: 100svh;
    background: #0d0d0d;
    color: #f6f1e7;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-bottom: 2px solid #0d0d0d;

    &__ticker {
      position: relative;
      z-index: 12;
      margin-top: 4.35rem;
      background: #ff9f1c;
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

    &__media {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: contrast(1.08) saturate(1.12);
    }

    &__scrim {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 50% 48%, rgba(238, 75, 43, 0.24), rgba(13, 13, 13, 0.72)),
        linear-gradient(180deg, rgba(13, 13, 13, 0.62) 0%, rgba(13, 13, 13, 0.35) 50%, rgba(13, 13, 13, 0.85) 100%);
    }

    &__stage {
      position: relative;
      z-index: 10;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.5rem;
      padding: 1.35rem 0 2rem;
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
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      background: #fbf9f4;
      color: #0d0d0d;
      border: 2px solid #0d0d0d;
      box-shadow: 2px 2px 0 #0d0d0d;
      padding: 0.38rem 0.75rem;
      cursor: pointer;

      &:hover {
        background: #f7c948;
      }
    }

    &__centerpiece {
      position: relative;
      display: grid;
      place-items: center;
      min-height: clamp(320px, 54vh, 520px);
    }

    &__portrait-frame {
      position: relative;
      width: min(72vw, 340px);
      aspect-ratio: 3 / 4;
      border: 3px solid #fbf9f4;
      box-shadow: 10px 10px 0 #ee4b2b, -6px -6px 0 #f7c948;
      overflow: hidden;
      background: #0d0d0d;
    }

    &__portrait-video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &__portrait-tint {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(13, 13, 13, 0.12), rgba(13, 13, 13, 0.56));
    }

    &__headline-wrap {
      position: relative;
      z-index: 3;
      text-align: center;
      margin-top: clamp(-180px, -18vh, -95px);
      padding-inline: 0.5rem;
      max-width: 100%;
    }

    &__super {
      display: inline-block;
      margin: 0 0 0.65rem;
      padding: 0.28rem 0.72rem;
      background: #0d0d0d;
      color: #f7c948;
      border: 1.5px solid #f7c948;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.16em;
    }

    &__title {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(2.1rem, 8.2vw, 7.2rem);
      line-height: 0.9;
      letter-spacing: -0.04em;
      color: #f6f1e7;
      text-shadow: 4px 4px 0 #0d0d0d;

      span {
        color: #ff8fab;
      }
    }

    &__caption {
      margin: 0.8rem auto 0;
      max-width: 46ch;
      font-size: 0.96rem;
      font-weight: 500;
      color: #fbf9f4;
      background: rgba(13, 13, 13, 0.78);
      padding: 0.35rem 0.75rem;
      border: 1px solid rgba(251, 249, 244, 0.28);
    }

    &__bottom {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    &__anchors {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }

    &__pips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    &__pip {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.32rem 0.52rem;
      background: rgba(13, 13, 13, 0.82);
      color: #f6f1e7;
      border: 1.5px solid rgba(246, 241, 231, 0.45);
      cursor: pointer;

      &.is-active {
        background: #f7c948;
        color: #0d0d0d;
        border-color: #0d0d0d;
      }
    }
  }
</style>
