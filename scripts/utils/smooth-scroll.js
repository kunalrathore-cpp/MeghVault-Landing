/* GSAP ScrollSmoother initialization and smooth power3.inOut anchor scrolling. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  let smoother = null;
  let navScrollTween = null;

  function cancelNavScroll() {
    if (!navScrollTween) return;
    navScrollTween.kill();
    navScrollTween = null;
  }

  function init() {
    if (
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
      smooth: 1.5,
      smoothTouch: 0.1,
      effects: true,
      ignoreMobileResize: true,
    });

    window.addEventListener('wheel', cancelNavScroll, { passive: true });
    window.addEventListener('touchstart', cancelNavScroll, { passive: true });

    return smoother;
  }

  function getSmoother() {
    return smoother;
  }

  function scrollToY(targetY, { onArrive } = {}) {
    cancelNavScroll();

    if (smoother && window.gsap) {
      const maxY = window.ScrollTrigger
        ? window.ScrollTrigger.maxScroll(window)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clampedY = Math.max(0, Math.min(maxY, targetY));
      const startY = smoother.scrollTop();
      const distance = Math.abs(clampedY - startY);

      if (distance < 2) {
        onArrive?.();
        return;
      }

      const duration = Math.min(1.4, Math.max(0.75, distance / 1000 + 0.55));
      const scrollState = { y: startY };

      navScrollTween = window.gsap.to(scrollState, {
        y: clampedY,
        duration,
        ease: 'power3.inOut',
        onUpdate: () => smoother.scrollTop(scrollState.y),
        onComplete: () => {
          navScrollTween = null;
          onArrive?.();
        },
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      onArrive?.();
    }
  }

  function scrollToSection(section, { moveFocus = true } = {}) {
    if (!section) return;
    app.dom?.cleanUrlHash();
    app.navbar?.setOpen(false);

    const focusTarget = moveFocus
      ? (section.id === 'main' ? section : section.querySelector('h2'))
      : null;

    if (smoother) {
      const margin = Number.parseFloat(window.getComputedStyle(section).scrollMarginBlockStart) || 0;
      const targetY = smoother.offset(section, margin ? `top ${margin}px` : 'top top', true);
      scrollToY(targetY, {
        onArrive: () => focusTarget?.focus({ preventScroll: true }),
      });
    } else {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      focusTarget?.focus({ preventScroll: true });
    }
  }

  app.scroll = {
    init,
    getSmoother,
    scrollToY,
    scrollToSection,
  };
})();
