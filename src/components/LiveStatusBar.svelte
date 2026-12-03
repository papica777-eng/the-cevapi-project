<script lang="ts">
  import { BUSINESS, TRADING_HOURS } from '../data/business';

  interface MelbourneClock {
    dayIndex: number;
    dayName: string;
    timeStr: string;
    isOpen: boolean;
    statusHeadline: string;
    detailText: string;
    isPeak: boolean;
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
        const isPeak = (minsNow >= 705 && minsNow <= 855) || (dayIndex === 6 && minsNow >= 1050);
        const closeHr = todayRule.closeHour > 12 ? `${todayRule.closeHour - 12}:00 PM` : `${todayRule.closeHour}:00 PM`;
        return {
          dayIndex,
          dayName: todayRule.dayName,
          timeStr,
          isOpen: true,
          statusHeadline: `OPEN NOW · Charcoal Fired`,
          detailText: `Until ${closeHr} · ${BUSINESS.address}`,
          isPeak,
        };
      }
    }

    // Find next open day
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
        statusHeadline: `CLOSED · Pre-order Available`,
        detailText: `Next Grill Service: ${dayLabel} ${openHr}`,
        isPeak: false,
      };
    }

    return {
      dayIndex,
      dayName: wdStr,
      timeStr,
      isOpen: false,
      statusHeadline: 'Queen Vic Market Grill',
      detailText: BUSINESS.address,
      isPeak: false,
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
  <div class="live-strip__inner">
    <div class="live-strip__left">
      <span class="status-pill" class:is-open={clock.isOpen}>
        <span class="pulse-dot" class:is-open={clock.isOpen}></span>
        <strong>{clock.statusHeadline}</strong>
      </span>
      <span class="sep">&middot;</span>
      <span class="detail">{clock.detailText}</span>
    </div>
    <div class="live-strip__right">
      <span class="mono melb-time">Melbourne {clock.dayName.slice(0, 3)} {clock.timeStr}</span>
      <a href="#visit" class="rating-pill">&starf; {BUSINESS.rating} ({BUSINESS.reviewCount})</a>
    </div>
  </div>
</div>

<style lang="scss">
  .live-strip {
    background: rgba(17, 17, 17, 0.84);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 999px;
    padding: 0.42rem 0.9rem;
    font-size: 0.76rem;
    color: #f4ebdd;
    display: inline-block;
    max-width: 100%;

    @media (max-width: 640px) {
      border-radius: 14px;
      padding: 0.5rem 0.75rem;
    }
  }

  .live-strip__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem 0.9rem;
  }

  .live-strip__left,
  .live-strip__right {
    display: flex;
    align-items: center;
    gap: 0.48rem;
    flex-wrap: wrap;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.16rem 0.56rem;
    border-radius: 999px;
    background: rgba(212, 175, 55, 0.14);
    border: 1px solid rgba(212, 175, 55, 0.42);
    color: #e5c158;

    &.is-open {
      background: rgba(73, 196, 105, 0.14);
      border-color: rgba(73, 196, 105, 0.45);
      color: #6ee78e;
    }
  }

  .pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: #d4af37;
    flex-shrink: 0;

    &.is-open {
      background: #49c469;
      box-shadow: 0 0 0 3px rgba(73, 196, 105, 0.22);
    }
  }

  .sep {
    color: rgba(244, 235, 221, 0.3);
  }

  .detail {
    color: #d9cdb8;
  }

  .melb-time {
    color: #9ba0ae;
    font-size: 0.71rem;
  }

  .rating-pill {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
    font-size: 0.71rem;
    color: #0a0a0a;
    background: linear-gradient(135deg, #d4af37 0%, #e5c158 100%);
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
  }
</style>
