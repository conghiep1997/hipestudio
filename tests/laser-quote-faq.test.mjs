import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderProduct,renderHome} from '../src/templates.mjs';
import {locales} from '../src/i18n.mjs';
const products=JSON.parse(await readFile(new URL('../content/fixtures/products.json',import.meta.url),'utf8'));
const product=products.find(p=>p.slug==='laser-3d-quote-calculator');
const expected={
  "vi": [
    "Giá báo cho khách có phải là lợi nhuận không?",
    "Không. Trong ví dụ giả lập báo giá 10 sản phẩm, tổng giá báo là $88.20 ($8.82 mỗi sản phẩm). Chi phí đã nhập là $52.25 và phí ước tính $9.82, còn lại $26.13 lợi nhuận ước tính. Hãy nhập chi phí và phí của chính đơn hàng; kết quả chỉ là ước tính, không bảo đảm thu nhập.",
    "Xem ví dụ báo giá."
  ],
  "en": [
    "Is the quoted price my profit?",
    "No. In this fictional 10-unit quote, the order total is $88.20 ($8.82 each). Entered costs are $52.25 and estimated fees $9.82, leaving $26.13 estimated profit. Use your own job costs and fee inputs; results are estimates, not promised earnings.",
    "See the quote example."
  ],
  "es": [
    "¿El precio cotizado es mi beneficio?",
    "No. En este presupuesto ficticio de 10 unidades, el total del pedido es $88.20 ($8.82 por unidad). Los costes introducidos son $52.25 y las comisiones estimadas $9.82, lo que deja un beneficio estimado de $26.13. Introduce los costes y comisiones de tu propio trabajo; los resultados son estimaciones, no ingresos garantizados.",
    "Ver el ejemplo de presupuesto."
  ],
  "pt": [
    "O preço do orçamento é o meu lucro?",
    "Não. Neste orçamento fictício de 10 unidades, o total do pedido é $88.20 ($8.82 por unidade). Os custos informados são $52.25 e as taxas estimadas são $9.82, restando $26.13 de lucro estimado. Informe os custos e taxas do seu próprio trabalho; os resultados são estimativas, não ganhos garantidos.",
    "Veja o exemplo de orçamento."
  ],
  "fr": [
    "Le prix du devis correspond-il à mon bénéfice ?",
    "Non. Dans cet exemple fictif de devis pour 10 unités, le total de la commande est de $88.20 ($8.82 par unité). Les coûts saisis sont de $52.25 et les frais estimés de $9.82, ce qui laisse un bénéfice estimé de $26.13. Saisissez vos propres coûts et frais de réalisation ; les résultats sont des estimations, pas des revenus garantis.",
    "Voir l’exemple de devis."
  ],
  "de": [
    "Ist der Angebotspreis mein Gewinn?",
    "Nein. In diesem fiktiven Angebot für 10 Stück beträgt der Auftragswert $88.20 ($8.82 pro Stück). Die eingegebenen Kosten betragen $52.25 und die geschätzten Gebühren $9.82, sodass ein geschätzter Gewinn von $26.13 verbleibt. Geben Sie die Kosten und Gebühren Ihres eigenen Auftrags ein; die Ergebnisse sind Schätzungen, keine garantierten Einnahmen.",
    "Angebotsbeispiel ansehen."
  ],
  "ja": [
    "見積価格が利益になるのですか？",
    "いいえ。この10個の架空の見積例では、注文合計は$88.20（1個あたり$8.82）です。入力した費用は$52.25、推定手数料は$9.82で、推定利益は$26.13です。実際の案件の費用と手数料を入力してください。結果は推定値であり、収益を保証するものではありません。",
    "見積例を見る。"
  ],
  "ko": [
    "견적 금액이 제 이익인가요?",
    "아닙니다. 이 가상의 10개 견적에서 주문 합계는 $88.20(개당 $8.82)입니다. 입력한 비용은 $52.25, 예상 수수료는 $9.82이며 예상 이익은 $26.13입니다. 본인의 작업 비용과 수수료를 입력하세요. 결과는 추정치이며 수익을 보장하지 않습니다.",
    "견적 예시 보기."
  ],
  "zh-CN": [
    "报价就是我的利润吗？",
    "不是。在这份虚构的10件产品报价中，订单总额为$88.20（每件$8.82）。输入的成本为$52.25，预估费用为$9.82，剩余预估利润为$26.13。请填写实际订单的成本和费用；结果仅为估算，不保证收入。",
    "查看报价示例。"
  ],
  "hi": [
    "क्या उद्धृत कीमत ही मेरा लाभ है?",
    "नहीं। 10 इकाइयों के इस काल्पनिक मूल्य-प्रस्ताव में ऑर्डर का कुल $88.20 है (प्रति इकाई $8.82)। दर्ज लागत $52.25 और अनुमानित शुल्क $9.82 हैं, जिससे $26.13 का अनुमानित लाभ बचता है। अपने काम की लागत और शुल्क दर्ज करें; परिणाम अनुमान हैं, कमाई की गारंटी नहीं।",
    "मूल्य-प्रस्ताव का उदाहरण देखें।"
  ]
};
test('exact all-ten localized FAQ, one intro anchor and one target before pagination',()=>{
 for(const locale of locales){
  const html=renderProduct(product,locale);
  const [q,a,c]=expected[locale];
  assert.equal((html.match(/id="laser-quote-example"/g)||[]).length,1,locale+' target');
  assert.equal((html.match(/href="#laser-quote-example"/g)||[]).length,1,locale+' anchor');
  assert.ok(html.includes('>'+q+'<')&&html.includes('>'+a+'<')&&html.includes('>'+c+'<'),locale+' exact');
  assert.ok(html.indexOf('href="#laser-quote-example"')<html.indexOf('id="laser-quote-example"')&&html.indexOf('id="laser-quote-example"')<html.indexOf('class="product-pagination"'),locale+' order');
 }
});
test('FAQ and anchor appear on Laser only, not on other products or home, across all locales',()=>{
 for(const locale of locales){
  assert.doesNotMatch(renderHome(products,locale),/laser-quote-example/);
  for(const p of products.filter(p=>p.slug!==product.slug)) assert.doesNotMatch(renderProduct(p,locale),/laser-quote-example/,locale+' '+p.slug);
 }
});
test('synthetic proof arithmetic in integer cents',()=>{assert.equal(8820/10,882);assert.equal(8820-5225-982,2613)});

