<script lang="ts">
  import { BUSINESS } from '../data/business';

  let menuOpen = $state(false);
  let bagCount = $state(0);
  let glyphIndex = $state(0);
  let reducedMotion = $state(false);

  const GLYPH_NAMES = [
    'K67 Shell',
    'Adriatic Sunburst',
    'Checkerboard',
    'Balkan Zigzag',
    'Dot Matrix',
  ] as const;

  const MENU_ITEMS = [
    { num: '01', label: 'NOSTALGIA', href: '#nostalgia', note: 'K67 · Cockta · Jugoplastika · 1970s–80s' },
    { num: '02', label: 'THE ĆEVAPI', href: '#the-cevapi', note: 'Craft Story · In-Venue Grill Board · Queen Vic' },
    { num: '03', label: 'WHOLESALE / RETAIL', href: '#retail', note: 'Jan Pantry Drop · Merch · Stockist Trade' },
  ] as const;

  $effect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = mq.matches;

    let timerId: number | undefined;
    if (!mq.matches) {
      timerId = window.setInterval(() => {
        glyphIndex = (glyphIndex + 1) % GLYPH_NAMES.length;
      }, 650);
    }

    const onBagCount = (e: Event) => {
      const detail = (e as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === 'number') {
        bagCount = detail.count;
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (e.matches && timerId !== undefined) {
        window.clearInterval(timerId);
        timerId = undefined;
      }
    };

    window.addEventListener('cevapi:bag-count', onBagCount);
    mq.addEventListener('change', onMotionChange);

    return () => {
      if (timerId !== undefined) window.clearInterval(timerId);
      window.removeEventListener('cevapi:bag-count', onBagCount);
      mq.removeEventListener('change', onMotionChange);
    };
  });

  function toggleMenu() {
    menuOpen = !menuOpen;
  }

  function closeMenu() {
    menuOpen = false;
  }

  function openRetailBag() {
    menuOpen = false;
    window.dispatchEvent(new CustomEvent('cevapi:open-bag'));
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && menuOpen) {
      menuOpen = false;
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="k-header">
  <div class="container k-header__inner">
    <a href="#top" class="k-logo" aria-label="The Ćevapi Project — Home">
      <span class="k-logo__glyph" aria-hidden="true" data-variant={glyphIndex}>
        {#if glyphIndex === 0}
          <svg viewBox="0 0 36 36" width="32" height="32">
            <rect x="2" y="2" width="32" height="32" rx="8" fill="#ee4b2b" stroke="#0d0d0d" stroke-width="2.5" />
            <rect x="8" y="9" width="20" height="12" rx="3" fill="#0d0d0d" />
            <circle cx="13" cy="26" r="2.2" fill="#f7c948" />
            <circle cx="23" cy="26" r="2.2" fill="#f7c948" />
          </svg>
        {:else if glyphIndex === 1}
          <svg viewBox="0 0 36 36" width="32" height="32">
            <rect x="2" y="2" width="32" height="32" fill="#f7c948" stroke="#0d0d0d" stroke-width="2.5" />
            <circle cx="18" cy="18" r="7" fill="#ee4b2b" stroke="#0d0d0d" stroke-width="2" />
            <path d="M18 4V8M18 28V32M4 18H8M28 18H32M8 8L11 11M25 25L28 28M28 8L25 11M11 25L8 28" stroke="#0d0d0d" stroke-width="2.2" stroke-linecap="square" />
          </svg>
        {:else if glyphIndex === 2}
          <svg viewBox="0 0 36 36" width="32" height="32">
            <rect x="2" y="2" width="32" height="32" fill="#fbf9f4" stroke="#0d0d0d" stroke-width="2.5" />
            <rect x="4" y="4" width="14" height="14" fill="#0d0d0d" />
            <rect x="18" y="18" width="14" height="14" fill="#0d0d0d" />
            <rect x="18" y="4" width="14" height="14" fill="#2448e8" />
            <rect x="4" y="18" width="14" height="14" fill="#ee4b2b" />
          </svg>
        {:else if glyphIndex === 3}
          <svg viewBox="0 0 36 36" width="32" height="32">
            <rect x="2" y="2" width="32" height="32" fill="#2448e8" stroke="#0d0d0d" stroke-width="2.5" />
            <polyline points="6,13 12,8 18,13 24,8 30,13" fill="none" stroke="#f7c948" stroke-width="3" stroke-linecap="square" />
            <polyline points="6,25 12,20 18,25 24,20 30,25" fill="none" stroke="#fbf9f4" stroke-width="3" stroke-linecap="square" />
          </svg>
        {:else}
          <svg viewBox="0 0 36 36" width="32" height="32">
            <rect x="2" y="2" width="32" height="32" fill="#0d0d0d" stroke="#0d0d0d" stroke-width="2.5" />
            <circle cx="11" cy="11" r="3.5" fill="#ee4b2b" />
            <circle cx="25" cy="11" r="3.5" fill="#f7c948" />
            <circle cx="18" cy="18" r="3.5" fill="#fbf9f4" />
            <circle cx="11" cy="25" r="3.5" fill="#2448e8" />
            <circle cx="25" cy="25" r="3.5" fill="#ff9f1c" />
          </svg>
        {/if}
      </span>
      <span class="k-logo__word">
        <strong>ĆEVAPI</strong>
        <small>EST. 1964</small>
      </span>
    </a>

    <div class="k-header__actions">
      <button
        type="button"
        class="k-bag-btn"
        onclick={openRetailBag}
        aria-label={`Open Wholesale and Retail bag (${bagCount} items)`}
      >
        <span>BAG</span>
        <span class="k-bag-btn__count" id="headerBagCount">{bagCount}</span>
      </button>

      <button
        type="button"
        class="k-menu-btn"
        class:is-open={menuOpen}
        aria-expanded={menuOpen}
        aria-controls="fullScreenMenuDrawer"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        onclick={toggleMenu}
      >
        <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
        <span class="k-menu-btn__symbol" aria-hidden="true">{menuOpen ? '×' : '+'}</span>
      </button>
    </div>
  </div>
</header>

{#if menuOpen}
  <div
    id="fullScreenMenuDrawer"
    class="k-overlay"
    role="dialog"
    aria-modal="true"
    aria-label="Primary navigation"
  >
    <div class="container k-overlay__wrap">
      <div class="k-overlay__top">
        <span class="mono">THE ĆEVAPI PROJECT · {reducedMotion ? 'STATIC MODE' : 'MELBOURNE CBD'}</span>
        <button type="button" class="k-overlay__close" onclick={closeMenu} aria-label="Close navigation menu">
          × CLOSE
        </button>
      </div>

      <nav class="k-overlay__nav" aria-label="Main sections">
        {#each MENU_ITEMS as item}
          <a href={item.href} class="k-overlay__link" onclick={closeMenu}>
            <span class="k-overlay__num">{item.num}</span>
            <span class="k-overlay__title">{item.label}</span>
            <span class="k-overlay__note">{item.note}</span>
          </a>
        {/each}
      </nav>

      <div class="k-overlay__foot">
        <div>
          <span class="mono k-overlay__label">VISIT LANEWAY</span>
          <strong>{BUSINESS.address}</strong>
        </div>
        <div class="k-overlay__channels">
          <a href={BUSINESS.instagramUrl} target="_blank" rel="noopener noreferrer">
            @thecevapiproject &nearr;
          </a>
          <a href={BUSINESS.tiktokUrl} target="_blank" rel="noopener noreferrer">
            TikTok &nearr;
          </a>
          <a href={BUSINESS.origigiUrl} target="_blank" rel="noopener noreferrer" class="origigi-pill">
            ORIGIGI (2026) &nearr;
          </a>
        </div>
      </div>
    </div>
  </div>
{/if}

<style lang="scss">
  .k-header {
    position: fixed;
    inset-inline: 0;
    top: 0;
    z-index: 60;
    padding: 0.72rem 0;
    pointer-events: none;

    &__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    &__actions {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      pointer-events: auto;
    }
  }

  .k-logo {
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    background: #fbf9f4;
    color: #0d0d0d;
    border: 2px solid #0d0d0d;
    box-shadow: 3px 3px 0 #0d0d0d;
    padding: 0.3rem 0.72rem 0.3rem 0.38rem;
    transition: transform 0.15s ease;

    &:hover {
      transform: translate(-1px, -1px);
    }

    &__glyph {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    &__word {
      display: grid;
      line-height: 1;

      strong {
        font-family: 'Syne', sans-serif;
        font-weight: 800;
        font-size: 0.96rem;
        letter-spacing: 0.04em;
      }

      small {
        font-family: 'IBM Plex Mono', monospace;
        font-size: 0.6rem;
        font-weight: 600;
        letter-spacing: 0.14em;
        color: #525049;
        margin-top: 2px;
      }
    }
  }

  .k-bag-btn,
  .k-menu-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    border: 2px solid #0d0d0d;
    box-shadow: 3px 3px 0 #0d0d0d;
    padding: 0.48rem 0.78rem;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;

    &:hover {
      transform: translate(-1px, -1px);
    }
  }

  .k-bag-btn {
    background: #f7c948;
    color: #0d0d0d;

    &__count {
      background: #0d0d0d;
      color: #fbf9f4;
      padding: 0.05rem 0.42rem;
      min-width: 20px;
      text-align: center;
    }
  }

  .k-menu-btn {
    background: #0d0d0d;
    color: #fbf9f4;

    &.is-open,
    &:hover {
      background: #ee4b2b;
      color: #fbf9f4;
    }

    &__symbol {
      font-size: 1.1rem;
      line-height: 1;
    }
  }

  .k-overlay {
    position: fixed;
    inset: 0;
    z-index: 80;
    background: #0d0d0d;
    color: #f6f1e7;
    overflow-y: auto;
    display: flex;
    flex-direction: column;

    &__wrap {
      min-height: 100%;
      padding: 1.4rem 0 2.2rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2rem;
    }

    &__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(246, 241, 231, 0.22);
      font-size: 0.74rem;
      letter-spacing: 0.12em;
      color: #f7c948;
    }

    &__close {
      background: #ee4b2b;
      color: #fbf9f4;
      border: 2px solid #fbf9f4;
      padding: 0.42rem 0.85rem;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 0.75rem;
      cursor: pointer;

      &:hover {
        background: #f7c948;
        color: #0d0d0d;
      }
    }

    &__nav {
      display: grid;
      gap: 0.4rem;
    }

    &__link {
      display: grid;
      gap: 0.3rem;
      padding: 1.15rem 0.5rem;
      border-bottom: 1px solid rgba(246, 241, 231, 0.16);
      transition: padding-left 0.18s ease, color 0.18s ease;

      &:hover {
        padding-left: 1.1rem;
        color: #ee4b2b;

        .k-overlay__num {
          color: #f7c948;
        }
      }

      @media (min-width: 900px) {
        grid-template-columns: 72px 1fr auto;
        align-items: baseline;
      }
    }

    &__num {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.88rem;
      font-weight: 700;
      color: #ff9f1c;
    }

    &__title {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(2.1rem, 6.4vw, 5.2rem);
      line-height: 0.96;
      letter-spacing: -0.03em;
    }

    &__note {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.76rem;
      color: rgba(246, 241, 231, 0.72);
    }

    &__foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.25rem;
      padding-top: 1.2rem;
      border-top: 1px solid rgba(246, 241, 231, 0.22);

      strong {
        display: block;
        margin-top: 0.25rem;
        font-size: 0.95rem;
      }
    }

    &__label {
      font-size: 0.68rem;
      color: #ff9f1c;
      letter-spacing: 0.14em;
    }

    &__channels {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.78rem;

      a {
        padding: 0.42rem 0.75rem;
        border: 1px solid rgba(246, 241, 231, 0.35);

        &:hover {
          border-color: #f7c948;
          color: #f7c948;
        }
      }

      .origigi-pill {
        background: #f7c948;
        color: #0d0d0d;
        border-color: #f7c948;
        font-weight: 700;

        &:hover {
          background: #ee4b2b;
          border-color: #ee4b2b;
          color: #fbf9f4;
        }
      }
    }
  }
</style>
