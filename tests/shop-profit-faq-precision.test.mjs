import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderProduct} from '../src/templates.mjs';
import {locales} from '../src/i18n.mjs';
const shop=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json',import.meta.url))).find(p=>p.slug==='shop-profit-calculator');
const expected={
 vi:'Lite giúp kiểm tra một SKU trước khi giảm giá. Pro dùng Price Guard để so sánh tối đa 50 SKU đã được nhóm trước, nhằm phát hiện SKU lỗ hoặc dưới mục tiêu.',
 en:'Lite helps check one SKU before discounting. Pro compares up to 50 already-grouped SKUs in Price Guard to identify losses and items below target.',
 es:'Lite permite comprobar un SKU antes de aplicar un descuento. Pro utiliza Price Guard para comparar hasta 50 SKU agrupados previamente e identificar SKU con pérdidas o por debajo del objetivo.',
 pt:'Lite ajuda a verificar um SKU antes de aplicar desconto. Pro usa o Price Guard para comparar até 50 SKUs agrupados previamente e identificar itens com prejuízo ou abaixo da meta.',
 fr:'Lite aide à vérifier un SKU avant une remise. Pro utilise Price Guard pour comparer jusqu’à 50 SKU regroupés au préalable et repérer les SKU déficitaires ou sous l’objectif.',
 de:'Lite prüft eine SKU vor einer Rabattaktion. Pro vergleicht in Price Guard bis zu 50 zuvor gruppierte SKUs, um Verlustartikel oder Artikel unter dem Zielwert zu erkennen.',
 ja:'Liteは値引き前に1 SKUを確認できます。Proは事前にグループ化した最大50 SKUをPrice Guardで比較して、赤字や目標未達のSKUを特定します。',
 ko:'Lite는 할인 전 SKU 하나를 점검합니다. Pro는 미리 그룹화한 최대 50개 SKU를 Price Guard에서 비교해 손실 또는 목표 미달 SKU를 찾습니다.',
 'zh-CN':'Lite 可在打折前检查一个 SKU。Pro 使用 Price Guard 比较最多 50 个事先已分组的 SKU，找出亏损或低于目标的 SKU。',
 hi:'Lite छूट देने से पहले एक SKU की जाँच करता है। Pro पहले से समूहबद्ध अधिकतम 50 SKU की Price Guard में तुलना करके घाटे वाले या लक्ष्य से कम SKU पहचानता है।'
};
test('the first Shop Profit FAQ describes pre-grouped SKU comparison in Price Guard in all ten locales',()=>{
 assert.deepEqual([...locales].sort(),Object.keys(expected).sort());
 for(const locale of locales){
  const faq=renderProduct(shop,locale).match(/<section class="shop-faq" id="shop-profit-faq"[\s\S]*?<\/section>/)?.[0];
  assert.ok(faq,locale);
  const answers=[...faq.matchAll(/<dd>([^<]*)<\/dd>/g)].map(m=>m[1]);
  assert.equal(answers.length,4,locale);
  assert.equal(answers[0],expected[locale],locale);
 }
});
