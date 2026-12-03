<script lang="ts">
  import { BUSINESS, TRADING_HOURS } from '../data/business';

  let guestCount = $state(8);
  let targetDate = $state('');
  let targetSlot = $state('12:30 PM');
  let bookingName = $state('');
  let bookingPhone = $state('');
  let tablePref = $state('Outdoor Laneway (By the Yellow Fićo)');
  let errorMsg = $state('');
  let confirmedCode = $state('');
  let bookingText = $state('');
  let copiedBooking = $state(false);

  const selectedDayRule = $derived.by(() => {
    if (!targetDate) return null;
    const d = new Date(`${targetDate}T12:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    return TRADING_HOURS.find((h) => h.dayIndex === d.getDay()) ?? null;
  });

  const isClosedDay = $derived(
    selectedDayRule !== null && selectedDayRule.openHour === null
  );

  function submitBooking(e: Event) {
    e.preventDefault();
    errorMsg = '';

    if (isClosedDay && selectedDayRule) {
      errorMsg = `We are closed on ${selectedDayRule.dayName}s (Market closed). Please pick Tue, Thu, Fri, Sat or Sun.`;
      return;
    }
    if (bookingName.trim().length < 2) {
      errorMsg = 'Please enter a name for the table.';
      return;
    }
    if (bookingPhone.trim().length < 6) {
      errorMsg = 'Please enter a valid phone number or email.';
      return;
    }

    const code = `TCP-TBL-${Math.floor(1000 + Math.random() * 8999)}`;
    confirmedCode = code;
    bookingText = [
      `LANEWAY TABLE REQUEST: ${code}`,
      `Venue: ${BUSINESS.name} · ${BUSINESS.address}`,
      `Guest: ${bookingName.trim()} (${bookingPhone.trim()})`,
      `Party Size: ${guestCount} guests`,
      `Date & Time: ${targetDate || 'Walk-in Priority'} @ ${targetSlot}`,
      `Seating Preference: ${tablePref}`,
    ].join('\n');
  }

  function copyBooking() {
    if (!bookingText) return;
    navigator.clipboard?.writeText(bookingText).then(() => {
      copiedBooking = true;
      window.setTimeout(() => {
        copiedBooking = false;
      }, 1800);
    });
  }

  const mailtoBooking = $derived(
    bookingText
      ? `mailto:${BUSINESS.email}?subject=${encodeURIComponent(
          `Table Request ${confirmedCode} — ${guestCount} Guests`
        )}&body=${encodeURIComponent(bookingText)}`
      : '#'
  );
</script>

<div class="booking-card">
  <div class="booking-card__head">
    <span class="mono tag">Walk-ins Only (1–6 Guests) · Group Tables 8–16+</span>
    <h3>Walk-ins Welcome · Group Tables</h3>
    <p>
      For 1–6 guests, simply walk in on Dhanga Djeembana Walk (no reservation needed) or order
      Express Click &amp; Collect above. Bringing a crew of 8–16+? Lock a long laneway table below.
    </p>
  </div>

  {#if confirmedCode}
    <div class="booking-done">
      <strong class="mono">Confirmed Table Lock: {confirmedCode}</strong>
      <pre>{bookingText}</pre>
      <div class="actions">
        <a href={mailtoBooking} class="btn btn--primary btn--sm">Send SMS / Email Confirmation</a>
        <a
          href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Table at The Ćevapi Project (${guestCount} guests)`)}&location=${encodeURIComponent(BUSINESS.address)}&details=${encodeURIComponent(bookingText)}`}
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--ghost btn--sm"
        >
          Add to Calendar &nearr;
        </a>
        <button type="button" class="btn btn--ghost btn--sm" onclick={copyBooking}>
          {copiedBooking ? 'Copied!' : 'Copy Pass'}
        </button>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          onclick={() => (confirmedCode = '')}
        >
          New Booking
        </button>
      </div>
    </div>
  {:else}
    <form class="booking-form" onsubmit={submitBooking}>
      <div class="two-col">
        <label>
          <span>Party Size</span>
          <select bind:value={guestCount}>
            <option value={8}>8 Guests (Laneway Table)</option>
            <option value={10}>10 Guests</option>
            <option value={12}>12 Guests (Long Table)</option>
            <option value={16}>16 Guests (Full Crew)</option>
            <option value={20}>20+ Guests (Private Group)</option>
          </select>
        </label>

        <label>
          <span>Date (Tue, Thu–Sun)</span>
          <input type="date" bind:value={targetDate} required />
        </label>
      </div>

      {#if isClosedDay && selectedDayRule}
        <p class="warn-closed">
          Heads up: Queen Victoria Market Grill is closed on {selectedDayRule.dayName}s.
        </p>
      {/if}

      <div class="two-col">
        <label>
          <span>Arrival Time</span>
          <select bind:value={targetSlot}>
            <option>09:00 AM (Morning Somun)</option>
            <option>12:00 PM (Lunch Rush)</option>
            <option>01:30 PM</option>
            <option>03:00 PM</option>
            <option>06:00 PM (Sat Evening)</option>
            <option>07:00 PM (Sat Evening)</option>
          </select>
        </label>

        <label>
          <span>Seating Zone</span>
          <select bind:value={tablePref}>
            <option>Outdoor Laneway (By the Yellow Fićo)</option>
            <option>Indoor Grill Counter</option>
            <option>No Preference</option>
          </select>
        </label>
      </div>

      <div class="two-col">
        <label>
          <span>Your Name *</span>
          <input type="text" bind:value={bookingName} required placeholder="Full Name" />
        </label>
        <label>
          <span>Mobile or Email *</span>
          <input type="text" bind:value={bookingPhone} required placeholder="04XX XXX XXX" />
        </label>
      </div>

      {#if errorMsg}
        <p class="err">{errorMsg}</p>
      {/if}

      <button type="submit" class="btn btn--primary full">
        Request Group Table &rarr;
      </button>
    </form>
  {/if}
</div>

<style lang="scss">
  .booking-card {
    background: linear-gradient(180deg, rgba(22, 22, 22, 0.96), rgba(17, 17, 17, 0.99));
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;
    padding: 1.5rem;
  }

  .booking-card__head {
    margin-bottom: 1.15rem;

    .tag {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #d4af37;
    }

    h3 {
      font-size: 1.45rem;
      margin: 0.28rem 0 0.35rem;
      color: #f4ebdd;
    }

    p {
      margin: 0;
      font-size: 0.88rem;
      color: #d9cdb8;
    }
  }

  .booking-form {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;

    .two-col {
      display: grid;
      gap: 0.65rem;
      @media (min-width: 560px) {
        grid-template-columns: 1fr 1fr;
      }
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.79rem;
      color: #d9cdb8;
    }

    input,
    select {
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      padding: 0.56rem 0.75rem;
      color: #f4ebdd;
    }
  }

  .warn-closed,
  .err {
    margin: 0;
    font-size: 0.82rem;
    color: #ff7a6b;
  }

  .full {
    width: 100%;
  }

  .booking-done {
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
      font-size: 0.74rem;
      white-space: pre-wrap;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  }
</style>
