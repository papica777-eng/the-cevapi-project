<script lang="ts">
  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  const RETRO_SLIDES = [
    'images/nostalgia-k67-kiosk.webp',
    'images/pin-iskra-clock.webp',
    'images/nostalgia-cockta-poster.webp',
    'images/pin-tetrapak-1950.webp',
    'images/nostalgia-jugoplastika-chairs.webp',
    'images/fico-real-hood.webp',
    'images/pin-sadni-jogurt.webp',
    'images/nostalgia-toy-gun.webp',
    'images/smoke-embers-bg.webp',
    'images/nostalgia-tetrapak-yogurt.webp',
    'images/pin-iskra-cream.webp',
    'images/nostalgia-rotary-phone.webp',
  ] as const;

  let activeSlide = $state(0);

  $effect(() => {
    const id = window.setInterval(() => {
      activeSlide = (activeSlide + 1) % RETRO_SLIDES.length;
    }, 900);
    return () => window.clearInterval(id);
  });
</script>

<section class="o-hero" id="nostalgia" aria-label="1970s Yugoslavia Nostalgia Showcase">
  <h1 class="sr-only">The Ćevapi Project — Vintage 1970s Yugoslavia Nostalgia</h1>

  <div class="o-hero__slides" aria-hidden="true">
    {#each RETRO_SLIDES as slide, i}
      <div
        class="o-hero__slide"
        class:is-active={i === activeSlide}
        style={`background-image: url('${asset(slide)}');`}
      ></div>
    {/each}

    <video
      autoplay
      muted
      loop
      playsinline
      preload="auto"
      poster={asset('images/smoke-embers-bg.webp')}
      class="o-hero__video"
    >
      <source src={asset('media/hero-nostalgia-kinetic.mp4')} type="video/mp4" />
    </video>
  </div>

  <div class="o-hero__badge">15 DHANGA DJEEMBANA WALK · MELBOURNE · WALK-IN ONLY</div>
</section>

<style lang="scss">
  .o-hero {
    position: relative;
    width: 100%;
    height: 100svh;
    min-height: 540px;
    background: #0d0d0d;
    overflow: hidden;
    border-bottom: 3px solid #0d0d0d;

    &__slides {
      position: absolute;
      inset: 0;
    }

    &__slide {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      opacity: 0;
      transform: scale(1.03);
      transition: opacity 0.16s linear, transform 0.9s ease;

      &.is-active {
        opacity: 1;
        transform: scale(1);
      }
    }

    &__video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.14;
      mix-blend-mode: screen;
      pointer-events: none;
    }

    &__badge {
      position: absolute;
      left: 1.5rem;
      bottom: 1.5rem;
      z-index: 6;
      background: #f4a917;
      color: #0d0d0d;
      border: 2px solid #0d0d0d;
      box-shadow: 4px 4px 0 #0d0d0d;
      padding: 0.45rem 0.95rem;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: clamp(0.68rem, 1.4vw, 0.84rem);
      letter-spacing: 0.1em;
      text-transform: uppercase;

      @media (max-width: 480px) {
        left: 1rem;
        right: 1rem;
        bottom: 1rem;
        text-align: center;
      }
    }
  }
</style>
