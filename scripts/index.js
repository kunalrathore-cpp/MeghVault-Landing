/* Application entrypoint bootstrapping theme, scroll, navigation, interactive demo, and GSAP modules. */
(() => {
  const app = window.MeghVault;
  if (!app) return;

  app.theme?.init();
  app.scroll?.init();
  app.navbar?.init();
  app.cloudImport?.init();
  app.animations?.init();
})();
