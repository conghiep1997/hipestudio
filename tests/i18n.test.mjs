import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderHome, renderProduct, renderNotFound } from '../src/templates.mjs';
import { translate, siteOrigin, locales, localeNames, localePath } from '../src/i18n.mjs';
import { buildPrompt } from '../src/product-demos.mjs';
import { initProductPage } from '../src/product-page.mjs';

const products = JSON.parse(await readFile(new URL('../content/fixtures/products.json', import.meta.url), 'utf8'));
const vietnamese = /[ĂăĐđĨĩŨũƠơƯư\u1ea0-\u1ef9]/u;
const origin = 'https://studio.example';

test('site origin defaults to the production domain and accepts a local override', () => {
  assert.equal(siteOrigin(), 'https://hipestudio.xyz');
  assert.equal(siteOrigin('http://127.0.0.1:4173/'), 'http://127.0.0.1:4173');
});

test('both locales have reciprocal page switchers, canonical URLs, and hreflang', () => {
  for (const locale of locales) {
    for (const product of [null, ...products]) {
      const route = product ? `/products/${product.slug}/` : '/';
      const html = product ? renderProduct(product, locale, origin) : renderHome(products, locale, origin);
      assert.ok(html.includes(`<html lang="${locale}">`));
      assert.ok(html.includes(`rel="canonical" href="${origin}${localePath(route, locale)}"`));
      assert.ok(html.includes(`<meta property="og:url" content="${origin}${localePath(route, locale)}">`));
      assert.ok(html.includes(`<meta property="og:image" content="${origin}/media/hipe-studio.png">`));
      assert.match(html, /<meta property="og:title" content="[^"]+">/);
      assert.match(html, /<meta property="og:description" content="[^"]+">/);
      for (const lang of locales) {
        const path = localePath(route, lang);
        assert.ok(html.includes(`rel="alternate" hreflang="${lang}" href="${origin}${path}"`));
        assert.ok(html.includes(`href="${path}" lang="${lang}" hreflang="${lang}"${locale === lang ? ' aria-current="page"' : ''}>${localeNames[lang]}</a>`));
      }
      assert.ok(html.includes(`hreflang="x-default" href="${origin}${route}"`));
      if (locale === 'vi') {
        const internal = [...html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)].map((match) => match[1]);
        assert.ok(internal.filter((href) => href === '/' || href.startsWith('/products/')).every((href) => href === route), 'only the EN switch may leave the Vietnamese routes');
      } else if (locale === 'en') {
        assert.doesNotMatch(html.replace(/<nav class="language-switcher"[\s\S]*?<\/nav>/, ''), vietnamese, `${route}: untranslated English page`);
      }
    }
  }
});

test('all catalog products have complete English copy and unchanged Vietnamese source copy', () => {
  const check = (value) => {
    if (typeof value === 'string') assert.doesNotMatch(translate(value), vietnamese, `Untranslated: ${value}`);
    else if (Array.isArray(value)) value.forEach(check);
  };
  for (const product of products) {
    for (const key of ['summary', 'body', 'group', 'stage', 'demoTitle', 'example', 'table', 'cta']) check(product[key]);
    const vi = renderProduct(product, 'vi');
    assert.ok(vi.includes(product.summary));
    assert.ok(vi.includes(product.body.replace(/\s+v\d+(?:\.\d+)*/gi, '')));
  }
});

test('homepage links all catalog products and derives the concept count from the cards', () => {
  const conceptCount = products.filter(({ group }) => group === 'Concept đang phát triển').length;
  for (const locale of ['en', 'vi']) {
    const home = renderHome(products, locale);
    for (const { slug } of products) assert.ok(home.includes(`href="${locale === 'vi' ? '/vi' : ''}/products/${slug}/"`), slug);
    const section = home.split('id="concepts"')[1].split('<section')[0];
    assert.equal((section.match(/class="catalog-row"/g) || []).length, conceptCount);
    assert.ok(section.includes(locale === 'vi' ? `${conceptCount} ý tưởng đang phát triển` : `${conceptCount} ideas in development`));
    const reduced = renderHome(products.filter(({ slug }) => slug !== 'creator-desk-sfx'), locale);
    const reducedConceptCount = conceptCount - 1;
    assert.ok(reduced.includes(locale === 'vi' ? `${reducedConceptCount} ý tưởng đang phát triển` : `${reducedConceptCount} ideas in development`));
  }
});

test('English prompts preserve user input verbatim and translate instructions', () => {
  const prompt = buildPrompt({ name: 'Tên sản phẩm', facts: '12 trang', audience: 'Khách hàng', tone: 'friendly' }, 'en');
  assert.match(prompt, /Write an English product listing/);
  assert.match(prompt, /Friendly and approachable/);
  assert.match(prompt, /Needs verification/);
  assert.match(prompt, /Tên sản phẩm/);
  assert.match(prompt, /12 trang/);
});

test('English lead form uses English errors and confirmation', () => {
  const nodes = Object.fromEntries(['lite-form', 'lite-submit', 'lite-email', 'lite-consent', 'lite-email-error', 'lite-consent-error', 'lite-status'].map((id) => [id, {
    value: '', checked: false, textContent: '', listeners: {},
    addEventListener(event, fn) { this.listeners[event] = fn; },
    setAttribute() {}, removeAttribute() {}, focus() {},
  }]));
  initProductPage({ documentElement: { lang: 'en' }, getElementById: (id) => nodes[id] });
  const submit = () => nodes['lite-form'].listeners.submit({ preventDefault() {} });
  submit();
  assert.match(nodes['lite-email-error'].textContent, /Enter a valid email/);
  nodes['lite-email'].value = 'a@example.com'; submit();
  assert.match(nodes['lite-consent-error'].textContent, /Confirm/);
  nodes['lite-consent'].checked = true; submit();
  assert.match(nodes['lite-status'].textContent, /has not been sent or saved/);
});

test('verified store buttons retain destinations and pending Lite pages have no external buttons', () => {
  const gatedSlugs = ['product-image-batch-kit','n8n-content-research-pack','commerce-outline-icons','digital-download-starter','irregular-income-budget-2027'];
  for (const locale of ['en', 'vi']) {
    for (const product of products) {
      const html = renderProduct(product, locale);
      if (gatedSlugs.includes(product.slug)) {
        assert.doesNotMatch(html, /<a class="button" href="https?:\/\//, `${product.slug}: external button remains`);
      }
      for (const link of product.storeLinks || []) {
        const external = [...html.matchAll(/<a class="button" href="([^"]+)" target="_blank" rel="noopener noreferrer">([^<]+)<span class="new-tab-note">[^<]+<\/span><\/a>/g)];
        const action = external.find(([, href]) => {
          const actual = new URL(href.replaceAll('&amp;', '&'));
          const expected = new URL(link.url);
          return actual.origin === expected.origin && actual.pathname === expected.pathname;
        });
        assert.ok(action, `missing store action for ${link.url}`);
        const url = new URL(action[1].replaceAll('&amp;', '&'));
        assert.equal(url.searchParams.get('utm_source'), 'hipe-showcase');
        assert.equal(url.searchParams.get('utm_medium'), 'web');
        assert.equal(url.searchParams.get('utm_campaign'), product.utmCampaign || product.slug);
        assert.match(action[2], locale === 'en' ? /Buy|Download|View/ : /Mua|Tải|Xem/);
      }
    }
  }
});

test('404 pages are localized and excluded from canonical and hreflang sets', () => {
  assert.match(renderNotFound(), /Page not found/);
  assert.match(renderNotFound('vi'), /Không tìm thấy trang/);
  assert.doesNotMatch(renderNotFound(), /rel="canonical"|rel="alternate"|property="og:/);
});

test('site origin rejects legacy production hosts, including DNS aliases with a trailing dot', () => {
  for (const host of ['hipestudio.abrdns.com', 'www.hipestudio.abrdns.com', 'www.hipestudio.abrdns.com.']) {
    assert.throws(() => siteOrigin('https://' + host), /non-legacy preview origin/);
  }
});

test('site origin rejects paths, credentials, and non-HTTP protocols', () => {
  assert.equal(siteOrigin('https://studio.example/'), origin);
  for (const url of ['https://studio.example/path', 'javascript:alert(1)', 'https://a:b@studio.example/']) assert.throws(() => siteOrigin(url));
});
