import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import {locales,translate} from '../src/i18n.mjs';
import {renderServices,renderHome,renderProduct} from '../src/templates.mjs';
import {serviceSource,serviceTranslations} from '../src/service-copy.mjs';
const keys=serviceSource.slice(-5),products=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json',import.meta.url),'utf8'));
const url='https://www.upwork.com/services/product/admin-customer-support-convert-your-product-catalog-pdf-to-csv-xlsx-with-an-exception-report-2138151109419951443';
test('one exact native Upwork listing in localized static proof separate from custom quote',()=>{
 for(const locale of locales){
  const html=renderServices(locale,'https://hipestudio.xyz',products.length),match=html.match(/<section class="service-example" id="pdf-service-proof"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(match,locale);const section=match[1];
  const t=key=>translate(key,locale);
  for(const key of keys){const expected=locale==='vi'?key:serviceTranslations[locale][key];assert.ok(expected?.trim(),locale);assert.equal(t(key),expected,locale);assert.ok(section.includes(expected),locale)}
  for(const n of ['8','5','3','15','4','30','2','1'])assert.ok(section.includes(n),locale);
  assert.equal(html.split(url).length,2,locale);
  assert.ok(section.includes('href="'+url+'" target="_blank" rel="noopener noreferrer"'),locale);
  assert.doesNotMatch(section,/<(?:form|input|select|textarea|script|iframe|button|img)\b|(?:utm_|tracking=|type="file")/);
  assert.equal((section.match(/href=/g)||[]).length,1);
  assert.ok(html.includes(t('Báo giá pilot: US$25–60')),locale);
  assert.ok(html.indexOf('id="service-example"')<html.indexOf('id="pdf-service-proof"')&&html.indexOf('id="pdf-service-proof"')<html.indexOf('id="request-quote"'));
  assert.doesNotMatch(renderHome(products,locale),/pdf-service-proof|2138151109419951443/);
  assert.doesNotMatch(renderProduct(products[0],locale),/pdf-service-proof|2138151109419951443/);
 }
});

test('English buyer scope and exact CSV-only proof are not broadened',()=>{
 const section=renderServices('en','https://hipestudio.xyz',products.length).match(/<section class="service-example" id="pdf-service-proof"[^>]*>([\s\S]*?)<\/section>/)[1];
 for(const phrase of ['Synthetic CSV example, not a customer result: 8 input rows, 5 exported, 3 held for review.', 'missing values, a duplicate code and an amount mismatch.', 'This example verifies CSV only, not XLSX.', 'Upwork US$15 package: 1 redacted PDF with selectable text; up to 4 pages, 30 rows and 8 columns; 2 days, 1 revision.', 'No OCR or scanned PDFs.', 'PDF you have the right to use', 'desired columns and output format, and validation rules', 'only through Upwork.']) assert.ok(section.includes(phrase),phrase);
});
