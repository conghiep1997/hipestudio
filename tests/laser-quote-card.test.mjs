import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {locales} from '../src/i18n.mjs';import {renderProduct,renderHome} from '../src/templates.mjs';
const products=JSON.parse(await readFile(new URL('../content/fixtures/products.json',import.meta.url),'utf8'));
const laser=products.find(p=>p.slug==='laser-3d-quote-calculator');
const copy={
  "vi": [
    "Ví dụ giả lập · 10 sản phẩm. Không phải giá mua công cụ, bản demo chạy trực tiếp hay thu nhập cam kết.",
    "Tổng giá báo (đơn hàng)",
    "Giá báo mỗi sản phẩm",
    "Chi phí đã nhập (đơn hàng)",
    "Phí ước tính (đơn hàng)",
    "Lợi nhuận ước tính (đơn hàng)",
    "Hãy nhập chi phí và phí của chính đơn hàng; kết quả chỉ là ước tính, không bảo đảm thu nhập."
  ],
  "en": [
    "Fictional example · 10 units. Not the tool’s purchase price, a live demo or promised earnings.",
    "Total quoted price (order)",
    "Quoted price per unit",
    "Entered costs (order)",
    "Estimated fees (order)",
    "Estimated profit (order)",
    "Use your own job costs and fee inputs; results are estimates, not promised earnings."
  ],
  "es": [
    "Ejemplo ficticio · 10 unidades. No es el precio de compra de la herramienta, una demostración en directo ni una promesa de ingresos.",
    "Precio total cotizado (pedido)",
    "Precio cotizado por unidad",
    "Costes introducidos (pedido)",
    "Comisiones estimadas (pedido)",
    "Beneficio estimado (pedido)",
    "Introduce los costes y comisiones de tu propio trabajo; los resultados son estimaciones, no ingresos garantizados."
  ],
  "pt": [
    "Exemplo fictício · 10 unidades. Não é o preço de compra da ferramenta, uma demonstração ao vivo nem uma promessa de ganhos.",
    "Preço total do orçamento (pedido)",
    "Preço orçado por unidade",
    "Custos informados (pedido)",
    "Taxas estimadas (pedido)",
    "Lucro estimado (pedido)",
    "Informe os custos e taxas do seu próprio trabalho; os resultados são estimativas, não ganhos garantidos."
  ],
  "fr": [
    "Exemple fictif · 10 unités. Ce n’est ni le prix d’achat de l’outil, ni une démonstration en direct, ni une promesse de revenus.",
    "Total du devis (commande)",
    "Prix du devis par unité",
    "Coûts saisis (commande)",
    "Frais estimés (commande)",
    "Bénéfice estimé (commande)",
    "Saisissez vos propres coûts et frais de réalisation ; les résultats sont des estimations, pas des revenus garantis."
  ],
  "de": [
    "Fiktives Beispiel · 10 Stück. Kein Kaufpreis des Tools, keine Live-Demo und keine versprochenen Einnahmen.",
    "Gesamter Angebotspreis (Auftrag)",
    "Angebotspreis pro Stück",
    "Eingegebene Kosten (Auftrag)",
    "Geschätzte Gebühren (Auftrag)",
    "Geschätzter Gewinn (Auftrag)",
    "Geben Sie die Kosten und Gebühren Ihres eigenen Auftrags ein; die Ergebnisse sind Schätzungen, keine garantierten Einnahmen."
  ],
  "ja": [
    "架空の例・10個。ツールの購入価格、ライブデモ、収益の保証ではありません。",
    "見積合計（注文）",
    "1個あたりの見積価格",
    "入力した費用（注文）",
    "推定手数料（注文）",
    "推定利益（注文）",
    "実際の案件の費用と手数料を入力してください。結果は推定値であり、収益を保証するものではありません。"
  ],
  "ko": [
    "가상 예시 · 10개. 도구 구매 가격이나 실시간 데모, 수익 보장이 아닙니다.",
    "총 견적 금액 (주문)",
    "개당 견적 금액",
    "입력한 비용 (주문)",
    "예상 수수료 (주문)",
    "예상 이익 (주문)",
    "본인의 작업 비용과 수수료를 입력하세요. 결과는 추정치이며 수익을 보장하지 않습니다."
  ],
  "zh-CN": [
    "虚构示例 · 10件。并非工具购买价格、实时演示或收入承诺。",
    "报价总额（订单）",
    "单件报价",
    "输入的成本（订单）",
    "预估费用（订单）",
    "预估利润（订单）",
    "请填写实际订单的成本和费用；结果仅为估算，不保证收入。"
  ],
  "hi": [
    "काल्पनिक उदाहरण · 10 इकाइयाँ। यह टूल का खरीद मूल्य, लाइव डेमो या कमाई का वादा नहीं है।",
    "कुल उद्धृत मूल्य (ऑर्डर)",
    "प्रति इकाई उद्धृत मूल्य",
    "दर्ज लागत (ऑर्डर)",
    "अनुमानित शुल्क (ऑर्डर)",
    "अनुमानित लाभ (ऑर्डर)",
    "अपने काम की लागत और शुल्क दर्ज करें; परिणाम अनुमान हैं, कमाई की गारंटी नहीं।"
  ]
};
test('one localized fictional quote card immediately after intro lede and CTA, before seller links; exact visible arithmetic',()=>{
 for(const locale of locales){
  const h=renderProduct(laser,locale),tag=h.match(/<section class="laser-quote-proof" id="laser-quote-example"[\s\S]*?<\/section>/);
  assert.ok(tag,locale+' missing proof card');
  const card=tag[0];assert.equal((h.match(/id="laser-quote-example"/g)||[]).length,1);assert.equal((h.match(/href="#laser-quote-example"/g)||[]).length,1);
  assert.ok(h.indexOf('class="lede"')<h.indexOf('href="#laser-quote-example"')&&h.indexOf('href="#laser-quote-example"')<h.indexOf('id="laser-quote-example"')&&h.indexOf('id="laser-quote-example"')<h.indexOf('class="product-body"'));
  for(const str of copy[locale])assert.ok(card.includes('>'+str+'<'),locale+' '+str);
  for(const amount of ['$88.20','$8.82','−$52.25','−$9.82','$26.13'])assert.equal(card.split(amount).length,2,locale+' '+amount);
  assert.match(card,/aria-labelledby="laser-quote-example-title"/);
  assert.doesNotMatch(card,/<button|<input|<form|https?:\/\//);
 }
});
test('scope remains Laser only; proof/anchor static and mobile wrapping scoped',async()=>{
 for(const locale of locales){assert.doesNotMatch(renderHome(products,locale),/laser-quote-proof/);for(const p of products.filter(p=>p.slug!==laser.slug))assert.doesNotMatch(renderProduct(p,locale),/laser-quote-proof|laser-quote-example/)}
 const css=await readFile(new URL('../src/site.css',import.meta.url),'utf8');assert.match(css,/#laser-quote-example\{[^}]*overflow-wrap:anywhere/);assert.match(css,/#laser-quote-example dl\{[^}]*minmax\(0,1fr\)/);assert.match(css,/#laser-quote-example\s*\+[^}]*|\.product-intro a\[href="#laser-quote-example"\]\{[^}]*min-height:44px/);
});

