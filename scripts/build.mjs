import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHome, renderNotFound, renderProduct, renderServices } from '../src/templates.mjs';
import { locales, localePath, siteOrigin } from '../src/i18n.mjs';
import { selectPublicMedia, selectPublicProducts } from '../src/public-catalog.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const catalog = JSON.parse(await readFile(path.join(root, 'content/fixtures/products.json'), 'utf8'));
const products = selectPublicProducts(catalog);
const mediaManifest = JSON.parse(await readFile(path.join(root, 'content/media-sources.json'), 'utf8'));
const media = selectPublicMedia(products, mediaManifest);
for (const entry of media) {
  const source = path.join(root, 'content/media', entry.file);
  const bytes = await readFile(source);
  const actual = createHash('sha256').update(bytes).digest('hex');
  if (actual !== entry.sha256?.toLowerCase()) {
    throw new Error(`Public media hash mismatch for ${entry.file}: manifest=${entry.sha256 || '(missing)'}, actual=${actual}`);
  }
}
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
const origin = siteOrigin(process.env.SITE_URL || undefined);
for (const locale of locales) {
  const base = path.join(dist, locale === 'en' ? '' : locale.toLowerCase());
  await mkdir(base, { recursive: true });
  await writeFile(path.join(base, 'index.html'), renderHome(products, locale, origin));
  await writeFile(path.join(base, '404.html'), renderNotFound(locale, origin));
  await mkdir(path.join(base, 'services'), { recursive: true });
  await writeFile(path.join(base, 'services', 'index.html'), renderServices(locale, origin, products.length));
  for (const product of products) {
    const folder = path.join(base, 'products', product.slug);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, 'index.html'), renderProduct(product, locale, origin, products.length));
  }
}
const routes = ['/', '/services/', ...products.map(({ slug }) => `/products/${slug}/`)];
const urls = locales.flatMap((locale) => routes.map((route) => `<url><loc>${origin}${localePath(route, locale)}</loc>${[...locales, 'x-default'].map((lang) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${origin}${localePath(route, lang)}"/>`).join('')}</url>`));
urls.push(`<url><loc>${origin}/hahabop/</loc></url>`);
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>\n`);
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await mkdir(path.join(dist, 'media'), { recursive: true });
for (const entry of media) await cp(path.join(root, 'content/media', entry.file), path.join(dist, 'media', entry.file));
await cp(path.join(root, 'src/site.css'), path.join(dist, 'site.css'));
await cp(path.join(root, 'src/shop-profit.mjs'), path.join(dist, 'shop-profit.mjs'));
await cp(path.join(root, 'src/shop-profit-demo.mjs'), path.join(dist, 'shop-profit-demo.mjs'));
await mkdir(path.join(dist, 'assets/fonts'), { recursive:true });
for (const file of ['OFL.txt','be-vietnam-pro-400-latin-ext.woff2','be-vietnam-pro-400-latin.woff2','be-vietnam-pro-700-latin-ext.woff2','be-vietnam-pro-700-latin.woff2']) {
  await cp(path.join(root, 'assets/fonts', file), path.join(dist, 'assets/fonts', file));
}
console.log(`Built ${products.length * locales.length} product routes, localized homepages and service routes, sitemap, and ${media.length} selected media files into dist/.`);

for (const file of ['product-page.mjs', 'product-demos.mjs', 'i18n.mjs', 'translations-en.mjs', 'translations-extra.mjs', 'service-copy.mjs']) await cp(path.join(root, 'src', file), path.join(dist, file));

await cp(path.join(root, 'public/googledf11d98c074555f6.html'), path.join(dist, 'googledf11d98c074555f6.html'));
await cp(path.join(root, 'public/google08c273990796fafe.html'), path.join(dist, 'google08c273990796fafe.html'));

const landing = path.join('public', 'pronapper');
const landingOutput = path.join(dist, 'hahabop');
await mkdir(landingOutput, { recursive: true });
for (const file of ['avatar.png', 'banner.png', 'style.css']) {
  await cp(path.join(root, landing, file), path.join(landingOutput, file));
}
const landingHtml = await readFile(path.join(root, landing, 'index.html'), 'utf8');
await writeFile(path.join(landingOutput, 'index.html'),
  landingHtml.replaceAll(siteOrigin() + '/hahabop/', origin + '/hahabop/'));
await cp(path.join(root, 'public/_redirects'), path.join(dist, '_redirects'));
