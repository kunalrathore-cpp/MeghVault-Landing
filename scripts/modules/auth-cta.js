/* Check the API session without reading or exposing its HttpOnly cookie. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});
  const SESSION_URL = 'https://api.meghvault.cloud/api/user/session-status';
  const DASHBOARD_URL = 'https://app.meghvault.cloud/';
  const SIGN_IN_URL = 'https://app.meghvault.cloud/auth';
  let link = null;
  let initialized = false;
  let pending = false;

  function render(authenticated) {
    if (!link) return;
    link.textContent = authenticated ? 'Dashboard' : 'Get started';
    link.href = authenticated ? DASHBOARD_URL : SIGN_IN_URL;
  }

  async function refresh() {
    if (!link || pending) return;
    pending = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    try {
      const response = await window.fetch(SESSION_URL, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!response.ok) {
        render(false);
        return;
      }
      const session = await response.json();
      render(session?.role === 'Admin' || session?.role === 'User');
    } catch {
      // The landing page and sign-in link remain usable during API/network errors.
      render(false);
    } finally {
      window.clearTimeout(timer);
      pending = false;
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;
    link = document.querySelector('[data-session-cta]');
    if (!link) return;
    render(false);
    // Refresh after login/logout in another tab or a back-forward cache restore.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void refresh();
    });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) void refresh();
    });
    return refresh();
  }

  app.authCta = { init };
})();
