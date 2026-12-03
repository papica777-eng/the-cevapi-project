<script lang="ts">
  import CateringCalculator from './CateringCalculator.svelte';
  import { BUSINESS } from '../data/business';

  let { baseUrl = '/' }: { baseUrl?: string } = $props();

  const normalizedBase = $derived(baseUrl.replace(/\/+$/, ''));
  const asset = (rel: string) => `${normalizedBase}/${rel.replace(/^\/+/, '')}`;

  let activeModal = $state<'none' | 'catering' | 'franchise'>('none');

  let partnerName = $state('');
  let targetCity = $state('Sydney, NSW');
  let experience = $state('Hospitality Owner / Multi-Site Operator');
  let contactInfo = $state('');
  let franchiseNotes = $state('');
  let franchiseError = $state('');
  let franchiseRef = $state('');
  let franchiseSummary = $state('');
  let copiedFranchise = $state(false);

  function closeModal() {
    activeModal = 'none';
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && activeModal !== 'none') {
      closeModal();
    }
  }

  function submitFranchise(e: Event) {
    e.preventDefault();
    franchiseError = '';
    if (partnerName.trim().length < 2) {
      franchiseError = 'Please enter your full name or group name.';
      return;
    }
    if (contactInfo.trim().length < 5) {
      franchiseError = 'Please enter a valid email address or Australian mobile number.';
      return;
    }

    const ref = `TCP-FRAN-${Math.floor(1000 + Math.random() * 8999)}`;
    franchiseRef = ref;
    franchiseSummary = [
      `FRANCHISE ME BABY — PARTNER DOSSIER: ${ref}`,
      `Brand: ${BUSINESS.name} (Origigi Street Food · Since 1964)`,
      `Applicant: ${partnerName.trim()}`,
      `Contact: ${contactInfo.trim()}`,
      `Target Market: ${targetCity}`,
      `Background: ${experience}`,
      franchiseNotes.trim() ? `Notes: ${franchiseNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  function copyFranchise() {
    if (!franchiseSummary) return;
    navigator.clipboard?.writeText(franchiseSummary).then(() => {
      copiedFranchise = true;
      window.setTimeout(() => {
        copiedFranchise = false;
      }, 1800);
    });
  }

  const mailtoFranchise = $derived(
    franchiseSummary
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(
          `Franchise Me Baby — ${franchiseRef} (${targetCity})`
        )}&body=${encodeURIComponent(franchiseSummary)}`
      : '#'
  );
</script>

<svelte:window onkeydown={onKeydown} />

<div class="hub-grid">
  <!-- COMPACT CATERING BANNER -->
  <article id="catering" class="hub-banner">
    <div class="hub-banner__media">
      <img
        src={asset('images/goran-tv-real.jpg')}
        alt="Goran Kapetanovic and team on set at The Cevapi Project Queen Victoria Market Melbourne"
        loading="lazy"
      />
    </div>
    <div class="hub-banner__body">
      <span class="mono hub-kicker">Events · Studio Lunches · 15–250+ Guests</span>
      <h3>Melbourne Balkan Feast Catering</h3>
      <p>
        Wood-fired somun, charcoal ćevapi, clay-pot Chimbi &amp; Kajmak by Origigi for corporate
        lunches, weddings and celebrations. From <strong>A$29/pp</strong> with up to <strong>15% group savings</strong>.
      </p>
      <div class="hub-banner__actions">
        <button
          type="button"
          class="btn btn--primary"
          onclick={() => (activeModal = 'catering')}
        >
          Open Catering Calculator &rarr;
        </button>
      </div>
    </div>
  </article>

  <!-- COMPACT FRANCHISE ME BABY BANNER -->
  <article id="franchise" class="hub-banner hub-banner--franchise">
    <div class="hub-banner__body">
      <span class="mono hub-kicker">Franchise Me Baby · Australia-Wide Expansion</span>
      <h3>Bring The Ćevapi Project to Your City</h3>
      <p>
        <strong>WE ARE ĆEVAPI.</strong> Backed by 4.7 ★ across 454 Melbourne reviews, cult daily
        queues and our proprietary <em>Kajmak by Origigi</em> &amp; smokehouse supply chain, we are
        onboarding hospitality partners in Sydney, Brisbane, Perth &amp; Adelaide.
      </p>
      <div class="hub-pills">
        <span class="mono">Proprietary Somun &amp; Kajmak Supply</span>
        <span class="mono">Proven High-Margin Format</span>
      </div>
      <div class="hub-banner__actions">
        <button
          type="button"
          class="btn btn--crimson"
          onclick={() => (activeModal = 'franchise')}
        >
          Apply — Franchise Me Baby &rarr;
        </button>
      </div>
    </div>
  </article>
</div>

{#if activeModal === 'catering'}
  <div
    class="hub-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="catering-modal-title"
    onclick={(e) => {
      if (e.target === e.currentTarget) closeModal();
    }}
  >
    <div class="hub-modal hub-modal--wide">
      <div class="hub-modal__head">
        <div>
          <span class="mono hub-kicker">Instant Melbourne Event Quote · AUD (GST Incl.)</span>
          <h3 id="catering-modal-title">Melbourne Balkan Feast Catering</h3>
        </div>
        <button type="button" class="hub-close" aria-label="Close catering modal" onclick={closeModal}>
          &times;
        </button>
      </div>
      <div class="hub-modal__body">
        <CateringCalculator />
      </div>
    </div>
  </div>
{/if}

{#if activeModal === 'franchise'}
  <div
    class="hub-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="franchise-modal-title"
    onclick={(e) => {
      if (e.target === e.currentTarget) closeModal();
    }}
  >
    <div class="hub-modal">
      <div class="hub-modal__head">
        <div>
          <span class="mono hub-kicker">Franchise Me Baby · Confidential Partner Desk</span>
          <h3 id="franchise-modal-title">Apply to Partner With The Ćevapi Project</h3>
        </div>
        <button type="button" class="hub-close" aria-label="Close franchise modal" onclick={closeModal}>
          &times;
        </button>
      </div>

      <div class="hub-modal__body">
        {#if franchiseRef}
          <div class="fran-done">
            <strong class="mono">Partner Dossier Ready: {franchiseRef}</strong>
            <pre>{franchiseSummary}</pre>
            <div class="fran-actions">
              <a href={mailtoFranchise} class="btn btn--primary btn--sm">Send Confidential Enquiry</a>
              <button type="button" class="btn btn--ghost btn--sm" onclick={copyFranchise}>
                {copiedFranchise ? 'Copied!' : 'Copy Brief'}
              </button>
              <button type="button" class="btn btn--ghost btn--sm" onclick={() => (franchiseRef = '')}>
                Edit Details
              </button>
            </div>
          </div>
        {:else}
          <form class="fran-form" onsubmit={submitFranchise}>
            <label>
              <span>Full Name / Hospitality Group *</span>
              <input type="text" bind:value={partnerName} required placeholder="e.g. Alex Petrovic" />
            </label>
            <div class="two-col">
              <label>
                <span>Target City / State</span>
                <select bind:value={targetCity}>
                  <option>Sydney, NSW</option>
                  <option>Melbourne Suburbs, VIC</option>
                  <option>Brisbane / Gold Coast, QLD</option>
                  <option>Perth, WA</option>
                  <option>Adelaide, SA</option>
                  <option>International</option>
                </select>
              </label>
              <label>
                <span>Hospitality Background</span>
                <select bind:value={experience}>
                  <option>Hospitality Owner / Multi-Site Operator</option>
                  <option>Experienced Chef / Venue Manager</option>
                  <option>Investor / Franchise Group</option>
                </select>
              </label>
            </div>
            <label>
              <span>Email Address or AU Mobile *</span>
              <input type="text" bind:value={contactInfo} required placeholder="name@company.com.au / 04XX XXX XXX" />
            </label>
            <label>
              <span>Proposed Location or Notes</span>
              <input type="text" bind:value={franchiseNotes} placeholder="High-foot-traffic CBD laneway or market site..." />
            </label>

            {#if franchiseError}
              <p class="fran-err">{franchiseError}</p>
            {/if}

            <button type="submit" class="btn btn--primary">
              Generate Franchise Partner Brief &rarr;
            </button>
            <small style="font-size:0.75rem;color:#9ba0ae;">
              Direct partner desk: {BUSINESS.email} · Strict confidentiality guaranteed.
            </small>
          </form>
        {/if}
      </div>
    </div>
  </div>
{/if}

<style lang="scss">
  .hub-grid {
    display: grid;
    gap: 1.5rem;

    @media (min-width: 900px) {
      grid-template-columns: 1.12fr 0.88fr;
    }
  }

  .hub-banner {
    background: rgba(17, 17, 17, 0.78);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;
    overflow: hidden;
    display: grid;
    transition: border-color 0.2s ease, transform 0.2s ease;

    &:hover {
      border-color: rgba(212, 175, 55, 0.48);
      transform: translateY(-2px);
    }

    @media (min-width: 620px) {
      grid-template-columns: 220px 1fr;
    }

    &--franchise {
      display: flex;
      background:
        radial-gradient(circle at 90% 10%, rgba(212, 175, 55, 0.16), transparent 50%),
        rgba(17, 17, 17, 0.84);
    }

    &__media {
      img {
        width: 100%;
        height: 100%;
        min-height: 210px;
        object-fit: cover;
        display: block;
      }
    }

    &__body {
      padding: 1.6rem 1.75rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 0.75rem;

      h3 {
        font-size: 1.55rem;
        color: #f4ebdd;
      }

      p {
        margin: 0;
        font-size: 0.92rem;
        color: #d9cdb8;
        line-height: 1.58;
      }
    }

    &__actions {
      margin-top: 0.45rem;
    }
  }

  .hub-kicker {
    font-size: 0.7rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #d4af37;
  }

  .hub-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;

    span {
      font-size: 0.72rem;
      color: #e5c158;
      border: 1px solid rgba(212, 175, 55, 0.35);
      border-radius: 999px;
      padding: 0.24rem 0.65rem;
      background: rgba(10, 10, 10, 0.6);
    }
  }

  .hub-backdrop {
    position: fixed;
    inset: 0;
    z-index: 95;
    background: rgba(10, 10, 10, 0.86);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.25rem;
  }

  .hub-modal {
    width: min(560px, 100%);
    max-height: 90vh;
    overflow-y: auto;
    background: #111111;
    border: 1px solid rgba(212, 175, 55, 0.45);
    border-radius: 20px;
    box-shadow: 0 32px 80px rgba(0, 0, 0, 0.75);

    &--wide {
      width: min(980px, 100%);
    }

    &__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.35rem 1.6rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);

      h3 {
        font-size: 1.5rem;
        margin-top: 0.25rem;
        color: #f4ebdd;
      }
    }

    &__body {
      padding: 1.45rem 1.6rem 1.65rem;
    }
  }

  .hub-close {
    width: 38px;
    height: 38px;
    border-radius: 999px;
    border: 1px solid rgba(212, 175, 55, 0.35);
    background: rgba(255, 255, 255, 0.05);
    color: #f4ebdd;
    font-size: 1.4rem;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;

    &:hover {
      border-color: #e5c158;
      color: #e5c158;
    }
  }

  .fran-form {
    display: grid;
    gap: 0.85rem;

    label {
      display: grid;
      gap: 0.3rem;
      font-size: 0.8rem;
      color: #d9cdb8;
    }

    input,
    select {
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 9px;
      padding: 0.62rem 0.8rem;
      color: #f4ebdd;
    }

    .two-col {
      display: grid;
      gap: 0.75rem;
      @media (min-width: 560px) {
        grid-template-columns: 1fr 1fr;
      }
    }
  }

  .fran-err {
    margin: 0;
    font-size: 0.82rem;
    color: #ff7a6b;
  }

  .fran-done {
    background: rgba(73, 135, 85, 0.16);
    border: 1px solid #498755;
    border-radius: 12px;
    padding: 1rem;
    display: grid;
    gap: 0.75rem;

    strong {
      color: #8ce99a;
    }

    pre {
      margin: 0;
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 0.85rem;
      border-radius: 8px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.74rem;
      white-space: pre-wrap;
      color: #f4ebdd;
    }
  }

  .fran-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
