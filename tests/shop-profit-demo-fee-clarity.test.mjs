import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderProduct} from '../src/templates.mjs';
import {locales} from '../src/i18n.mjs';
import {calculateProfit,DEFAULTS} from '../src/shop-profit.mjs';
import {initShopProfitDemo} from '../src/shop-profit-demo.mjs';
const shop=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json',import.meta.url))).find(p=>p.slug==='shop-profit-calculator');
const expected={
  "vi": [
    "Giảm giá do người bán chịu (%)",
    "Giá vốn và phí biến đổi",
    "Phí sàn biến đổi (%)",
    "Số liệu chỉ nằm trong trang này. Nhập mức giảm do người bán chịu và tổng tiền vận chuyển cả lô. Demo áp dụng tỷ lệ phí biến đổi bạn nhập trên doanh thu sau giảm giá. Cơ sở tính phí thực tế tùy sàn; demo không tính thuế và không phải báo cáo đối soát thanh toán.",
    "Công thức demo (làm tròn tiền đến cent): doanh thu gộp = số đơn vị × giá niêm yết mỗi đơn vị; khoản giảm = doanh thu gộp × tỷ lệ giảm do người bán chịu. Doanh thu sau giảm giá = doanh thu gộp − khoản giảm; phí biến đổi = doanh thu sau giảm giá × tỷ lệ phí nhập. Lợi nhuận ước tính = doanh thu sau giảm giá − phí biến đổi − (số đơn vị × chi phí mỗi đơn vị) − phí cố định − vận chuyển cả lô − hoàn tiền − quảng cáo."
  ],
  "en": [
    "Seller-funded discount (%)",
    "Product cost and variable fee",
    "Variable platform fee (%)",
    "Your numbers stay on this page. Enter the seller-funded discount and total batch shipping. The demo applies your entered variable fee rate to sales after the discount. Actual fee bases vary by platform; this excludes tax and is not a settlement report.",
    "Demo calculation (money rounded to cents): gross sales = units × list price per unit; discount = gross sales × seller-funded discount rate. Net sales = gross sales − discount; variable fee = net sales × entered fee rate. Estimated profit = net sales − variable fee − (units × unit cost) − fixed fee − batch shipping − refunds − advertising."
  ],
  "es": [
    "Descuento asumido por el vendedor (%)",
    "Costo del producto y tarifa variable",
    "Tarifa variable de plataforma (%)",
    "Tus números permanecen en esta página. Introduce el descuento asumido por el vendedor y el envío total del lote. La demo aplica la tasa variable que introduces a las ventas tras el descuento. La base real de las tarifas varía según la plataforma; no incluye impuestos ni es un informe de liquidación.",
    "Cálculo de la demo (importes redondeados a centavos): ventas brutas = unidades × precio de lista por unidad; descuento = ventas brutas × tasa de descuento asumida por el vendedor. Ventas netas = ventas brutas − descuento; tarifa variable = ventas netas × tasa de tarifa introducida. Beneficio estimado = ventas netas − tarifa variable − (unidades × costo unitario) − tarifa fija − envío total del lote − reembolsos − publicidad."
  ],
  "pt": [
    "Desconto custeado pelo vendedor (%)",
    "Custo do produto e taxa variável",
    "Taxa variável da plataforma (%)",
    "Seus números permanecem nesta página. Informe o desconto custeado pelo vendedor e o frete total do lote. A demo aplica a taxa variável informada às vendas após o desconto. A base real das taxas varia por plataforma; não inclui impostos nem é um relatório de liquidação.",
    "Cálculo da demo (valores arredondados a centavos): vendas brutas = unidades × preço de tabela por unidade; desconto = vendas brutas × percentual de desconto custeado pelo vendedor. Vendas líquidas = vendas brutas − desconto; taxa variável = vendas líquidas × percentual da taxa informado. Lucro estimado = vendas líquidas − taxa variável − (unidades × custo unitário) − taxa fixa − frete total do lote − reembolsos − publicidade."
  ],
  "fr": [
    "Remise à la charge du vendeur (%)",
    "Coût du produit et frais variables",
    "Frais variables de plateforme (%)",
    "Vos données restent sur cette page. Saisissez la remise à la charge du vendeur et les frais de livraison totaux du lot. La démo applique le taux variable saisi aux ventes après remise. La base réelle des frais varie selon la plateforme ; cette démo exclut les taxes et ne constitue pas un relevé de règlement.",
    "Calcul de la démo (montants arrondis au centime) : ventes brutes = unités × prix catalogue unitaire ; remise = ventes brutes × taux de remise à la charge du vendeur. Ventes nettes = ventes brutes − remise ; frais variables = ventes nettes × taux de frais saisi. Profit estimé = ventes nettes − frais variables − (unités × coût unitaire) − frais fixes − livraison totale du lot − remboursements − publicité."
  ],
  "de": [
    "Verkäuferfinanzierter Rabatt (%)",
    "Warenkosten und variable Gebühr",
    "Variable Plattformgebühr (%)",
    "Ihre Daten bleiben auf dieser Seite. Geben Sie den vom Verkäufer finanzierten Rabatt und die gesamten Versandkosten der Charge ein. Die Demo wendet den eingegebenen variablen Gebührensatz auf den Umsatz nach Rabatt an. Die tatsächliche Gebührenbasis variiert je nach Plattform; Steuern sind nicht enthalten, und dies ist keine Abrechnung.",
    "Demo-Berechnung (Geldbeträge auf Cent gerundet): Bruttoumsatz = Stückzahl × Listenpreis je Stück; Rabatt = Bruttoumsatz × vom Verkäufer finanzierter Rabattsatz. Umsatz nach Rabatt = Bruttoumsatz − Rabatt; variable Gebühr = Umsatz nach Rabatt × eingegebener Gebührensatz. Geschätzter Gewinn = Umsatz nach Rabatt − variable Gebühr − (Stückzahl × Stückkosten) − feste Gebühren − Versandkosten der gesamten Charge − Rückerstattungen − Werbung."
  ],
  "ja": [
    "販売者負担の割引率 (%)",
    "商品原価と変動手数料",
    "変動プラットフォーム手数料 (%)",
    "入力した数値はこのページ内に保持されます。販売者負担の割引率とロット全体の送料を入力してください。デモでは入力した変動手数料率を割引後の売上に適用します。実際の手数料の計算基準はプラットフォームによって異なります。税金は含まず、精算明細ではありません。",
    "デモの計算式（金額はセント単位に丸めます）：総売上 = 数量 × 1点あたりの定価、割引額 = 総売上 × 販売者負担の割引率。割引後の売上 = 総売上 − 割引額、変動手数料 = 割引後の売上 × 入力した手数料率。推定利益 = 割引後の売上 − 変動手数料 −（数量 × 1点あたりの原価）− 固定手数料 − ロット全体の送料 − 返金 − 広告費。"
  ],
  "ko": [
    "판매자 부담 할인율 (%)",
    "상품 원가 및 변동 수수료",
    "변동 플랫폼 수수료 (%)",
    "입력한 수치는 이 페이지에만 남습니다. 판매자 부담 할인율과 전체 배치 배송비를 입력하세요. 데모는 입력한 변동 수수료율을 할인 후 매출에 적용합니다. 실제 수수료 산정 기준은 플랫폼마다 다릅니다. 세금은 포함하지 않으며 정산 보고서가 아닙니다.",
    "데모 계산식(금액은 센트 단위로 반올림): 총매출 = 수량 × 단위당 정가, 할인액 = 총매출 × 판매자 부담 할인율. 할인 후 매출 = 총매출 − 할인액, 변동 수수료 = 할인 후 매출 × 입력한 수수료율. 예상 이익 = 할인 후 매출 − 변동 수수료 − (수량 × 단위당 원가) − 고정 수수료 − 전체 배치 배송비 − 환불액 − 광고비."
  ],
  "zh-CN": [
    "卖家承担的折扣率 (%)",
    "商品成本和可变费用",
    "平台可变费率 (%)",
    "您输入的数据仅保留在此页面。请输入卖家承担的折扣率和整批运费。演示将您输入的可变费率应用于折扣后的销售额。实际计费基数因平台而异；不计税费，也不是结算报告。",
    "演示计算（金额四舍五入到美分）：总销售额 = 销量 × 单件标价；折扣金额 = 总销售额 × 卖家承担的折扣率。折扣后销售额 = 总销售额 − 折扣金额；可变费用 = 折扣后销售额 × 输入的费率。预估利润 = 折扣后销售额 − 可变费用 −（销量 × 单件成本）− 固定费用 − 整批运费 − 退款 − 广告费。"
  ],
  "hi": [
    "विक्रेता के खर्च पर छूट (%)",
    "उत्पाद लागत और परिवर्तनीय शुल्क",
    "परिवर्तनीय प्लेटफ़ॉर्म शुल्क (%)",
    "आपके दर्ज किए गए आंकड़े इसी पेज पर रहते हैं। विक्रेता के खर्च पर दी गई छूट और पूरे बैच की शिपिंग लागत दर्ज करें। डेमो दर्ज की गई परिवर्तनीय शुल्क दर को छूट के बाद की बिक्री पर लगाता है। वास्तविक शुल्क की गणना का आधार प्लेटफ़ॉर्म के अनुसार बदलता है; इसमें कर शामिल नहीं हैं और यह निपटान रिपोर्ट नहीं है।",
    "डेमो गणना (राशि निकटतम सेंट तक गोल की जाती है): सकल बिक्री = इकाइयां × प्रति इकाई सूची मूल्य; छूट = सकल बिक्री × विक्रेता के खर्च पर छूट की दर। शुद्ध बिक्री = सकल बिक्री − छूट; परिवर्तनीय शुल्क = शुद्ध बिक्री × दर्ज शुल्क दर। अनुमानित लाभ = शुद्ध बिक्री − परिवर्तनीय शुल्क − (इकाइयां × प्रति इकाई लागत) − निश्चित शुल्क − पूरे बैच की शिपिंग − रिफंड − विज्ञापन।"
  ]
};
test('demo disclosure and labels exactly describe seller-funded discount, entered fee basis and hypothetical output in every locale',()=>{
 assert.deepEqual([...locales].sort(),Object.keys(expected).sort());
 for(const locale of locales){
  const html=renderProduct(shop,locale);
  const demo=html.match(/<section class="demo-panel" id="demo"[\s\S]*?<\/section>/)?.[0];
  assert.ok(demo,locale);
  const actual=[demo.match(/<label for="discountRate">([^<]*)<\/label>/)?.[1],[...demo.matchAll(/<legend>([^<]*)<\/legend>/g)][1]?.[1],demo.match(/<label for="feeRate">([^<]*)<\/label>/)?.[1],demo.match(/<p class="demo-intro">([^<]*)<\/p>/)?.[1],demo.match(/<p class="formula-note">([^<]*)<\/p>/)?.[1]];
  assert.deepEqual(actual,expected[locale],locale);
  assert.match(demo,/<input type="number" id="discountRate" name="discountRate" value="0" min="0" step="0.1"/);
  assert.match(demo,/<input type="number" id="feeRate" name="feeRate" value="10" min="0" step="0.1"/);
 }
});
test('existing calculation remains exact for fictitious default and 10% seller-funded discount',()=>{
 assert.deepEqual(calculateProfit(DEFAULTS),{grossSales:250,discount:0,netSales:250,variableFee:25,profit:118,margin:0.472,breakEvenUnits:2});
 assert.deepEqual(calculateProfit({...DEFAULTS,discountRate:0.1}),{grossSales:250,discount:25,netSales:225,variableFee:22.5,profit:95.5,margin:0.4244,breakEvenUnits:3});
});
test('existing DOM adapter converts the 10% input and restores exact default results',()=>{
 for(const lang of ['en','vi']){
  const fields=Object.keys(DEFAULTS);
  const elements=new Map();
  const make=()=>({value:'',textContent:'',attrs:{},listeners:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(k,fn){this.listeners[k]=fn}});
  for(const id of ['profit-form','form-status','reset-demo','profit-result','margin-result','break-even-result','margin-explanation','break-even-explanation',...fields,...fields.map(name=>name+'-error')])elements.set(id,make());
  for(const [name,value] of Object.entries(DEFAULTS))elements.get(name).value=String(name.endsWith('Rate')?value*100:value);
  const summaries=[make(),make(),make()];
  const doc={documentElement:{lang},querySelector:s=>elements.get(s.slice(1)),querySelectorAll:()=>summaries};
  initShopProfitDemo(doc);
  assert.equal(elements.get('profit-result').textContent,'$118.00');
  assert.equal(elements.get('margin-result').textContent,'47.2%');
  elements.get('discountRate').value='10';elements.get('profit-form').listeners.input();
  assert.equal(elements.get('profit-result').textContent,'$95.50');
  assert.equal(elements.get('margin-result').textContent,'42.4%');
  elements.get('reset-demo').listeners.click();
  assert.equal(elements.get('profit-result').textContent,'$118.00');
  assert.equal(elements.get('margin-result').textContent,'47.2%');
 }
});
