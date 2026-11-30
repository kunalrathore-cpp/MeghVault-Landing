/* Application entrypoint bootstrapping scroll, navigation, interactive demo, and GSAP modules. */
(() => {
  const app = window.MeghVault;
  if (!app) return;

  app.scroll?.init();
  app.navbar?.init();
  app.cloudImport?.init();
  app.animations?.init();
})();
