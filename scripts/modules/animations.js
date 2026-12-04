/* GSAP entrances, scrubbed parallax, 3D hero tilt, tactile hover/click motions, and ScrollTrigger reveals. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  let motionContext = null;
  let motionCleanup = [];
  function listen(target, type, handler) {
    const safeHandler = motionContext.add(null, handler);
    target.addEventListener(type, safeHandler);
    motionCleanup.push(() => target.removeEventListener(type, safeHandler));
  }

  function initHeroAnimations(gsap) {
    // Animate only transforms on above-the-fold LCP elements so first paint/LCP are never delayed.
    gsap.from('.site-header .brand, .site-header .header-nav a, .site-header .header-actions > *', {
      y: -8,
      duration: 0.5,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
    });

    gsap.from('.hero-copy .eyebrow, .hero-copy h1, .hero-description, .hero-actions', {
      y: 20,
      duration: 0.65,
      stagger: 0.07,
      ease: 'power3.out',
      clearProps: 'transform',
    });

    gsap.from('.hero-artwork', {
      y: 22,
      scale: 0.975,
      duration: 0.75,
      ease: 'power3.out',
      clearProps: 'transform',
    });

    gsap.to('.hero-artwork', {
      y: -48,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero-shell',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    const heroSection = document.querySelector('.hero');
    const dashboardImg = document.querySelector('.dashboard-image');
    if (heroSection && dashboardImg && app.dom?.finePointer.matches) {
      const rotY = gsap.quickTo(dashboardImg, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      const rotX = gsap.quickTo(dashboardImg, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const shiftX = gsap.quickTo(dashboardImg, 'x', { duration: 0.5, ease: 'power3.out' });
      const shiftY = gsap.quickTo(dashboardImg, 'y', { duration: 0.5, ease: 'power3.out' });
      gsap.set(dashboardImg, { transformPerspective: 1100 });

      listen(heroSection, 'pointermove', (event) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        rotY(nx * 12);
        rotX(-ny * 9);
        shiftX(nx * 16);
        shiftY(ny * 12);
      });

      listen(heroSection, 'pointerleave', () => {
        rotY(0);
        rotX(0);
        shiftX(0);
        shiftY(0);
      });
    }
  }

  function initPointerMicroInteractions(gsap) {
    if (!app.dom?.finePointer.matches) return;

    const bindHover = (selector, childSelector, enterVars, leaveVars) => {
      document.querySelectorAll(selector).forEach((el) => {
        const target = childSelector ? el.querySelector(childSelector) : el;
        if (!target) return;
        listen(el, 'pointerenter', () => gsap.to(target, enterVars));
        listen(el, 'pointerleave', () => gsap.to(target, leaveVars));
      });
    };

    bindHover(
      '.brand, .footer-brand-link',
      'img',
      { y: -2, rotation: -6, scale: 1.08, duration: 0.3, ease: 'back.out(2)' },
      { y: 0, rotation: 0, scale: 1, duration: 0.3, ease: 'power2.out' },
    );

    bindHover(
      '.button-primary, .button-cta',
      'svg',
      { x: 5, duration: 0.25, ease: 'power2.out' },
      { x: 0, duration: 0.25, ease: 'power2.out' },
    );

    bindHover(
      '.provider-trigger',
      'img',
      { y: -3, scale: 1.15, duration: 0.28, ease: 'back.out(2)' },
      { y: 0, scale: 1, duration: 0.25, ease: 'power2.out' },
    );

    bindHover(
      '.footer-social',
      'img',
      { y: -2, scale: 1.16, duration: 0.25, ease: 'back.out(2)' },
      { y: 0, scale: 1, duration: 0.25, ease: 'power2.out' },
    );
  }

  function initFeatureCards(gsap, ScrollTrigger, layout) {
    if (layout.featuresHeadingBelow && layout.featuresHeading) {
      gsap.from(layout.featuresHeading, {
        y: 36,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: layout.featuresHeading, start: 'top 90%', once: true },
      });
    }

    if (layout.featureCardsBelow.length) {
      gsap.set(layout.featureCardsBelow, { autoAlpha: 0, y: 48, scale: 0.94 });
      ScrollTrigger.batch(layout.featureCardsBelow, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.12,
            overwrite: true,
            clearProps: 'transform,opacity,visibility',
          });
        },
      });
    }

    document.querySelectorAll('.feature-card').forEach((card) => {
      const icon = card.querySelector('.feature-icon');
      const art = card.querySelector('.feature-art');

      if (app.dom?.finePointer.matches) {
        listen(card, 'pointerenter', () => {
          gsap.to(card, { y: -6, duration: 0.3, ease: 'power2.out' });
          if (icon) gsap.to(icon, { scale: 1.12, rotation: -6, duration: 0.3, ease: 'back.out(2)' });
          if (art) gsap.to(art, { '--art-y': '-8px', '--art-scale': 1.06, duration: 0.35, ease: 'power2.out' });
        });
        listen(card, 'pointerleave', () => {
          gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out' });
          if (icon) gsap.to(icon, { scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' });
          if (art) gsap.to(art, { '--art-y': '0px', '--art-scale': 1, duration: 0.35, ease: 'power2.out' });
        });
      }

      listen(card, 'click', () => {
        const tl = gsap.timeline();
        tl.to(card, { scale: 0.98, duration: 0.1, ease: 'power2.in' }).to(card, { scale: 1, duration: 0.32, ease: 'back.out(2)' });
        if (card.classList.contains('feature-organize') && art) {
          tl.fromTo(art, { '--art-scale': 1.1, '--art-y': '-12px' }, { '--art-scale': 1.06, '--art-y': '-4px', duration: 0.42, ease: 'back.out(2)' }, 0);
        } else if (card.classList.contains('feature-preview') && icon) {
          tl.fromTo(icon, { scale: 1.28 }, { scale: 1.06, duration: 0.4, ease: 'back.out(2)' }, 0);
        } else if (card.classList.contains('feature-import') && icon) {
          tl.fromTo(icon, { y: -6 }, { y: 0, duration: 0.42, ease: 'bounce.out' }, 0);
        } else if (card.classList.contains('feature-share') && icon) {
          tl.fromTo(icon, { rotation: -22, scale: 1.24 }, { rotation: 0, scale: 1, duration: 0.42, ease: 'back.out(2)' }, 0);
        }
      });
    });
  }

  function initSectionReveals(gsap, ScrollTrigger, layout) {
    if (layout.providers) {
      if (!layout.providersBelow) {
        gsap.from('.providers', { y: 16, duration: 0.65, delay: 0.12, ease: 'power3.out', clearProps: 'transform' });
      } else {
        gsap.from(layout.providers, {
          y: 36,
          autoAlpha: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: layout.providers, start: 'top 90%', once: true },
        });
      }
    }

    if (layout.cloudCopyBelow && layout.cloudCopy) {
      gsap.from(layout.cloudCopy, {
        x: -36,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '.cloud-import', start: 'top 86%', once: true },
      });
      gsap.from('.import-step', {
        y: 22,
        autoAlpha: 0,
        duration: 0.7,
        delay: 0.15,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '.cloud-import', start: 'top 86%', once: true },
      });
    }

    if (layout.importPreviewBelow && layout.importPreview) {
      gsap.from(layout.importPreview, {
        x: 36,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '.cloud-import', start: 'top 86%', once: true },
      });
    }

    // Scope continuous ambient floats so they pause whenever offscreen.
    const cloudBadgeSvg = document.querySelector('.import-cloud-icon svg');
    if (cloudBadgeSvg) {
      gsap.to(cloudBadgeSvg, {
        y: -2.5,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        scrollTrigger: {
          trigger: '.import-window',
          start: 'top bottom',
          end: 'bottom top',
          toggleActions: 'play pause resume pause',
        },
      });
    }

    const freePlanImg = document.querySelector('.free-plan-art img');
    const storageIcon = document.querySelector('.storage-icon');
    const storageValueEl = document.querySelector('[data-storage-value]');

    if (freePlanImg && layout.freePlan) {
      gsap.to(freePlanImg, {
        y: -7,
        rotation: 1.2,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        scrollTrigger: {
          trigger: layout.freePlan,
          start: 'top bottom',
          end: 'bottom top',
          toggleActions: 'play pause resume pause',
        },
      });
    }

    if (layout.freePlan) {
      if (app.dom?.finePointer.matches && freePlanImg) {
        listen(layout.freePlan, 'pointerenter', () => {
          gsap.to(freePlanImg, { scale: 1.06, duration: 0.3, ease: 'back.out(2)' });
          if (storageIcon) gsap.to(storageIcon, { scale: 1.1, duration: 0.3, ease: 'back.out(2)' });
        });
        listen(layout.freePlan, 'pointerleave', () => {
          gsap.to(freePlanImg, { scale: 1, duration: 0.3, ease: 'power2.out' });
          if (storageIcon) gsap.to(storageIcon, { scale: 1, duration: 0.25, ease: 'power2.out' });
        });
      }

      if (layout.freePlanBelow) {
        gsap.from(layout.freePlan, {
          y: 36,
          scale: 0.96,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: layout.freePlan, start: 'top 90%', once: true },
        });
      }

      if (storageValueEl) {
        const counter = { val: 0 };
        ScrollTrigger.create({
          trigger: layout.freePlan,
          start: 'top 90%',
          once: true,
          onEnter: () => {
            if (app.cloudImport?.isDemoActive()) return;
            gsap.to(counter, {
              val: 500,
              duration: 1.2,
              ease: 'power2.out',
              onUpdate: () => {
                if (!app.cloudImport?.isDemoActive()) {
                  storageValueEl.textContent = `${Math.round(counter.val)} MiB`;
                }
              },
            });
          },
        });
      }
    }

    const closingSection = document.querySelector('.closing-section');
    if (closingSection && layout.closingCard) {
      gsap.fromTo(
        closingSection,
        { y: 14 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: closingSection,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );

      if (layout.closingBelow) {
        gsap.from(layout.closingCard, {
          y: 40,
          scale: 0.95,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: layout.closingCard, start: 'top 90%', once: true },
        });
      }
    }

    if (layout.footerBelow && layout.footer) {
      gsap.from(layout.footer, {
        y: 24,
        autoAlpha: 0,
        duration: 0.75,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: layout.footer, start: 'top 94%', once: true },
      });
    }
  }

  function measureBelowFoldLayout() {
    const fold = window.innerHeight * 0.95;
    const isBelow = (el) => Boolean(el) && el.getBoundingClientRect().top >= fold;

    const providers = document.querySelector('.providers');
    const featuresHeading = document.querySelector('.features .section-heading');
    const featureCards = [...document.querySelectorAll('.feature-card')];
    const cloudCopy = document.querySelector('.cloud-import-copy');
    const importPreview = document.querySelector('.import-preview');
    const freePlan = document.querySelector('.free-plan');
    const closingCard = document.querySelector('.closing-card');
    const footer = document.querySelector('.site-footer');

    return {
      providers,
      providersBelow: isBelow(providers),
      featuresHeading,
      featuresHeadingBelow: isBelow(featuresHeading),
      featureCardsBelow: featureCards.filter(isBelow),
      cloudCopy,
      cloudCopyBelow: isBelow(cloudCopy),
      importPreview,
      importPreviewBelow: isBelow(importPreview),
      freePlan,
      freePlanBelow: isBelow(freePlan),
      closingCard,
      closingBelow: isBelow(closingCard),
      footer,
      footerBelow: isBelow(footer),
    };
  }

  function init() {
    if (!window.gsap || typeof window.ScrollTrigger !== 'function') return;
    const { gsap, ScrollTrigger } = window;

    gsap.registerPlugin(ScrollTrigger);
    let activeContext = null;
    function applyMotion() {
      activeContext?.revert();
      activeContext = null;
      if (app.dom?.reducedMotion.matches) {
        const value = document.querySelector('[data-storage-value]');
        if (value && !app.cloudImport?.isDemoActive()) value.textContent = '500 MiB';
        return;
      }
      activeContext = gsap.context((context) => {
      motionContext = context;
      motionCleanup = [];
      const layout = measureBelowFoldLayout();
      initHeroAnimations(gsap);
      initPointerMicroInteractions(gsap);
      initFeatureCards(gsap, ScrollTrigger, layout);
      initSectionReveals(gsap, ScrollTrigger, layout);
      return () => {
        motionCleanup.forEach((cleanup) => cleanup());
        motionCleanup = [];
        motionContext = null;
      };
      });
    }
    app.dom?.reducedMotion.addEventListener('change', applyMotion);
    applyMotion();
  }

  app.animations = {
    init,
  };
})();
