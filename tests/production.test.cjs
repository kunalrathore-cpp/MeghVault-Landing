const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('legal, canonical and sharing links use the production domains and existing assets', () => {
  const html = read('index.html');
  assert.ok(html.includes('href="https://app.meghvault.cloud/privacy"'));
  assert.ok(html.includes('href="https://app.meghvault.cloud/terms"'));
  assert.match(html, /rel="canonical" href="https:\/\/meghvault\.cloud\/"/);
  assert.match(html, /property="og:url" content="https:\/\/meghvault\.cloud\/"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  const image = html.match(/property="og:image" content="https:\/\/meghvault.cloud\/([^"]+)"/)[1];
  assert.ok(fs.existsSync(path.join(__dirname, '..', image)));
});

test('CSP permits only local scripts and the session API; startup is external and before styles', () => {
  const html = read('index.html');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.ok(csp.includes("script-src 'self';"));
  assert.ok(csp.includes("script-src-attr 'none'"));
  assert.ok(!csp.includes("'unsafe-eval'"));
  assert.ok(csp.includes('connect-src https://api.meghvault.cloud;'));
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html));
  assert.ok(html.indexOf('scripts/theme-init.js') < html.indexOf('styles/base.css'));
});

test('motion helper reflects preference changes without requiring a reload', () => {
  const media = { matches: true };
  const window = { gsap: {}, matchMedia: query => query.includes('reduced-motion') ? media : { matches: true } };
  vm.runInNewContext(read('scripts/utils/dom.js'), { window });
  assert.equal(window.MeghVault.dom.canAnimate(), false);
  media.matches = false;
  assert.equal(window.MeghVault.dom.canAnimate(), true);
});

test('reduced motion skips smooth scrolling and changing preference kills the smoother', () => {
  let change, created = 0, killed = 0, sectionOptions;
  const media = { matches: true, addEventListener: (_name, callback) => { change = callback; } };
  const classes = new Set();
  const document = { documentElement: { classList: { add: v => classes.add(v), remove: v => classes.delete(v) }, scrollHeight: 2000 } };
  const window = {
    innerHeight: 800, addEventListener() {},
    gsap: { registerPlugin() {} },
    ScrollTrigger: function () {},
    ScrollSmoother: function () {},
    MeghVault: { dom: { reducedMotion: media, cleanUrlHash() {} } },
  };
  window.ScrollSmoother.create = () => { created++; return { kill() { killed++; } }; };
  vm.runInNewContext(read('scripts/utils/smooth-scroll.js'), { window, document });
  window.MeghVault.scroll.init();
  assert.equal(created, 0);
  window.MeghVault.scroll.scrollToSection({ id: 'features', querySelector: () => null, scrollIntoView: options => { sectionOptions = options; } });
  assert.equal(sectionOptions.behavior, 'auto');
  media.matches = false; change({ matches: false });
  assert.equal(created, 1);
  media.matches = true; change({ matches: true });
  assert.equal(killed, 1);
  assert.equal(classes.has('has-gsap-smoother'), false);
});

test('theme initialization works when localStorage is unavailable', () => {
  const head = { appendChild(el) { this.preload = el; } };
  const document = { documentElement: { dataset: {} }, head, querySelector: () => null, createElement: () => ({}) };
  vm.runInNewContext(read('scripts/theme-init.js'), {
    document, window: { matchMedia: () => ({ matches: true }) },
    localStorage: { getItem() { throw new Error('restricted'); } },
  });
  assert.equal(document.documentElement.dataset.theme, 'light');
  assert.equal(head.preload.rel, 'preload');
});

test('explicit full motion overrides a reduced OS preference and persists across reloads', () => {
  const values = new Map();
  const media = { matches: true, addEventListener() {} };
  const button = { textContent: '', setAttribute() {}, addEventListener() {} };
  const document = { documentElement: { dataset: {} }, querySelectorAll: () => [button] };
  const make = () => {
    const window = { gsap: {}, matchMedia: query => query.includes('reduced-motion') ? media : { matches: true }, localStorage: { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) } };
    vm.runInNewContext(read('scripts/utils/dom.js'), { window, document });
    return window.MeghVault.dom;
  };
  const dom = make();
  dom.init();
  assert.equal(dom.canAnimate(), false);
  let notifications = 0;
  dom.reducedMotion.addEventListener('change', () => notifications++);
  dom.setMotion(true);
  assert.equal(dom.canAnimate(), true);
  assert.equal(document.documentElement.dataset.motion, 'full');
  assert.equal(button.textContent, 'Reduce motion');
  assert.equal(notifications, 1);
  const restored = make();
  restored.init();
  assert.equal(restored.canAnimate(), true);
  restored.setMotion(false);
  assert.equal(restored.canAnimate(), false);
  assert.equal(button.textContent, 'Enable motion');
});

test('full-motion OS defaults retain the original animation path without an override', () => {
  const window = { gsap: {}, matchMedia: () => ({ matches: false }) };
  vm.runInNewContext(read('scripts/utils/dom.js'), { window });
  assert.equal(window.MeghVault.dom.canAnimate(), true);
});
