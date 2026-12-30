import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import {locales,translate} from '../src/i18n.mjs';
import {renderServices,renderHome,renderProduct} from '../src/templates.mjs';
const products=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json',import.meta.url),'utf8'));
const source='Chuyển bảng danh mục PDF: US$15. Xem ví dụ và gói dịch vụ.';
test('localized secondary PDF discovery immediately after unchanged custom quote link; one anchor target and one external listing',()=>{
 for(const locale of locales){const h=renderServices(locale,'https://hipestudio.xyz',products.length),t=translate(source,locale),intro=h.match(/<aside class="service-quote">([\s\S]*?)<\/aside>/)[1],link='<a class="text-link service-pdf-link" href="#pdf-service-proof">'+t+'</a>';
  assert.equal(h.split('href="#pdf-service-proof"').length,2,locale);assert.equal(h.split('id="pdf-service-proof"').length,2,locale);
  assert.ok(intro.includes(link)&&intro.indexOf('href="#request-quote"')<intro.indexOf(link),locale);
  assert.ok(intro.includes(translate('Báo giá pilot: US$25–60',locale)),locale);assert.ok(t.includes('15'),locale);
  assert.equal(h.split('2138151109419951443').length,2,locale);
  if(locale!=='vi')assert.notEqual(t,source,locale);
  assert.doesNotMatch(renderHome(products,locale),/service-pdf-link/);
  assert.doesNotMatch(renderProduct(products[0],locale),/service-pdf-link/);
 }
 assert.equal(translate(source,'en'),'PDF catalog table conversion: US$15. See sample and package.');
});
test('secondary text link has accessible target and existing focus contrast, no global style',()=>{const css=fs.readFileSync(new URL('../src/site.css',import.meta.url),'utf8');assert.match(css,/\.service-quote \.service-pdf-link\{[^}]*min-height:44px[^}]*overflow-wrap:anywhere/);assert.match(css,/a:focus-visible/);});
