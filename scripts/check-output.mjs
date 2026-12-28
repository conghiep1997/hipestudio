import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { locales, localePath, siteOrigin } from '../src/i18n.mjs';
import { selectPublicMedia, selectPublicProducts } from '../src/public-catalog.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const catalog = JSON.parse(await readFile(new URL('../content/fixtures/products.json', import.meta.url), 'utf8'));
const products = selectPublicProducts(catalog);
const manifest = JSON.parse(await readFile(new URL('../content/media-sources.json', import.meta.url), 'utf8'));
const media = selectPublicMedia(products, manifest);
assert.deepEqual((await readdir(path.join(root, 'media'))).sort(), media.map(({ file }) => file).sort(), 'public media output differs from the selected catalog media');
assert.deepEqual((await readdir(path.join(root, 'products'))).sort(), products.map(({ slug }) => slug).sort(), 'product routes differ from catalog');
assert.equal(catalog.length, 20, 'source catalog changed unexpectedly');
assert.equal(products.length, 19, 'public catalog must contain only the 19 reviewed pages');
assert.ok(catalog.filter(({ visibility }) => visibility !== 'public').every(({ slug }) => !products.some((product) => product.slug === slug)), 'private product leaked into the public catalog');
for (const route of ['index.html','404.html','services/index.html',...products.map(({ slug }) => `products/${slug}/index.html`)]) assert.ok((await stat(path.join(root, route))).isFile(), `missing route ${route}`);
const expected = new Set(['index.html','404.html','site.css','shop-profit.mjs','shop-profit-demo.mjs','product-page.mjs','product-demos.mjs','i18n.mjs','translations-en.mjs','translations-extra.mjs','service-copy.mjs','products','services','hahabop','_redirects','media','assets',...locales.filter(l => l !== 'en').map(l => l.toLowerCase()),'sitemap.xml','robots.txt','googledf11d98c074555f6.html','google08c273990796fafe.html']);
assert.deepEqual((await readdir(root)).sort(), [...expected].sort());
assert.deepEqual((await readdir(path.join(root,'assets/fonts'))).sort(), ['OFL.txt','be-vietnam-pro-400-latin-ext.woff2','be-vietnam-pro-400-latin.woff2','be-vietnam-pro-700-latin-ext.woff2','be-vietnam-pro-700-latin.woff2']);
const origin = siteOrigin(process.env.SITE_URL || undefined);
const landing = path.join(root, 'hahabop');
assert.deepEqual((await readdir(landing)).sort(), ['avatar.png', 'banner.png', 'index.html', 'style.css']);
const landingHtml = await readFile(path.join(landing, 'index.html'), 'utf8');
assert.match(landingHtml, /<html lang="vi">/);
assert.deepEqual([...landingHtml.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(([, url]) => url),
  [origin + '/hahabop/']);
assert.ok(landingHtml.includes('<meta property="og:image" content="' + origin + '/hahabop/banner.png">'));
assert.ok(landingHtml.includes('<meta property="og:url" content="' + origin + '/hahabop/">'));
assert.match(landingHtml, /<meta name="twitter:card" content="summary_large_image">/);
assert.ok(landingHtml.includes('<meta name="twitter:image" content="' + origin + '/hahabop/banner.png">'));
const landingStructuredData = landingHtml.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
assert.deepEqual(JSON.parse(landingStructuredData), {
  '@context': 'https://schema.org', '@type': 'WebPage', url: origin + '/hahabop/', inLanguage: 'vi',
});
for (const [, link] of landingHtml.matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g)) {
  assert.ok((await stat(path.join(root, link, link.endsWith('/') ? 'index.html' : ''))).isFile(), link);
}
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
assert.equal(robots, `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
assert.equal((sitemap.match(/<loc>/g) || []).length, (products.length + 2) * locales.length + 1);
assert.ok(sitemap.includes(`<url><loc>${origin}/hahabop/</loc></url>`));
for (const legacy of ['/pronapper/', '/napper-chill/']) assert.ok(!sitemap.includes(origin + legacy), 'legacy route leaked into sitemap');
assert.match(landingHtml, /<title>HahaBop/);
assert.match(landingHtml, /href="\/hahabop\/"[^>]*>/);
assert.ok(!landingHtml.match(/(?:href|src)="\/(?:pronapper|napper-chill)\//), 'legacy internal landing link');
const redirects = (await readFile(path.join(root, '_redirects'), 'utf8')).split(/\r?\n/).filter(line => line.trim() && !line.startsWith('#'));
assert.deepEqual(redirects, [
  '/pronapper /hahabop/ 301',
  '/pronapper/ /hahabop/ 301',
  '/pronapper/index.html /hahabop/ 301',
  '/pronapper/avatar.png /hahabop/avatar.png 301',
  '/pronapper/banner.png /hahabop/banner.png 301',
  '/pronapper/style.css /hahabop/style.css 301',
  '/napper-chill /hahabop/ 301',
  '/napper-chill/ /hahabop/ 301',
  '/napper-chill/index.html /hahabop/ 301',
  '/napper-chill/avatar.png /hahabop/avatar.png 301',
  '/napper-chill/banner.png /hahabop/banner.png 301',
  '/napper-chill/style.css /hahabop/style.css 301',
  '/hahabop /hahabop/ 301',
  '/hahabop/index.html /hahabop/ 301',
]);
for (const locale of locales) {
  assert.deepEqual((await readdir(path.join(root, locale === 'en' ? 'products' : `${locale.toLowerCase()}/products`))).sort(), products.map(({ slug }) => slug).sort());
  for (const route of ['/', '/services/', ...products.map(({ slug }) => `/products/${slug}/`)]) {
    const localizedRoute = localePath(route, locale);
    const html = await readFile(path.join(root, localizedRoute, 'index.html'),'utf8');
    assert.ok(html.includes(`<html lang="${locale}">`));
    assert.match(html, /<title>/);
    if (route === '/') assert.ok(html.includes('href="/hahabop/" hreflang="vi"'), localizedRoute + ': missing creator hub link');
    assert.ok(html.includes('href="' + localePath('/services/',locale) + '"'), localizedRoute + ': missing localized service navigation');
    if (route === '/services/') {
      assert.match(html,/id="request-quote"/);
      assert.ok(html.includes('href="https://payhip.com/HipeStudio"'));
      assert.doesNotMatch(html,/<form\b|type="file"|mailto:|utm_source=hipe-showcase/);
    }
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(description?.trim() && description !== title?.replace(/ \u00b7 Hipe Studio$/, ''), localizedRoute + ': missing distinct description');
    assert.ok(html.includes('<meta property="og:description" content="' + description + '">'), localizedRoute + ': social description mismatch');
    assert.match(html, /\/media\/hipe-studio\.png/, 'brand image missing');
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(([, url]) => url),
      [origin + localizedRoute], localizedRoute + ': each page needs exactly one canonical');
    assert.ok(!html.includes('/vi/tools/csv-validator/'), localizedRoute + ': pilot link leaked');
    assert.ok(html.includes(`<meta property="og:url" content="${origin}${localizedRoute}">`));
    assert.ok(html.includes(`<meta property="og:image" content="${origin}/media/hipe-studio.png">`));
    assert.match(html, /<meta property="og:title" content="[^"]+">/);
    assert.match(html, /<meta property="og:description" content="[^"]+">/);
    assert.match(html, /<meta name="twitter:card" content="summary">/);
    assert.match(html, /<meta name="twitter:title" content="[^"]+">/);
    assert.match(html, /<meta name="twitter:description" content="[^"]+">/);
    assert.ok(html.includes('<meta name="twitter:image" content="' + origin + '/media/hipe-studio.png">'));
    const jsonLd = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
    assert.deepEqual(JSON.parse(jsonLd), {
      '@context': 'https://schema.org', '@type': 'WebPage', url: origin + localizedRoute, inLanguage: locale,
    });
    const sitemapEntry = sitemap.split('<url>').find((entry) => entry.startsWith('<loc>' + origin + localizedRoute + '</loc>'));
    assert.ok(sitemapEntry, localizedRoute + ': missing sitemap entry');
    for (const lang of [...locales, 'x-default']) {
      assert.ok(sitemapEntry.includes('hreflang="' + lang + '" href="' + origin + localePath(route, lang) + '"'));
    }
    for (const lang of [...locales, 'x-default']) assert.ok(html.includes(`hreflang="${lang}" href="${origin}${localePath(route, lang)}"`));
    const footer = html.match(/<footer class="site-footer">[\s\S]*?<p>([^<]+)<\/p>/)?.[1] || '';
    assert.ok(footer.includes('Hipe Studio') && footer.includes(String(products.length)), `${localizedRoute}: incorrect public product count`);
    for (const candidate of catalog.filter(({ visibility }) => visibility !== 'public')) assert.ok(!html.includes(`/products/${candidate.slug}/`), `${localizedRoute}: private product link leaked`);
    assert.ok(sitemap.includes(`<loc>${origin}${localizedRoute}</loc>`));
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)) {
      const file = href.endsWith('/') ? `${href}index.html` : href;
      assert.ok((await stat(path.join(root, file))).isFile(), `broken link ${href}`);
    }
  }
}
assert.match(await readFile(path.join(root,'404.html'),'utf8'),/Not found/);
assert.match(await readFile(path.join(root,'vi/404.html'),'utf8'),/Không tìm thấy/);
console.log(`Verified ${products.length * locales.length} product routes, localized homepages, services and 404s, hreflang, internal links, sitemap, and output allowlist.`);
