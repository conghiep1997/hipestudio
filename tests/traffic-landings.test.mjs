import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderProduct} from '../src/templates.mjs';
import {locales} from '../src/i18n.mjs';
const products=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json', import.meta.url)));
const labels=["Download packages verified","Paquetes de descarga verificados","Pacotes de download verificados","Fichiers téléchargeables vérifiés","Downloadpakete geprüft","配布パッケージ確認済み","다운로드 패키지 확인 완료","下载包已验证","डाउनलोड पैकेज सत्यापित"];
test('verified sales landings retain marketplaces and real demos across ten locales',()=>{
 for(const slug of ['shop-profit-calculator','product-image-batch-kit','product-listing-ai-playbook','indie-launch-directory']){
  const p=products.find(x=>x.slug===slug);
  assert.equal(p.verifiedRelease,true);
  assert.equal(p.storeLinks.length,slug==='indie-launch-directory'?4:6);
  for(const locale of locales){
   const html=renderProduct(p,locale);
   const i=['en','es','pt','fr','de','ja','ko','zh-CN','hi'].indexOf(locale);
   assert.ok(html.includes(i<0?p.stage:labels[i]),locale+': '+slug);
   assert.match(html,/id="showcase-media"/);
   assert.match(html,/id="example"/);
   for(const x of p.showcaseMedia.images) assert.ok(html.includes(x.file));
   for(const link of p.storeLinks) assert.ok(html.includes(link.url+'?utm_source=hipe-showcase'));
   assert.doesNotMatch(html,/class="image-kit-preview"/);
   if(locale!=='vi') assert.ok(!html.includes(p.summary),locale+': untranslated summary');
   assert.ok(html.includes('<title>'),locale+': missing title');
   assert.ok(html.includes('<meta name="description"'),locale+': missing meta description');
   if(locale !== 'vi') { assert.ok(!html.includes(p.metaDescription),locale+': untranslated meta description'); assert.ok(!html.includes(p.seoTitle),locale+': untranslated title'); }
  }
 }
});
