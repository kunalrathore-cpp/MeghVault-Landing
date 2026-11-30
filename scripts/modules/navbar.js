/* Responsive mobile hamburger drawer and smooth section/home navigation links. */
(() => {
  const app = (window.MeghVault = window.MeghVault || {});
  const mobileNavMedia = window.matchMedia('(max-width: 760px)');

  let siteHeader = null;
  let navToggle = null;
  let primaryNav = null;

  function setOpen(open, { restoreFocus = false } = {}) {
    if (!siteHeader || !navToggle) return;
    const isOpen = Boolean(open) && mobileNavMedia.matches;
    siteHeader.classList.toggle('is-nav-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));

    if (isOpen && primaryNav && app.dom?.canAnimate()) {
      window.gsap.fromTo(
        primaryNav.querySelectorAll('a'),
        { autoAlpha: 0, y: -8 },
        { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity,visibility' },
      );
    }

    if (!isOpen && restoreFocus) navToggle.focus();
  }

  function init() {
    siteHeader = document.querySelector('.site-header');
    navToggle = document.querySelector('.nav-toggle');
    primaryNav = document.getElementById('primary-nav');

    navToggle?.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    document.addEventListener('click', (event) => {
      if (!siteHeader?.classList.contains('is-nav-open')) return;
      if (event.target instanceof Node && !siteHeader.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteHeader?.classList.contains('is-nav-open')) {
        setOpen(false, { restoreFocus: true });
      }
    });

    mobileNavMedia.addEventListener('change', (event) => {
      if (!event.matches) setOpen(false);
    });

    primaryNav?.addEventListener('focusout', (event) => {
      if (!siteHeader?.classList.contains('is-nav-open')) return;
      const next = event.relatedTarget;
      if (next instanceof Node && !siteHeader.contains(next)) {
        setOpen(false);
      }
    });

    document.querySelectorAll('a[data-scroll-target]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (!app.dom?.isPrimaryUnmodifiedClick(event)) return;
        const section = document.getElementById(link.dataset.scrollTarget);
        if (!section) return;
        event.preventDefault();
        app.scroll?.scrollToSection(section);
      });
    });

    document.querySelectorAll('a.brand, a.footer-brand-link').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (!app.dom?.isPrimaryUnmodifiedClick(event)) return;
        event.preventDefault();
        app.dom?.cleanUrlHash();
        setOpen(false);
        app.scroll?.scrollToY(0);
      });
    });
  }

  app.navbar = {
    init,
    setOpen,
  };
})();
