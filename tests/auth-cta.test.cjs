const assert = require('node:assert/strict');
const { test } = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../scripts/modules/auth-cta.js'), 'utf8');

function fixture(fetch) {
  const link = { textContent: 'Get started', href: 'https://app.meghvault.cloud/auth' };
  const documentEvents = {};
  const windowEvents = {};
  const document = {
    visibilityState: 'visible',
    querySelector: () => link,
    addEventListener: (name, handler) => { documentEvents[name] = handler; },
  };
  const window = {
    fetch, setTimeout, clearTimeout,
    addEventListener: (name, handler) => { windowEvents[name] = handler; },
  };
  vm.runInNewContext(source, { window, document, AbortController });
  return { link, window, document, documentEvents, windowEvents, init: window.MeghVault.authCta.init };
}

test('valid User and Admin sessions show Dashboard and send cookies only to the API', async () => {
  for (const role of ['User', 'Admin']) {
    const f = fixture(async (url, options) => {
      assert.equal(url, 'https://api.meghvault.cloud/api/user/session-status');
      assert.equal(options.credentials, 'include');
      assert.equal(options.cache, 'no-store');
      assert.ok(options.signal);
      return { ok: true, json: async () => ({ role }) };
    });
    await f.init();
    assert.equal(f.link.textContent, 'Dashboard');
    assert.equal(f.link.href, 'https://app.meghvault.cloud/');
  }
});

test('guest, forbidden, server errors, malformed replies and network failures keep Get started', async () => {
  for (const fetch of [
    async () => ({ ok: false, status: 401 }),
    async () => ({ ok: false, status: 403 }),
    async () => ({ ok: false, status: 503 }),
    async () => ({ ok: true, json: async () => ({ role: 'Unknown' }) }),
    async () => ({ ok: true, json: async () => { throw new SyntaxError(); } }),
    async () => { throw new TypeError('Failed to fetch'); },
  ]) {
    const f = fixture(fetch);
    await f.init();
    assert.equal(f.link.textContent, 'Get started');
    assert.equal(f.link.href, 'https://app.meghvault.cloud/auth');
  }
});

test('initial check does not block navigation and concurrent checks coalesce', async () => {
  let finish, calls = 0;
  const f = fixture(() => {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  });
  const initial = f.init();
  assert.equal(f.link.href, 'https://app.meghvault.cloud/auth');
  f.documentEvents.visibilitychange();
  assert.equal(calls, 1);
  finish({ ok: true, json: async () => ({ role: 'User' }) });
  await initial;
  assert.equal(f.link.textContent, 'Dashboard');
});

test('returning to the tab or a restored page rechecks login and logout', async () => {
  let signedIn = true, calls = 0;
  const f = fixture(async () => {
    calls++;
    return { ok: signedIn, json: async () => ({ role: 'User' }) };
  });
  await f.init();
  signedIn = false;
  f.documentEvents.visibilitychange();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.link.textContent, 'Get started');
  signedIn = true;
  f.windowEvents.pageshow({ persisted: true });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.link.textContent, 'Dashboard');
  f.windowEvents.pageshow({ persisted: false });
  f.document.visibilityState = 'hidden';
  f.documentEvents.visibilitychange();
  await f.init();
  assert.equal(calls, 3);
});

test('slow requests time out and restore the guest action', async () => {
  const f = fixture((_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('timeout')), { once: true });
  }));
  f.window.setTimeout = callback => setTimeout(callback, 1);
  await f.init();
  assert.equal(f.link.textContent, 'Get started');
});

test('HTML fallback works without JavaScript and contains the session module before bootstrap', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /href="https:\/\/app\.meghvault\.cloud\/auth" data-session-cta/);
  assert.ok(html.indexOf('scripts/modules/auth-cta.js') < html.indexOf('scripts/index.js'));
  assert.ok(!html.includes('href="/signup"'));
});
