const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileNavMedia = window.matchMedia('(max-width: 760px)');
const root = document.documentElement;
const siteHeader = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const primaryNav = document.getElementById('primary-nav');
let smoother = null;

function setMobileNavOpen(open, { restoreFocus = false } = {}) {
  if (!siteHeader || !navToggle) return;
  const isOpen = Boolean(open) && mobileNavMedia.matches;
  siteHeader.classList.toggle('is-nav-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  if (!isOpen && restoreFocus) navToggle.focus();
}

navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  setMobileNavOpen(!expanded);
});

document.addEventListener('click', (event) => {
  if (!siteHeader?.classList.contains('is-nav-open')) return;
  if (event.target instanceof Node && !siteHeader.contains(event.target)) {
    setMobileNavOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteHeader?.classList.contains('is-nav-open')) {
    setMobileNavOpen(false, { restoreFocus: true });
  }
});

mobileNavMedia.addEventListener('change', (event) => {
  if (!event.matches) setMobileNavOpen(false);
});

primaryNav?.addEventListener('focusout', (event) => {
  if (!siteHeader?.classList.contains('is-nav-open')) return;
  const next = event.relatedTarget;
  if (next instanceof Node && !siteHeader.contains(next)) {
    setMobileNavOpen(false);
  }
});

function initGsapSmoothScrolling() {
  if (!window.gsap || typeof window.gsap.registerPlugin !== 'function' || typeof window.ScrollTrigger !== 'function' || typeof window.ScrollSmoother !== 'function') {
    return;
  }

  const { gsap, ScrollTrigger, ScrollSmoother } = window;
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    root.classList.add('has-gsap-smoother');

    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.5,
      smoothTouch: 0.1,
      effects: true,
      ignoreMobileResize: true,
    });

    gsap.to('.hero-artwork', {
      y: -24,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero-shell',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    const fold = window.innerHeight * 0.95;
    const revealTargets = gsap.utils
      .toArray('.providers, .features .section-heading, .feature-card, .cloud-import-copy, .import-preview, .free-plan, .closing-card, .site-footer')
      .filter((el) => el.getBoundingClientRect().top >= fold);

    if (revealTargets.length) {
      gsap.set(revealTargets, { autoAlpha: 0, y: 28, scale: 0.988, willChange: 'opacity, transform' });

      ScrollTrigger.batch(revealTargets, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
            stagger: 0.08,
            overwrite: true,
            clearProps: 'transform,willChange,opacity,visibility',
          });
        },
      });
    }

    return () => {
      smoother = null;
      root.classList.remove('has-gsap-smoother');
    };
  });
}

initGsapSmoothScrolling();

function cleanUrlHash() {
  if (!window.location.hash) return;
  const cleanUrl = new URL(window.location.href);
  cleanUrl.hash = '';
  window.history.replaceState(window.history.state, '', cleanUrl);
}

function isPrimaryUnmodifiedClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

// Native anchors remain the fallback; section navigation keeps a clean URL.
document.querySelectorAll('a[data-scroll-target]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!isPrimaryUnmodifiedClick(event)) return;

    const section = document.getElementById(link.dataset.scrollTarget);
    if (!section) return;
    event.preventDefault();
    cleanUrlHash();
    setMobileNavOpen(false);

    const focusTarget = section.id === 'main' ? section : section.querySelector('h2');
    focusTarget?.focus({ preventScroll: true });

    if (smoother) {
      const margin = Number.parseFloat(window.getComputedStyle(section).scrollMarginBlockStart) || 0;
      smoother.scrollTo(section, true, margin ? `top ${margin}px` : 'top top');
    } else {
      section.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  });
});

// Smoothly return to top when clicking brand links on the current landing page.
document.querySelectorAll('a.brand, a.footer-brand-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!isPrimaryUnmodifiedClick(event)) return;
    event.preventDefault();
    cleanUrlHash();

    if (smoother) {
      smoother.scrollTo(0, true);
    } else {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      });
    }
  });
});
