<script lang="ts">
  import { siteMode } from '../lib/siteMode.svelte';
  import YugoWordmark from './YugoWordmark.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  const VERTICAL_SLIDES = [
    { image: 'images/fico-real-hood.webp', stamp: 'ZASTAVA 750 · QVM' },
    { image: 'images/smoke-embers-bg.webp', stamp: '450°C HARDWOOD' },
    { image: 'images/nostalgia-k67-kiosk.webp', stamp: 'K67 · LJUBLJANA' },
    { image: 'images/nostalgia-cockta-poster.webp', stamp: 'COCKTA · 11 HERBS' },
    { image: 'images/nostalgia-tetrapak-yogurt.webp', stamp: '0.25L · ORIGIGI' },
  ] as const;

  let activeSlide = $state(0);
  const isStudio = $derived(siteMode.current === 'option2');

  $effect(() => {
    if (!isStudio) return;
    const id = window.setInterval(() => {
      activeSlide = (activeSlide + 1) % VERTICAL_SLIDES.length;
    }, 1500);
    return () => window.clearInterval(id);
  });
</script>

{#if isStudio}
  <div class="magma-studio" aria-label="The Ćevapi Project Retro Colour Blocks">
    <div class="magma-grid">
      <!-- Solid Bold Retro Colour Blocks (Pizzeria Magma style) -->
      <div class="magma-tile magma-tile--orange">
        <span class="mono">02 · NO MENUS · NO APPS</span>
        <h2>WALK-IN CHARCOAL ONLY</h2>
      </div>

      <!-- Centered Vertical Slideshow with Overlaid Logo -->
      <div class="magma-vertical">
        <div class="magma-vertical__stack">
          {#each VERTICAL_SLIDES as slide, i}
            <div
              class="magma-vertical__frame"
              class:is-active={i === activeSlide}
              style={`background-image: url('${asset(slide.image)}');`}
            ></div>
          {/each}
        </div>
        <div class="magma-vertical__veil" aria-hidden="true"></div>
        <div class="magma-vertical__overlay">
          <div class="magma-vertical__logo">
            <YugoWordmark
              maskId="magma-vertical-logo"
              color="#f4a917"
              label="thecevapiproject"
              outerStroke={15.0}
              innerStroke={4.5}
            />
          </div>
          <span class="magma-vertical__stamp mono">{VERTICAL_SLIDES[activeSlide].stamp}</span>
        </div>
      </div>

      <div class="magma-tile magma-tile--mustard">
        <span class="mono">15 DHANGA DJEEMBANA WALK</span>
        <strong>FIND THE YELLOW FIĆO</strong>
        <a
          href="https://maps.google.com/?q=15+Dhanga+Djeembana+Walk+Melbourne+VIC+3000"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--ink btn--sm"
        >
          MAPS &nearr;
        </a>
      </div>
    </div>
  </div>
{/if}

<style lang="scss">
  .magma-studio {
    margin-bottom: clamp(2rem, 4vw, 3rem);
  }

  .magma-grid {
    display: grid;
    gap: 1.25rem;
    grid-template-columns: 1fr;
    align-items: stretch;

    @media (min-width: 960px) {
      grid-template-columns: 1fr minmax(290px, 380px) 1fr;
    }
  }

  .magma-tile {
    border: 3px solid #0d0d0d;
    box-shadow: 7px 7px 0 #0d0d0d;
    padding: clamp(1.5rem, 3vw, 2.4rem);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    min-height: 280px;

    span {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.14em;
    }

    h2,
    strong {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(2rem, 4vw, 3.2rem);
      line-height: 0.94;
      letter-spacing: -0.03em;
      text-transform: uppercase;
      margin: 0;
    }

    &--orange {
      background: #ee4b2b;
      color: #fbf9f4;
    }

    &--mustard {
      background: #f4a917;
      color: #0d0d0d;
    }
  }

  .magma-vertical {
    position: relative;
    aspect-ratio: 3 / 4;
    border: 3px solid #0d0d0d;
    box-shadow: 9px 9px 0 #f4a917;
    overflow: hidden;
    background: #5e0f1d;

    &__stack,
    &__frame,
    &__veil {
      position: absolute;
      inset: 0;
    }

    &__frame {
      background-size: cover;
      background-position: center;
      opacity: 0;
      transform: scale(1.04);
      transition: opacity 0.28s ease, transform 1.4s ease;

      &.is-active {
        opacity: 1;
        transform: scale(1);
      }
    }

    &__veil {
      background: linear-gradient(
        180deg,
        rgba(94, 15, 29, 0.2) 0%,
        rgba(13, 13, 13, 0.35) 50%,
        rgba(94, 15, 29, 0.65) 100%
      );
      z-index: 2;
    }

    &__overlay {
      position: relative;
      z-index: 3;
      height: 100%;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
    }

    &__logo {
      margin-block: auto;
      width: 100%;
      filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.85));
    }

    &__stamp {
      background: #0d0d0d;
      color: #f4a917;
      border: 2px solid #f4a917;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      padding: 0.28rem 0.65rem;
    }
  }
</style>
