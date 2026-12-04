<script lang="ts">
  import { BUSINESS, RETAIL_PRODUCTS, WHOLESALE_PACKS, type RetailProduct } from '../data/business';
  import {
    fallbackEngine,
    formatAud,
    loadCevapiWasm,
    type CevapiWasmExports,
  } from '../lib/wasmEngine';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let wasm = $state<CevapiWasmExports>(fallbackEngine);
  let activeTab = $state<'retail' | 'wholesale'>('retail');
  let activeCategory = $state<'All' | 'Pantry & Grill' | 'Merch'>('All');
  let bagOpen = $state(false);
  let franchiseExpanded = $state(false);

  // Retail Pre-Order Bag State (Packaged Pantry & Merch ONLY)
  let bagQty = $state<Record<string, number>>({
    'origigi-kajmak': 1,
    'smoked-ajvar': 1,
  });

  // Retail Customer Manifest Fields
  let custName = $state('');
  let custEmail = $state('');
  let fulfillment = $state<'Queen Vic Pickup (Jan)' | 'Melbourne Metro Cold Courier'>('Queen Vic Pickup (Jan)');
  let bagError = $state('');
  let bagRef = $state('');
  let bagSummary = $state('');
  let copiedBag = $state(false);

  // Wholesale Carton Estimator State
  let caseQty = $state<Record<string, number>>({
    'kajmak-case': 2,
    'ajvar-case': 0,
    'cevapi-carton': 1,
    'somun-crate': 0,
  });
  let tradeBiz = $state('');
  let tradeContact = $state('');
  let tradeEmail = $state('');
  let tradeVenueType = $state<'Deli / Independent Grocer' | 'Butcher / Providore' | 'Cafe / Restaurant' | 'Event / Festival Partner'>('Deli / Independent Grocer');
  let tradeNotes = $state('');
  let tradeError = $state('');
  let tradeRef = $state('');
  let tradeSummary = $state('');
  let copiedTrade = $state(false);

  // Franchise Me Baby / K67 Pop-Up Enquiry State
  let franName = $state('');
  let franCity = $state('Sydney, NSW');
  let franContact = $state('');
  let franNotes = $state('');
  let franError = $state('');
  let franRef = $state('');
  let franSummary = $state('');

  $effect(() => {
    loadCevapiWasm().then((ex) => {
      wasm = ex;
    });

    const onOpenBag = () => {
      bagOpen = true;
    };
    window.addEventListener('cevapi:open-bag', onOpenBag);
    return () => window.removeEventListener('cevapi:open-bag', onOpenBag);
  });

  const filteredProducts = $derived(
    activeCategory === 'All'
      ? RETAIL_PRODUCTS
      : RETAIL_PRODUCTS.filter((p) => p.category === activeCategory)
  );

  const bagLines = $derived(
    RETAIL_PRODUCTS.map((product) => {
      const qty = bagQty[product.id] ?? 0;
      const lineCents = wasm.calcLineTotalCents(product.priceCents, qty, 0);
      return { product, qty, lineCents };
    }).filter((row) => row.qty > 0)
  );

  const totalBagItems = $derived(bagLines.reduce((acc, row) => acc + row.qty, 0));
  const bagSubtotalCents = $derived(bagLines.reduce((acc, row) => acc + row.lineCents, 0));
  const bagDiscountCents = $derived(wasm.calcComboDiscountCents(bagSubtotalCents, totalBagItems));
  const bagTotalCents = $derived(Math.max(0, bagSubtotalCents - bagDiscountCents));
  const bagGstCents = $derived(wasm.calcAuGstIncludedCents(bagTotalCents));

  $effect(() => {
    window.dispatchEvent(
      new CustomEvent('cevapi:bag-count', { detail: { count: totalBagItems } })
    );
  });

  // Wholesale calculations
  const wholesaleLines = $derived(
    WHOLESALE_PACKS.map((pack) => {
      const qty = caseQty[pack.id] ?? 0;
      const lineCents = wasm.calcLineTotalCents(pack.unitCaseCents, qty, 0);
      return { pack, qty, lineCents };
    })
  );
  const wholesaleCasesTotal = $derived(wholesaleLines.reduce((acc, r) => acc + r.qty, 0));
  const wholesaleSubtotalCents = $derived(wholesaleLines.reduce((acc, r) => acc + r.lineCents, 0));
  const wholesaleGstCents = $derived(wasm.calcAuGstIncludedCents(wholesaleSubtotalCents));

  function updateBagQty(id: string, delta: number) {
    const next = Math.max(0, Math.min(24, (bagQty[id] ?? 0) + delta));
    bagQty = { ...bagQty, [id]: next };
    bagRef = '';
  }

  function addProductToBag(p: RetailProduct) {
    updateBagQty(p.id, 1);
    bagOpen = true;
  }

  function updateCaseQty(id: string, delta: number) {
    const next = Math.max(0, Math.min(40, (caseQty[id] ?? 0) + delta));
    caseQty = { ...caseQty, [id]: next };
    tradeRef = '';
  }

  function submitBagReservation(e: Event) {
    e.preventDefault();
    bagError = '';
    if (bagLines.length === 0) {
      bagError = 'Your retail pre-order bag is empty.';
      return;
    }
    if (custName.trim().length < 2) {
      bagError = 'Please enter your full name.';
      return;
    }
    if (!custEmail.includes('@')) {
      bagError = 'Please enter a valid email address.';
      return;
    }

    const code = `TCP-RET-${Math.floor(1000 + Math.random() * 8999)}`;
    bagRef = code;
    const itemLines = bagLines.map(
      (r) => `• ${r.qty} × ${r.product.name} (${r.product.packSize}) — ${formatAud(r.lineCents)}`
    );
    bagSummary = [
      `RETAIL PRE-ORDER MANIFEST (JAN DROP): ${code}`,
      `Customer: ${custName.trim()} (${custEmail.trim()})`,
      `Fulfilment: ${fulfillment}`,
      ``,
      ...itemLines,
      ``,
      `Subtotal: ${formatAud(bagSubtotalCents)}`,
      bagDiscountCents > 0 ? `Pack Bundle Savings: -${formatAud(bagDiscountCents)}` : '',
      `Total AUD: ${formatAud(bagTotalCents)} (incl. ${formatAud(bagGstCents)} GST)`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  function copyBag() {
    if (!bagSummary) return;
    navigator.clipboard?.writeText(bagSummary).then(() => {
      copiedBag = true;
      window.setTimeout(() => (copiedBag = false), 1800);
    });
  }

  function submitWholesale(e: Event) {
    e.preventDefault();
    tradeError = '';
    if (tradeBiz.trim().length < 2 || tradeContact.trim().length < 2) {
      tradeError = 'Please enter both your business name and contact name.';
      return;
    }
    if (!tradeEmail.includes('@')) {
      tradeError = 'Please enter a valid business email address.';
      return;
    }
    const activeCases = wholesaleLines.filter((r) => r.qty > 0);
    if (activeCases.length === 0) {
      tradeError = 'Select at least one trade case or carton above.';
      return;
    }

    const code = `TCP-TRD-${Math.floor(1000 + Math.random() * 8999)}`;
    tradeRef = code;
    tradeSummary = [
      `WHOLESALE & STOCKIST ORDER REQUEST: ${code}`,
      `Business: ${tradeBiz.trim()} (${tradeVenueType})`,
      `Contact: ${tradeContact.trim()} (${tradeEmail.trim()})`,
      ``,
      ...activeCases.map((r) => `• ${r.qty} × ${r.pack.name} (${r.pack.packFormat}) — ${formatAud(r.lineCents)}`),
      ``,
      `Estimated Weekly Case Total: ${formatAud(wholesaleSubtotalCents)} (incl. ${formatAud(wholesaleGstCents)} GST)`,
      tradeNotes.trim() ? `Delivery / Dock Notes: ${tradeNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  function copyTrade() {
    if (!tradeSummary) return;
    navigator.clipboard?.writeText(tradeSummary).then(() => {
      copiedTrade = true;
      window.setTimeout(() => (copiedTrade = false), 1800);
    });
  }

  function submitFranchise(e: Event) {
    e.preventDefault();
    franError = '';
    if (franName.trim().length < 2 || franContact.trim().length < 5) {
      franError = 'Please enter your name and email/mobile.';
      return;
    }
    const code = `TCP-FRAN-${Math.floor(1000 + Math.random() * 8999)}`;
    franRef = code;
    franSummary = [
      `FRANCHISE ME BABY / K67 POP-UP DOSSIER: ${code}`,
      `Applicant: ${franName.trim()}`,
      `Target City: ${franCity}`,
      `Contact: ${franContact.trim()}`,
      franNotes.trim() ? `Site / Notes: ${franNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  const mailtoBagHref = $derived(
    bagSummary
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(`Jan Retail Pre-Order ${bagRef}`)}&body=${encodeURIComponent(bagSummary)}`
      : '#'
  );

  const mailtoTradeHref = $derived(
    tradeSummary
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(`Wholesale Enquiry ${tradeRef} — ${tradeBiz}`)}&body=${encodeURIComponent(tradeSummary)}`
      : '#'
  );

  const mailtoFranHref = $derived(
    franSummary
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(`Franchise Me Baby — ${franRef} (${franCity})`)}&body=${encodeURIComponent(franSummary)}`
      : '#'
  );
</script>

<div class="wr-shell">
  <!-- Open Season Style Header Strip & Mode Switcher -->
  <div class="wr-tabs">
    <div class="wr-tabs__pills" role="tablist" aria-label="Wholesale and Retail modes">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'retail'}
        class="wr-tab-btn"
        class:is-active={activeTab === 'retail'}
        onclick={() => (activeTab = 'retail')}
      >
        RETAIL &amp; MERCH (JAN DROP)
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'wholesale'}
        class="wr-tab-btn"
        class:is-active={activeTab === 'wholesale'}
        onclick={() => (activeTab = 'wholesale')}
      >
        WHOLESALE &amp; TRADE CASES
      </button>
    </div>

    <button
      type="button"
      class="btn btn--amber btn--sm"
      onclick={() => (bagOpen = true)}
    >
      OPEN PRE-ORDER BAG ({totalBagItems}) &rarr;
    </button>
  </div>

  {#if activeTab === 'retail'}
    <!-- Category Filter Strip -->
    <div class="wr-filters">
      {#each ['All', 'Pantry & Grill', 'Merch'] as cat}
        <button
          type="button"
          class="wr-filter-pill"
          class:is-active={activeCategory === cat}
          onclick={() => (activeCategory = cat as 'All' | 'Pantry & Grill' | 'Merch')}
        >
          {cat}
        </button>
      {/each}
      <span class="mono wr-bulk-tip">4+ PACKS = 5% OFF · 8+ PACKS = 10% OFF</span>
    </div>

    <!-- Clean Open Season Light Shop Grid -->
    <div class="retail-grid">
      {#each filteredProducts as product}
        <article class="retail-card">
          <div class="retail-card__media">
            <img
              src={asset(product.image)}
              alt={product.alt}
              width={product.width}
              height={product.height}
              loading="lazy"
            />
            <span
              class="retail-card__status"
              class:is-stock={product.status === 'In Stock'}
              class:is-trade={product.status === 'Wholesale Available'}
            >
              {product.status}
            </span>
          </div>

          <div class="retail-card__body">
            <div>
              <span class="mono retail-card__pack">{product.packSize}</span>
              <h3>{product.name}</h3>
              <p class="retail-card__sub">{product.subtitle}</p>
              <p class="retail-card__desc">{product.description}</p>
              <p class="retail-card__ing">
                <strong>Ingredients:</strong> {product.ingredients}
              </p>
            </div>

            <div class="retail-card__foot">
              <strong class="mono retail-card__price">{formatAud(product.priceCents)}</strong>
              <button
                type="button"
                class="btn btn--ink btn--sm"
                onclick={() => addProductToBag(product)}
              >
                + Add to Bag
              </button>
            </div>
          </div>
        </article>
      {/each}
    </div>
  {:else}
    <!-- WHOLESALE & STOCKIST PORTAL -->
    <div class="wholesale-grid">
      <div class="wholesale-cases">
        <div class="wholesale-head">
          <span class="kicker kicker--cobalt">DELIS · GROCERS · BUTCHERS · HOSPITALITY</span>
          <h3>Select Wholesale Cases (Launching January)</h3>
          <p>
            Stock Origigi cultured kajmak, hardwood-roasted ajvar, hand-rolled raw beef ćevapi or
            daily wood-fired somun in your fridge or grill line.
          </p>
        </div>

        <div class="case-list">
          {#each wholesaleLines as { pack, qty, lineCents }}
            <div class="case-row">
              <div class="case-row__info">
                <strong>{pack.name}</strong>
                <span class="mono case-row__meta">{pack.packFormat} · {formatAud(pack.unitCaseCents)} / case</span>
                <p>{pack.notes} <em class="mono">({pack.leadTime})</em></p>
              </div>
              <div class="case-row__ctrl">
                <div class="qty-stepper">
                  <button type="button" aria-label={`Decrease ${pack.name} cases`} onclick={() => updateCaseQty(pack.id, -1)}>&minus;</button>
                  <span class="mono">{qty}</span>
                  <button type="button" aria-label={`Increase ${pack.name} cases`} onclick={() => updateCaseQty(pack.id, 1)}>+</button>
                </div>
                <strong class="mono case-row__sub">{formatAud(lineCents)}</strong>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div class="wholesale-summary">
        <div class="trade-quote-box">
          <span class="mono trade-quote-box__kicker">TRADE ESTIMATE ({wholesaleCasesTotal} CASES)</span>
          <div class="mono trade-quote-box__amt">{formatAud(wholesaleSubtotalCents)}</div>
          <span class="mono trade-quote-box__gst">Includes {formatAud(wholesaleGstCents)} Australian GST</span>
        </div>

        {#if tradeRef}
          <div class="manifest-box">
            <strong class="mono">Trade Manifest Ready: {tradeRef}</strong>
            <pre>{tradeSummary}</pre>
            <div class="manifest-box__actions">
              <a href={mailtoTradeHref} class="btn btn--magma btn--sm">Send Stockist Request</a>
              <button type="button" class="btn btn--cream btn--sm" onclick={copyTrade}>
                {copiedTrade ? 'Copied!' : 'Copy Manifest'}
              </button>
              <button type="button" class="btn btn--cream btn--sm" onclick={() => (tradeRef = '')}>
                Edit
              </button>
            </div>
          </div>
        {:else}
          <form class="trade-form" onsubmit={submitWholesale}>
            <label>
              <span>Business / Store Name *</span>
              <input type="text" bind:value={tradeBiz} required placeholder="e.g. Mediterranean Deli Fitzroy" />
            </label>
            <div class="two-col">
              <label>
                <span>Buyer / Contact Name *</span>
                <input type="text" bind:value={tradeContact} required placeholder="Marco T." />
              </label>
              <label>
                <span>Venue Category</span>
                <select bind:value={tradeVenueType}>
                  <option>Deli / Independent Grocer</option>
                  <option>Butcher / Providore</option>
                  <option>Cafe / Restaurant</option>
                  <option>Event / Festival Partner</option>
                </select>
              </label>
            </div>
            <label>
              <span>Trade Email *</span>
              <input type="email" bind:value={tradeEmail} required placeholder="buyer@store.com.au" />
            </label>
            <label>
              <span>Delivery Suburb &amp; Cold-Storage Notes</span>
              <input type="text" bind:value={tradeNotes} placeholder="Receiving hours, postcode, recurring day..." />
            </label>
            {#if tradeError}
              <p class="form-err">{tradeError}</p>
            {/if}
            <button type="submit" class="btn btn--magma">
              Generate Stockist Trade Brief &rarr;
            </button>
          </form>
        {/if}

        <!-- Franchise Me Baby / K67 Pop-Up Expandable Panel -->
        <div class="franchise-box">
          <div class="franchise-box__head">
            <div>
              <span class="mono">FRANCHISE ME BABY · K67 POP-UPS</span>
              <h4>Bring a K67 Kiosk or Franchise to Your City</h4>
            </div>
            <button
              type="button"
              class="btn btn--ink btn--sm"
              aria-expanded={franchiseExpanded}
              onclick={() => (franchiseExpanded = !franchiseExpanded)}
            >
              {franchiseExpanded ? 'Hide Form' : 'Partner Desk'}
            </button>
          </div>

          {#if franchiseExpanded}
            {#if franRef}
              <div class="manifest-box" style="margin-top:0.85rem;">
                <strong class="mono">Partner Dossier: {franRef}</strong>
                <pre>{franSummary}</pre>
                <div class="manifest-box__actions">
                  <a href={mailtoFranHref} class="btn btn--magma btn--sm">Email Goran’s Desk</a>
                  <button type="button" class="btn btn--cream btn--sm" onclick={() => (franRef = '')}>Edit</button>
                </div>
              </div>
            {:else}
              <form class="trade-form" style="margin-top:0.9rem;" onsubmit={submitFranchise}>
                <div class="two-col">
                  <label>
                    <span>Applicant Name *</span>
                    <input type="text" bind:value={franName} required placeholder="Alex Petrovic" />
                  </label>
                  <label>
                    <span>Target City</span>
                    <select bind:value={franCity}>
                      <option>Sydney, NSW</option>
                      <option>Melbourne Suburbs, VIC</option>
                      <option>Brisbane / Gold Coast, QLD</option>
                      <option>Perth, WA</option>
                      <option>Adelaide, SA</option>
                    </select>
                  </label>
                </div>
                <label>
                  <span>Email or AU Mobile *</span>
                  <input type="text" bind:value={franContact} required placeholder="name@company.com.au / 0400 000 000" />
                </label>
                <label>
                  <span>Proposed Street Site / K67 Pop-Up Notes</span>
                  <input type="text" bind:value={franNotes} placeholder="High-foot-traffic corner or festival precinct..." />
                </label>
                {#if franError}
                  <p class="form-err">{franError}</p>
                {/if}
                <button type="submit" class="btn btn--ink btn--sm">
                  Create Partner Brief &rarr;
                </button>
              </form>
            {/if}
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<!-- Slide-Over Retail Pre-Order Bag Drawer (accessible backdrop button + dialog aside) -->
{#if bagOpen}
  <button
    type="button"
    class="bag-backdrop"
    aria-label="Close retail pre-order bag"
    onclick={() => (bagOpen = false)}
  ></button>
  <aside
    class="retail-drawer"
    role="dialog"
    aria-modal="true"
    aria-label="Wholesale and Retail Pre-Order Bag"
    data-wasm-active={wasm.isWasmActive ? 'true' : 'false'}
  >
    <div class="retail-drawer__head">
      <div>
        <span class="mono retail-drawer__kicker">PACKAGED PANTRY &amp; MERCH · JAN DROP</span>
        <h3>Your Retail Bag ({totalBagItems})</h3>
      </div>
      <button
        type="button"
        class="retail-drawer__close"
        aria-label="Close bag drawer"
        onclick={() => (bagOpen = false)}
      >
        &times;
      </button>
    </div>

    <div class="retail-drawer__body">
      {#if bagLines.length === 0}
        <div class="bag-empty">
          <p>Your pantry &amp; merch bag is empty.</p>
          <span class="mono">Add Kajmak tubs, smoked ajvar jars, home grill packs or Buraz streetwear to reserve from the January drop.</span>
        </div>
      {:else}
        <div class="bag-items">
          {#each bagLines as { product, qty, lineCents }}
            <div class="bag-item">
              <div class="bag-item__meta">
                <strong>{product.name}</strong>
                <span class="mono">{product.packSize} · {formatAud(product.priceCents)} ea</span>
              </div>
              <div class="bag-item__right">
                <div class="qty-stepper qty-stepper--sm">
                  <button type="button" aria-label={`Decrease ${product.name}`} onclick={() => updateBagQty(product.id, -1)}>&minus;</button>
                  <span class="mono">{qty}</span>
                  <button type="button" aria-label={`Increase ${product.name}`} onclick={() => updateBagQty(product.id, 1)}>+</button>
                </div>
                <strong class="mono bag-item__line">{formatAud(lineCents)}</strong>
              </div>
            </div>
          {/each}
        </div>

        <div class="bag-totals">
          <div>
            <span>Subtotal</span>
            <span class="mono">{formatAud(bagSubtotalCents)}</span>
          </div>
          {#if bagDiscountCents > 0}
            <div class="is-discount">
              <span>Bundle Savings ({totalBagItems >= 8 ? '10%' : '5%'})</span>
              <span class="mono">-{formatAud(bagDiscountCents)}</span>
            </div>
          {/if}
          <div class="is-gst">
            <span>AU 10% GST Included</span>
            <span class="mono">{formatAud(bagGstCents)}</span>
          </div>
          <div class="is-grand">
            <strong>Pre-Order Total</strong>
            <strong class="mono">{formatAud(bagTotalCents)}</strong>
          </div>
        </div>

        {#if bagRef}
          <div class="manifest-box">
            <strong class="mono">Pre-Order Reserved: {bagRef}</strong>
            <pre>{bagSummary}</pre>
            <div class="manifest-box__actions">
              <a href={mailtoBagHref} class="btn btn--magma btn--sm">Confirm by Email</a>
              <button type="button" class="btn btn--cream btn--sm" onclick={copyBag}>
                {copiedBag ? 'Copied!' : 'Copy Manifest'}
              </button>
              <button type="button" class="btn btn--cream btn--sm" onclick={() => (bagRef = '')}>Edit</button>
            </div>
          </div>
        {:else}
          <form class="trade-form" onsubmit={submitBagReservation}>
            <label>
              <span>Full Name *</span>
              <input type="text" bind:value={custName} required placeholder="Your full name" />
            </label>
            <label>
              <span>Email Address *</span>
              <input type="email" bind:value={custEmail} required placeholder="you@domain.com.au" />
            </label>
            <label>
              <span>Fulfilment Option</span>
              <select bind:value={fulfillment}>
                <option>Queen Vic Pickup (Jan)</option>
                <option>Melbourne Metro Cold Courier</option>
              </select>
            </label>
            {#if bagError}
              <p class="form-err">{bagError}</p>
            {/if}
            <button type="submit" class="btn btn--magma">
              Reserve Retail Drop &middot; {formatAud(bagTotalCents)}
            </button>
          </form>
        {/if}
      {/if}
    </div>
  </aside>
{/if}

<style lang="scss">
  .wr-shell {
    display: grid;
    gap: 1.5rem;
  }

  .wr-tabs {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #0d0d0d;

    &__pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
  }

  .wr-tab-btn {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    padding: 0.65rem 1.05rem;
    background: #fbf9f4;
    color: #0d0d0d;
    border: 2px solid #0d0d0d;
    box-shadow: 3px 3px 0 #0d0d0d;
    cursor: pointer;

    &.is-active {
      background: #0d0d0d;
      color: #f7c948;
    }
  }

  .wr-filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .wr-filter-pill {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    padding: 0.36rem 0.78rem;
    background: transparent;
    border: 1.5px solid #0d0d0d;
    cursor: pointer;

    &.is-active {
      background: #ee4b2b;
      color: #fbf9f4;
    }
  }

  .wr-bulk-tip {
    margin-left: auto;
    font-size: 0.7rem;
    font-weight: 700;
    background: #f7c948;
    border: 1.5px solid #0d0d0d;
    padding: 0.25rem 0.6rem;
  }

  .retail-grid {
    display: grid;
    gap: 1.35rem;
    grid-template-columns: 1fr;

    @media (min-width: 680px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (min-width: 1080px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .retail-card {
    background: #fbf9f4;
    border: 2px solid #0d0d0d;
    box-shadow: 5px 5px 0 #0d0d0d;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-width: 0;

    &__media {
      position: relative;
      aspect-ratio: 4 / 5;
      border-bottom: 2px solid #0d0d0d;
      overflow: hidden;
      background: #eae1cf;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
    }

    &__status {
      position: absolute;
      top: 0.75rem;
      left: 0.75rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.66rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 0.26rem 0.56rem;
      background: #f7c948;
      color: #0d0d0d;
      border: 1.5px solid #0d0d0d;

      &.is-stock {
        background: #2f6f4e;
        color: #fbf9f4;
      }

      &.is-trade {
        background: #2448e8;
        color: #fbf9f4;
      }
    }

    &__body {
      padding: 1.15rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
      flex: 1;

      h3 {
        font-family: 'Syne', sans-serif;
        font-size: 1.35rem;
        text-transform: uppercase;
        margin: 0.22rem 0 0.2rem;
      }
    }

    &__pack {
      font-size: 0.68rem;
      font-weight: 700;
      color: #c9361a;
      text-transform: uppercase;
    }

    &__sub {
      margin: 0 0 0.55rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.74rem;
      color: #525049;
    }

    &__desc {
      margin: 0 0 0.5rem;
      font-size: 0.88rem;
      color: #222220;
      line-height: 1.5;
    }

    &__ing {
      margin: 0;
      font-size: 0.78rem;
      color: #525049;
      line-height: 1.45;
    }

    &__foot {
      padding-top: 0.85rem;
      border-top: 1.5px solid rgba(13, 13, 13, 0.16);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    &__price {
      font-size: 1.15rem;
      font-weight: 700;
    }
  }

  .wholesale-grid {
    display: grid;
    gap: 1.75rem;

    @media (min-width: 1024px) {
      grid-template-columns: 1.15fr 0.85fr;
      align-items: start;
    }
  }

  .wholesale-cases,
  .wholesale-summary {
    background: #fbf9f4;
    border: 2px solid #0d0d0d;
    box-shadow: 5px 5px 0 #0d0d0d;
    padding: 1.35rem;
    display: grid;
    gap: 1.15rem;
  }

  .wholesale-head {
    display: grid;
    gap: 0.5rem;

    h3 {
      font-family: 'Syne', sans-serif;
      font-size: 1.65rem;
      text-transform: uppercase;
    }

    p {
      margin: 0;
      font-size: 0.9rem;
      color: #222220;
    }
  }

  .case-list {
    display: grid;
    gap: 0.85rem;
  }

  .case-row {
    border: 1.5px solid #0d0d0d;
    background: #f6f1e7;
    padding: 0.95rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.9rem;

    &__info {
      flex: 1 1 260px;

      strong {
        display: block;
        font-size: 1rem;
      }

      p {
        margin: 0.3rem 0 0;
        font-size: 0.82rem;
        color: #222220;
      }
    }

    &__meta {
      font-size: 0.72rem;
      color: #c9361a;
      font-weight: 700;
    }

    &__ctrl {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    &__sub {
      min-width: 82px;
      text-align: right;
    }
  }

  .qty-stepper {
    display: inline-flex;
    align-items: center;
    border: 2px solid #0d0d0d;
    background: #fbf9f4;

    button {
      width: 30px;
      height: 30px;
      border: 0;
      background: transparent;
      font-weight: 700;
      cursor: pointer;

      &:hover {
        background: #f7c948;
      }
    }

    span {
      min-width: 28px;
      text-align: center;
      font-weight: 700;
      font-size: 0.84rem;
    }

    &--sm button {
      width: 26px;
      height: 26px;
    }
  }

  .trade-quote-box {
    background: #0d0d0d;
    color: #fbf9f4;
    padding: 1.1rem;
    display: grid;
    gap: 0.25rem;

    &__kicker {
      font-size: 0.68rem;
      color: #ff9f1c;
      letter-spacing: 0.12em;
    }

    &__amt {
      font-size: clamp(1.85rem, 3.6vw, 2.5rem);
      font-weight: 700;
      color: #f7c948;
    }

    &__gst {
      font-size: 0.74rem;
      color: rgba(251, 249, 244, 0.78);
    }
  }

  .trade-form {
    display: grid;
    gap: 0.78rem;

    label {
      display: grid;
      gap: 0.25rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.74rem;
      font-weight: 600;
    }

    input,
    select {
      background: #f6f1e7;
      border: 1.5px solid #0d0d0d;
      padding: 0.56rem 0.72rem;
      color: #0d0d0d;
      width: 100%;
    }

    .two-col {
      display: grid;
      gap: 0.65rem;

      @media (min-width: 540px) {
        grid-template-columns: 1fr 1fr;
      }
    }
  }

  .form-err {
    margin: 0;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.76rem;
    font-weight: 700;
    color: #c9361a;
  }

  .manifest-box {
    background: #f6f1e7;
    border: 2px solid #2f6f4e;
    padding: 0.95rem;
    display: grid;
    gap: 0.65rem;

    pre {
      margin: 0;
      background: #0d0d0d;
      color: #fbf9f4;
      padding: 0.75rem;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 0.72rem;
      white-space: pre-wrap;
    }

    &__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  }

  .franchise-box {
    border-top: 2px solid #0d0d0d;
    padding-top: 1rem;

    &__head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.65rem;

      span {
        font-size: 0.66rem;
        font-weight: 700;
        color: #2448e8;
        letter-spacing: 0.1em;
      }

      h4 {
        font-family: 'Syne', sans-serif;
        font-size: 1.08rem;
        text-transform: uppercase;
        margin-top: 0.2rem;
      }
    }
  }

  .bag-backdrop {
    position: fixed;
    inset: 0;
    z-index: 88;
    background: rgba(13, 13, 13, 0.72);
    border: 0;
    padding: 0;
    cursor: pointer;
  }

  .retail-drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 90;
    width: min(460px, 100vw);
    background: #fbf9f4;
    color: #0d0d0d;
    border-left: 3px solid #0d0d0d;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &__head {
      padding: 1.15rem 1.25rem;
      background: #0d0d0d;
      color: #fbf9f4;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;

      h3 {
        font-family: 'Syne', sans-serif;
        font-size: 1.35rem;
        text-transform: uppercase;
        margin-top: 0.2rem;
      }
    }

    &__kicker {
      font-size: 0.66rem;
      color: #f7c948;
      letter-spacing: 0.12em;
    }

    &__close {
      width: 36px;
      height: 36px;
      border: 2px solid #fbf9f4;
      background: #ee4b2b;
      color: #fbf9f4;
      font-size: 1.35rem;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
    }

    &__body {
      padding: 1.2rem 1.25rem 1.6rem;
      overflow-y: auto;
      display: grid;
      gap: 1.15rem;
      align-content: start;
    }
  }

  .bag-empty {
    border: 2px dashed #0d0d0d;
    padding: 1.5rem;
    text-align: center;

    p {
      margin: 0 0 0.45rem;
      font-weight: 700;
    }

    span {
      font-size: 0.76rem;
      color: #525049;
    }
  }

  .bag-items {
    display: grid;
    gap: 0.65rem;
  }

  .bag-item {
    border: 1.5px solid #0d0d0d;
    background: #f6f1e7;
    padding: 0.75rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;

    &__meta {
      min-width: 0;

      strong {
        display: block;
        font-size: 0.9rem;
      }

      span {
        font-size: 0.68rem;
        color: #525049;
      }
    }

    &__right {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      flex-shrink: 0;
    }

    &__line {
      min-width: 68px;
      text-align: right;
      font-size: 0.85rem;
    }
  }

  .bag-totals {
    border-top: 2px solid #0d0d0d;
    border-bottom: 2px solid #0d0d0d;
    padding: 0.85rem 0;
    display: grid;
    gap: 0.38rem;
    font-size: 0.88rem;

    > div {
      display: flex;
      justify-content: space-between;
    }

    .is-discount {
      color: #2f6f4e;
      font-weight: 700;
    }

    .is-gst {
      font-size: 0.78rem;
      color: #525049;
    }

    .is-grand {
      padding-top: 0.35rem;
      border-top: 1px dashed rgba(13, 13, 13, 0.25);
      font-size: 1.08rem;
    }
  }
</style>
