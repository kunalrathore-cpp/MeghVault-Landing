/* Shared DOM, pointer capability, and navigation helpers. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const systemMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionListeners = new Set();
  let motionOverride = null;
  try { const saved = window.localStorage?.getItem('meghvault-motion'); if (saved === 'full' || saved === 'reduced') motionOverride = saved; } catch {}
  const reducedMotion = {
    get matches() { return motionOverride ? motionOverride === 'reduced' : systemMotion.matches; },
    addEventListener(type, listener) { if (type === 'change') motionListeners.add(listener); },
    removeEventListener(type, listener) { if (type === 'change') motionListeners.delete(listener); },
  };
  function syncMotionUI() {
    document.documentElement.dataset.motion = reducedMotion.matches ? 'reduced' : 'full';
    document.querySelectorAll('[data-motion-toggle]').forEach(button => {
      button.textContent = reducedMotion.matches ? 'Enable motion' : 'Reduce motion';
      button.setAttribute('aria-pressed', String(!reducedMotion.matches));
    });
  }
  function notifyMotion() {
    syncMotionUI();
    motionListeners.forEach(listener => listener({ matches: reducedMotion.matches }));
  }
  function setMotion(enabled) {
    motionOverride = enabled ? 'full' : 'reduced';
    try { window.localStorage?.setItem('meghvault-motion', motionOverride); } catch {}
    notifyMotion();
  }
  function init() {
    syncMotionUI();
    systemMotion.addEventListener('change', () => { if (!motionOverride) notifyMotion(); });
    document.querySelectorAll('[data-motion-toggle]').forEach(button => button.addEventListener('click', () => setMotion(reducedMotion.matches)));
  }

  function canAnimate() {
    return Boolean(window.gsap) && !reducedMotion.matches;
  }

  function cleanUrlHash() {
    if (!window.location.hash) return;
    const cleanUrl = new URL(window.location.href);
    cleanUrl.hash = '';
    window.history.replaceState(window.history.state, '', cleanUrl);
  }

  function isPrimaryUnmodifiedClick(event) {
    return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  app.dom = {
    finePointer,
    reducedMotion,
    init,
    setMotion,
    canAnimate,
    cleanUrlHash,
    isPrimaryUnmodifiedClick,
  };
})();
