import test from 'node:test';
import assert from 'node:assert/strict';
import { initLanguageSwitcher } from '../src/product-page.mjs';
import { renderHome } from '../src/templates.mjs';
import { readFile } from 'node:fs/promises';

function harness(beforeControls = [], afterControls = []) {
  const selectors = ['main', '.site-header', '.site-footer', '.skip-link'];
  const incoming = Object.fromEntries(selectors.map((key) => [key, { key }]));
  const replaced = {};
  const metadata = [
    { selector: 'link[rel="canonical"]' },
    { selector: 'link[rel="alternate"][hreflang]' },
    { selector: 'meta[name="description"]' },
    { selector: 'meta[property^="og:"]' },
    { selector: 'meta[name^="twitter:"]' },
    { selector: 'script[type="application/ld+json"]' },
  ];
  const appended = [];
  const removed = [];
  const next = {
    title: 'Vietnamese page', documentElement: { lang: 'vi' },
    querySelector: (key) => incoming[key],
    querySelectorAll: (selector) => metadata.filter((node) => selector.split(', ').includes(node.selector)),
  };
  let click;
  let controls = beforeControls;
  const focused = [];
  const switcher = { focus(options) { focused.push(options); } };
  const doc = {
    title: 'English page', documentElement: { lang: 'en' },
    addEventListener(type, handler) { assert.equal(type, 'click'); click = handler; },
    querySelector: (key) => selectors.includes(key) ? { replaceWith(node) { replaced[key] = node; if (key === 'main') controls = afterControls; } } : key === '.language-switcher summary' ? switcher : null,
    querySelectorAll: (key) => key === 'main input, main textarea, main select' ? controls : [{ remove() { removed.push(true); } }],
    getElementById: (id) => controls.find((control) => control.id === id) || null, importNode: (node) => node,
    head: { append(node) { appended.push(node); } },
  };
  const navigations = [], history = [], preferences = [];
  const win = {
    location: { href: 'https://studio.example/', origin: 'https://studio.example', assign(url) { navigations.push(url); } },
    fetch: async () => ({ ok: true, text: async () => '<html></html>' }),
    DOMParser: class { parseFromString() { return next; } },
    history: { state: { existing: true }, replaceState(...args) { history.push(args); } },
    localStorage: { setItem(...args) { preferences.push(args); } },
  };
  const link = { href: 'https://studio.example/vi/', hreflang: 'vi', hasAttribute: () => false };
  const event = { button: 0, target: { closest: () => link }, preventDefault() { this.defaultPrevented = true; } };
  initLanguageSwitcher(doc, win);
  return { doc, win, next, incoming, replaced, metadata, appended, removed, navigations, history, preferences, focused, event, click: () => click(event) };
}

test('language toggle swaps localized content and metadata, replaces URL, and saves preference', async () => {
  const h = harness();
  await h.click();
  assert.equal(h.event.defaultPrevented, true);
  assert.deepEqual(h.replaced, h.incoming);
  assert.equal(h.doc.title, h.next.title);
  assert.equal(h.doc.documentElement.lang, 'vi');
  assert.deepEqual(h.appended, h.metadata);
  assert.equal(h.removed.length, 1);
  assert.deepEqual(h.history, [[{ existing: true }, '', 'https://studio.example/vi/']]);
  assert.deepEqual(h.preferences, [['language', 'vi']]);
  assert.deepEqual(h.navigations, []);
  assert.deepEqual(h.focused, [{ preventScroll: true }]);
});

for (const locale of ['vi', 'en']) test(`switching to ${locale} preserves form values and checked selections`, async () => {
  const before = [
    { id: 'price', type: 'number', value: '73.5' },
    { id: 'email', type: 'email', value: 'seller@example.com' },
    { id: 'facts', type: 'textarea', value: 'Custom facts\nSecond line' },
    { id: 'tone', type: 'select-one', value: 'concise' },
    { id: 'consent', type: 'checkbox', value: 'on', checked: true },
    { type: 'checkbox', value: '0', checked: false },
    { type: 'checkbox', value: '1', checked: true },
    { id: 'categories', type: 'select-multiple', value: 'a', multiple: true, options: [{ selected: true }, { selected: false }, { selected: true }] },
  ];
  const after = before.map((control) => ({ ...control, value: '', checked: false,
    ...(control.options ? { options: control.options.map(() => ({ selected: false })) } : {}),
  }));
  const h = harness(before, after);
  h.next.documentElement.lang = locale;
  h.event.target.closest().hreflang = locale;
  await h.click();
  for (let i = 0; i < before.length; i++) {
    assert.equal(after[i].value, before[i].value);
    if (before[i].type === 'checkbox') assert.equal(after[i].checked, before[i].checked);
    if (before[i].options) assert.deepEqual(after[i].options, before[i].options);
  }
  assert.deepEqual(h.focused, [{ preventScroll: true }]);
  assert.deepEqual(h.navigations, []);
});

test('view transitions preserve edits made while the language page is loading', async () => {
  const before = [{ id: 'email', type: 'email', value: 'initial@example.com' }];
  const after = [{ id: 'email', type: 'email', value: '' }];
  const h = harness(before, after);
  h.doc.startViewTransition = (swap) => ({ updateCallbackDone: Promise.resolve().then(swap) });
  let respond;
  h.win.fetch = () => new Promise((resolve) => { respond = resolve; });
  const pending = h.click();
  before[0].value = 'updated@example.com';
  respond({ ok: true, text: async () => '' });
  await pending;
  assert.equal(after[0].value, 'updated@example.com');
  assert.deepEqual(h.focused, [{ preventScroll: true }]);
});

test('storage restrictions do not prevent a successful language swap', async () => {
  const h = harness();
  h.win.localStorage.setItem = () => { throw Error('Storage disabled'); };
  await h.click();
  assert.equal(h.doc.documentElement.lang, 'vi');
  assert.deepEqual(h.navigations, []);
});

for (const failure of ['network', 'http', 'invalid HTML']) test(`${failure} falls back to the switcher link`, async () => {
  const h = harness();
  if (failure === 'network') h.win.fetch = async () => { throw Error('Offline'); };
  if (failure === 'http') h.win.fetch = async () => ({ ok: false });
  if (failure === 'invalid HTML') h.next.querySelector = () => null;
  await h.click();
  assert.deepEqual(h.navigations, ['https://studio.example/vi/']);
  assert.deepEqual(h.history, []);
  assert.equal(h.doc.documentElement.lang, 'en');
});

test('modified switcher clicks keep native browser navigation', async () => {
  const h = harness();
  h.event.ctrlKey = true;
  await h.click();
  assert.equal(h.event.defaultPrevented, undefined);
  assert.deepEqual(h.history, []);
});

test('a stale language request cannot overwrite the latest selection', async () => {
  const h = harness();
  let resolve;
  h.win.fetch = () => new Promise((done) => { resolve = done; });
  const first = h.click();
  h.event.defaultPrevented = false;
  h.win.fetch = async () => ({ ok: true, text: async () => '' });
  await h.click();
  resolve({ ok: false });
  await first;
  assert.equal(h.history.length, 1);
  assert.deepEqual(h.navigations, []);
});

test('localized homepages load the language switcher module once', async () => {
  const products = JSON.parse(await readFile(new URL('../content/fixtures/products.json', import.meta.url), 'utf8'));
  for (const locale of ['en', 'vi']) {
    assert.equal((renderHome(products, locale).match(/src="\/product-page.mjs"/g) || []).length, 1);
  }
});
