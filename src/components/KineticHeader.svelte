<script lang="ts">
  import { siteMode, initSiteMode, setSiteMode } from '../lib/siteMode.svelte';
  import YugoWordmark from './YugoWordmark.svelte';

  let menuOpen = $state(false);
  let bagCount = $state(0);
  let morphIdx = $state(0);

  const isClassic = $derived(siteMode.current === 'option1');
  const isCalmLogo = $derived(
    siteMode.current === 'option1' ||
      siteMode.current === 'option4' ||
      siteMode.current === 'option5' ||
      siteMode.current === 'option6'
  );

  $effect(() => {
    initSiteMode();
  });

  const MENU_ITEMS = [
    { num: '01 /', label: 'NOSTALGIA', href: '#nostalgia' },
    { num: '02 /', label: 'THE ĆEVAPI', href: '#the-cevapi' },
    { num: '03 /', label: 'WHOLESALE / RETAIL', href: '#retail' },
  ] as const;

  const MORPH_FRAMES = [
    { kind: 'yugo', label: 'thecevapiproject' },
    { kind: 'syne', label: 'THE ĆEVAPI' },
    { kind: 'k67', label: 'K67 · 1967' },
    { kind: 'mono', label: '★ 1964 ★' },
    { kind: 'origigi', label: 'ORIGIGI' },
    { kind: 'serif', label: 'ćevapiproject' },
  ] as const;

  $effect(() => {
    const onBagCount = (e: Event) => {
      const detail = (e as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === 'number') {
        bagCount = detail.count;
      }
    };
    window.addEventListener('cevapi:bag-count', onBagCount);
    window.dispatchEvent(new CustomEvent('cevapi:request-bag-count'));
    return () => window.removeEventListener('cevapi:bag-count', onBagCount);
  });

  $effect(() => {
    if (isCalmLogo) {
      morphIdx = 0;
      return;
    }
    const id = window.setInterval(() => {
      morphIdx = (morphIdx + 1) % MORPH_FRAMES.length;
    }, 1800);
    return () => window.clearInterval(id);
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
    <a href={isClassic ? '#top' : '#nostalgia'} class="k-logo" aria-label="thecevapiproject — Home">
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
        {:else if morphIdx === 1}
          <svg viewBox="0 0 215 42" class="k-morph-svg" aria-label="thecevapiproject">
            <text x="107.5" y="30" text-anchor="middle" fill="#ee4b2b" font-family="Syne, sans-serif" font-weight="800" font-size="23" letter-spacing="-0.8">THE ĆEVAPI</text>
          </svg>
        {:else if morphIdx === 2}
          <svg viewBox="0 0 215 42" class="k-morph-svg" aria-label="thecevapiproject">
            <rect x="8" y="4" width="34" height="34" rx="7" fill="#ee4b2b" stroke="currentColor" stroke-width="3" />
            <rect x="14" y="10" width="22" height="14" rx="3" fill="#f4a917" stroke="currentColor" stroke-width="2" />
            <text x="52" y="29" fill="currentColor" font-family="Syne, sans-serif" font-weight="800" font-size="22">K67 · 64</text>
          </svg>
        {:else if morphIdx === 3}
          <svg viewBox="0 0 215 42" class="k-morph-svg" aria-label="thecevapiproject">
            <rect x="4" y="4" width="207" height="34" fill="#5e0f1d" />
            <text x="107.5" y="27" text-anchor="middle" fill="#f4a917" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="20" letter-spacing="3">★ 1964 ★</text>
          </svg>
        {:else if morphIdx === 4}
          <svg viewBox="0 0 215 42" class="k-morph-svg" aria-label="thecevapiproject">
            <polygon points="24,4 42,36 6,36" fill="#f4a917" stroke="currentColor" stroke-width="3" />
            <text x="52" y="29" fill="currentColor" font-family="Syne, sans-serif" font-weight="800" font-size="22">ORIGIGI</text>
          </svg>
        {:else}
          <svg viewBox="0 0 215 42" class="k-morph-svg" aria-label="thecevapiproject">
            <text x="107.5" y="29" text-anchor="middle" fill="#0d0d0d" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="23">ćevapiproject</text>
          </svg>
        {/if}
      </div>
    </a>

    <div class="k-header__actions">
      <div class="k-mode-switch" role="group" aria-label="Design Variant">
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option1'}
          data-mode-btn="option1"
          aria-pressed={siteMode.current === 'option1'}
          onclick={() => setSiteMode('option1')}
          title="Version 1: Classic Burgundy & Falling Tetra Paks"
        >
          01
        </button>
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option2'}
          data-mode-btn="option2"
          aria-pressed={siteMode.current === 'option2'}
          onclick={() => setSiteMode('option2')}
          title="Version 2: Open-Space Antigravity Float"
        >
          02
        </button>
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option3'}
          data-mode-btn="option3"
          aria-pressed={siteMode.current === 'option3'}
          onclick={() => setSiteMode('option3')}
          title="Version 3: Still-Life Sculpture Drop"
        >
          03
        </button>
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option4'}
          data-mode-btn="option4"
          aria-pressed={siteMode.current === 'option4'}
          onclick={() => setSiteMode('option4')}
          title="Version 4: Museum Gallery Flat-Lay"
        >
          04
        </button>
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option5'}
          data-mode-btn="option5"
          aria-pressed={siteMode.current === 'option5'}
          onclick={() => setSiteMode('option5')}
          title="Version 5: 1970s Print-Vintage Gallery"
        >
          05
        </button>
        <button
          type="button"
          class="k-mode-btn"
          class:is-active={siteMode.current === 'option6'}
          data-mode-btn="option6"
          aria-pressed={siteMode.current === 'option6'}
          onclick={() => setSiteMode('option6')}
          title="Version 6: 1976 K67 & Fićo Archival Poster"
        >
          06
        </button>
      </div>

      <button
        type="button"
        class="k-bag-btn"
        onclick={openRetailBag}
        aria-label={`Open Wholesale and Retail bag (${bagCount} items)`}
      >
        <svg viewBox="0 0 24 24" class="k-bag-btn__icon" aria-hidden="true">
          <path
            d="M6 7h12l1 13H5L6 7zm3 0a3 3 0 0 1 6 0"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="square"
          />
        </svg>
        <span class="k-bag-btn__count" id="headerBagCount">({bagCount})</span>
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
        <span class="k-menu-btn__symbol" aria-hidden="true">+</span>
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
        <div class="k-overlay__brand">
          <YugoWordmark maskId="drawer-yugo" color="#f4a917" label="thecevapiproject" />
        </div>
        <button type="button" class="k-overlay__close" onclick={closeMenu} aria-label="Close navigation menu">
          ×
        </button>
      </div>

      <nav class="k-overlay__nav" aria-label="Main sections">
        {#each MENU_ITEMS as item}
          <a href={item.href} class="k-overlay__link" onclick={closeMenu}>
            <span class="k-overlay__num">{item.num}</span>
            <span class="k-overlay__title">{item.label}</span>
          </a>
        {/each}
      </nav>
    </div>
  </div>
{/if}

<style lang="scss">
  .k-header {
    position: fixed;
    inset-inline: 0;
    top: 0;
    z-index: 60;
    padding: 0.9rem 0;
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
    background: #ffffff;
    box-shadow: 4px 4px 0 #0d0d0d;
    min-height: 46px;

    @media (max-width: 440px) {
      min-height: 40px;
    }
  }

  .k-mode-btn {
    appearance: none;
    border: 0;
    background: transparent;
    color: #0d0d0d;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    padding: 0 0.62rem;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.14s ease, color 0.14s ease;

    &:not(:last-child) {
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

    @media (max-width: 680px) {
      padding: 0 0.42rem;
      font-size: 0.68rem;

      &__full {
        display: none;
      }
      &__short {
        display: inline;
      }
    }

    @media (max-width: 480px) {
      padding: 0 0.24rem;
      font-size: 0.58rem;
      letter-spacing: 0.02em;
    }
  }

  :global(html[data-site-mode='option2']) .k-mode-btn.is-active,
  :global(html[data-site-mode='option3']) .k-mode-btn.is-active,
  :global(html[data-site-mode='option4']) .k-mode-btn.is-active {
    background: #141414;
    color: #faf6ee;
  }

  :global(html[data-site-mode='option5']) .k-mode-btn.is-active,
  :global(html[data-site-mode='option6']) .k-mode-btn.is-active {
    background: #2b1810;
    color: #f6f1e3;
  }

  :global(html[data-site-mode='option2']) .k-logo,
  :global(html[data-site-mode='option2']) .k-mode-switch,
  :global(html[data-site-mode='option2']) .k-bag-btn,
  :global(html[data-site-mode='option3']) .k-logo,
  :global(html[data-site-mode='option3']) .k-mode-switch,
  :global(html[data-site-mode='option3']) .k-bag-btn,
  :global(html[data-site-mode='option4']) .k-logo,
  :global(html[data-site-mode='option4']) .k-mode-switch,
  :global(html[data-site-mode='option4']) .k-bag-btn {
    border: 1px solid rgba(13, 13, 13, 0.16);
    box-shadow: none;
    background: rgba(250, 246, 238, 0.84);
    backdrop-filter: blur(10px);
  }

  :global(html[data-site-mode='option5']) .k-mode-switch,
  :global(html[data-site-mode='option5']) .k-bag-btn,
  :global(html[data-site-mode='option6']) .k-mode-switch,
  :global(html[data-site-mode='option6']) .k-bag-btn {
    border: 1px solid rgba(43, 24, 16, 0.2);
    box-shadow: none;
    background: rgba(246, 241, 227, 0.88);
    color: #2b1810;
    backdrop-filter: blur(10px);
  }

  :global(html[data-site-mode='option5']) .k-mode-btn,
  :global(html[data-site-mode='option6']) .k-mode-btn {
    color: #2b1810;
  }

  :global(html[data-site-mode='option5']) .k-mode-btn:hover:not(.is-active),
  :global(html[data-site-mode='option6']) .k-mode-btn:hover:not(.is-active) {
    background: #e5a93b;
    color: #2b1810;
  }

  :global(html[data-site-mode='option2']) .k-mode-btn:not(:last-child),
  :global(html[data-site-mode='option3']) .k-mode-btn:not(:last-child),
  :global(html[data-site-mode='option4']) .k-mode-btn:not(:last-child) {
    border-right: 1px solid rgba(13, 13, 13, 0.16);
  }

  :global(html[data-site-mode='option5']) .k-mode-btn:not(:last-child),
  :global(html[data-site-mode='option6']) .k-mode-btn:not(:last-child) {
    border-right: 1px solid rgba(43, 24, 16, 0.18);
  }

  :global(html[data-site-mode='option2']) .k-menu-btn,
  :global(html[data-site-mode='option3']) .k-menu-btn,
  :global(html[data-site-mode='option4']) .k-menu-btn {
    border: 1px solid rgba(13, 13, 13, 0.2);
    box-shadow: none;
    background: #141414;
    color: #faf6ee;
  }

  :global(html[data-site-mode='option5']) .k-menu-btn,
  :global(html[data-site-mode='option6']) .k-menu-btn {
    border: 1px solid rgba(43, 24, 16, 0.24);
    box-shadow: none;
    background: #2b1810;
    color: #f6f1e3;
  }

  :global(html[data-site-mode='option4']) .k-logo,
  :global(html[data-site-mode='option5']) .k-logo,
  :global(html[data-site-mode='option6']) .k-logo {
    border: 0;
    box-shadow: none;
    background: transparent;
    backdrop-filter: none;
    padding-left: 0;
  }

  :global(html[data-site-mode='option5']) .k-logo,
  :global(html[data-site-mode='option6']) .k-logo {
    color: #2b1810;
  }

  .k-logo {
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    background: #ffffff;
    color: #0d0d0d;
    border: 2px solid #0d0d0d;
    box-shadow: 4px 4px 0 #0d0d0d;
    padding: 0.28rem 0.75rem;
    min-height: 46px;
    min-width: 0;
    max-width: clamp(168px, 46vw, 260px);
    transition: transform 0.15s ease, background-color 0.15s ease, color 0.15s ease;

    &:hover {
      transform: translate(-1px, -1px);
      background: #f4a917;
      color: #0d0d0d;
    }

    @media (max-width: 480px) {
      max-width: 92px;
      padding: 0.18rem 0.15rem;
      min-height: 36px;
    }

    &__mark {
      width: clamp(150px, 38vw, 224px);
      display: block;

      @media (max-width: 480px) {
        width: 88px;
      }
    }

    &__morph {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 136px;

      @media (max-width: 440px) {
        min-width: 112px;
      }

      &--syne .k-morph-text {
        font-family: 'Syne', sans-serif;
        font-weight: 800;
        font-size: clamp(0.95rem, 2.3vw, 1.32rem);
        letter-spacing: -0.04em;
        color: #ee4b2b;
      }

      &--mono .k-morph-text {
        font-family: 'IBM Plex Mono', monospace;
        font-weight: 700;
        font-size: clamp(0.84rem, 1.9vw, 1.08rem);
        letter-spacing: 0.14em;
        background: #5e0f1d;
        color: #f4a917;
        padding: 0.12rem 0.45rem;
      }

      &--serif .k-morph-text {
        font-family: Georgia, serif;
        font-style: italic;
        font-weight: 700;
        font-size: clamp(0.98rem, 2.3vw, 1.28rem);
        color: #0d0d0d;
      }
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

  .k-bag-btn,
  .k-menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 700;
    border: 2px solid #0d0d0d;
    box-shadow: 4px 4px 0 #0d0d0d;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.2s ease;

    &:hover {
      transform: translate(-1px, -1px);
    }
  }

  .k-bag-btn {
    background: #ffffff;
    color: #0d0d0d;
    padding: 0.5rem 0.72rem;
    gap: 0.35rem;
    font-size: 0.84rem;
    min-height: 46px;

    @media (max-width: 440px) {
      min-height: 40px;
      padding: 0.4rem 0.56rem;
      font-size: 0.76rem;
    }

    &__icon {
      width: 18px;
      height: 18px;
      display: block;
    }
  }

  .k-menu-btn {
    background: #0d0d0d;
    color: #f4a917;
    width: 48px;
    height: 46px;

    @media (max-width: 440px) {
      width: 42px;
      height: 40px;
    }

    &__symbol {
      font-size: 1.75rem;
      line-height: 1;
      font-weight: 400;
      display: inline-block;
      transition: transform 0.22s ease;
    }

    &.is-open {
      background: #ee4b2b;
      color: #ffffff;

      .k-menu-btn__symbol {
        transform: rotate(45deg);
      }
    }

    &:hover:not(.is-open) {
      background: #f4a917;
      color: #0d0d0d;
    }
  }

  .k-overlay {
    position: fixed;
    inset: 0;
    z-index: 80;
    background: #0d0d0d;
    color: #f4a917;
    overflow-y: auto;
    display: flex;
    flex-direction: column;

    &__wrap {
      min-height: 100%;
      padding: 1.6rem 0 2.5rem;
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
      border-bottom: 2px solid rgba(244, 169, 23, 0.28);
    }

    &__brand {
      width: min(260px, 58vw);
    }

    &__close {
      background: #f4a917;
      color: #0d0d0d;
      border: 2px solid #f4a917;
      padding: 0.2rem 0.85rem;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 1.65rem;
      line-height: 1.1;
      cursor: pointer;

      &:hover {
        background: #ee4b2b;
        color: #ffffff;
        border-color: #ffffff;
      }
    }

    &__nav {
      margin-block: auto;
      display: grid;
      gap: 0.85rem;
    }

    &__link {
      display: grid;
      gap: 0.4rem;
      padding: 1.3rem 0.4rem;
      border-bottom: 2px solid rgba(244, 169, 23, 0.24);
      color: #fbf9f4;
      transition: padding-left 0.18s ease, color 0.18s ease;

      &:hover {
        padding-left: 1.1rem;
        color: #f4a917;
      }

      @media (min-width: 900px) {
        grid-template-columns: 76px 1fr;
        align-items: baseline;
      }
    }

    &__num {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.92rem;
      font-weight: 700;
      color: #ee4b2b;
    }

    &__title {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: clamp(2.4rem, 7.8vw, 6.4rem);
      line-height: 0.96;
      letter-spacing: -0.03em;
    }
  }
</style>
