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
  assert.equal(p.storeLinks.length,slug==='indie-launch-directory'?4:slug==='shop-profit-calculator'?7:6);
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

const sellerEvidence = {"n8n-content-research-pack":"1.0.0","digital-download-starter":"1.0.2","laser-3d-quote-calculator":"1.2.7","reseller-profit-tax-tracker":"1.2.5","home-bakery-costing-tracker":"1.3.0","marketplace-profit-calculator":"1.1.4","shopify-net-profit-calculator":"1.1.4","bulk-link-opener-tab-scraper":"1.1.3","n8n-ai-invoice-receipt-extractor":"1.0.1","commerce-outline-icons":"1.0.0","irregular-income-budget-2027":"1.0.1"};
const sellerLabels=["Gói tải cửa hàng đã xác minh · chưa có demo thao tác","Seller package verified · no operation demo yet","Paquete del vendedor verificado · sin demo de uso todavía","Pacote do vendedor verificado · ainda sem demonstração de uso","Fichier vendeur vérifié · pas encore de démo d’utilisation","Verkäuferpaket geprüft · noch keine Bedienungsdemo","販売者配布パッケージ確認済み · 操作デモは未掲載","판매자 패키지 확인 완료 · 작동 데모는 아직 없음","卖家下载包已验证 · 暂无操作演示","विक्रेता पैकेज सत्यापित · संचालन डेमो अभी नहीं"];
const basicLabels=["Gói tải cửa hàng đã xác minh","Seller package verified","Paquete del vendedor verificado","Pacote do vendedor verificado","Fichier vendeur vérifié","Verkäuferpaket geprüft","販売者配布パッケージ確認済み","판매자 패키지 확인 완료","卖家下载包已验证","विक्रेता पैकेज सत्यापित"];
const buyerLimit=["Đã đối chiếu SHA-256 khi tải từ tài khoản người bán; chưa kiểm thử giao tệp sau khi khách mua.","SHA-256 matched the seller-account download; post-purchase buyer file delivery has not been tested.","SHA-256 coincide con la descarga del vendedor; no se ha probado la entrega al comprador tras la compra.","SHA-256 conferido no download do vendedor; a entrega após a compra ainda não foi testada.","SHA-256 conforme au téléchargement vendeur ; la livraison du fichier après achat n’a pas été testée.","SHA-256 des Verkäufer-Downloads stimmt überein; die Dateilieferung nach Kauf wurde nicht getestet.","販売者アカウントからのダウンロードでSHA-256を照合済み。購入者への購入後のファイル配布は未検証。","판매자 계정 다운로드의 SHA-256 일치 확인. 구매 후 구매자 파일 전달은 테스트하지 않았습니다.","卖家账户下载的 SHA-256 已匹配；尚未测试买家付款后的文件交付。","विक्रेता खाते से डाउनलोड का SHA-256 मेल खाता है; खरीद के बाद खरीदार को फ़ाइल डिलीवरी का परीक्षण नहीं हुआ।"];
const listedLabels=["Phiên bản mới đã lưu tại cửa hàng · chờ xác minh tải lại", "New version saved at stores · re-download verification pending", "Nueva versión guardada en tiendas · verificación de nueva descarga pendiente", "Nova versão salva nas lojas · verificação de novo download pendente", "Nouvelle version enregistrée en boutique · vérification du nouveau téléchargement en attente", "Neue Version in Shops gespeichert · erneute Download-Prüfung ausstehend", "新版をストアに保存済み · 再ダウンロード確認待ち", "새 버전 스토어 저장 완료 · 재다운로드 확인 대기 중", "新版已保存至店铺 · 待重新下载验证", "नया संस्करण स्टोर में सहेजा गया · दोबारा डाउनलोड सत्यापन लंबित"];
const listedLimit=["Phiên bản mới đã lưu tại các cửa hàng; chưa đối chiếu SHA-256 bản tải lại của tất cả cửa hàng. Chưa kiểm thử giao tệp sau khi khách mua.", "The new version is saved at the stores; re-download SHA-256 has not been matched for every store. Post-purchase buyer file delivery has not been tested.", "La nueva versión está guardada en las tiendas; aún no se ha cotejado el SHA-256 de la nueva descarga en todas. No se ha probado la entrega al comprador tras la compra.", "A nova versão foi salva nas lojas; SHA-256 do novo download ainda não foi conferido em todas. A entrega após a compra ainda não foi testada.", "La nouvelle version est enregistrée dans les boutiques ; le SHA-256 du nouveau téléchargement n’a pas été comparé pour toutes. La livraison du fichier après achat n’a pas été testée.", "Neue Version in den Shops gespeichert; SHA-256 des erneuten Downloads noch nicht für alle Shops abgeglichen. Die Dateilieferung nach Kauf wurde nicht getestet.", "新版をストアに保存済みですが、すべてのストアで再ダウンロードのSHA-256照合は未完了です。購入者への購入後のファイル配布は未検証。", "새 버전이 스토어에 저장되었지만 모든 스토어의 재다운로드 SHA-256 일치는 아직 확인되지 않았습니다. 구매 후 구매자 파일 전달은 테스트하지 않았습니다.", "新版已保存至店铺，但尚未对所有店铺重新下载文件进行 SHA-256 比对。尚未测试买家付款后的文件交付。", "नया संस्करण स्टोर में सहेजा गया है; सभी स्टोर के फिर से डाउनलोड की SHA-256 का मिलान अभी नहीं हुआ है। खरीद के बाद खरीदार को फ़ाइल डिलीवरी का परीक्षण नहीं हुआ।"];
test('seller owner-download evidence differs from saved listing metadata, untested buyer delivery and missing demos',()=>{
 const idx=['vi','en','es','pt','fr','de','ja','ko','zh-CN','hi'];
 for(const [slug,version] of Object.entries(sellerEvidence)){
  const p=products.find(x=>x.slug===slug);assert.equal(p.sellerPackageVerifiedVersion,version);assert.equal(p.sellerPackageVerification,'owner-download-sha256');assert.ok(p.storeLinks.length);
  for(const locale of locales){const html=renderProduct(p,locale),i=idx.indexOf(locale);
   if(p.sellerPackageListedVerification==='seller-listing-saved-redownload-incomplete'){assert.ok(html.includes(listedLabels[i]),locale+': '+slug);assert.ok(html.includes(listedLimit[i]),locale+': '+slug+' re-download and buyer limitation');assert.ok(!html.includes(buyerLimit[i]),locale+': '+slug+' current SHA not fully verified');}
   else{assert.ok(html.includes((p.listingOnly?sellerLabels:basicLabels)[i]),locale+': '+slug);assert.ok(html.includes(buyerLimit[i]),locale+': '+slug+' buyer limitation');}
   if(p.listingOnly){assert.equal(p.showcaseMedia,undefined);assert.doesNotMatch(html,/id="showcase-media"|id="example"|id="demo"/);}
  }
 }
 for(const slug of ['freelancer-delivery-os','table-to-csv-extension','creator-desk-sfx','reelday-studio','dev-local-utility-kit']){const p=products.find(x=>x.slug===slug);assert.equal(p.sellerPackageVerification,undefined);assert.ok(!p.storeLinks?.length);}
});
