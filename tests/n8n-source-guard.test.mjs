import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderProduct,renderHome,renderServices} from '../src/templates.mjs';
import {locales} from '../src/i18n.mjs';
const products=JSON.parse(await readFile(new URL('../content/fixtures/products.json',import.meta.url),'utf8'));
const product=products.find(p=>p.slug==='n8n-content-research-pack');
const expected={
  "vi": [
    "Nguồn dẫn sai, dừng trước khi tạo bản nháp",
    "Nguồn gốc",
    "Nguồn của bản tóm tắt",
    "Kết quả thử lại ngoại tuyến: từ chối bản nháp, không tạo dòng kết quả và không gọi model.",
    "Ba workflow gốc đã được nhập và xuất trong n8n 2.50.20 ở lần kiểm thử trước; ví dụ này chỉ chạy lại Code node với dữ liệu giả lập.",
    "Chưa kiểm thử RSS, Google Sheets hoặc model trực tiếp. So khớp nguồn dẫn không chứng minh nội dung đúng; cần người kiểm duyệt."
  ],
  "en": [
    "A draft stops when its source link doesn’t match",
    "Original source",
    "Summary source",
    "Offline replay result: the draft was rejected, no output row was emitted, and no model was called.",
    "The three original workflows were imported and exported in n8n 2.50.20 during earlier QA; this example only replays a Code node with synthetic data.",
    "Live RSS, Google Sheets and model integrations have not been tested. Matching a source link does not verify the content; human review is required."
  ],
  "es": [
    "El borrador se detiene si el enlace de origen no coincide",
    "Fuente original",
    "Fuente del resumen",
    "Resultado de la prueba sin conexión: se rechazó el borrador, no se generó una fila de salida ni se llamó al modelo.",
    "Los tres flujos originales se importaron y exportaron en n8n 2.50.20 en una prueba anterior; este ejemplo solo repite un nodo Code con datos ficticios.",
    "Las integraciones reales de RSS, Google Sheets y el modelo no se han probado. Que coincida el enlace no verifica el contenido; se requiere revisión humana."
  ],
  "pt": [
    "O rascunho é interrompido se o link da fonte não coincide",
    "Fonte original",
    "Fonte do resumo",
    "Resultado da repetição offline: o rascunho foi rejeitado, nenhuma linha de saída foi emitida e o modelo não foi chamado.",
    "Os três fluxos originais foram importados e exportados no n8n 2.50.20 em um teste anterior; este exemplo apenas repete um nó Code com dados fictícios.",
    "As integrações reais com RSS, Google Sheets e o modelo não foram testadas. A coincidência do link não verifica o conteúdo; é necessária revisão humana."
  ],
  "fr": [
    "Le brouillon est bloqué si le lien source ne correspond pas",
    "Source originale",
    "Source du résumé",
    "Résultat du test hors ligne : brouillon rejeté, aucune ligne de sortie et aucun appel au modèle.",
    "Les trois workflows originaux ont été importés et exportés dans n8n 2.50.20 lors d’un test précédent ; cet exemple rejoue uniquement un nœud Code avec des données fictives.",
    "Les intégrations réelles RSS, Google Sheets et modèle n’ont pas été testées. Un lien source correspondant ne vérifie pas le contenu ; une validation humaine est requise."
  ],
  "de": [
    "Der Entwurf stoppt, wenn der Quellenlink nicht übereinstimmt",
    "Originalquelle",
    "Quelle der Zusammenfassung",
    "Offline-Testergebnis: Entwurf abgewiesen, keine Ausgabezeile erzeugt und kein Modell aufgerufen.",
    "Die drei ursprünglichen Workflows wurden bei einem vorherigen Test in n8n 2.50.20 importiert und exportiert; dieses Beispiel wiederholt nur einen Code-Knoten mit synthetischen Daten.",
    "Live-Integrationen mit RSS, Google Sheets und Modell wurden nicht getestet. Ein übereinstimmender Quellenlink bestätigt den Inhalt nicht; eine menschliche Prüfung ist erforderlich."
  ],
  "ja": [
    "出典リンクが一致しない場合、下書きの生成を停止します",
    "元の出典",
    "要約の出典",
    "オフラインでの再テスト結果：下書きを拒否し、出力行を生成せず、モデルも呼び出していません。",
    "以前のテストで元の3つのワークフローをn8n 2.50.20にインポートおよびエクスポートしました。この例では架空データを使ってCodeノードのみを再実行しています。",
    "RSS、Google Sheets、モデルとの実際の連携は未検証です。出典リンクの一致は内容の正しさを証明しません。人による確認が必要です。"
  ],
  "ko": [
    "출처 링크가 일치하지 않으면 초안 생성을 중단합니다",
    "원본 출처",
    "요약 출처",
    "오프라인 재테스트 결과: 초안을 거부했고 출력 행을 생성하지 않았으며 모델도 호출하지 않았습니다.",
    "이전 테스트에서 원본 워크플로 3개를 n8n 2.50.20으로 가져오고 내보냈습니다. 이 예시는 가상 데이터로 Code 노드만 다시 실행합니다.",
    "RSS, Google Sheets 및 모델의 실제 연동은 테스트하지 않았습니다. 출처 링크 일치가 내용의 정확성을 보장하지는 않으므로 사람이 검토해야 합니다."
  ],
  "zh-CN": [
    "来源链接不一致时停止生成草稿",
    "原始来源",
    "摘要来源",
    "离线复测结果：拒绝草稿，未生成输出行，也未调用模型。",
    "此前测试已在 n8n 2.50.20 中导入并导出三个原始工作流；此示例仅使用合成数据重放 Code 节点。",
    "尚未测试真实 RSS、Google Sheets 或模型集成。来源链接一致不代表内容正确，仍需人工审核。"
  ],
  "hi": [
    "स्रोत लिंक मेल न खाने पर ड्राफ़्ट रुक जाता है",
    "मूल स्रोत",
    "सारांश का स्रोत",
    "ऑफ़लाइन दोबारा परीक्षण का नतीजा: ड्राफ़्ट अस्वीकार हुआ, कोई आउटपुट पंक्ति नहीं बनी और मॉडल को कॉल नहीं किया गया।",
    "पिछले परीक्षण में तीनों मूल वर्कफ़्लो n8n 2.50.20 में आयात और निर्यात किए गए थे; इस उदाहरण में केवल एक Code नोड कृत्रिम डेटा के साथ दोबारा चलाया गया है।",
    "लाइव RSS, Google Sheets और मॉडल इंटीग्रेशन का परीक्षण नहीं हुआ है। स्रोत लिंक का मेल सामग्री की सत्यता साबित नहीं करता; मानव समीक्षा आवश्यक है।"
  ]
};
test('exact localized negative fixture, one section on all ten product routes',()=>{
 for(const locale of locales){
  const html=renderProduct(product,locale);
  assert.equal((html.match(/id="n8n-source-guard"/g)||[]).length,1,locale+' one proof');
  const result=html.match(/<section class="shop-faq" id="n8n-source-guard"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(result,locale+' section');
  for(const copy of expected[locale]) assert.ok(result[1].includes('>'+copy+'<'),locale+' exact '+copy);
  for(const value of ['https://example.org/story','https://other.example.org/','A source-backed summary is required']) assert.ok(result[1].includes('<code>'+value+'</code>'),locale+' fixture');
  assert.doesNotMatch(result[1],/<a |<button|<script|<form/i);
  assert.ok(html.indexOf('id="n8n-source-guard"')<html.indexOf('class="product-pagination"'),locale+' order');
 }
});
test('negative proof absent on home, services and every other product across ten locales',()=>{
 for(const locale of locales){
  assert.doesNotMatch(renderHome(products,locale),/n8n-source-guard/);
  assert.doesNotMatch(renderServices(locale),/n8n-source-guard/);
  for(const p of products.filter(p=>p.slug!==product.slug))assert.doesNotMatch(renderProduct(p,locale),/n8n-source-guard/,locale+' '+p.slug);
 }
});

test('negative proof has only scoped overflow wrapping and shrinkable grid cells',async()=>{
 const css=await readFile(new URL('../src/site.css',import.meta.url),'utf8');
 assert.match(css,/#n8n-source-guard\{min-width:0;overflow-wrap:anywhere\}/);
 assert.match(css,/#n8n-source-guard dl>div\{min-width:0\}/);
});
