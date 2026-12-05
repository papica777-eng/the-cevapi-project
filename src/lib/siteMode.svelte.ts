export type SiteMode = 'option1' | 'option2' | 'option3' | 'option4' | 'option5' | 'option6' | 'option7';

const STORAGE_KEY = 'tcp-site-mode';

function isSiteMode(val: string | null | undefined): val is SiteMode {
  return (
    val === 'option1' ||
    val === 'option2' ||
    val === 'option3' ||
    val === 'option4' ||
    val === 'option5' ||
    val === 'option6' ||
    val === 'option7'
  );
}

function readInitialMode(): SiteMode {
  if (typeof window === 'undefined') return 'option4';
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('mode');
    if (param === '1' || param === 'option1') return 'option1';
    if (param === '2' || param === 'option2') return 'option2';
    if (param === '3' || param === 'option3') return 'option3';
    if (param === '4' || param === 'option4') return 'option4';
    if (param === '5' || param === 'option5') return 'option5';
    if (param === '6' || param === 'option6') return 'option6';
    if (param === '7' || param === 'option7') return 'option7';

    const attr = document.documentElement.dataset.siteMode;
    if (isSiteMode(attr)) return attr;

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isSiteMode(stored)) return stored;
  } catch {
    // Storage or URL API unavailable
  }
  return 'option4';
}

class SiteModeStore {
  current = $state<SiteMode>('option4');
  initialized = false;

  init(): SiteMode {
    if (typeof window === 'undefined') return this.current;
    const mode = readInitialMode();
    this.current = mode;
    this.applyDom(mode, false);
    if (!this.initialized) {
      this.initialized = true;
      window.addEventListener('cevapi:site-mode', (ev: Event) => {
        const next = (ev as CustomEvent<{ mode?: SiteMode }>).detail?.mode;
        if (isSiteMode(next)) {
          this.current = next;
          this.applyDom(next, false);
        }
      });
    }
    return mode;
  }

  set(mode: SiteMode): void {
    this.current = mode;
    this.applyDom(mode, true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cevapi:site-mode', { detail: { mode } }));
    }
  }

  private applyDom(mode: SiteMode, syncUrl: boolean): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.siteMode = mode;
    if (!syncUrl || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
      const url = new URL(window.location.href);
      url.searchParams.set(
        'mode',
        mode === 'option1'
          ? '1'
          : mode === 'option2'
            ? '2'
            : mode === 'option3'
              ? '3'
              : mode === 'option4'
                ? '4'
                : mode === 'option5'
                  ? '5'
                  : mode === 'option6'
                    ? '6'
                    : '7'
      );
      window.history.replaceState(null, '', url.toString());
    } catch {
      // Ignore storage/history failures in restricted sandboxes
    }
  }
}

export const siteMode = new SiteModeStore();

export function initSiteMode(): SiteMode {
  return siteMode.init();
}

export function setSiteMode(mode: SiteMode): void {
  siteMode.set(mode);
}
