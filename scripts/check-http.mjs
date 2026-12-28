import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { locales, siteOrigin } from '../src/i18n.mjs';
import { selectPublicMedia, selectPublicProducts } from '../src/public-catalog.mjs';

const catalog = JSON.parse(await readFile(new URL('../content/fixtures/products.json', import.meta.url), 'utf8'));
const products = selectPublicProducts(catalog);
const manifest = JSON.parse(await readFile(new URL('../content/media-sources.json', import.meta.url), 'utf8'));
const media = selectPublicMedia(products, manifest);
const child = spawn(process.execPath, ['scripts/preview.mjs'], { env: { ...process.env, PORT:'0' }, stdio: ['ignore','pipe','pipe'] });
let stderr = '';
child.stderr.setEncoding('utf8');
child.stderr.on('data', (chunk) => { stderr += chunk; });
try {
  const address = await new Promise((resolve, reject) => {
    let output = '';
    const timer = setTimeout(() => reject(new Error('Preview server did not start')), 10000);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/Preview: (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
    });
    child.once('error', (error) => { clearTimeout(timer); reject(error); });
    child.once('exit', (code) => { clearTimeout(timer); reject(new Error(`Preview exited ${code}: ${stderr}`)); });
  });
  const home = await fetch(`${address}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Shop Profit Calculator/);
  for (const locale of locales) {
    const prefix = locale === 'en' ? '' : `/${locale.toLowerCase()}`;
    const localizedHome = await fetch(`${address}${prefix}/`);
    assert.equal(localizedHome.status, 200);
    const homeHtml = await localizedHome.text();
    assert.ok(homeHtml.includes(`<html lang="${locale}">`));
    assert.ok(homeHtml.includes('href="/hahabop/" hreflang="vi"'));
    assert.ok(homeHtml.includes('href="' + prefix + '/services/"'));
    const services = await fetch(address + prefix + '/services/');
    assert.equal(services.status, 200, prefix + '/services/');
    const serviceHtml = await services.text();
    assert.match(serviceHtml,/Custom Excel &amp; CSV Fix/);
    assert.match(serviceHtml,/id="service-brief"/);
    assert.ok(serviceHtml.includes('href="https://payhip.com/HipeStudio"'));
    for (const product of products) {
      const response = await fetch(`${address}${prefix}/products/${product.slug}/`);
      assert.equal(response.status, 200, product.slug);
      const html = await response.text();
      assert.ok(html.includes(product.name.replaceAll('&','&amp;')), `${product.slug}: missing title`);
    }
    for (const candidate of catalog.filter(({ visibility }) => visibility !== 'public')) {
      const response = await fetch(`${address}${prefix}/products/${candidate.slug}/`);
      assert.equal(response.status, 404, `${candidate.slug} must remain private`);
    }
  }
  const sitemap = await fetch(`${address}/sitemap.xml`);
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get('content-type'), /^application\/xml/);
  const robots = await fetch(address + '/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get('content-type'), /^text\/plain/);
  const origin = siteOrigin(process.env.SITE_URL || undefined);
  assert.equal(await robots.text(), 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
  const sitemapXml = await sitemap.text();
  assert.equal((sitemapXml.match(/<loc>/g) || []).length, (products.length + 2) * locales.length + 1);
  assert.ok(sitemapXml.includes(`<url><loc>${origin}/hahabop/</loc></url>`));
  for (const legacy of ['/pronapper/', '/napper-chill/']) assert.ok(!sitemapXml.includes(origin + legacy), 'legacy route leaked into sitemap');
  for (const [oldPath, newPath] of [
    ['/pronapper', '/hahabop/'],
    ['/pronapper/', '/hahabop/'],
    ['/pronapper/index.html', '/hahabop/'],
    ['/pronapper/avatar.png', '/hahabop/avatar.png'],
    ['/pronapper/banner.png', '/hahabop/banner.png'],
    ['/pronapper/style.css', '/hahabop/style.css'],
    ['/napper-chill', '/hahabop/'],
    ['/napper-chill/', '/hahabop/'],
    ['/napper-chill/index.html', '/hahabop/'],
    ['/napper-chill/avatar.png', '/hahabop/avatar.png'],
    ['/napper-chill/banner.png', '/hahabop/banner.png'],
    ['/napper-chill/style.css', '/hahabop/style.css'],
    ['/hahabop', '/hahabop/'],
    ['/hahabop/index.html', '/hahabop/'],
  ]) {
    const query = '?utm_source=social&utm_campaign=route-migration';
    const redirect = await fetch(address + oldPath + query, { redirect: 'manual' });
    assert.equal(redirect.status, 301, oldPath);
    assert.equal(redirect.headers.get('location'), newPath + query, oldPath + ': lost query or wrong target');
    const target = await fetch(new URL(redirect.headers.get('location'), address), { redirect: 'error' });
    assert.equal(target.status, 200, oldPath + ': redirect target must be 200 without chain');
  }
  for (const route of ['/pronapper/not-a-page/', '/napper-chill/not-a-page/', '/hahabop/not-a-page/']) {
    const unrelated = await fetch(address + route, { redirect: 'manual' });
    assert.equal(unrelated.status, 404, 'unrelated paths must not be redirected: ' + route);
  }
  for (const [file, type] of [['', 'text/html'], ['style.css', 'text/css'], ['avatar.png', 'image/png'], ['banner.png', 'image/png']]) {
    const response = await fetch(address + '/hahabop/' + file, { redirect: 'error' });
    assert.equal(response.status, 200, '/hahabop/' + file);
    assert.ok(response.headers.get('content-type')?.startsWith(type), '/hahabop/' + file);
    assert.ok((await response.arrayBuffer()).byteLength > 0, '/hahabop/' + file);
  }
  const pilot = '/vi/tools/csv-validator/';
  assert.ok(!sitemapXml.includes(pilot), 'the pilot must stay out of the sitemap');
  for (const file of ['', 'style.css', 'validator.js', 'app.js']) {
    const response = await fetch(`${address}${pilot}${file}`, { redirect: 'error' });
    assert.equal(response.status, 404, `unapproved pilot must not deploy: ${pilot}${file}`);
  }
  for (const {file} of media) {
    const response = await fetch(`${address}/media/${file}`);
    assert.equal(response.status, 200, file);
    const expectedType = file.endsWith('.png') ? /^image\/png/ : file.endsWith('.jpg') ? /^image\/jpeg/ : /^video\/mp4/;
    assert.match(response.headers.get('content-type'), expectedType);
    assert.ok((await response.arrayBuffer()).byteLength > 0, `${file}: empty media`);
  }
  for (const {file} of manifest.filter(({ file }) => !media.some((entry) => entry.file === file))) {
    const response = await fetch(`${address}/media/${file}`);
    assert.equal(response.status, 404, `${file} is excluded from the public media catalog`);
  }
  const missing = await fetch(`${address}/not-a-product/`);
  for (const module of ['product-page.mjs', 'product-demos.mjs', 'shop-profit-demo.mjs', 'shop-profit.mjs', 'i18n.mjs', 'translations-en.mjs', 'translations-extra.mjs', 'service-copy.mjs']) {
    const response = await fetch(`${address}/${module}`);
    assert.equal(response.status, 200, module);
    assert.match(response.headers.get('content-type'), /^text\/javascript/);
    assert.ok((await response.text()).length > 0, `${module}: empty browser module`);
  }
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Not found/);
  const missingVi = await fetch(`${address}/vi/not-a-product/`);
  assert.equal(missingVi.status, 404);
  assert.match(await missingVi.text(), /Không tìm thấy/);
  console.log(`HTTP smoke passed: localized homepages and services, ${products.length * locales.length} direct product routes, sitemap, ${media.length} selected public media files, and localized 404s.`);
} finally {
  child.kill();
  if (child.exitCode === null && child.signalCode === null) await once(child, 'exit');
}
