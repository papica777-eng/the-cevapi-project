export type SiteMode = 'option1' | 'option2';

const STORAGE_KEY = 'tcp-site-mode';

function readInitialMode(): SiteMode {
  if (typeof window === 'undefined') return 'option2';
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('mode');
    if (param === '1' || param === 'option1') return 'option1';
    if (param === '2' || param === 'option2') return 'option2';

    const attr = document.documentElement.dataset.siteMode;
    if (attr === 'option1') return 'option1';
    if (attr === 'option2') return 'option2';

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'option1') return 'option1';
    if (stored === 'option2') return 'option2';
  } catch {
    // Storage or URL API unavailable
  }
  return 'option2';
}

class SiteModeStore {
  current = $state<SiteMode>('option2');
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
        if (next === 'option1' || next === 'option2') {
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
      url.searchParams.set('mode', mode === 'option1' ? '1' : '2');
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
