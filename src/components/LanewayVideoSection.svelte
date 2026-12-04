<script lang="ts">
  import { BUSINESS } from '../data/business';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;
</script>

<section class="laneway-band" id="the-cevapi" aria-label="02 The Ćevapi — Melbourne Laneway Grill & Yellow Fićo">
  <video
    autoplay
    muted
    loop
    playsinline
    preload="metadata"
    poster={asset('images/cevapi-laneway-poster.webp')}
    class="laneway-band__video"
  >
    <source src={asset('media/cevapi-laneway-fico.webm')} type="video/webm" />
    <source src={asset('media/cevapi-laneway-fico.mp4')} type="video/mp4" />
  </video>

  <div class="laneway-band__veil" aria-hidden="true"></div>

  <div class="container laneway-band__content">
    <span class="v70-section-badge" aria-hidden="true">
      <span class="v70-num">02</span>
      <span class="v70-section-badge__label">THE ĆEVAPI</span>
    </span>
    <h2 class="laneway-band__title">PLASTIC SHINE &amp; HOT COALS</h2>
    <p class="laneway-band__address mono">15 DHANGA DJEEMBANA WALK &middot; WALK-IN ONLY</p>
    <a
      href={BUSINESS.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      class="laneway-band__cta"
    >
      FIND THE YELLOW FIĆO &middot; OPEN MAPS &nearr;
    </a>
  </div>
</section>

<style lang="scss">
  .laneway-band {
    position: relative;
    width: 100%;
    height: 100vh;
    height: 100svh;
    min-height: 540px;
    background: #140804;
    color: #fbf9f4;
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
      background: linear-gradient(
        180deg,
        rgba(13, 13, 13, 0.25) 0%,
        rgba(13, 13, 13, 0.42) 52%,
        rgba(13, 13, 13, 0.72) 100%
      );
      pointer-events: none;
    }

    &__content {
      position: relative;
      z-index: 5;
      display: grid;
      justify-items: center;
      text-align: center;
      gap: 1.15rem;
      max-width: min(92vw, 880px);
    }

    &__title {
      margin: 0;
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(2.1rem, 6.2vw, 5.2rem);
      line-height: 0.94;
      letter-spacing: -0.03em;
      text-transform: uppercase;
      color: #fbf9f4;
      text-shadow: 5px 5px 0 #0d0d0d;
    }

    &__address {
      margin: 0;
      background: #0d0d0d;
      color: #f4a917;
      border: 2px solid #f4a917;
      padding: 0.42rem 0.9rem;
      font-size: clamp(0.72rem, 1.45vw, 0.92rem);
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    &__cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #f4a917;
      color: #0d0d0d;
      border: 2px solid #0d0d0d;
      box-shadow: 5px 5px 0 #0d0d0d;
      padding: 0.78rem 1.35rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: clamp(0.76rem, 1.35vw, 0.88rem);
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      text-decoration: none;
      transition: transform 0.15s ease, background-color 0.15s ease, color 0.15s ease;

      &:hover {
        transform: translate(-2px, -2px);
        background: #ee4b2b;
        color: #ffffff;
      }
    }
  }
</style>
