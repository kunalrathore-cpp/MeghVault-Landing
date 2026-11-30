/* Shared DOM, pointer capability, and navigation helpers. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function canAnimate() {
    return Boolean(window.gsap);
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
    canAnimate,
    cleanUrlHash,
    isPrimaryUnmodifiedClick,
  };
})();
