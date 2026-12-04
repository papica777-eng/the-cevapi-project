<script lang="ts">
  import { siteMode } from '../lib/siteMode.svelte';
  import Nostalgia3DStage from './Nostalgia3DStage.svelte';
  import YugoWordmark from './YugoWordmark.svelte';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;
  const isClassic = $derived(siteMode.current === 'option1');
</script>

{#if isClassic}
  <!-- VARIANT 01: CLASSIC BURGUNDY & GOLD PLASTIC-SHINE EDITION -->
  <section class="c-hero" id="nostalgia" aria-label="01 Nostalgia — Classic Burgundy Edition">
    <div class="c-hero__backdrop" aria-hidden="true">
      <video
        autoplay
        muted
        loop
        playsinline
        preload="auto"
        poster={asset('images/cevapi-laneway-poster.webp')}
        class="c-hero__video"
      >
        <source src={asset('media/cevapi-laneway-fico.webm')} type="video/webm" />
        <source src={asset('media/cevapi-laneway-fico.mp4')} type="video/mp4" />
      </video>
      <div class="c-hero__tint"></div>
    </div>

    <div class="container c-hero__stage">
      <div class="c-hero__placard plastic-shine">
        <div class="c-hero__placard-top mono">
          <span>VINTAGE YUGOSLAVIA</span>
          <span>SINCE 1964</span>
        </div>

        <div class="c-hero__yugo-wrap">
          <YugoWordmark maskId="hero-classic-yugo" color="#f4a917" label="thecevapiproject" />
        </div>

        <h1 class="c-hero__headline">
          BOLD COLOURS.<br />
          <span>PLASTIC SHINE.</span><br />
          CHARCOAL CRAFT.
        </h1>

        <p class="c-hero__sub mono">
          1970s Yugoslavia nostalgia, Melbourne charcoal craft &amp; January pantry drops.
        </p>

        <div class="c-hero__anchors">
          <a href="#the-cevapi" class="btn btn--cream btn--sm">02 THE ĆEVAPI &darr;</a>
          <a href="#retail" class="btn btn--amber btn--sm">03 WHOLESALE / RETAIL &darr;</a>
        </div>
      </div>
    </div>
  </section>
{:else}
  <!-- VARIANT 02: INTERACTIVE THREE.JS + CANNON-ES 3D PHYSICS STUDIO (THE MAJORS VIBE) -->
  <Nostalgia3DStage {baseUrl} />
{/if}

<style lang="scss">
  .c-hero {
    position: relative;
    min-height: 100svh;
    background: #5e0f1d;
    color: #fbf9f4;
    display: grid;
    place-items: center;
    padding: 5.5rem 0 2.5rem;
    overflow: hidden;
    border-bottom: 3px solid #0d0d0d;

    &__backdrop {
      position: absolute;
      inset: 0;
      z-index: 1;
      background: #120306;
    }

    &__video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.78;
    }

    &__tint {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(18, 3, 6, 0.34) 0%,
        rgba(13, 13, 13, 0.16) 52%,
        rgba(18, 3, 6, 0.48) 100%
      );
    }

    &__stage {
      position: relative;
      z-index: 5;
      display: grid;
      place-items: center;
    }

    &__placard {
      width: min(100%, 780px);
      background: #5e0f1d;
      border: 3px solid #0d0d0d;
      box-shadow:
        inset 0 2px 0 rgba(255, 255, 255, 0.34),
        10px 10px 0 #0d0d0d;
      padding: clamp(1.25rem, 3vw, 2.25rem);
      display: grid;
      gap: clamp(0.9rem, 2vw, 1.35rem);
      text-align: center;
    }

    &__placard-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #f4a917;
      border-bottom: 1.5px solid rgba(251, 249, 244, 0.28);
      padding-bottom: 0.65rem;
    }

    &__yugo-wrap {
      width: min(100%, 700px);
      margin-inline: auto;
    }

    &__headline {
      margin: 0;
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(1.7rem, 4.2vw, 3.4rem);
      line-height: 0.94;
      letter-spacing: -0.03em;
      color: #f6f1e7;
      text-shadow: 3px 3px 0 rgba(13, 13, 13, 0.45);

      span {
        color: #f4a917;
      }
    }

    &__sub {
      margin: 0 auto;
      max-width: 52ch;
      font-size: clamp(0.76rem, 1.3vw, 0.88rem);
      color: rgba(246, 241, 231, 0.94);
    }

    &__anchors {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.7rem;
      padding-top: 0.25rem;
    }
  }
</style>
