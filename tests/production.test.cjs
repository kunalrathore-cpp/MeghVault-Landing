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
  assert.ok(csp.includes("connect-src 'self' https://api.meghvault.cloud;"));
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html));
  assert.ok(html.indexOf('scripts/theme-init.js') < html.indexOf('styles/base.css'));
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

test('original animation and styling sources are preserved exactly', () => {
  const { execFileSync } = require('node:child_process');
  for (const file of ["scripts/modules/animations.js","scripts/modules/cloud-import.js","scripts/utils/dom.js","scripts/utils/smooth-scroll.js","styles/base.css","styles/footer.css"]) {
    const old = execFileSync('git', ['show', '4259090:' + file], { cwd: path.join(__dirname, '..'), encoding: 'utf8' });
    assert.equal(read(file).replace(/\r\n/g, '\n'), old.replace(/\r\n/g, '\n'));
  }
});

test('crawler files expose the public landing and valid discovery links', () => {
  assert.match(read('robots.txt'), /^User-agent: \*\nAllow: \/\n/m);
  assert.match(read('robots.txt'), /Sitemap: https:\/\/meghvault\.cloud\/sitemap\.xml/);
  assert.match(read('sitemap.xml'), /<loc>https:\/\/meghvault\.cloud\/<\/loc>/);
  assert.match(read('llms.txt'), /^# MeghVault\n/);
  assert.match(read('llms.txt'), /## Product\n- \[Home\]\(https:\/\/meghvault\.cloud\/\)/);
});