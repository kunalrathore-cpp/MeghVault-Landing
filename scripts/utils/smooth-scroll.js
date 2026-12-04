/* GSAP ScrollSmoother initialization and jitter-free anchor scrolling. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  let smoother = null;
  let pendingOnArrive = null;
  let suppressFocusScroll = false;

  function clearPendingArrive() {
    pendingOnArrive = null;
  }

  function flushPendingArrive() {
    if (!pendingOnArrive) return;
    const callback = pendingOnArrive;
    pendingOnArrive = null;
    callback();
  }

  function init() {
    app.dom?.reducedMotion.addEventListener('change', (event) => {
      if (event.matches) {
        smoother?.kill();
        smoother = null;
        clearPendingArrive();
        document.documentElement.classList.remove('has-gsap-smoother');
      } else {
        createSmoother();
      }
    });
    window.addEventListener('wheel', clearPendingArrive, { passive: true });
    window.addEventListener('touchstart', clearPendingArrive, { passive: true });
    return createSmoother();
  }

  function createSmoother() {
    if (
      app.dom?.reducedMotion.matches ||
      smoother ||
      !window.gsap ||
      typeof window.gsap.registerPlugin !== 'function' ||
      typeof window.ScrollTrigger !== 'function' ||
      typeof window.ScrollSmoother !== 'function'
    ) {
      return null;
    }

    const { gsap, ScrollTrigger, ScrollSmoother } = window;
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
    document.documentElement.classList.add('has-gsap-smoother');

    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 0.85,
      smoothTouch: 0,
      ease: 'power3.out',
      effects: false,
      ignoreMobileResize: true,
      onFocusIn: () => !suppressFocusScroll,
      onStop: flushPendingArrive,
    });

    return smoother;
  }

  function getSmoother() {
    return smoother;
  }

  function scrollToY(targetY, { onArrive } = {}) {
    clearPendingArrive();

    const maxY = window.ScrollTrigger
      ? window.ScrollTrigger.maxScroll(window)
      : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedY = Math.max(0, Math.min(maxY, targetY));

    // Delegate desktop smooth glides directly to ScrollSmoother's single scrub tween
    // to avoid per-frame scrollTop()/window.scrollTo() fighting native scroll events.
    if (smoother && !window.ScrollTrigger?.isTouch) {
      const currentVisualY = smoother.scrollTop();
      if (Math.abs(clampedY - currentVisualY) < 2 && Math.abs(clampedY - window.scrollY) < 2) {
        onArrive?.();
        return;
      }

      pendingOnArrive = onArrive || null;
      smoother.scrollTo(clampedY, true);
      return;
    }

    window.scrollTo({ top: clampedY, behavior: app.dom?.reducedMotion.matches ? 'auto' : 'smooth' });
    onArrive?.();
  }

  function scrollToSection(section, { moveFocus = true } = {}) {
    if (!section) return;
    app.dom?.cleanUrlHash();
    app.navbar?.setOpen(false);

    const focusTarget = moveFocus
      ? (section.id === 'main' ? section : section.querySelector('h2'))
      : null;

    const focusOnArrive = () => {
      if (!focusTarget) return;
      suppressFocusScroll = true;
      focusTarget.focus({ preventScroll: true });
      suppressFocusScroll = false;
    };

    if (smoother) {
      const margin = Number.parseFloat(window.getComputedStyle(section).scrollMarginBlockStart) || 0;
      const content = smoother.content();
      const targetY = content && !window.ScrollTrigger?.isTouch
        ? section.getBoundingClientRect().top - content.getBoundingClientRect().top - margin
        : Math.max(0, section.getBoundingClientRect().top + window.scrollY - margin);
      scrollToY(targetY, { onArrive: focusOnArrive });
    } else {
      section.scrollIntoView({ behavior: app.dom?.reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
      focusOnArrive();
    }
  }

  app.scroll = {
    init,
    getSmoother,
    scrollToY,
    scrollToSection,
  };
})();
