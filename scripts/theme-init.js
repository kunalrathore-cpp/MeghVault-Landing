(() => {
  let theme = 'light';
  try {
    const saved = localStorage.getItem('meghvault-theme');
    theme = saved === 'light' || saved === 'dark'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  } catch {}
  document.documentElement.dataset.theme = theme;
  let motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
  try { const savedMotion = localStorage.getItem('meghvault-motion'); if (savedMotion === 'full' || savedMotion === 'reduced') motion = savedMotion; } catch {}
  document.documentElement.dataset.motion = motion;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#050a18' : '#f2f7ff');
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'image';
  preload.fetchPriority = 'high';
  preload.imageSizes = '(max-width: 860px) 92vw, 56vw';
  preload.imageSrcset = theme === 'dark'
    ? 'public/assets/images/dark/hero-dashboard-760.webp 760w, public/assets/images/dark/hero-dashboard.webp 1536w'
    : 'public/assets/images/hero-dashboard-760.webp 760w, public/assets/images/hero-dashboard.webp 1478w';
  document.head.appendChild(preload);
})();
