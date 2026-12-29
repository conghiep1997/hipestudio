import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { locales, localePath, translate } from '../src/i18n.mjs';
import { serviceSource, serviceTranslations } from '../src/service-copy.mjs';
import { renderHome, renderProduct, renderServices } from '../src/templates.mjs';
import { buildServiceBrief } from '../src/product-demos.mjs';
import { initProductPage } from '../src/product-page.mjs';
const products=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json',import.meta.url)));
const shop=products.find(p=>p.slug==='shop-profit-calculator');

test('service is a separate localized quote-only route with complete copy, safe native contact and no data submission',()=>{
 const origin='https://hipestudio.xyz';
 for(const locale of locales){
  if(locale!=='vi'){
   assert.deepEqual(Object.keys(serviceTranslations[locale]), serviceSource);
   for(const source of serviceSource)assert.ok(serviceTranslations[locale][source].trim());
  }
  const route=localePath('/services/',locale),html=renderServices(locale,origin,products.length),home=renderHome(products,locale),product=renderProduct(shop,locale);
  const t=s=>translate(s,locale);
  assert.ok(home.includes('href="'+route+'"'));
  assert.ok(product.includes('<aside class="service-callout">'));
  assert.ok(product.includes('href="'+route+'"'));
  assert.match(html,/<h1 id="service-title">Custom Excel &amp; CSV Fix<\/h1>/);
  assert.ok(html.includes('href="'+route+'" aria-current="page"'));
  assert.ok(html.includes('<link rel="canonical" href="'+origin+route+'">'));
  for(const lang of locales)assert.ok(html.includes('hreflang="'+lang+'" href="'+origin+localePath('/services/',lang)+'"'));
  assert.ok(html.includes('href="#request-quote"'));
  assert.ok(html.includes(t('Báo giá pilot: US$25–60')));
  assert.ok(html.includes(t('Phạm vi, giá, thời gian dự kiến, đầu ra và cách nghiệm thu được thống nhất trước khi bắt đầu. Không mất phí để gửi yêu cầu báo giá.')));
  assert.ok(html.includes(t('Chỉ dùng ví dụ đã ẩn thông tin hoặc giả lập. Không gửi mật khẩu, API key, dữ liệu khách hàng, ngân hàng hoặc hồ sơ riêng tư. Không cần tải tệp lên.')));
  assert.ok(html.includes(t('Trang này chỉ tạo nội dung trong trình duyệt, không gửi hoặc lưu dữ liệu.')));
  assert.ok(html.includes(t('Mở cửa hàng Hipe Studio trên Payhip, chọn Contact, dán nội dung, điền thông tin liên hệ và tự gửi. Không có thanh toán tự động.')));
  assert.match(html,/href="https:\/\/payhip\.com\/HipeStudio" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html,/<form\b|type="file"|mailto:|type="submit"|utm_source=hipe-showcase|<input[^>]*\bname=|<textarea[^>]*\bname=|<select[^>]*\bname=/);
  for(const field of ['kind','environment','problem','expected','deadline','brief']){
   assert.match(html,new RegExp('for="service-'+field+'"'));
   assert.match(html,new RegExp('id="service-'+field+'"[^>]*autocomplete="off"'));
  }
  assert.match(html,/id="service-brief"[^>]*readonly/);
  assert.match(html,/id="copy-service-brief" disabled/);
  assert.match(html,/id="clear-service-brief" disabled/);
  assert.match(html,/id="service-copy-status"[^>]*role="status"/);
  assert.match(html,/<option value="excel-fix">/);
  assert.match(html,/<option value="csv-cleanup">/);
  assert.match(html,/<option value="report-fix">/);
 }
 assert.ok(!renderProduct(products.find(p=>p.slug==='product-listing-ai-playbook'),'en').includes('class="service-callout"'));
 assert.equal(products.length,20);
 const css=fs.readFileSync(new URL('../src/site.css',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:760px\)\{\.service-intro,\.service-scope,\.service-request-grid\{grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/\.service-request input,\.service-request select,\.service-request textarea\{[^}]*min-height:44px/);
});

test('brief uses stable issue values and preserves user text in all locale outputs',()=>{
 const data={kind:'excel-fix',environment:'Excel 365 Windows',problem:'Sample 100 → 90\n<test>',expected:'=100-10; 90',deadline:'Friday'};
 for(const locale of locales){
  const brief=buildServiceBrief(data,locale);
  assert.ok(brief.includes(translate('Công thức / giá bán / phí Excel',locale)));
  for(const val of Object.values(data).slice(1))assert.ok(brief.includes(val),locale);
  assert.ok(!brief.includes(data.kind));
 }
 assert.ok(!buildServiceBrief({kind:'__proto__'},'en').includes('__proto__'));
 assert.ok(buildServiceBrief({problem:'a'.repeat(650)},'en').includes('a'.repeat(600)));
 assert.ok(!buildServiceBrief({problem:'a'.repeat(650)},'en').includes('a'.repeat(601)));
 assert.match(buildServiceBrief({},'en'),/^Request a quote: Custom Excel & CSV Fix/);
});

function harness(locale='en', clipboardFailure=false){
 const ids=['service-fields','service-kind','service-environment','service-problem','service-expected','service-deadline','service-brief','copy-service-brief','clear-service-brief','service-copy-status'];
 const nodes=Object.fromEntries(ids.map(id=>[id,{value:'',disabled:true,textContent:'',listeners:{},focused:false,selected:false,
   addEventListener(type,fn){this.listeners[type]=fn},
   focus(){this.focused=true},select(){this.selected=true}
 }]));
 const clipboard=[];
 const doc={documentElement:{lang:locale},getElementById:id=>nodes[id]||null};
 initProductPage(doc,{async writeText(value){if(clipboardFailure)throw Error('denied');clipboard.push(value)}});
 return {nodes,clipboard,fire:(id,event)=>nodes[id].listeners[event]()};
}
test('local brief updates, copies, and clears, with no network or form submission',async()=>{
 const h=harness();
 const n=h.nodes;
 assert.equal(n['copy-service-brief'].disabled,false);
 assert.equal(n['clear-service-brief'].disabled,false);
 n['service-kind'].value='csv-cleanup';
 n['service-environment'].value='UTF-8 comma';
 n['service-problem'].value='Synthetic data has duplicate rows';
 n['service-expected'].value='Keep one row, 3 totals';
 n['service-deadline'].value='Next week';
 h.fire('service-fields','input');
 assert.match(n['service-brief'].value,/CSV cleanup/);
 assert.match(n['service-brief'].value,/Synthetic data has duplicate rows/);
 await h.fire('copy-service-brief','click');
 assert.deepEqual(h.clipboard,[n['service-brief'].value]);
 assert.match(n['service-copy-status'].textContent,/Copied/);
 h.fire('clear-service-brief','click');
 assert.ok(!n['service-brief'].value.includes('Synthetic'));
 assert.equal(n['service-environment'].value,'');
 assert.equal(n['service-kind'].focused,true);
});
test('clipboard denial leaves brief selected for manual copy and local text intact',async()=>{
 const h=harness('vi',true);
 h.nodes['service-problem'].value='Ví dụ giả lập 3 dòng';
 h.fire('service-fields','change');
 await h.fire('copy-service-brief','click');
 assert.equal(h.nodes['service-brief'].focused,true);
 assert.equal(h.nodes['service-brief'].selected,true);
 assert.ok(h.nodes['service-brief'].value.includes('Ví dụ giả lập 3 dòng'));
 assert.match(h.nodes['service-copy-status'].textContent,/Chưa sao chép được/);
});

test('service CSV preview is a localized, static synthetic before/after proof',()=>{
 const expectedBefore='sku,name,amount\n&quot; A &quot;,&quot; x, y &quot;,001\nB,  note ,0';
 const expectedAfter='sku,name,amount\nA,&quot; x, y &quot;,001\nB,  note ,0';
 for(const locale of locales){
  const html=renderServices(locale,'https://hipestudio.xyz',products.length);
  const match=html.match(/<section class="service-example"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(match,locale);
  const section=match[1],t=source=>translate(source,locale);
  assert.ok(section.includes('<h2 id="service-example-title">'+t('Ví dụ đã kiểm thử với dữ liệu giả lập')+'</h2>'),locale);
  assert.ok(section.includes('<figcaption>'+t('CSV trước khi sửa')+'</figcaption>'),locale);
  assert.ok(section.includes('<figcaption>'+t('CSV sau khi sửa')+'</figcaption>'),locale);
  assert.ok(section.includes(t('Đây là ví dụ giả lập, không phải kết quả của khách hàng. Trang chỉ hiển thị ví dụ, không nhận tệp hoặc chỉnh sửa dữ liệu.')),locale);
  assert.ok(section.includes(t('Chỉ xóa khoảng trắng đầu và cuối ở cột sku. Các giá trị khác, kể cả dấu phẩy trong tên và số 0 đầu chuỗi, được giữ nguyên.')),locale);
  assert.deepEqual([...section.matchAll(/<pre><code translate="no">([\s\S]*?)<\/code><\/pre>/g)].map(m=>m[1]),[expectedBefore,expectedAfter],locale);
  assert.doesNotMatch(section,/<(?:form|input|select|textarea|button|script|iframe|a)\b|href=|src=|https?:\/\//,locale);
  assert.ok(html.indexOf('id="service-example"')<html.indexOf('id="request-quote"'),locale);
 }
 const css=fs.readFileSync(new URL('../src/site.css',import.meta.url),'utf8');
 assert.match(css,/\.service-example pre\{[^}]*overflow-x:auto/);
 assert.match(css,/@media\(max-width:760px\)\{\.service-example\{[^}]*\}\.service-example-grid\{grid-template-columns:minmax\(0,1fr\)/);
});
