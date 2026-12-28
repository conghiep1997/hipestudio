import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderHome,renderProduct} from '../src/templates.mjs';
import {locales,localePath} from '../src/i18n.mjs';
import {resolveTableSnapRelease} from '../src/tablesnap-release.mjs';
const products=JSON.parse(fs.readFileSync(new URL('../content/fixtures/products.json',import.meta.url)));
const specs={
 'shop-profit-calculator':{lite:'https://hipe-studio.itch.io/shop-profit-calculator-lite',pro:'https://hipestudiovn.gumroad.com/l/shop-profit-calculator-pro',proof:'shop-profit-lite-release-110.png'},
 'product-image-batch-kit':{lite:'https://hipe-studio.itch.io/product-image-batch-kit-lite',pro:'https://hipe-studio.itch.io/product-image-batch-kit-pro',proof:'image-kit-lite-release-130.png'},
 'product-listing-ai-playbook':{lite:'https://hipe-studio.itch.io/product-listing-ai-playbook-lite-v101',pro:'https://hipestudiovn.gumroad.com/l/product-listing-ai-playbook-pro',proof:'playbook-lite-release-110.png'},
 'indie-launch-directory':{lite:'https://hipe-studio.itch.io/indie-launch-directory-lite',pro:'https://hipe-studio.itch.io/indie-launch-directory-pro',proof:'indie-lite-release-110.png'}
};
const priorityLabel=['Chọn bản tải','Choose your download','Elige tu descarga','Escolha seu download','Choisir votre téléchargement','Download auswählen','ダウンロードを選ぶ','다운로드 선택','选择下载版本','अपना डाउनलोड चुनें'];
const otherLabel=['Các cửa hàng khác','Other storefronts','Otras tiendas','Outras lojas','Autres boutiques','Weitere Shops','他のストア','다른 스토어','其他店铺','अन्य स्टोर'];
const order=['vi','en','es','pt','fr','de','ja','ko','zh-CN','hi'];
const homeImageLite=["Thử Image Batch Lite · Trả tùy ý", "Try Image Batch Lite · Pay what you want", "Prueba Image Batch Lite · Paga lo que quieras", "Experimente Image Batch Lite · Pague quanto quiser", "Essayer Image Batch Lite · Prix libre", "Image Batch Lite testen · Freie Preiswahl", "Image Batch Liteを試す · 支払額は自由", "Image Batch Lite 체험 · 원하는 금액 지불", "试用 Image Batch Lite · 自愿付费", "Image Batch Lite आज़माएँ · अपनी इच्छा से भुगतान"];
const urls=html=>[...html.matchAll(/href="([^"]*utm_source=hipe-showcase[^"]*)"/g)].map(x=>new URL(x[1].replaceAll('&amp;','&')));
test('homepage offers Shop Lite, Shop Pro, and pay-what-you-want Image Lite paths with verified pricing example',()=>{
 for(const locale of locales){
  const html=renderHome(products,locale);
  assert.ok(html.includes(`href="${localePath('/products/shop-profit-calculator/',locale)}#download"`));
  const homeActions=html.match(/<div class="home-actions">[\s\S]*?<\/div>/)?.[0];
  assert.ok(homeActions);
  const exactLinks=[...homeActions.matchAll(/<a class="([^"]+)" href="([^"]+)">([^<]+)<\/a>/g)].map(x=>x.slice(1));
  assert.equal(exactLinks.length,4);
  assert.deepEqual(exactLinks[1].slice(0,2),['text-link',localePath('/products/shop-profit-calculator/',locale)+'#shop-profit-pro']);
  assert.deepEqual(exactLinks[0].slice(0,2),['button button-light',localePath('/products/shop-profit-calculator/',locale)+'#download']);
  assert.deepEqual(exactLinks[2],['text-link',localePath('/products/product-image-batch-kit/',locale)+'#download',homeImageLite[order.indexOf(locale)]]);
  assert.deepEqual(exactLinks[3].slice(0,2),['text-link','#products']);
  assert.ok(html.includes('shop-profit-lite-release-110.png'));assert.ok(!html.includes('shop-profit-lite.png'));
  assert.ok(html.includes('$14.27'));assert.ok(html.includes('42.9')||html.includes('42,9'));assert.ok(html.includes('15%')||html.includes('15 %'));
  assert.equal(urls(html).length,0,'home should not duplicate storefront tracking');
 }
});
test('four localized purchase intros prioritize exactly one Lite and one Pro link, preserve all verified store destinations and place proof before demos',()=>{
 for(const p of products.filter(x=>x.visibility==='public')){
  for(const locale of locales){
   const html=renderProduct(p,locale);
   const actual=urls(html);const expected=(resolveTableSnapRelease(p).storeLinks||[]).map(x=>x.url).sort();
   assert.deepEqual(actual.map(x=>x.origin+x.pathname).sort(),expected,p.slug+': '+locale);
   for(const u of actual){assert.equal(u.searchParams.get('utm_source'),'hipe-showcase');assert.equal(u.searchParams.get('utm_medium'),'web');assert.equal(u.searchParams.get('utm_campaign'),p.utmCampaign||p.slug);}
   if(!specs[p.slug]){assert.ok(!html.includes('class="priority-intro"'));continue;}
   const spec=specs[p.slug],i=order.indexOf(locale);
   assert.ok(html.includes('id="download"'));assert.ok(html.includes(priorityLabel[i]));assert.ok(html.includes(otherLabel[i]));
   assert.equal(actual[0].origin+actual[0].pathname,spec.lite);
   assert.equal(actual[1].origin+actual[1].pathname,spec.pro);
   if(p.slug==='shop-profit-calculator'){
    assert.match(html,/<div class="primary-store"><p class="shop-edition-note">[^<]+<\/p><a class="button"/);
    assert.match(html,/<div class="secondary-store" id="shop-profit-pro"><p class="shop-edition-note">[^<]+<\/p><p class="shop-price-note">[^<]+<\/p><a class="button"/);
   }else{
    assert.ok(html.includes('<div class="primary-store"><a class="button"'));
    assert.ok(html.includes('<div class="secondary-store"><a class="button"'));
   }
   const collapsed=html.match(/<details class="other-stores">[\s\S]*?<\/details>/)?.[0];
   assert.ok(collapsed);assert.equal(urls(collapsed).length,p.storeLinks.length-2);
   const intro=html.match(/<section class="product-intro priority-intro">[\s\S]*?<\/figure>/)?.[0];
   assert.ok(intro);assert.ok(intro.includes(spec.proof));assert.ok(intro.includes('<figcaption>'));assert.ok(html.indexOf('class="purchase-proof"')<html.indexOf('class="purchase-details"'), 'proof appears before detailed copy in reading order');
   const scope=html.indexOf('class="purchase-note"'),cta=html.indexOf('class="primary-store"');assert.ok(scope>=0&&scope<cta);
  }
 }
});

test('related-tools heading can wrap on mobile rather than force localized homepages wider',()=>{
 const css=fs.readFileSync(new URL('../src/site.css',import.meta.url),'utf8');
 assert.match(css,/@media\(max-width:760px\)\{\.related-section \.section-heading\{flex-wrap:wrap;align-items:start;gap:8px\}\.related-section \.section-heading>span\{white-space:normal;overflow-wrap:anywhere;max-width:100%\}\.related-section \.section-heading h2\{min-width:0;overflow-wrap:anywhere\}\}/);
 for(const locale of locales)assert.ok(renderHome(products,locale).includes('<section class="related-section" id="related"><div class="section-heading">'));
});

test('Shop Profit purchase criteria are transparent and scoped only to this verified release',()=>{
 const shop=products.find(p=>p.slug==='shop-profit-calculator');
 for(const locale of locales){
  const html=renderProduct(shop,locale);
  const price=html.match(/<p class="shop-price-note">([^<]+)<\/p>/)?.[1];
  assert.match(price,/6[.,]29/);
  assert.match(price,/2026/);
  assert.match(price,/Gumroad/);
  const other=html.match(/<details class="other-stores">[\s\S]*?<\/details>/)?.[0];
  assert.match(other,/shop-price-note[^>]*>[^<]*Whop[^<]*10/);
  assert.ok(urls(other).some(u=>u.origin+u.pathname==='https://whop.com/niche-forgeh/shop-profit-margin-calculator-google-sheets-excel/'));
  const requirement=html.match(/<p class="purchase-note">([^<]+)<\/p>/)?.[1];
  assert.match(requirement,/Microsoft Excel/);assert.match(requirement,/Windows/);
  assert.match(html,/class="shop-faq" id="shop-profit-faq"/);
  assert.equal((html.match(/<dt>/g)||[]).length,4);
  if(locale!=='vi'){
   assert.ok(!html.includes('Câu hỏi trước khi tải Shop Profit'));
   assert.ok(!html.includes('Lite · miễn phí · 1 SKU'));
  }
 }
 const en=renderProduct(shop,'en');
 assert.match(en,/Lite · free · 1 SKU/);
 assert.match(en,/Pro · up to 50 SKUs/);
 assert.match(en,/The workbook requires no macros, account, API or separate subscription/);
 assert.match(en,/Reference Gumroad price on Dec 28, 2026: \$6\.29 USD. Check the final price at the store/);
 const vi=renderProduct(shop,'vi');
 assert.match(vi,/Lite · miễn phí · 1 SKU/);
 assert.match(vi,/Pro · tối đa 50 SKU/);
 assert.match(vi,/Cần Microsoft Excel bản desktop trên Windows/);
 for(const p of products.filter(p=>p.slug!=='shop-profit-calculator')){
  assert.ok(!renderProduct(p,'en').includes('id="shop-profit-faq"'));
 }
 assert.ok(!renderProduct({...shop,verifiedRelease:false},'en').includes('id="shop-profit-faq"'));
});

test('Price Guard original screenshot link and meaningful sample caption stay accessible across locales',()=>{
 const shop=products.find(p=>p.slug==='shop-profit-calculator');
 for(const locale of locales){
  const html=renderProduct(shop,locale);
  const guard=html.match(/<figure class="showcase-media-image shop-price-guard">[\s\S]*?<\/figure>/)?.[0];
  assert.ok(guard,locale);
  assert.match(guard,/href="\/media\/shop-profit-pro-guard-110\.png" target="_blank" rel="noreferrer" aria-label="[^"]*Price Guard[^"]*"/);
  assert.match(guard,/src="\/media\/shop-profit-pro-guard-110\.png" alt="Price Guard[^"]*" width="1733" height="313"/);
  assert.match(guard,/<span class="image-action" aria-hidden="true">[^<]*1733 × 313[^<]*<\/span>/);
  const caption=guard.match(/<figcaption>([^<]+)<\/figcaption>/)?.[1];
  assert.match(caption,/15\s*%/);
  assert.match(caption,/47[.,]2\s*%/);
  assert.match(caption,/−17[.,]0\s*%/);
  assert.match(caption,/7[.,]7\s*%/);
  assert.match(caption,/SKU-A/);assert.match(caption,/SKU-B/);assert.match(caption,/SKU-C/);
  assert.equal(caption,guard.match(/alt="([^"]+)"/)[1]);
  if(locale!=='vi')assert.ok(!guard.includes('dữ liệu giả lập'));
 }
 const css=fs.readFileSync(new URL('../src/site.css',import.meta.url),'utf8');
 assert.match(css,/\.shop-price-guard \.image-action\{[^}]*min-height:44px/);
 for(const p of products.filter(p=>p.slug!=='shop-profit-calculator'))assert.ok(!renderProduct(p,'en').includes('shop-price-guard'));
});

test('Playbook Lite explicitly builds prompts for own AI, does not imply generated listings',()=>{
 const playbook=products.find(p=>p.slug==='product-listing-ai-playbook');
 const markers={
  vi:['tạo prompt từ dữ kiện bạn nhập', 'trợ lý AI riêng', 'không tự sinh nội dung AI hay đăng bán','Tạo prompt đăng bán từ dữ kiện thật'],
  en:['build a prompt from one brief', 'your own AI assistant', 'does not generate AI content or publish listings','Build listing prompts from real product facts'],
  es:['crea un prompt', 'tu propio asistente de IA', 'no genera contenido de IA ni publica anuncios','Crea prompts para anuncios'],
  pt:['crie um prompt', 'seu próprio assistente de IA', 'não gera conteúdo de IA nem publica anúncios','Crie prompts de anúncios'],
  fr:['créez un prompt', 'votre propre assistant IA', 'ne génère pas de contenu IA et ne publie pas les annonces','Créer des prompts'],
  de:['einen Prompt', 'deinem eigenen KI-Assistenten', 'erstellt keine KI-Inhalte und veröffentlicht keine Angebote','Listing-Prompts'],
  ja:['プロンプトを作成', '自分で用意したAIアシスタント', 'AIコンテンツの自動生成や出品は行いません','出品用プロンプト作成'],
  ko:['프롬프트를 만들어', '본인의 AI 도우미', 'AI 콘텐츠를 자동으로 생성하거나 상품을 게시하지 않습니다','판매용 프롬프트 만들기'],
  'zh-CN':['创建提示词','你自己的 AI 助手','不自动生成 AI 内容，也不发布商品','商品文案提示词'],
  hi:['प्रॉम्प्ट बनाएं','अपने AI सहायक','AI सामग्री स्वतः नहीं बनाता और लिस्टिंग प्रकाशित नहीं करता','लिस्टिंग प्रॉम्प्ट']
 };
 for(const locale of locales){
  const home=renderHome(products,locale), detail=renderProduct(playbook,locale);
  for(const marker of markers[locale].slice(0,3)){
   assert.ok(home.includes(marker),locale+' home missing '+marker);
   assert.ok(detail.includes(marker),locale+' product missing '+marker);
  }
  assert.ok(detail.match(/<h1>([^<]+)<\/h1>/)?.[1].includes(markers[locale][3]),locale+' misleading headline');
  assert.ok(home.includes('TXT')&&detail.includes('TXT'),locale+' export detail lost');
  assert.equal(playbook.storeLinks.length,6);
  assert.equal(playbook.verifiedRelease,true);
 }
 assert.ok(!renderProduct(playbook,'en').includes('Draft listings from real product facts'));
 assert.ok(!renderProduct(playbook,'vi').includes('Lite: một bản mô tả dựa trên dữ kiện thật'));
});
