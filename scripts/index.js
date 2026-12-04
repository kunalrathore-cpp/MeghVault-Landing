/* Application entrypoint bootstrapping theme, scroll, navigation, interactive demo, and GSAP modules. */
(() => {
  const app = window.MeghVault;
  if (!app) return;

  app.dom?.init();
  app.theme?.init();
  app.scroll?.init();
  app.navbar?.init();
  void app.authCta?.init();
  app.cloudImport?.init();
  app.animations?.init();
})();
