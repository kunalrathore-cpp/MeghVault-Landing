/* Theme manager: persists light/dark preference, updates theme-color, and swaps themed assets cleanly. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});
  const STORAGE_KEY = 'meghvault-theme';
  const THEME_COLORS = { light: '#f2f7ff', dark: '#050a18' };
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

  let toggleBtn = null;
  let themeMeta = null;
  let switchTimer = null;

  function getSavedTheme() {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in private browsing or restricted environments.
    }
  }

  function getTheme() {
    const current = document.documentElement.dataset.theme;
    if (current === 'light' || current === 'dark') return current;
    return getSavedTheme() || (colorSchemeMedia.matches ? 'dark' : 'light');
  }

  function syncThemedImages(theme) {
    document.querySelectorAll('img[data-light-src][data-dark-src]').forEach((img) => {
      const targetSrc = theme === 'dark' ? img.dataset.darkSrc : img.dataset.lightSrc;
      const targetSrcset = theme === 'dark' ? img.dataset.darkSrcset : img.dataset.lightSrcset;
      const targetW = theme === 'dark' ? img.dataset.darkWidth : img.dataset.lightWidth;
      const targetH = theme === 'dark' ? img.dataset.darkHeight : img.dataset.lightHeight;

      if (targetSrcset !== undefined) {
        if (targetSrcset) img.setAttribute('srcset', targetSrcset);
        else img.removeAttribute('srcset');
      }

      if (targetSrc && img.getAttribute('src') !== targetSrc) {
        img.setAttribute('src', targetSrc);
      }

      if (targetW) img.setAttribute('width', targetW);
      if (targetH) img.setAttribute('height', targetH);
    });
  }

  function syncToggleUI(theme) {
    if (!toggleBtn) return;
    const isDark = theme === 'dark';
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    toggleBtn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  function applyTheme(theme, { persist = false, animate = false } = {}) {
    const nextTheme = theme === 'dark' ? 'dark' : 'light';

    if (animate) {
      window.clearTimeout(switchTimer);
      document.documentElement.classList.add('is-theme-switching');
      switchTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('is-theme-switching');
      }, 300);
    }

    document.documentElement.dataset.theme = nextTheme;
    if (themeMeta) themeMeta.setAttribute('content', THEME_COLORS[nextTheme]);
    if (persist) saveTheme(nextTheme);

    syncThemedImages(nextTheme);
    syncToggleUI(nextTheme);

    if (animate && app.dom?.canAnimate()) {
      if (toggleBtn) {
        window.gsap.fromTo(
          toggleBtn.querySelectorAll('svg'),
          { rotation: -24, scale: 0.8 },
          { rotation: 0, scale: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' },
        );
      }
      const heroImg = document.querySelector('.dashboard-image');
      if (heroImg) {
        window.gsap.fromTo(heroImg, { opacity: 0.65, scale: 0.985 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,transform' });
      }
    }

    window.requestAnimationFrame(() => window.ScrollTrigger?.refresh());
  }

  function toggle() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, { persist: true, animate: true });
  }

  function init() {
    toggleBtn = document.querySelector('[data-theme-toggle]');
    themeMeta = document.querySelector('meta[name="theme-color"]');

    applyTheme(getTheme(), { persist: false, animate: false });

    toggleBtn?.addEventListener('click', toggle);

    colorSchemeMedia.addEventListener('change', (event) => {
      if (getSavedTheme()) return;
      applyTheme(event.matches ? 'dark' : 'light', { persist: false, animate: true });
    });
  }

  app.theme = {
    init,
    toggle,
    applyTheme,
    getTheme,
  };
})();
