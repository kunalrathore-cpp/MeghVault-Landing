/* GSAP entrances, scrubbed parallax, 3D hero tilt, tactile hover/click motions, and ScrollTrigger reveals. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});

  function initHeroAnimations(gsap) {
    gsap.from('.site-header .brand, .site-header .header-nav a, .site-header > .button', {
      y: -14,
      autoAlpha: 0,
      duration: 0.65,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    });

    gsap.from('.hero-copy .eyebrow, .hero-copy h1, .hero-description, .hero-actions', {
      y: 34,
      autoAlpha: 0,
      duration: 0.85,
      delay: 0.08,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    });

    gsap.from('.hero-artwork', {
      y: 42,
      scale: 0.94,
      autoAlpha: 0,
      duration: 1.0,
      delay: 0.16,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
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

      heroSection.addEventListener('pointermove', (event) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        rotY(nx * 12);
        rotX(-ny * 9);
        shiftX(nx * 16);
        shiftY(ny * 12);
      });

      heroSection.addEventListener('pointerleave', () => {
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
        el.addEventListener('pointerenter', () => gsap.to(target, enterVars));
        el.addEventListener('pointerleave', () => gsap.to(target, leaveVars));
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

  function initFeatureCards(gsap, ScrollTrigger, fold) {
    const heading = document.querySelector('.features .section-heading');
    if (heading && heading.getBoundingClientRect().top >= fold) {
      gsap.from(heading, {
        y: 36,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: heading, start: 'top 90%', once: true },
      });
    }

    const cards = gsap.utils.toArray('.feature-card').filter((el) => el.getBoundingClientRect().top >= fold);
    if (cards.length) {
      gsap.set(cards, { autoAlpha: 0, y: 48, scale: 0.94, willChange: 'opacity, transform' });
      ScrollTrigger.batch(cards, {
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
            clearProps: 'transform,willChange,opacity,visibility',
          });
        },
      });
    }

    document.querySelectorAll('.feature-card').forEach((card) => {
      const icon = card.querySelector('.feature-icon');
      const art = card.querySelector('.feature-art');

      if (app.dom?.finePointer.matches) {
        card.addEventListener('pointerenter', () => {
          gsap.to(card, { y: -6, duration: 0.3, ease: 'power2.out' });
          if (icon) gsap.to(icon, { scale: 1.12, rotation: -6, duration: 0.3, ease: 'back.out(2)' });
          if (art) gsap.to(art, { '--art-y': '-8px', '--art-scale': 1.06, duration: 0.35, ease: 'power2.out' });
        });
        card.addEventListener('pointerleave', () => {
          gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out' });
          if (icon) gsap.to(icon, { scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' });
          if (art) gsap.to(art, { '--art-y': '0px', '--art-scale': 1, duration: 0.35, ease: 'power2.out' });
        });
      }

      card.addEventListener('click', () => {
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

  function initSectionReveals(gsap, ScrollTrigger, fold) {
    const providersEl = document.querySelector('.providers');
    if (providersEl) {
      if (providersEl.getBoundingClientRect().top < window.innerHeight * 0.96) {
        gsap.from('.providers', { y: 24, autoAlpha: 0, duration: 0.8, delay: 0.32, ease: 'power3.out', clearProps: 'transform,opacity,visibility' });
        gsap.from('.provider-list li', { y: 14, autoAlpha: 0, duration: 0.65, delay: 0.44, stagger: 0.08, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
      } else {
        gsap.from('.providers', {
          y: 36,
          autoAlpha: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: '.providers', start: 'top 90%', once: true },
        });
      }
    }

    const cloudCopy = document.querySelector('.cloud-import-copy');
    if (cloudCopy && cloudCopy.getBoundingClientRect().top >= fold) {
      gsap.from(cloudCopy, {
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

    const importPreviewEl = document.querySelector('.import-preview');
    if (importPreviewEl && importPreviewEl.getBoundingClientRect().top >= fold) {
      gsap.from(importPreviewEl, {
        x: 36,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: '.cloud-import', start: 'top 86%', once: true },
      });
    }

    const cloudBadgeSvg = document.querySelector('.import-cloud-icon svg');
    if (cloudBadgeSvg) {
      gsap.to(cloudBadgeSvg, { y: -2.5, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }

    const freePlan = document.querySelector('.free-plan');
    const freePlanImg = document.querySelector('.free-plan-art img');
    const storageIcon = document.querySelector('.storage-icon');
    const storageValueEl = document.querySelector('[data-storage-value]');

    if (freePlanImg) {
      gsap.to(freePlanImg, { y: -7, rotation: 1.2, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }

    if (freePlan) {
      if (app.dom?.finePointer.matches && freePlanImg) {
        freePlan.addEventListener('pointerenter', () => {
          gsap.to(freePlanImg, { scale: 1.06, duration: 0.3, ease: 'back.out(2)' });
          if (storageIcon) gsap.to(storageIcon, { scale: 1.1, duration: 0.3, ease: 'back.out(2)' });
        });
        freePlan.addEventListener('pointerleave', () => {
          gsap.to(freePlanImg, { scale: 1, duration: 0.3, ease: 'power2.out' });
          if (storageIcon) gsap.to(storageIcon, { scale: 1, duration: 0.25, ease: 'power2.out' });
        });
      }

      if (freePlan.getBoundingClientRect().top >= fold) {
        gsap.from(freePlan, {
          y: 36,
          scale: 0.96,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: freePlan, start: 'top 90%', once: true },
        });
      }

      if (storageValueEl) {
        const counter = { val: 0 };
        ScrollTrigger.create({
          trigger: freePlan,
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
    const closingCard = document.querySelector('.closing-card');
    if (closingSection && closingCard) {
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

      if (closingCard.getBoundingClientRect().top >= fold) {
        gsap.from(closingCard, {
          y: 40,
          scale: 0.95,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: closingCard, start: 'top 90%', once: true },
        });
      }
    }

    const footer = document.querySelector('.site-footer');
    if (footer && footer.getBoundingClientRect().top >= fold) {
      gsap.from(footer, {
        y: 24,
        autoAlpha: 0,
        duration: 0.75,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: footer, start: 'top 94%', once: true },
      });
    }
  }

  function init() {
    if (!window.gsap || typeof window.ScrollTrigger !== 'function') return;
    const { gsap, ScrollTrigger } = window;
    const fold = window.innerHeight * 0.95;

    initHeroAnimations(gsap);
    initPointerMicroInteractions(gsap);
    initFeatureCards(gsap, ScrollTrigger, fold);
    initSectionReveals(gsap, ScrollTrigger, fold);
  }

  app.animations = {
    init,
  };
})();
