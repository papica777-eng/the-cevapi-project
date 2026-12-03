<script lang="ts">
  import {
    BUSINESS,
    MENU_ADDONS,
    MENU_ITEMS,
    type MenuItem,
  } from '../data/business';
  import {
    fallbackEngine,
    formatAud,
    loadCevapiWasm,
    type CevapiWasmExports,
  } from '../lib/wasmEngine';

  interface Props {
    baseUrl: string;
  }

  interface CartLine {
    key: string;
    itemId: string;
    name: string;
    unitCents: number;
    addonsCents: number;
    addonNames: string[];
    qty: number;
    prepWeight: number;
  }

  let { baseUrl }: Props = $props();

  const normalizedBase = $derived((baseUrl || '/').replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  const CATEGORIES = ['All', 'Signature Grill', 'Share Packs', 'Sides & Relishes', 'Drinks & Coffee'] as const;
  const DIETARY_FILTERS = ['All Dietary', 'Vegetarian', 'Spicy', 'House-Made'] as const;

  let activeCategory = $state<string>('All');
  let activeDietary = $state<string>('All Dietary');
  let searchQuery = $state<string>('');
  let engine = $state<CevapiWasmExports>(fallbackEngine);
  let cart = $state<CartLine[]>([]);
  let isCartOpen = $state(false);
  let activeModalItem = $state<MenuItem | null>(null);
  let modalQty = $state(1);
  let modalAddonIds = $state<string[]>([]);

  // Checkout state
  let customerName = $state('');
  let customerContact = $state('');
  let pickupDay = $state('Next Open Day (Queen Vic Market)');
  let pickupTime = $state('12:30 PM');
  let orderNotes = $state('');
  let formError = $state('');
  let submittedOrder = $state<{
    code: string;
    summary: string;
    totalAud: string;
    prepMins: number;
  } | null>(null);
  let copiedOrder = $state(false);

  $effect(() => {
    loadCevapiWasm().then((ex) => {
      engine = ex;
    });

    const onOpenCart = () => {
      isCartOpen = true;
    };

    const onQuickAdd = (ev: Event) => {
      const customEv = ev as CustomEvent<{ itemId?: string }>;
      const itemId = customEv.detail?.itemId;
      if (!itemId) return;
      const item = MENU_ITEMS.find((m) => m.id === itemId);
      if (!item) return;
      addToCart(item, 1, item.customizable ? ['soaked-somun'] : []);
      isCartOpen = true;
    };

    window.addEventListener('cevapi:open-cart', onOpenCart);
    window.addEventListener('cevapi:quick-add', onQuickAdd);
    return () => {
      window.removeEventListener('cevapi:open-cart', onOpenCart);
      window.removeEventListener('cevapi:quick-add', onQuickAdd);
    };
  });

  $effect(() => {
    const count = totalItems;
    window.dispatchEvent(new CustomEvent('cevapi:cart-count', { detail: { count } }));
  });

  const filteredItems = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (
        activeDietary !== 'All Dietary' &&
        !item.dietary.includes(activeDietary as MenuItem['dietary'][number])
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.balkanSubtitle} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  const featuredPhotoItems = $derived(filteredItems.filter((item) => Boolean(item.image)));
  const ledgerItems = $derived(filteredItems.filter((item) => !item.image));

  const totalItems = $derived(cart.reduce((acc, line) => acc + line.qty, 0));
  const prepItemLoad = $derived(
    cart.reduce((acc, line) => acc + line.qty * Math.max(1, line.prepWeight), 0)
  );

  const subtotalCents = $derived(
    cart.reduce(
      (acc, line) => acc + engine.calcLineTotalCents(line.unitCents, line.qty, line.addonsCents),
      0
    )
  );
  const discountCents = $derived(engine.calcComboDiscountCents(subtotalCents, totalItems));
  const netTotalCents = $derived(Math.max(0, subtotalCents - discountCents));
  const gstIncludedCents = $derived(engine.calcAuGstIncludedCents(netTotalCents));
  const estPrepMins = $derived(engine.estimatePrepMinutes(prepItemLoad, false));

  function openCustomizer(item: MenuItem) {
    if (!item.customizable) {
      addToCart(item, 1, []);
      return;
    }
    activeModalItem = item;
    modalQty = 1;
    modalAddonIds = ['soaked-somun'];
  }

  function closeCustomizer() {
    activeModalItem = null;
  }

  function toggleModalAddon(addonId: string) {
    if (modalAddonIds.includes(addonId)) {
      modalAddonIds = modalAddonIds.filter((id) => id !== addonId);
    } else {
      modalAddonIds = [...modalAddonIds, addonId];
    }
  }

  function confirmModalAdd() {
    if (!activeModalItem) return;
    addToCart(activeModalItem, modalQty, modalAddonIds);
    activeModalItem = null;
  }

  function addToCart(item: MenuItem, qty: number, addonIds: string[]) {
    const selectedAddons = MENU_ADDONS.filter((a) => addonIds.includes(a.id));
    const addonsCents = selectedAddons.reduce((s, a) => s + a.priceCents, 0);
    const addonNames = selectedAddons.map((a) => a.name);
    const sortedIds = [...addonIds].sort().join(',');
    const key = `${item.id}::${sortedIds}`;

    const existing = cart.find((c) => c.key === key);
    if (existing) {
      cart = cart.map((c) => (c.key === key ? { ...c, qty: c.qty + qty } : c));
    } else {
      cart = [
        ...cart,
        {
          key,
          itemId: item.id,
          name: item.name,
          unitCents: item.priceCents,
          addonsCents,
          addonNames,
          qty,
          prepWeight: item.prepWeight,
        },
      ];
    }
    submittedOrder = null;
  }

  function updateQty(key: string, delta: number) {
    cart = cart
      .map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c))
      .filter((c) => c.qty > 0);
    submittedOrder = null;
  }

  function submitOrder(e: Event) {
    e.preventDefault();
    formError = '';

    const cleanName = customerName.trim();
    const cleanContact = customerContact.trim();
    if (cart.length === 0) {
      formError = 'Add at least one item before placing a pickup order.';
      return;
    }
    if (cleanName.length < 2) {
      formError = 'Please enter your full name for the grill docket.';
      return;
    }
    if (cleanContact.length < 6) {
      formError = 'Please enter an Australian mobile number or valid email.';
      return;
    }

    const codeNum = Math.floor(100000 + Math.random() * 899999);
    const code = `TCP-${codeNum}`;
    const lines = cart
      .map((l) => {
        const lineTotal = formatAud(engine.calcLineTotalCents(l.unitCents, l.qty, l.addonsCents));
        const modText = l.addonNames.length ? ` [${l.addonNames.join(', ')}]` : '';
        return `${l.qty}x ${l.name}${modText} — ${lineTotal}`;
      })
      .join('\n');

    const summary = [
      `PICKUP ORDER DOCKET: ${code}`,
      `Venue: ${BUSINESS.name} (${BUSINESS.address})`,
      `Customer: ${cleanName} (${cleanContact})`,
      `Requested Pickup: ${pickupDay} @ ${pickupTime}`,
      ``,
      `ITEMS:`,
      lines,
      ``,
      `Subtotal: ${formatAud(subtotalCents)}`,
      discountCents > 0 ? `Bundle Savings: -${formatAud(discountCents)}` : '',
      `GST Included (10%): ${formatAud(gstIncludedCents)}`,
      `TOTAL DUE AT COUNTER: ${formatAud(netTotalCents)}`,
      `Est. Charcoal Prep Time: ~${estPrepMins} mins`,
      orderNotes.trim() ? `Notes: ${orderNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    submittedOrder = {
      code,
      summary,
      totalAud: formatAud(netTotalCents),
      prepMins: estPrepMins,
    };
  }

  function expressPay(method: 'Apple Pay' | 'Google Pay') {
    formError = '';
    if (cart.length === 0) {
      formError = 'Add at least one item before checking out.';
      return;
    }
    const cleanName = customerName.trim() || `${method} Guest`;
    const cleanContact = customerContact.trim() || 'Express Mobile Wallet';
    const codeNum = Math.floor(100000 + Math.random() * 899999);
    const code = `TCP-EXP-${codeNum}`;
    const lines = cart
      .map((l) => {
        const lineTotal = formatAud(engine.calcLineTotalCents(l.unitCents, l.qty, l.addonsCents));
        const modText = l.addonNames.length ? ` [${l.addonNames.join(', ')}]` : '';
        return `${l.qty}x ${l.name}${modText} — ${lineTotal}`;
      })
      .join('\n');

    const summary = [
      `EXPRESS PICKUP PASS (${method.toUpperCase()}): ${code}`,
      `Venue: ${BUSINESS.name} (${BUSINESS.address})`,
      `Guest: ${cleanName} (${cleanContact})`,
      `Skip-the-Queue Pickup: ${pickupDay} @ ${pickupTime}`,
      ``,
      `ITEMS:`,
      lines,
      ``,
      `Subtotal: ${formatAud(subtotalCents)}`,
      discountCents > 0 ? `Bundle Savings: -${formatAud(discountCents)}` : '',
      `GST Included (10%): ${formatAud(gstIncludedCents)}`,
      `EXPRESS TOTAL (${method}): ${formatAud(netTotalCents)}`,
      `Est. Charcoal Prep Time: ~${estPrepMins} mins`,
      orderNotes.trim() ? `Notes: ${orderNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    submittedOrder = {
      code,
      summary,
      totalAud: formatAud(netTotalCents),
      prepMins: estPrepMins,
    };
  }

  function copySummary() {
    if (!submittedOrder) return;
    navigator.clipboard?.writeText(submittedOrder.summary).then(() => {
      copiedOrder = true;
      window.setTimeout(() => {
        copiedOrder = false;
      }, 1800);
    });
  }

  const mailtoOrderHref = $derived(
    submittedOrder
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(
          `Pickup Order ${submittedOrder.code} — ${customerName.trim()}`
        )}&body=${encodeURIComponent(submittedOrder.summary)}`
      : '#'
  );
</script>

<div class="menu-shell">
  <div class="menu-toolbar">
    <div class="menu-tabs" role="tablist" aria-label="Menu categories">
      {#each CATEGORIES as cat}
        <button
          type="button"
          class="filter-pill"
          class:is-active={activeCategory === cat}
          onclick={() => (activeCategory = cat)}
        >
          {cat}
        </button>
      {/each}
    </div>

    <div class="menu-subcontrols">
      <div class="dietary-row">
        {#each DIETARY_FILTERS as df}
          <button
            type="button"
            class="chip-btn"
            class:is-active={activeDietary === df}
            onclick={() => (activeDietary = df)}
          >
            {df}
          </button>
        {/each}
      </div>

      <label class="search-box">
        <span class="sr-only">Search menu</span>
        <input
          type="search"
          bind:value={searchQuery}
          placeholder="Search ćevapi, somun, ajvar..."
        />
      </label>
    </div>
  </div>

  {#if featuredPhotoItems.length > 0}
    <div class="menu-tier-head">
      <span class="mono">SIGNATURE SPECIALTIES · CHARCOAL &amp; WOOD-FIRED</span>
      <h3>Featured From the Grill</h3>
    </div>

    <div class="menu-grid">
      {#each featuredPhotoItems as item (item.id)}
        <article class="menu-card" data-category={item.category}>
          {#if item.image}
            <div class="menu-card__img">
              <img src={asset(item.image)} alt={item.name} loading="lazy" />
              {#if item.badges.length > 0}
                <span class="menu-card__corner-tag">{item.badges[0]}</span>
              {/if}
            </div>
          {/if}

          <div class="menu-card__body">
            <div class="menu-card__top">
              <div>
                <span class="menu-card__cat mono">{item.balkanSubtitle}</span>
                <h3>{item.name}</h3>
              </div>
              <span class="price-tag mono">{formatAud(item.priceCents)}</span>
            </div>

            <p class="menu-card__desc">{item.description}</p>

            {#if item.badges.length > 0}
              <div class="badge-row">
                {#each item.badges as b}
                  <span class="dish-badge">{b}</span>
                {/each}
              </div>
            {/if}

            <div class="menu-card__actions">
              <button
                type="button"
                class="btn btn--primary btn--sm add-btn"
                onclick={() => addToCart(item, 1, item.customizable ? ['soaked-somun'] : [])}
              >
                + ADD
              </button>
              {#if item.customizable}
                <button
                  type="button"
                  class="btn btn--ghost btn--sm"
                  onclick={() => openCustomizer(item)}
                >
                  Customise
                </button>
              {/if}
            </div>
          </div>
        </article>
      {/each}
    </div>
  {/if}

  {#if ledgerItems.length > 0}
    <div class="menu-ledger">
      <div class="menu-tier-head">
        <span class="mono">COUNTER CLASSICS · SIDES, RELISHES &amp; BALKAN DRINKS</span>
        <h3>Full Restaurant Menu List</h3>
      </div>

      <div class="menu-ledger__grid">
        {#each ledgerItems as item (item.id)}
          <article class="ledger-row" data-category={item.category}>
            <div class="ledger-row__main">
              <div class="ledger-row__line">
                <h4>{item.name}</h4>
                <span class="ledger-row__dots" aria-hidden="true"></span>
                <span class="price-tag mono">{formatAud(item.priceCents)}</span>
              </div>
              <span class="menu-card__cat mono">{item.balkanSubtitle}</span>
              <p class="ledger-row__desc">{item.description}</p>
            </div>
            <div class="ledger-row__cta">
              <button
                type="button"
                class={item.customizable ? 'btn btn--primary btn--sm' : 'btn btn--ghost btn--sm'}
                onclick={() => openCustomizer(item)}
              >
                {item.customizable ? 'Customise +' : '+ Add'}
              </button>
            </div>
          </article>
        {/each}
      </div>
    </div>
  {/if}

  {#if filteredItems.length === 0}
    <div class="empty-state">
      <p>No dishes match that filter. Reset filters to view the full grill menu.</p>
      <button
        type="button"
        class="btn btn--ghost btn--sm"
        onclick={() => {
          activeCategory = 'All';
          activeDietary = 'All Dietary';
          searchQuery = '';
        }}
      >
        Reset Menu Filters
      </button>
    </div>
  {/if}
</div>

{#if totalItems > 0}
  <div class="floating-cart-bar">
    <div class="container floating-cart-bar__inner">
      <div class="cart-summary-left">
        <span class="count-badge mono">{totalItems}</span>
        <div>
          <strong>{formatAud(netTotalCents)}</strong>
          <span class="mono sub-note">
            {#if discountCents > 0}
              Includes -{formatAud(discountCents)} bundle ·
            {/if}
            ~{estPrepMins}m grill prep · Fresh on Charcoal
          </span>
        </div>
      </div>

      <div class="cart-bar-actions">
        <button type="button" class="btn btn--primary btn--sm" onclick={() => (isCartOpen = true)}>
          Review Pickup Order &rarr;
        </button>
      </div>
    </div>
  </div>
{/if}

{#if activeModalItem}
  <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-labelledby="customizer-title">
    <div class="modal-sheet">
      <div class="modal-sheet__head">
        <div>
          <span class="mono kicker-sm">{activeModalItem.balkanSubtitle}</span>
          <h3 id="customizer-title">{activeModalItem.name}</h3>
        </div>
        <button type="button" class="close-x" aria-label="Close customiser" onclick={closeCustomizer}>
          &times;
        </button>
      </div>

      <p class="modal-desc">{activeModalItem.description}</p>

      <div class="addon-group">
        <h4>Sarajevo Grill Add-ons &amp; Somun Prep</h4>
        {#each MENU_ADDONS as addon}
          <label class="addon-row">
            <input
              type="checkbox"
              checked={modalAddonIds.includes(addon.id)}
              onchange={() => toggleModalAddon(addon.id)}
            />
            <span>{addon.name}</span>
            <strong class="mono">
              {addon.priceCents === 0 ? 'Complimentary' : `+${formatAud(addon.priceCents)}`}
            </strong>
          </label>
        {/each}
      </div>

      <div class="modal-sheet__foot">
        <div class="qty-stepper">
          <button type="button" aria-label="Decrease quantity" onclick={() => (modalQty = Math.max(1, modalQty - 1))}>
            −
          </button>
          <span class="mono">{modalQty}</span>
          <button type="button" aria-label="Increase quantity" onclick={() => (modalQty += 1)}>
            +
          </button>
        </div>

        <button type="button" class="btn btn--primary" onclick={confirmModalAdd}>
          Add to Pickup · {formatAud(
            engine.calcLineTotalCents(
              activeModalItem.priceCents,
              modalQty,
              MENU_ADDONS.filter((a) => modalAddonIds.includes(a.id)).reduce(
                (s, a) => s + a.priceCents,
                0
              )
            )
          )}
        </button>
      </div>
    </div>
  </div>
{/if}

{#if isCartOpen}
  <div class="overlay-backdrop drawer-host" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
    <aside class="cart-drawer" data-wasm-active={engine.isWasmActive ? 'true' : 'false'}>
      <div class="cart-drawer__head">
        <div>
          <span class="mono kicker-sm">
            Queen Vic Market · Express Click &amp; Collect
          </span>
          <h3 id="drawer-title">Your Pickup Order</h3>
        </div>
        <button type="button" class="close-x" aria-label="Close drawer" onclick={() => (isCartOpen = false)}>
          &times;
        </button>
      </div>

      <div class="cart-drawer__body">
        {#if cart.length === 0}
          <p class="empty-drawer">Your grill tray is empty.</p>
        {:else}
          <ul class="cart-lines">
            {#each cart as line (line.key)}
              <li class="cart-line">
                <div class="cart-line__info">
                  <strong>{line.name}</strong>
                  {#if line.addonNames.length > 0}
                    <small>{line.addonNames.join(' · ')}</small>
                  {/if}
                  <span class="mono line-price">
                    {formatAud(engine.calcLineTotalCents(line.unitCents, line.qty, line.addonsCents))}
                  </span>
                </div>
                <div class="qty-stepper small">
                  <button type="button" onclick={() => updateQty(line.key, -1)}>−</button>
                  <span class="mono">{line.qty}</span>
                  <button type="button" onclick={() => updateQty(line.key, 1)}>+</button>
                </div>
              </li>
            {/each}
          </ul>

          <div class="totals-box">
            <div>
              <span>Subtotal ({totalItems} items)</span>
              <span class="mono">{formatAud(subtotalCents)}</span>
            </div>
            {#if discountCents > 0}
              <div class="discount-line">
                <span>Bundle Savings ({totalItems >= 8 ? '10%' : '5%'})</span>
                <span class="mono">−{formatAud(discountCents)}</span>
              </div>
            {:else}
              <div class="hint-line">
                <span>Add {Math.max(1, 4 - totalItems)} more item(s) for 5% bundle savings</span>
              </div>
            {/if}
            <div>
              <span>Australian GST (10% included)</span>
              <span class="mono">{formatAud(gstIncludedCents)}</span>
            </div>
            <div>
              <span>Estimated Grill Time</span>
              <span class="mono">~{estPrepMins} mins</span>
            </div>
            <div class="grand-total">
              <strong>Total Due at Counter</strong>
              <strong class="mono">{formatAud(netTotalCents)}</strong>
            </div>
          </div>

          {#if submittedOrder}
            <div class="ticket-confirmed">
              <div class="ticket-head">
                <span class="mono">GRILL DOCKET READY</span>
                <strong>{submittedOrder.code}</strong>
              </div>
              <p>
                Show or send this docket for pickup at <strong>15 Dhanga Djeembana Walk</strong>.
                Payment collected at the counter on arrival (Total: {submittedOrder.totalAud}).
              </p>
              <pre>{submittedOrder.summary}</pre>
              <div class="ticket-actions">
                <a href={mailtoOrderHref} class="btn btn--primary btn--sm">
                  Email Docket to Kitchen
                </a>
                <button type="button" class="btn btn--ghost btn--sm" onclick={copySummary}>
                  {copiedOrder ? 'Copied!' : 'Copy Summary'}
                </button>
              </div>
            </div>
          {:else}
            <div class="express-pay-box">
              <span class="mono" style="font-size:0.7rem;color:#d4af37;letter-spacing:0.08em;text-transform:uppercase;">
                Skip the Queue · 1-Tap Express Pickup
              </span>
              <div class="express-pay-grid">
                <button type="button" class="btn-wallet btn-wallet--apple" onclick={() => expressPay('Apple Pay')}>
                  Apple Pay · {formatAud(netTotalCents)}
                </button>
                <button type="button" class="btn-wallet btn-wallet--google" onclick={() => expressPay('Google Pay')}>
                  Google Pay · {formatAud(netTotalCents)}
                </button>
              </div>
              <small style="font-size:0.74rem;color:#9ba0ae;">
                Stripe / Apple Pay / Google Pay ready · Instant priority pickup pass
              </small>
            </div>

            <form class="checkout-form" onsubmit={submitOrder}>
              <h4>Or Pay at Counter · Pickup Details</h4>
              <label>
                <span>Full Name *</span>
                <input type="text" bind:value={customerName} required placeholder="e.g. Marko Horvat" />
              </label>
              <label>
                <span>AU Mobile or Email *</span>
                <input type="text" bind:value={customerContact} required placeholder="04XX XXX XXX or email" />
              </label>
              <div class="two-col">
                <label>
                  <span>Market Day</span>
                  <select bind:value={pickupDay}>
                    <option>Next Open Day (Queen Vic Market)</option>
                    <option>Tuesday (7am – 4pm)</option>
                    <option>Thursday (7am – 4pm)</option>
                    <option>Friday (7am – 4pm)</option>
                    <option>Saturday (7am – 8pm)</option>
                    <option>Sunday (10am – 4pm)</option>
                  </select>
                </label>
                <label>
                  <span>Target Time</span>
                  <select bind:value={pickupTime}>
                    <option>08:30 AM</option>
                    <option>10:30 AM</option>
                    <option>12:30 PM</option>
                    <option>02:00 PM</option>
                    <option>03:30 PM</option>
                    <option>06:30 PM (Sat Only)</option>
                  </select>
                </label>
              </div>
              <label>
                <span>Grill Notes / Onions / Allergies</span>
                <input type="text" bind:value={orderNotes} placeholder="No raw onions, extra chilli..." />
              </label>

              {#if formError}
                <p class="form-err">{formError}</p>
              {/if}

              <button type="submit" class="btn btn--primary full-w">
                Generate Pickup Docket · {formatAud(netTotalCents)}
              </button>
              <a
                href={BUSINESS.uberEatsUrl}
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--ghost btn--sm full-w"
              >
                Or Order Delivery via Uber Eats &nearr;
              </a>
            </form>
          {/if}
        {/if}
      </div>
    </aside>
  </div>
{/if}

<style lang="scss">
  .menu-toolbar {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .menu-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .filter-pill {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 999px;
    padding: 0.5rem 1.1rem;
    font-size: 0.86rem;
    font-weight: 700;
    color: #d9cdb8;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      border-color: #d4af37;
      color: #f4ebdd;
    }

    &.is-active {
      background: linear-gradient(135deg, #d4af37 0%, #e5c158 100%);
      border-color: #d4af37;
      color: #0a0a0a;
    }
  }

  .menu-subcontrols {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
  }

  .dietary-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .chip-btn {
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.09);
    border-radius: 8px;
    padding: 0.34rem 0.72rem;
    font-size: 0.76rem;
    font-weight: 600;
    color: #d9cdb8;
    cursor: pointer;

    &.is-active {
      background: rgba(212, 175, 55, 0.18);
      border-color: #d4af37;
      color: #e5c158;
    }
  }

  .search-box input {
    background: #111111;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    padding: 0.45rem 1rem;
    min-width: 240px;
    font-size: 0.86rem;
    color: #f4ebdd;
  }

  .menu-tier-head {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0.4rem 0 1.15rem;

    .mono {
      font-size: 0.72rem;
      letter-spacing: 0.14em;
      color: #d4af37;
    }

    h3 {
      font-size: 1.55rem;
      color: #f4ebdd;
    }
  }

  .menu-grid {
    display: grid;
    gap: 1.25rem;
    grid-template-columns: 1fr;

    @media (min-width: 640px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (min-width: 1024px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .menu-ledger {
    margin-top: 2.75rem;
    padding: 1.75rem;
    background: linear-gradient(180deg, rgba(22, 22, 22, 0.96), rgba(17, 17, 17, 0.99));
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;

    &__grid {
      display: grid;
      gap: 1.15rem 2.25rem;
      grid-template-columns: 1fr;

      @media (min-width: 860px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }

  .ledger-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);

    &__main {
      flex: 1;
      min-width: 0;
    }

    &__line {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;

      h4 {
        font-size: 1.12rem;
        color: #f4ebdd;
        white-space: nowrap;
      }
    }

    &__dots {
      flex: 1;
      border-bottom: 1px dotted rgba(212, 175, 55, 0.35);
      transform: translateY(-4px);
      min-width: 16px;
    }

    &__desc {
      margin: 0.32rem 0 0;
      font-size: 0.84rem;
      color: #d9cdb8;
      line-height: 1.5;
    }

    &__cta {
      flex-shrink: 0;
      padding-top: 0.15rem;
    }
  }

  .menu-card {
    background: linear-gradient(180deg, #161616 0%, #111111 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.22s ease;

    &:hover {
      border-color: rgba(212, 175, 55, 0.55);
      transform: translateY(-3px);
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
    }

    &__img {
      position: relative;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    &__corner-tag {
      position: absolute;
      top: 0.75rem;
      left: 0.75rem;
      padding: 0.24rem 0.65rem;
      border-radius: 999px;
      background: rgba(10, 10, 10, 0.84);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(212, 175, 55, 0.44);
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #e5c158;
    }

    &__body {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 0.65rem;
    }

    &__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;

      h3 {
        font-size: 1.32rem;
        margin-top: 0.18rem;
        color: #f4ebdd;
      }
    }

    &__cat {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #d4af37;
    }

    &__desc {
      margin: 0;
      font-size: 0.89rem;
      color: #d9cdb8;
      flex: 1;
    }

    &__actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.4rem;
    }
  }

  .price-tag {
    font-size: 1.02rem;
    font-weight: 700;
    color: #e5c158;
    white-space: nowrap;
  }

  .badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .dish-badge {
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.16rem 0.55rem;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.06);
    color: #f4ebdd;
  }

  .add-btn {
    flex: 1;
  }

  .full-w {
    width: 100%;
  }

  .empty-state {
    grid-column: 1 / -1;
    padding: 2.5rem;
    text-align: center;
    background: #111111;
    border: 1px dashed rgba(255, 255, 255, 0.16);
    border-radius: 16px;
  }

  .floating-cart-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 55;
    background: rgba(10, 10, 10, 0.95);
    backdrop-filter: blur(12px);
    border-top: 1px solid rgba(212, 175, 55, 0.42);
    padding: 0.75rem 0;
    box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.55);

    &__inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
  }

  .cart-summary-left {
    display: flex;
    align-items: center;
    gap: 0.85rem;

    strong {
      display: block;
      font-size: 1.08rem;
      color: #e5c158;
    }

    .sub-note {
      font-size: 0.72rem;
      color: #d9cdb8;
    }
  }

  .count-badge {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: linear-gradient(135deg, #d4af37 0%, #e5c158 100%);
    color: #0a0a0a;
    font-weight: 800;
    display: grid;
    place-items: center;
  }

  .overlay-backdrop {
    position: fixed;
    inset: 0;
    z-index: 95;
    background: rgba(10, 10, 10, 0.82);
    backdrop-filter: blur(6px);
    display: grid;
    place-items: center;
    padding: 1rem;

    &.drawer-host {
      place-items: stretch end;
      padding: 0;
    }
  }

  .modal-sheet,
  .cart-drawer {
    background: #111111;
    border: 1px solid rgba(212, 175, 55, 0.35);
    color: #f4ebdd;
    display: flex;
    flex-direction: column;
  }

  .modal-sheet {
    width: min(100%, 500px);
    border-radius: 20px;
    padding: 1.5rem;
    max-height: 90vh;
    overflow-y: auto;

    &__head,
    &__foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
  }

  .cart-drawer {
    width: min(100%, 460px);
    height: 100vh;
    border-radius: 0;
    border-left: 1px solid rgba(212, 175, 55, 0.35);

    &__head {
      padding: 1.25rem 1.4rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    &__body {
      padding: 1.25rem 1.4rem 2.2rem;
      overflow-y: auto;
      overflow-x: hidden;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
  }

  .kicker-sm {
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #d4af37;
    display: block;
    margin-bottom: 0.2rem;
  }

  .close-x {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.14);
    color: #f4ebdd;
    border-radius: 999px;
    width: 34px;
    height: 34px;
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }

  .modal-desc {
    color: #d9cdb8;
    font-size: 0.92rem;
    margin: 0.75rem 0 1.1rem;
  }

  .addon-group {
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding-top: 0.9rem;
    margin-bottom: 1.25rem;

    h4 {
      font-family: 'Inter', sans-serif;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #d4af37;
      margin-bottom: 0.65rem;
    }
  }

  .addon-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    font-size: 0.9rem;
    cursor: pointer;

    strong {
      font-size: 0.8rem;
      color: #d9cdb8;
    }
  }

  .qty-stepper {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    background: #0a0a0a;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 999px;
    padding: 0.25rem 0.5rem;

    button {
      background: transparent;
      border: 0;
      width: 28px;
      height: 28px;
      font-weight: 800;
      cursor: pointer;
      color: #e5c158;
    }
  }

  .cart-lines {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .cart-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);

    &__info {
      display: flex;
      flex-direction: column;
      small {
        font-size: 0.76rem;
        color: #d9cdb8;
      }
    }
  }

  .line-price {
    font-size: 0.84rem;
    color: #e5c158;
    margin-top: 0.15rem;
  }

  .totals-box {
    background: #161616;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    font-size: 0.86rem;

    > div {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .discount-line {
      color: #6ee787;
    }
    .hint-line {
      color: #d4af37;
      font-size: 0.78rem;
    }
    .grand-total {
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      padding-top: 0.55rem;
      margin-top: 0.2rem;
      font-size: 1.02rem;
      color: #e5c158;
    }
  }

  .checkout-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    h4 {
      font-family: 'Inter', sans-serif;
      font-size: 0.92rem;
      color: #f4ebdd;
      margin: 0;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.78rem;
      color: #d9cdb8;
      min-width: 0;
    }

    input,
    select {
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      padding: 0.55rem 0.75rem;
      color: #f4ebdd;
      min-width: 0;
      width: 100%;
    }

    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
    }
  }

  .form-err {
    margin: 0;
    font-size: 0.82rem;
    color: #ff7a6b;
  }

  .ticket-confirmed {
    background: rgba(73, 135, 85, 0.16);
    border: 1px solid #498755;
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;

    .ticket-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #8ce99a;
    }

    p {
      margin: 0;
      font-size: 0.84rem;
      color: #f4ebdd;
    }

    pre {
      margin: 0;
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 0.75rem;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.72rem;
      white-space: pre-wrap;
      color: #d9cdb8;
    }

    .ticket-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  }

  .express-pay-box {
    background: rgba(212, 175, 55, 0.08);
    border: 1px solid rgba(212, 175, 55, 0.35);
    border-radius: 12px;
    padding: 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    margin-bottom: 1rem;
  }

  .express-pay-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }

  .btn-wallet {
    border: none;
    border-radius: 9px;
    padding: 0.68rem 0.75rem;
    font-weight: 700;
    font-size: 0.84rem;
    cursor: pointer;
    transition: transform 0.14s ease, opacity 0.14s ease;

    &:hover {
      transform: translateY(-1px);
      opacity: 0.94;
    }

    &--apple {
      background: #000000;
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    &--google {
      background: #f4ebdd;
      color: #0a0a0a;
    }
  }

  @media (max-width: 959px) {
    .floating-cart-bar {
      bottom: 62px;
    }
  }
</style>
