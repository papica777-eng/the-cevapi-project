<script lang="ts">
  import { BUSINESS, TRADING_HOURS } from '../data/business';

  interface MelbourneClock {
    dayIndex: number;
    dayName: string;
    timeStr: string;
    isOpen: boolean;
    statusHeadline: string;
    detailText: string;
  }

  function computeMelbourneStatus(): MelbourneClock {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Melbourne',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    }).formatToParts(now);

    const wMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const wdStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Thu';
    const hourNum = Number(parts.find((p) => p.type === 'hour')?.value ?? '12') % 24;
    const minNum = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const tzName = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'AEDT';
    const dayIndex = wMap[wdStr] ?? 4;
    const minsNow = hourNum * 60 + minNum;

    const timeStr = `${String(hourNum).padStart(2, '0')}:${String(minNum).padStart(2, '0')} ${tzName}`;
    const todayRule = TRADING_HOURS.find((h) => h.dayIndex === dayIndex);

    if (
      todayRule &&
      todayRule.openHour !== null &&
      todayRule.closeHour !== null
    ) {
      const openM = todayRule.openHour * 60 + todayRule.openMin;
      const closeM = todayRule.closeHour * 60 + todayRule.closeMin;
      if (minsNow >= openM && minsNow < closeM) {
        const closeHr = todayRule.closeHour > 12 ? `${todayRule.closeHour - 12}:00 PM` : `${todayRule.closeHour}:00 PM`;
        return {
          dayIndex,
          dayName: todayRule.dayName,
          timeStr,
          isOpen: true,
          statusHeadline: `OPEN NOW · Charcoal Fired`,
          detailText: `Walk-in service until ${closeHr} · ${BUSINESS.address}`,
        };
      }
    }

    for (let offset = 0; offset < 7; offset++) {
      const checkIdx = (dayIndex + offset) % 7;
      const rule = TRADING_HOURS.find((h) => h.dayIndex === checkIdx);
      if (!rule || rule.openHour === null) continue;
      const openM = rule.openHour * 60 + rule.openMin;
      if (offset === 0 && minsNow >= openM) continue;
      const dayLabel = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : rule.dayName;
      const openHr = `${rule.openHour}:00 AM`;
      return {
        dayIndex,
        dayName: todayRule?.dayName ?? wdStr,
        timeStr,
        isOpen: false,
        statusHeadline: `CLOSED · Walk-In Terrace`,
        detailText: `Next Coal Service: ${dayLabel} ${openHr}`,
      };
    }

    return {
      dayIndex,
      dayName: wdStr,
      timeStr,
      isOpen: false,
      statusHeadline: 'Queen Vic Market Grill',
      detailText: BUSINESS.address,
    };
  }

  let clock = $state<MelbourneClock>(computeMelbourneStatus());

  $effect(() => {
    const id = window.setInterval(() => {
      clock = computeMelbourneStatus();
    }, 15000);
    return () => window.clearInterval(id);
  });
</script>

<div class="live-strip" role="status" aria-live="polite">
  <div class="live-strip__left">
    <span class="status-pill" class:is-open={clock.isOpen}>
      <span class="pulse-dot" class:is-open={clock.isOpen}></span>
      <strong>{clock.statusHeadline}</strong>
    </span>
    <span class="detail">{clock.detailText}</span>
  </div>
  <div class="live-strip__right">
    <span class="mono melb-time">Melbourne {clock.dayName.slice(0, 3)} {clock.timeStr}</span>
    <span class="rating-pill">&starf; {BUSINESS.rating} ({BUSINESS.reviewCount})</span>
  </div>
</div>

<style lang="scss">
  .live-strip {
    background: #fbf9f4;
    color: #0d0d0d;
    border: 2px solid #0d0d0d;
    box-shadow: 4px 4px 0 #0d0d0d;
    padding: 0.72rem 1rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.76rem;

    &__left,
    &__right {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
    }
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    padding: 0.2rem 0.58rem;
    border: 1.5px solid #0d0d0d;
    background: #f7c948;
    color: #0d0d0d;
    text-transform: uppercase;

    &.is-open {
      background: #2f6f4e;
      color: #fbf9f4;
    }
  }

  .pulse-dot {
    width: 8px;
    height: 8px;
    background: #ee4b2b;
    flex-shrink: 0;

    &.is-open {
      background: #98f5b1;
    }
  }

  .detail {
    color: #222220;
    font-weight: 500;
  }

  .melb-time {
    color: #525049;
    font-size: 0.72rem;
  }

  .rating-pill {
    font-weight: 700;
    background: #0d0d0d;
    color: #f7c948;
    padding: 0.2rem 0.56rem;
  }
</style>
