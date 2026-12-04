<script lang="ts">
  import { BUSINESS } from '../data/business';
  import { siteMode, initSiteMode, setSiteMode } from '../lib/siteMode.svelte';
  import YugoWordmark from './YugoWordmark.svelte';

  let menuOpen = $state(false);
  let bagCount = $state(0);
  let morphIdx = $state(0);

  const isStudio = $derived(siteMode.current === 'option2');

  const MORPH_FRAMES = [
    { kind: 'yugo', label: 'thecevapiproject' },
    { kind: 'syne', label: 'THE ĆEVAPI' },
    { kind: 'k67', label: 'K67 · 1967' },
    { kind: 'mono', label: '★ EST 1964' },
    { kind: 'origigi', label: 'ORIGIGI' },
    { kind: 'serif', label: 'ćevapiproject' },
  ] as const;

  $effect(() => {
    initSiteMode();
  });

  $effect(() => {
    if (!isStudio) {
      morphIdx = 0;
      return;
    }
    const id = window.setInterval(() => {
      morphIdx = (morphIdx + 1) % MORPH_FRAMES.length;
    }, 620);
    return () => window.clearInterval(id);
  });

  const MENU_ITEMS = [
    { num: '01', label: 'NOSTALGIA', href: '#nostalgia', note: 'Falling Origigi Tetra Pak · Plastic Shine · 1967–1986' },
    { num: '02', label: 'THE ĆEVAPI', href: '#the-cevapi', note: 'Craft Story · Walk-In Grill Board · Origigi 2026' },
    { num: '03', label: 'WHOLESALE / RETAIL', href: '#retail', note: 'Jan Pantry Drop · Tee Edition · Trade Cases' },
  ] as const;

  $effect(() => {
    const onBagCount = (e: Event) => {
      const detail = (e as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === 'number') {
        bagCount = detail.count;
      }
    };

    window.addEventListener('cevapi:bag-count', onBagCount);
    return () => {
      window.removeEventListener('cevapi:bag-count', onBagCount);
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

<header class="k-header" class:k-header--studio={isStudio}>
  <div class="container k-header__inner">
    <a href="#top" class="k-logo" aria-label="thecevapiproject — Home">
      {#if isStudio}
        <div class="k-logo__morph k-logo__morph--{MORPH_FRAMES[morphIdx].kind}">
          {#if morphIdx === 0}
            <div class="k-logo__mark">
              <YugoWordmark
                maskId="header-yugo"
                color="currentColor"
                label="thecevapiproject"
                outerStroke={15.0}
                innerStroke={4.8}
              />
            </div>
          {:else if morphIdx === 2}
            <svg viewBox="0 0 180 42" class="k-morph-svg" aria-label="thecevapiproject">
              <rect x="3" y="4" width="34" height="34" rx="7" fill="#ee4b2b" stroke="currentColor" stroke-width="3" />
              <rect x="9" y="10" width="22" height="14" rx="3" fill="#f4a917" stroke="currentColor" stroke-width="2" />
              <text x="46" y="29" fill="currentColor" font-family="Syne, sans-serif" font-weight="800" font-size="22">K67 · 64</text>
            </svg>
          {:else if morphIdx === 4}
            <svg viewBox="0 0 180 42" class="k-morph-svg" aria-label="thecevapiproject">
              <polygon points="21,4 38,36 4,36" fill="#f4a917" stroke="currentColor" stroke-width="3" />
              <text x="48" y="29" fill="currentColor" font-family="Syne, sans-serif" font-weight="800" font-size="22">ORIGIGI</text>
            </svg>
          {:else}
            <span class="k-morph-text">{MORPH_FRAMES[morphIdx].label}</span>
          {/if}
        </div>
      {:else}
        <div class="k-logo__mark">
          <YugoWordmark
            maskId="header-yugo"
            color="currentColor"
            label="thecevapiproject"
            outerStroke={15.0}
            innerStroke={4.8}
          />
        </div>
      {/if}
    </a>

    <div class="k-header__actions">
      <div class="k-mode-switch" role="group" aria-label="Design Option Switcher">
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option1'}
          data-mode-btn="option1"
          aria-pressed={siteMode.current === 'option1'}
          onclick={() => setSiteMode('option1')}
          title="Option 01: Burgundy & Gold Vintage Yugo"
        >
          <span class="k-mode-btn__short">01</span>
          <span class="k-mode-btn__full">OPT 01</span>
        </button>
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option2'}
          data-mode-btn="option2"
          aria-pressed={siteMode.current === 'option2'}
          onclick={() => setSiteMode('option2')}
          title="Option 02: OpenSeason × TheMajors Studio Kinetic"
        >
          <span class="k-mode-btn__short">02</span>
          <span class="k-mode-btn__full">OPT 02 · STUDIO</span>
        </button>
      </div>

      <button
        type="button"
        class="k-bag-btn"
        onclick={openRetailBag}
        aria-label={`Open Wholesale and Retail bag (${bagCount} items)`}
      >
        {#if isStudio}
          <svg viewBox="0 0 24 24" class="k-bag-btn__icon" aria-hidden="true">
            <path
              d="M6 7h12l1 13H5L6 7zm3 0a3 3 0 0 1 6 0"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="square"
            />
          </svg>
        {:else}
          <span class="k-bag-btn__label">BAG</span>
        {/if}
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
        {#if !isStudio}
          <span class="k-menu-btn__label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
        {/if}
        <span class="k-menu-btn__symbol" aria-hidden="true">{menuOpen ? '×' : '+'}</span>
      </button>
    </div>
  </div>
</header>

{#if menuOpen}
  <div
    id="fullScreenMenuDrawer"
    class="k-overlay"
    class:k-overlay--studio={isStudio}
    role="dialog"
    aria-modal="true"
    aria-label="Primary navigation"
  >
    <div class="container k-overlay__wrap">
      <div class="k-overlay__top">
        <div class="k-overlay__brand">
          <YugoWordmark maskId="drawer-yugo" color={isStudio ? '#f4a917' : '#fbf9f4'} label="thecevapiproject" />
        </div>
        <button type="button" class="k-overlay__close" onclick={closeMenu} aria-label="Close navigation menu">
          {isStudio ? '×' : '× CLOSE'}
        </button>
      </div>

      <nav class="k-overlay__nav" aria-label="Main sections">
        {#each MENU_ITEMS as item}
          <a href={item.href} class="k-overlay__link" onclick={closeMenu}>
            <span class="k-overlay__num">{item.num}</span>
            <span class="k-overlay__title">{item.label}</span>
            {#if !isStudio}
              <span class="k-overlay__note">{item.note}</span>
            {/if}
          </a>
        {/each}
      </nav>

      {#if !isStudio}
        <div class="k-overlay__foot">
        <div>
          <span class="mono k-overlay__label">QUEEN VICTORIA MARKET</span>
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
      {/if}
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
      gap: 0.45rem;
      pointer-events: auto;
      flex-shrink: 0;

      @media (max-width: 440px) {
        gap: 0.28rem;
      }
    }
  }

  .k-mode-switch {
    display: inline-flex;
    align-items: stretch;
    border: 2px solid #0d0d0d;
    background: #fbf9f4;
    box-shadow: 3px 3px 0 #0d0d0d;
  }

  .k-mode-btn {
    appearance: none;
    border: 0;
    background: transparent;
    color: #0d0d0d;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    padding: 0.48rem 0.62rem;
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease;
    white-space: nowrap;

    &:first-child {
      border-right: 2px solid #0d0d0d;
    }

    &:hover:not(.is-active) {
      background: #f4a917;
    }

    &.is-active {
      background: #5e0f1d;
      color: #f4a917;
    }

    &__short {
      display: none;
    }

    @media (max-width: 720px) {
      padding: 0.44rem 0.42rem;
      font-size: 0.68rem;

      &__full {
        display: none;
      }
      &__short {
        display: inline;
      }
    }
  }

  :global(html[data-site-mode='option2']) .k-mode-btn.is-active {
    background: #0d0d0d;
    color: #ffffff;
  }

  :global(html[data-site-mode='option2']) .k-bag-btn {
    background: #ffffff;
    color: #0d0d0d;
  }

  .k-logo {
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    background: #fbf9f4;
    color: #0d0d0d;
    border: 2px solid #0d0d0d;
    box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.7), 3px 3px 0 #0d0d0d;
    padding: 0.32rem 0.85rem;
    min-width: 0;
    max-width: clamp(180px, 42vw, 272px);
    transition: transform 0.15s ease, background-color 0.15s ease, color 0.15s ease;

    &:hover {
      transform: translate(-1px, -1px);
      background: #5e0f1d;
      color: #f4a917;
    }

    @media (max-width: 440px) {
      max-width: 132px;
      padding: 0.22rem 0.42rem;
    }

    &__mark {
      width: clamp(164px, 38vw, 248px);
      display: block;

      @media (max-width: 440px) {
        width: 118px;
      }
    }
  }

  .k-bag-btn,
  .k-menu-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    border: 2px solid #0d0d0d;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 3px 3px 0 #0d0d0d;
    padding: 0.48rem 0.76rem;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;

    &:hover {
      transform: translate(-1px, -1px);
    }

    @media (max-width: 440px) {
      padding: 0.42rem 0.46rem;
      font-size: 0.68rem;
      gap: 0.28rem;
    }
  }

  .k-bag-btn {
    background: #f4a917;
    color: #0d0d0d;

    &__count {
      background: #0d0d0d;
      color: #fbf9f4;
      padding: 0.05rem 0.4rem;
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
    }

    &__brand {
      width: min(260px, 58vw);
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
        background: #f4a917;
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
        color: #f4a917;

        .k-overlay__num {
          color: #ee4b2b;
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
      color: #f4a917;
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
      color: #f4a917;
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
          border-color: #f4a917;
          color: #f4a917;
        }
      }

      .origigi-pill {
        background: #5e0f1d;
        color: #f4a917;
        border-color: #f4a917;
        font-weight: 700;

        &:hover {
          background: #f4a917;
          color: #5e0f1d;
        }
      }
    }
  }

  .k-header--studio {
    .k-logo {
      background: #ffffff;
      color: #0d0d0d;
      min-height: 44px;
      padding: 0.28rem 0.72rem;
    }

    .k-logo__morph {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 140px;

      @media (max-width: 440px) {
        min-width: 108px;
      }

      &--syne .k-morph-text {
        font-family: 'Syne', sans-serif;
        font-weight: 800;
        font-size: clamp(0.95rem, 2.2vw, 1.28rem);
        letter-spacing: -0.04em;
        color: #ee4b2b;
      }

      &--mono .k-morph-text {
        font-family: 'IBM Plex Mono', monospace;
        font-weight: 700;
        font-size: clamp(0.82rem, 1.8vw, 1.05rem);
        letter-spacing: 0.14em;
        background: #5e0f1d;
        color: #f4a917;
        padding: 0.12rem 0.45rem;
      }

      &--serif .k-morph-text {
        font-family: Georgia, serif;
        font-style: italic;
        font-weight: 700;
        font-size: clamp(0.98rem, 2.2vw, 1.25rem);
        color: #0d0d0d;
      }
    }

    .k-morph-svg {
      height: 28px;
      width: auto;
      display: block;

      @media (max-width: 440px) {
        height: 22px;
      }
    }

    .k-bag-btn {
      background: #ffffff;
      color: #0d0d0d;
      padding: 0.44rem 0.62rem;
      gap: 0.32rem;
    }

    .k-bag-btn__icon {
      width: 18px;
      height: 18px;
      display: block;
    }

    .k-menu-btn {
      background: #0d0d0d;
      color: #f4a917;
      padding: 0.34rem 0.72rem;
      min-width: 46px;
      justify-content: center;

      .k-menu-btn__symbol {
        font-size: 1.55rem;
        line-height: 1;
        font-weight: 400;
      }
    }
  }

  .k-overlay--studio {
    background: #0d0d0d;
    color: #f4a917;

    .k-overlay__wrap {
      justify-content: space-between;
    }

    .k-overlay__nav {
      margin-block: auto;
      gap: 0.85rem;
    }

    .k-overlay__link {
      border-bottom: 2px solid rgba(244, 169, 23, 0.25);
      padding: 1.35rem 0.4rem;
    }

    .k-overlay__title {
      font-size: clamp(2.5rem, 8.2vw, 6.8rem);
      color: #fbf9f4;
    }

    .k-overlay__link:hover .k-overlay__title {
      color: #f4a917;
    }

    .k-overlay__close {
      background: #f4a917;
      color: #0d0d0d;
      font-size: 1.45rem;
      padding: 0.2rem 0.85rem;
    }
  }
</style>
