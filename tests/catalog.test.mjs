import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { selectPublicMedia, selectPublicProducts } from '../src/public-catalog.mjs';
import { isTableSnapSellerReady } from '../src/tablesnap-release.mjs';

const products = JSON.parse(await readFile(new URL('../content/fixtures/products.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(await readFile(new URL('../content/media-sources.json', import.meta.url), 'utf8'));
const publicProducts = selectPublicProducts(products);
const publicMedia = selectPublicMedia(publicProducts, manifest);

test('public Pro and verified Lite CTA destinations are exact; HOLD products have no storefront CTAs', () => {
  const destinations = {
    'shop-profit-calculator': ['https://hipe-studio.itch.io/shop-profit-calculator-pro', 'https://hipestudiovn.gumroad.com/l/shop-profit-calculator-pro', 'https://payhip.com/b/Pt4gU', 'https://hipe-studio.itch.io/shop-profit-calculator-lite', 'https://hipestudiovn.gumroad.com/l/shop-profit-calculator-lite', 'https://payhip.com/b/jlFhD'],
    'indie-launch-directory': ['https://hipe-studio.itch.io/indie-launch-directory-pro', 'https://hipestudiovn.gumroad.com/l/indie-launch-directory-60', 'https://payhip.com/b/PZeoa', 'https://hipe-studio.itch.io/indie-launch-directory-lite'],
    'product-listing-ai-playbook': ['https://hipestudiovn.gumroad.com/l/product-listing-ai-playbook-pro', 'https://payhip.com/b/WDjM8', 'https://whop.com/niche-forgeh/e-commerce-product-listing-ai-prompt-playbook/', 'https://hipestudiovn.gumroad.com/l/product-listing-ai-playbook-lite', 'https://payhip.com/b/sly1B', 'https://hipe-studio.itch.io/product-listing-ai-playbook-lite-v101'],
  };
  for (const [slug, urls] of Object.entries(destinations)) {
    const product = products.find((entry) => entry.slug === slug);
    assert.deepEqual(product.storeLinks.map(({ url }) => url), urls, slug);
    for (const { url, label } of product.storeLinks) assert.ok(label.startsWith((url.endsWith('-lite') || ['https://payhip.com/b/jlFhD', 'https://payhip.com/b/sly1B', 'https://hipe-studio.itch.io/product-listing-ai-playbook-lite-v101'].includes(url)) ? 'Lite · Tải miễn phí' : 'Pro · '), slug + ': ' + url);
    const html = renderProduct(product);
    for (const url of urls) assert.ok(html.includes(url), slug + ': ' + url);
  }
  for (const slug of ['table-to-csv-extension','freelancer-delivery-os','creator-desk-sfx','reelday-studio','dev-local-utility-kit']) {
    const product = products.find((entry) => entry.slug === slug);
    assert.deepEqual(product.storeLinks || [], [], slug);
    if (isTableSnapSellerReady(product)) continue;
    assert.doesNotMatch(renderProduct(product), /https:\/\/(?:payhip\.com|hipestudiovn\.gumroad\.com|hipe-studio\.itch\.io)\//);
  }
  const csv = products.find(({ slug }) => slug === 'table-to-csv-extension');
  assert.equal(csv.stage, "Gói cục bộ đã kiểm thử · chờ xác minh cửa hàng");
  assert.deepEqual(csv.storeLinks || [], []);
});

test('source catalog has twenty records and the public catalog has nineteen reviewed routes', () => {
  assert.equal(products.length, 20);
  assert.equal(new Set(products.map(({ slug }) => slug)).size, 20);
  assert.equal(publicProducts.length, 19);
  assert.equal(products[0].stage, 'Đã xác minh gói tải');
  assert.equal(products[1].stage, "Gói tải cửa hàng đã xác minh");
  const concepts = products.filter(({ group }) => group === 'Concept đang phát triển');
  assert.equal(concepts.length, 2);
  assert.equal(products.find(({ slug }) => slug === 'product-listing-ai-playbook').stage, "Đã xác minh gói tải");
  assert.ok(concepts.every(({ stage }) => stage === 'Concept'));
  assert.ok(concepts.every(({ example, table }) => example?.length || table?.length));
  assert.equal(products.find(({ slug }) => slug === 'reelday-studio').stage, 'Ứng dụng cục bộ · media thao tác đang chờ duyệt');
  for (const product of products) assert.ok(product.slug && product.name && product.summary && product.stage);
  assert.deepEqual(products.filter(({ stage }) => stage === 'Candidate cục bộ').map(({ slug }) => slug).sort(), ['dev-local-utility-kit'].sort());
});

test('HOLD delivery review pages have no external store links', () => {
  const slugs = ['table-to-csv-extension','freelancer-delivery-os','creator-desk-sfx','reelday-studio','dev-local-utility-kit'];
  for (const slug of slugs) {
    const product = products.find((entry) => entry.slug === slug);
    assert.ok(['Concept', 'Candidate cục bộ', 'Ứng dụng cục bộ · media thao tác đang chờ duyệt', "Gói cục bộ đã kiểm thử · chờ xác minh cửa hàng"].includes(product.stage), slug);
    assert.deepEqual(product.storeLinks || [], [], `${slug}: unverified Lite listing CTA remains`);
  }
});

test('every referenced media file exists in the explicit share manifest', async () => {
  const fs = await import('node:fs/promises');
  const listed = new Set(manifest.map(({ file }) => file));
  assert.equal(listed.size, manifest.length, 'duplicate media manifest entry');
  assert.ok([...listed].every((file) => /^[a-z0-9-]+\.(png|jpg|mp4)$/.test(file)), 'unsafe media filename');
  const showcaseFiles = products.flatMap(({ showcaseMedia }) => showcaseMedia ? [...(showcaseMedia.video ? [showcaseMedia.video] : []), ...(showcaseMedia.poster ? [showcaseMedia.poster] : []), ...(showcaseMedia.images || []).map(({ file }) => file)] : []);
  const used = new Set([...products.flatMap(({ media = [] }) => media), ...showcaseFiles, ...manifest.filter(({ role }) => role === 'brand').map(({ file }) => file)]);
  assert.deepEqual([...used].filter((file) => !listed.has(file)), []);
  const publicFileSet = new Set(publicMedia.map(({ file }) => file));
  assert.ok([...listed].filter((file) => !used.has(file)).every((file) => !publicFileSet.has(file)), 'unreferenced source media must stay out of the public build');
  for (const file of listed) {
    await fs.access(new URL(`../content/media/${file}`, import.meta.url));
    const source = manifest.find((entry) => entry.file === file);
    assert.ok(source.source && source.basis && source.sharing);
  }
  assert.deepEqual([...publicFileSet].filter((file) => !listed.has(file)), []);
  const referencedPublicFiles = new Set([
    ...publicProducts.flatMap(({ media = [], showcaseMedia }) => [
      ...media,
      ...(showcaseMedia ? [showcaseMedia.video, showcaseMedia.poster, ...(showcaseMedia.images || []).map(({ file }) => file)].filter(Boolean) : []),
    ]),
    ...manifest.filter(({ role }) => role === 'brand').map(({ file }) => file),
  ]);
  assert.deepEqual([...publicFileSet].sort(), [...referencedPublicFiles].sort(), 'every explicitly referenced public product image or video must be built');
  const candidateFiles = new Set(products.filter(({ stage }) => stage === 'Candidate cục bộ').flatMap(({ media = [], showcaseMedia }) => [
    ...media,
    ...(showcaseMedia ? [showcaseMedia.video, showcaseMedia.poster, ...(showcaseMedia.images || []).map(({ file }) => file)].filter(Boolean) : []),
  ]));
  assert.ok([...candidateFiles].every((file) => !publicFileSet.has(file)), 'local candidate media must remain private');
  assert.ok(publicMedia.length < manifest.length, 'public build should exclude local-only media');
});
import { renderHome, renderNotFound, renderProduct } from '../src/templates.mjs';

test('each product action points to its own visible demonstration', () => {
  for (const product of products) {
    const html = renderProduct(product);
    if (product.listingOnly) {
      assert.ok(product.storeLinks?.length && product.visibility === 'public');
      assert.equal(product.showcaseMedia, undefined);
      assert.deepEqual(product.media, []);
      assert.doesNotMatch(html, /href="#(?:example|demo|showcase-media)"/);
      continue;
    }
    if (product.showcaseMedia && !product.cta && !product.demoKind) {
      assert.ok(html.includes('id="showcase-media"'), `${product.slug}: missing media section`);
      continue;
    }
    const expected = product.demoKind === 'shop-profit' ? 'demo' : product.slug === 'irregular-income-budget-2027' ? 'walkthrough' : product.slug === 'product-image-batch-kit' ? 'input-example' : product.slug === 'reelday-studio' ? 'reelday-flow' : 'example';
    assert.ok(html.includes(`href="#${expected}"`), `${product.slug}: missing action`);
    assert.ok(html.includes(`id="${expected}"`), `${product.slug}: missing target`);
  }
});


test('rendered pages use declared media and sized, labelled images', () => {
  const declared = new Set(manifest.map(({ file }) => file));
  const pages = [renderHome(products), renderNotFound(), ...products.map((product) => renderProduct(product))];
  for (const html of pages) {
    for (const match of html.matchAll(/<(?:img|a)\b[^>]*(?:src|href)="\/media\/([^"?#]+)"[^>]*>/g)) {
      assert.ok(declared.has(decodeURIComponent(match[1])), `undeclared media: ${match[1]}`);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag, /\balt="[^"]*"/, `image without alt: ${tag}`);
      assert.match(tag, /\bwidth="[1-9][0-9]*"/, `image without width: ${tag}`);
      assert.match(tag, /\bheight="[1-9][0-9]*"/, `image without height: ${tag}`);
    }
  }
});

test('product pages load demos without a misleading Lite signup', () => {
  for (const product of products) {
    const html = renderProduct(product);
    assert.match(html, /src="\/product-page\.mjs"/);
    assert.doesNotMatch(html, /id="lite-form"/);
    assert.equal((html.match(/id="example"/g) || []).length, product.example || product.table ? 1 : 0);
  }
  const csv = renderProduct(products.find(({ slug }) => slug === 'table-to-csv-extension'));
  assert.match(csv, /id="csv-table"/);
  assert.match(csv, /id="csv-columns"/);
  assert.match(csv, /id="csv-preview"[^>]*readonly/);
  assert.match(csv, /=1\+1/);
  const prompt = renderProduct(products.find(({ slug }) => slug === 'product-listing-ai-playbook'));
  assert.match(prompt, /id="playbook-form"/);
  assert.match(prompt, /id="prompt-preview"[^>]*readonly/);
});

test('reviewed catalog matches the available local product artifacts', () => {
  const indie = products.find(({ slug }) => slug === 'indie-launch-directory');
  assert.equal(indie.stage, "Đã xác minh gói tải");
  assert.deepEqual(indie.example.map(item => item.split(' — ')[0]), ['name','url','category','audience','price_status','submission_url','requirements','checked_at','source_url','notes']);
  assert.match(indie.summary, /64/);
  assert.match(indie.body, /24.*4.*2.*34/);
  assert.match(renderProduct(indie), /No submission, acceptance or traffic guarantee/);
  const icons = products.find(({ slug }) => slug === 'commerce-outline-icons');
  const html = renderProduct(icons);
  assert.equal((html.match(/class="icon-samples"/g) || []).length, 1);
  assert.equal((html.match(/<svg\b/g) || []).length, 10);
  assert.doesNotMatch(html, /not been released|chưa phải gói icon phát hành/);
});

test('retired versioned artwork is not linked by any page', () => {
  const pages = [renderHome(products), ...products.map(product => renderProduct(product))];
  for (const html of pages) {
    assert.doesNotMatch(html, /\/media\/(?:image-batch-(?:lite|pro|output)|reelday-audition-v7)\.png/);
  }
});

test('new listing-only routes expose qualified storefronts without unapproved media or false demo links', () => {
  const expected = {
    'laser-3d-quote-calculator': ['https://hipe-studio.itch.io/laser-3d-print-quote-calculator','https://hipestudiovn.gumroad.com/l/laser-3d-print-quote-calculator','https://payhip.com/b/wLUso'],
    'reseller-profit-tax-tracker': ['https://hipe-studio.itch.io/2027-reseller-profit-schedule-c-tax-tracker-v123','https://hipestudiovn.gumroad.com/l/jappep','https://payhip.com/b/vDd9W'],
    'home-bakery-costing-tracker': ['https://hipe-studio.itch.io/home-bakery-recipe-costing-order-tracker-v123','https://payhip.com/b/k2PHX'],
    'bulk-link-opener-tab-scraper': ['https://hipe-studio.itch.io/bulk-link-opener-tab-scraper-v112','https://payhip.com/b/ULlca'],
    'digital-download-starter': ['https://hipe-studio.itch.io/digital-download-starter-kit','https://payhip.com/b/YGKk6'],
    'n8n-content-research-pack': ['https://hipe-studio.itch.io/n8n-content-research-automation-pack','https://hipestudiovn.gumroad.com/l/uydfu','https://payhip.com/b/56zlX'],
    'n8n-ai-invoice-receipt-extractor': ['https://hipe-studio.itch.io/n8n-ai-invoice-receipt-extractor-v100'],
    'marketplace-profit-calculator': ['https://hipe-studio.itch.io/marketplace-profit-fee-calculator-v100','https://payhip.com/b/qHWio'],
    'shopify-net-profit-calculator': ['https://hipe-studio.itch.io/shopify-true-net-profit-mer-calculator-v100','https://payhip.com/b/vuiae'],
  };
  assert.deepEqual(products.filter(p => p.listingOnly).map(p => p.slug).sort(), Object.keys(expected).sort());
  for (const [slug, urls] of Object.entries(expected)) {
    const product = products.find(p => p.slug === slug);
    assert.equal(product.visibility, 'public');
    assert.equal(product.stage, "Gói tải cửa hàng đã xác minh · chưa có demo thao tác");
    assert.deepEqual(product.storeLinks.map(l => l.url), urls);
    assert.ok(!product.showcaseMedia && !product.example && !product.cta);
    for (const url of urls) assert.ok(renderProduct(product).includes(url));
  }
});

test('Budget links only verified paid listings and accurately states package contents', () => {
  const product = products.find(p => p.slug === 'irregular-income-budget-2027');
  assert.deepEqual(product.storeLinks.map(l => l.url), [
    'https://hipestudiovn.gumroad.com/l/irregular-income-budget-2027',
    'https://payhip.com/b/cT79d',
  ]);
  assert.ok(product.body.includes('nhập thủ công vào Google Sheets'));
  assert.match(renderProduct(product), /manual import into Google Sheets/);
  assert.match(renderProduct(product), /fillable PDF/);
});

test('Icons published package accurately states count, license and distinct prices', () => {
  const icons = products.find(p => p.slug === 'commerce-outline-icons');
  assert.equal(icons.group, 'Sản phẩm có sẵn');
  assert.deepEqual(icons.storeLinks, [
    { url: 'https://hipe-studio.itch.io/commerce-outline-icons-svg-kit', label: 'Trả tùy ý trên itch.io' },
    { url: 'https://payhip.com/b/zgDKE', label: 'Tải miễn phí trên Payhip' },
  ]);
  const html = renderProduct(icons);
  assert.match(html, /10 editable SVGs and 30 PNGs/);
  assert.match(html, /finished client work/);
  assert.match(html, /original SVG pack may not be resold or redistributed as a standalone icon pack/);
  assert.doesNotMatch(html, /not finalized|verify the license|60 icons/);
  assert.match(html, /Pay what you want on itch.io/);
  assert.match(html, /Download free on Payhip/);
});

test('Image Batch release is portable, unsigned and uses only verified storefronts', () => {
  const product = products.find(p => p.slug === 'product-image-batch-kit');
  assert.equal(product.verifiedRelease, true);
  assert.equal(product.showcaseMedia.images.length, 2);
  assert.match(renderProduct(product), /id="showcase-media"/);
  const html = renderProduct(product);
  assert.match(html, /Portable Windows x64 application with GUI and CLI/);
  assert.match(html, /EXE files are unsigned/);
  assert.match(html, /Lite · Pay what you want on itch.io/);
  assert.doesNotMatch(html, /Windows 11|id="input-example"|class="image-kit-preview"/);
  assert.deepEqual(product.storeLinks.map(l => l.url), ['https://hipe-studio.itch.io/product-image-batch-kit-pro', 'https://hipe-studio.itch.io/product-image-batch-kit-lite', 'https://hipestudiovn.gumroad.com/l/product-image-batch-kit-pro', 'https://payhip.com/b/UDgIH', 'https://hipestudiovn.gumroad.com/l/product-image-batch-kit-lite', 'https://payhip.com/b/2lNZ1']);
});

test('Starter templates expose verified listings and distinguish mock QA from live integrations', () => {
  const digital = renderProduct(products.find(p => p.slug === 'digital-download-starter'));
  assert.match(digital, /synthetic tests/);
  assert.match(digital, /no real Stripe, authentication, email or live delivery integration/);
  const content = renderProduct(products.find(p => p.slug === 'n8n-content-research-pack'));
  assert.match(content, /Three inactive n8n workflows/);
  assert.match(content, /Live RSS, Google Sheets and model integrations have not been verified/);
  assert.match(content, /no autopublishing/);
  const invoice = renderProduct(products.find(p => p.slug === 'n8n-ai-invoice-receipt-extractor'));
  assert.match(invoice, /One inactive, manually run JSON workflow/);
  assert.match(invoice, /JPEG\/PNG images up to 5 MB/);
  assert.match(invoice, /Live OCR and Google Sheets have not been verified/);
});
