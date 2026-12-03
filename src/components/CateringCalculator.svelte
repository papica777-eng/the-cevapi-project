<script lang="ts">
  import { BUSINESS, CATERING_TIERS } from '../data/business';
  import {
    fallbackEngine,
    formatAud,
    loadCevapiWasm,
    type CevapiWasmExports,
  } from '../lib/wasmEngine';

  let engine = $state<CevapiWasmExports>(fallbackEngine);
  let guests = $state(40);
  let selectedTier = $state(1);
  let addSides = $state(true);
  let addDrinks = $state(false);

  let eventDate = $state('');
  let orgName = $state('');
  let contactEmail = $state('');
  let venueSuburb = $state('Melbourne CBD / Inner North');
  let enquiryRef = $state('');
  let enquirySummary = $state('');
  let copiedQuote = $state(false);
  let errText = $state('');

  $effect(() => {
    loadCevapiWasm().then((ex) => {
      engine = ex;
    });
  });

  const activeTierObj = $derived(
    CATERING_TIERS.find((t) => t.id === selectedTier) ?? CATERING_TIERS[1]
  );

  const safeGuests = $derived(Math.min(300, Math.max(15, Number(guests) || 15)));
  const totalQuoteCents = $derived(
    engine.calcCateringQuoteCents(safeGuests, selectedTier, addSides, addDrinks)
  );
  const perHeadCents = $derived(
    safeGuests > 0 ? Math.round(totalQuoteCents / safeGuests) : 0
  );
  const volumeDiscountPct = $derived(
    safeGuests >= 150 ? 15 : safeGuests >= 80 ? 10 : safeGuests >= 40 ? 5 : 0
  );
  const gstIncludedCents = $derived(engine.calcAuGstIncludedCents(totalQuoteCents));

  function handleEnquiry(e: Event) {
    e.preventDefault();
    errText = '';
    if (orgName.trim().length < 2) {
      errText = 'Please enter your name or company.';
      return;
    }
    if (!contactEmail.includes('@')) {
      errText = 'Please enter a valid email address for the quote.';
      return;
    }

    const code = `TCP-CAT-${Math.floor(1000 + Math.random() * 8999)}`;
    enquiryRef = code;
    enquirySummary = [
      `MELBOURNE CATERING ESTIMATE: ${code}`,
      `Package: ${activeTierObj.name} (${safeGuests} guests)`,
      `Add Balkan Sides Bar (Peppers + Kupus): ${addSides ? 'Yes (+A$7/pp)' : 'No'}`,
      `Add Džezva Coffee & Cockta Bar: ${addDrinks ? 'Yes (+A$6/pp)' : 'No'}`,
      `Volume Discount Applied: ${volumeDiscountPct}%`,
      `Estimated Total: ${formatAud(totalQuoteCents)} (${formatAud(perHeadCents)}/pp, incl. ${formatAud(gstIncludedCents)} GST)`,
      ``,
      `Organiser: ${orgName.trim()} (${contactEmail.trim()})`,
      `Event Date: ${eventDate || 'To be confirmed'} · Suburb: ${venueSuburb}`,
    ].join('\n');
  }

  function copyQuote() {
    if (!enquirySummary) return;
    navigator.clipboard?.writeText(enquirySummary).then(() => {
      copiedQuote = true;
      window.setTimeout(() => {
        copiedQuote = false;
      }, 1800);
    });
  }

  const mailtoHref = $derived(
    enquirySummary
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(
          `Catering Quote ${enquiryRef} (${safeGuests} Guests)`
        )}&body=${encodeURIComponent(enquirySummary)}`
      : '#'
  );
</script>

<div class="catering-wrap">
  <div class="catering-controls">
    <div class="guest-header">
      <div>
        <label for="catering-guests">Guest Count</label>
        <p class="sub">Minimum 15 guests across Greater Melbourne</p>
      </div>
      <strong class="mono guest-readout">{safeGuests} guests</strong>
    </div>

    <input
      id="catering-guests"
      type="range"
      min="15"
      max="250"
      step="5"
      bind:value={guests}
      class="range-slider"
    />

    <div class="tier-list">
      {#each CATERING_TIERS as t}
        <button
          type="button"
          class="tier-card"
          class:is-selected={selectedTier === t.id}
          onclick={() => (selectedTier = t.id)}
        >
          <div class="tier-card__top">
            <strong>{t.name}</strong>
            <span class="mono">{formatAud(t.pricePerPersonCents)} / pp</span>
          </div>
          <p>{t.tagline}</p>
          <ul>
            {#each t.includes as inc}
              <li>{inc}</li>
            {/each}
          </ul>
        </button>
      {/each}
    </div>

    <div class="extras-grid">
      <label class="toggle-card" class:is-on={addSides}>
        <input type="checkbox" bind:checked={addSides} />
        <div>
          <strong>Balkan Sides Grazing Station</strong>
          <span>Roasted garlic peppers, shaved Kupus cabbage salad &amp; chips (+A$7/pp)</span>
        </div>
      </label>

      <label class="toggle-card" class:is-on={addDrinks}>
        <input type="checkbox" bind:checked={addDrinks} />
        <div>
          <strong>Bosnian Coffee &amp; Craft Soda Bar</strong>
          <span>Džezva espresso pours, liquid yogurt &amp; chilled Cockta (+A$6/pp)</span>
        </div>
      </label>
    </div>
  </div>

  <div class="catering-summary">
    <div class="quote-display">
      <div class="quote-display__badge mono">
        Instant Melbourne Event Quote · AUD (GST Incl.)
      </div>
      <div class="quote-display__amount mono">{formatAud(totalQuoteCents)}</div>
      <div class="quote-display__meta">
        <span><strong>{formatAud(perHeadCents)}</strong> per person</span>
        <span>·</span>
        <span>GST included: {formatAud(gstIncludedCents)}</span>
      </div>
      {#if volumeDiscountPct > 0}
        <div class="discount-pill mono">
          {volumeDiscountPct}% Group Volume Discount Applied ({safeGuests}+ guests)
        </div>
      {/if}
    </div>

    {#if enquiryRef}
      <div class="quote-ticket">
        <strong class="mono">Quote Ready: {enquiryRef}</strong>
        <pre>{enquirySummary}</pre>
        <div class="actions">
          <a href={mailtoHref} class="btn btn--primary btn--sm">Send Brief via Email</a>
          <button type="button" class="btn btn--ghost btn--sm" onclick={copyQuote}>
            {copiedQuote ? 'Copied!' : 'Copy Brief'}
          </button>
        </div>
      </div>
    {:else}
      <form class="quote-form" onsubmit={handleEnquiry}>
        <label>
          <span>Your Name or Company *</span>
          <input type="text" bind:value={orgName} required placeholder="e.g. Studio Fitzroy" />
        </label>
        <label>
          <span>Email Address *</span>
          <input type="email" bind:value={contactEmail} required placeholder="events@company.com.au" />
        </label>
        <div class="two-col">
          <label>
            <span>Preferred Date</span>
            <input type="date" bind:value={eventDate} />
          </label>
          <label>
            <span>Melbourne Suburb</span>
            <input type="text" bind:value={venueSuburb} />
          </label>
        </div>
        {#if errText}
          <p class="err-msg">{errText}</p>
        {/if}
        <button type="submit" class="btn btn--primary full-btn">
          Lock Instant Estimate · {formatAud(totalQuoteCents)}
        </button>
      </form>
    {/if}
  </div>
</div>

<style lang="scss">
  .catering-wrap {
    display: grid;
    gap: 1.75rem;

    @media (min-width: 1024px) {
      grid-template-columns: 1.15fr 0.85fr;
      align-items: start;
    }
  }

  .catering-controls,
  .catering-summary {
    background: linear-gradient(180deg, rgba(22, 22, 22, 0.96), rgba(17, 17, 17, 0.99));
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;
    padding: 1.5rem;
  }

  .guest-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1rem;

    label {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.35rem;
      color: #f4ebdd;
    }
    .sub {
      margin: 0.15rem 0 0;
      font-size: 0.82rem;
      color: #d9cdb8;
    }
  }

  .guest-readout {
    font-size: 1.35rem;
    color: #e5c158;
  }

  .range-slider {
    width: 100%;
    margin: 1rem 0 1.4rem;
    accent-color: #d4af37;
    cursor: pointer;
  }

  .tier-list {
    display: grid;
    gap: 0.85rem;
  }

  .tier-card {
    text-align: left;
    background: rgba(10, 10, 10, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 1rem;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease;

    &.is-selected {
      border-color: #d4af37;
      background: rgba(212, 175, 55, 0.12);
    }

    &__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;

      strong {
        font-family: 'Playfair Display', Georgia, serif;
        font-size: 1.12rem;
        color: #f4ebdd;
      }
      span {
        color: #e5c158;
        font-weight: 700;
        font-size: 0.9rem;
      }
    }

    p {
      margin: 0.35rem 0 0.6rem;
      font-size: 0.84rem;
      color: #d9cdb8;
    }

    ul {
      margin: 0;
      padding-left: 1.15rem;
      font-size: 0.82rem;
      color: #d9cdb8;
      display: grid;
      gap: 0.2rem;
    }
  }

  .extras-grid {
    display: grid;
    gap: 0.75rem;
    margin-top: 1.1rem;

    @media (min-width: 640px) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .toggle-card {
    display: flex;
    gap: 0.65rem;
    align-items: flex-start;
    padding: 0.85rem;
    border-radius: 12px;
    background: rgba(10, 10, 10, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.08);
    cursor: pointer;

    &.is-on {
      border-color: #d4af37;
      background: rgba(212, 175, 55, 0.14);
    }

    strong {
      display: block;
      font-size: 0.86rem;
      color: #f4ebdd;
    }
    span {
      display: block;
      font-size: 0.77rem;
      color: #d9cdb8;
      margin-top: 0.15rem;
    }
  }

  .quote-display {
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding-bottom: 1.15rem;
    margin-bottom: 1.15rem;

    &__badge {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #d4af37;
    }

    &__amount {
      font-size: clamp(2.1rem, 4vw, 2.9rem);
      font-weight: 800;
      color: #f4ebdd;
      margin: 0.3rem 0;
    }

    &__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      font-size: 0.86rem;
      color: #d9cdb8;

      strong {
        color: #e5c158;
      }
    }
  }

  .discount-pill {
    margin-top: 0.65rem;
    display: inline-block;
    font-size: 0.74rem;
    color: #8ce99a;
    background: rgba(73, 135, 85, 0.22);
    border: 1px solid #498755;
    padding: 0.24rem 0.65rem;
    border-radius: 999px;
  }

  .quote-form {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;

    label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.8rem;
      color: #d9cdb8;
    }

    input {
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      padding: 0.58rem 0.75rem;
      color: #f4ebdd;
    }

    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
    }
  }

  .full-btn {
    width: 100%;
  }

  .err-msg {
    margin: 0;
    font-size: 0.82rem;
    color: #ff7a6b;
  }

  .quote-ticket {
    background: rgba(73, 135, 85, 0.16);
    border: 1px solid #498755;
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;

    strong {
      color: #8ce99a;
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
    }

    .actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
  }
</style>
