import { iconSamples } from './icon-samples.mjs';
import { csvDemo, playbookDemo } from './product-demo-templates.mjs';
import { localizePage } from './i18n.mjs';
import { buildServiceBrief, serviceKinds } from './product-demos.mjs';
import { resolveTableSnapRelease } from './tablesnap-release.mjs';
const esc = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const href = (slug) => `/products/${encodeURIComponent(slug)}/`;
const stageClass = (stage) => stage.startsWith('Concept') ? 'concept' : stage.startsWith('Ứng dụng cục bộ') ? 'local' : 'review';
const badge = (stage) => `<span class="status ${stageClass(stage)}">${esc(stage)}</span>`;
const trackedUrl = (baseUrl, campaign) => {
  const url = new URL(baseUrl);
  url.searchParams.set('utm_source', 'hipe-showcase');
  url.searchParams.set('utm_medium', 'web');
  if (campaign) url.searchParams.set('utm_campaign', campaign);
  return url.toString();
};
const dimensions = { ...{"reseller-inventory-cover-130.png":[1600,900],"marketplace-profit-cover-120.png":[1280,720],"shopify-net-profit-cover-120.png":[1280,720],"irregular-budget-cover-102.png":[1600,900]}, ...{"bakery-costing-cover-130.png":[1600,900]}, ...{"indie-lite-release-110.png":[1280,900],"indie-pro-release-110.png":[1280,900]}, ...{"playbook-lite-release-110.png":[1600,1000],"playbook-pro-release-110.png":[1600,1000]}, ...{"shop-profit-lite-release-110.png":[851,780],"shop-profit-pro-guard-110.png":[1733,313],"shop-profit-pro-dashboard-110.png":[474,472],"image-kit-lite-release-130.png":[1600,980],"image-kit-pro-release-130.png":[1600,980]}, 'shop-profit-lite.png':[1170,624], 'shop-profit-pro-inputs.png':[1425,168], 'shop-profit-pro-results.png':[1429,122], 'shop-profit-scenarios.png':[1432,339], 'budget-start-here.png':[806,385], 'budget-transactions.png':[960,362], 'budget-dashboard.png':[1149,920], 'reelday-audition-v7.png':[540,1000], 'image-batch-lite.png':[1096,799], 'image-batch-pro.png':[1096,799], 'image-batch-output.png':[1100,700], 'shop-profit-pro-video-review.jpg':[960,1620], 'batch-lite-v124.png':[1082,792], 'playbook-review.jpg':[1280,960], 'indie-directory-pro-preview.png':[1280,720], 'commerce-icons-full60-overview.png':[1280,720], 'commerce-icons-full60-truck-detail.png':[1280,720], 'laser-quote-live.png':[1280,1464], 'laser-quote-focus.png':[1280,720], 'laser-quote-zoom-out.png':[1280,720], 'laser-quote-reset.png':[1280,1464], 'reseller-profit-after-sale.png':[1280,1491], 'reseller-profit-focus.png':[1280,720], 'bakery-full-preview.png':[1280,2080], 'bakery-calculation-focus.png':[1052,594], 'bakery-zoom-in-focus.png':[1280,720], 'bakery-zoom-out-overview.png':[1280,720], 'dev-utility-bytes-320.png':[320,900], 'dev-utility-bytes-1280.png':[1280,900], 'marketplace-cli-overview.png':[1280,720], 'marketplace-cli-result-focus.png':[1280,720], 'marketplace-cli-zoom-in.png':[1280,720], 'marketplace-cli-zoom-out.png':[1280,720], 'shopify-cli-overview.png':[1280,720], 'shopify-cli-result-focus.png':[1280,720], 'shopify-cli-zoom-in.png':[1280,720], 'shopify-cli-zoom-out.png':[1280,720] };
const img = (file, alt, cls = '', actionLabel = 'Mở ảnh lớn (tab mới)') => `<a class="image-link ${cls}" href="/media/${encodeURIComponent(file)}" target="_blank" rel="noreferrer" aria-label="Mở ảnh lớn trong tab mới: ${esc(alt)}"><img src="/media/${encodeURIComponent(file)}" alt="${esc(alt)}" width="${dimensions[file][0]}" height="${dimensions[file][1]}" ${cls === 'hero-image' ? 'fetchpriority="high"' : 'loading="lazy"'}><span class="image-action" aria-hidden="true">${esc(actionLabel)}</span></a>`;
const card = (product) => `<article class="catalog-row"><div><h3><a href="${href(product.slug)}">${esc(product.name)}</a></h3><p>${esc(product.summary)}</p>${product.showcaseMedia ? `<a class="text-link" href="${href(product.slug)}#showcase-media">${product.marketingCover ? "Xem ảnh bìa và ví dụ" : product.verifiedRelease ? "Xem ảnh kết quả" : product.showcaseMedia.video ? 'Xem ảnh và video' : 'Xem ảnh candidate'}</a>` : ''}</div><div class="row-action">${badge(product.stage)}</div></article>`;
const header = `<header class="site-header"><a class="brand" href="/" aria-label="Hipe Studio, trang chủ"><span class="brand-mark"><img src="/media/hipe-studio.png" alt="" width="2048" height="2048"></span><span>hipe studio</span></a><nav aria-label="Điều hướng chính"><a href="/#products">Sản phẩm</a><a href="/#concepts">Concept</a><a href="/#related">Công cụ liên quan</a><a href="/services/">Dịch vụ</a></nav></header>`;
const footer = (productCount) => `<footer class="site-footer"><a class="brand" href="/"><span class="brand-mark"><img src="/media/hipe-studio.png" alt="" width="2048" height="2048"></span><span>hipe studio</span></a><p>Hipe Studio · ${productCount} sản phẩm</p></footer>`;
const layout = (title, body, extra = '', productCount = 12, description = title) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fffbf5"><meta name="description" content="${esc(description)}"><title>${esc(title)} · Hipe Studio</title><link rel="stylesheet" href="/site.css"><script type="module" src="/product-page.mjs"></script>${extra}</head><body><a class="skip-link" href="#main">Chuyển đến nội dung chính</a>${header}<main id="main">${body}</main>${footer(productCount)}</body></html>`;

function home(products) {
  const [shop, budget, ...rest] = products;
  const imageKit = products.find(({ slug }) => slug === 'product-image-batch-kit');
  const available = rest.filter((product) => ['Sản phẩm có sẵn', 'Sản phẩm đang duyệt'].includes(product.group) && product.slug !== 'product-image-batch-kit');
  const concepts = rest.filter((product) => product.group === 'Concept đang phát triển');
  const related = rest.filter((product) => product.group === 'Công cụ liên quan');
  return layout("Công cụ cho shop nhỏ và người bán online", `<section class="home-intro first-sale-hero"><div class="home-hero-copy"><h1>Tính giá bán đúng mục tiêu. Chuẩn bị ảnh nhanh.</h1><div class="intro-content"><p class="lede">Công cụ tải về cho shop nhỏ và người bán độc lập. Thử bản Lite trước, rồi chọn Pro khi cần xử lý nhiều dữ liệu.</p><div class="home-actions"><a class="button button-light" href="${href(shop.slug)}#download">Thử Shop Profit Lite miễn phí</a><a class="text-link" href="${href(shop.slug)}#shop-profit-pro">Xem Shop Profit Pro · 50 SKU</a><a class="text-link" href="${href(imageKit.slug)}#download">Thử Image Batch Lite · Trả tùy ý</a><a class="text-link" href="#products">Khám phá sản phẩm</a></div><p class="creator-link"><a class="text-link" href="/hahabop/" hreflang="vi">HahaBop (VI)</a></p></div></div><figure class="home-hero-proof"><div class="hero-result"><strong>$14.27</strong><span>Giá bán tối thiểu<br>Mục tiêu 15% · giảm tối đa 42.9%</span></div>${img('shop-profit-lite-release-110.png',"Bảng Excel Lite thực tế, dữ liệu mẫu USD với mục tiêu biên 15%.",'hero-image')}<figcaption>Bảng Excel Lite thực tế, dữ liệu mẫu USD với mục tiêu biên 15%.</figcaption></figure></section>
  <section class="featured" id="products" aria-labelledby="featured-title"><h2 class="visually-hidden" id="featured-title">Sản phẩm</h2>
    <article class="feature-shop"><div class="feature-copy"><h3><a href="${href(shop.slug)}">Shop Profit Calculator</a></h3><div class="feature-meta">${badge(shop.stage)}<span>Số liệu mẫu từ bảng tính</span></div><p>${esc(shop.summary)}</p><div class="home-feature-actions"><a class="button button-light" href="${href(shop.slug)}#download">Thử Shop Profit Lite miễn phí</a><a class="text-link" href="${href(shop.slug)}#shop-profit-pro">Xem Shop Profit Pro · 50 SKU</a><a class="text-link" href="${href(shop.slug)}#demo">Thử với số liệu mẫu</a></div></div><div class="feature-visual">${img('shop-profit-pro-dashboard-110.png',shop.showcaseMedia.images.find(entry=>entry.file==='shop-profit-pro-dashboard-110.png').alt,'hero-image')}<p class="image-caption">${esc(shop.showcaseMedia.images.find(entry=>entry.file==='shop-profit-pro-dashboard-110.png').alt)}</p></div></article>
    <article class="feature-budget"><div class="budget-heading"><h3><a href="${href(budget.slug)}">${esc(budget.name)}</a></h3><div class="feature-meta">${badge(budget.stage)}</div><p>${esc(budget.summary)}</p><a class="text-link" href="${href(budget.slug)}#walkthrough">Xem quy trình lập ngân sách</a></div><a class="budget-thumb budget-current-cover" href="${href(budget.slug)}#showcase-media"><img src="/media/${budget.showcaseMedia.images[0].file}" alt="${esc(budget.showcaseMedia.images[0].alt)}" width="${dimensions[budget.showcaseMedia.images[0].file][0]}" height="${dimensions[budget.showcaseMedia.images[0].file][1]}" loading="lazy"><small>Ảnh bìa tiếp thị · ví dụ giả lập</small></a></article>
    ${imageKit || available.length ? `<div class="catalog-list">${imageKit ? card(imageKit) : ''}${available.map(card).join('')}</div>` : ''}
  </section>
  <section class="concept-section" id="concepts"><div class="section-heading"><h2>Ý tưởng và concept</h2><span>${concepts.length} ý tưởng đang phát triển</span></div><div class="catalog-list">${concepts.map(card).join('')}</div></section>
  <section class="related-section" id="related"><div class="section-heading"><h2>Công cụ liên quan</h2><span>Chạy trên máy cá nhân</span></div><div class="related-feature"><div><h3><a href="${href(related[0].slug)}">ReelDay Studio</a></h3><div class="feature-meta">${badge(related[0].stage)}<span>Video studio</span></div><p>${esc(related[0].summary)} Sơ đồ bên cạnh minh họa luồng sử dụng.</p><a class="text-link" href="${href(related[0].slug)}">Xem quy trình dựng video</a></div><div class="reelday-flow" aria-label="Luồng ReelDay minh họa"><p>Luồng minh họa</p><ol><li><strong>Tạo tác vụ</strong><span>Nhập chủ đề</span></li><li><strong>Dựng video</strong><span>Theo dõi tiến trình</span></li><li><strong>Nhận MP4</strong><span>Xem và duyệt</span></li></ol></div></div></section>`, '', products.length, "Tính biên lợi nhuận, chuẩn bị ảnh sản phẩm và tạo prompt đăng bán bằng công cụ tải về. Thử Lite trước khi chọn Pro.");
}

function demoForm() {
  const groups = [
    { legend:'Giá và đơn hàng', inputs:[['units','Số đơn vị','10','1'],['listPrice','Giá niêm yết mỗi đơn vị ($)','25','0.01'],['discountRate','Giảm giá do người bán chịu (%)','0','0.1']] },
    { legend:'Giá vốn và phí biến đổi', inputs:[['unitCost','Chi phí mỗi đơn vị ($)','8','0.01'],['feeRate','Phí sàn biến đổi (%)','10','0.1']] },
    { legend:'Chi phí cho cả lô', inputs:[['fixedFee','Phí cố định ($)','2','0.01'],['shipping','Vận chuyển (tổng cho lô, $)','5','0.01'],['refunds','Hoàn tiền ($)','0','0.01'],['adSpend','Quảng cáo ($)','20','0.01']] },
  ];
  const field = ([name,label,value,step])=>`<div class="field"><label for="${name}">${label}</label><div class="input-wrap"><input type="number" id="${name}" name="${name}" value="${value}" min="0" step="${step}" aria-describedby="${name}-error" ${name.includes('Rate')?'max="100"':''} required>${name.includes('Rate')?'<span>%</span>':''}</div><span class="field-error" id="${name}-error"></span></div>`;
  return `<section class="demo-panel" id="demo" aria-labelledby="demo-title"><div class="demo-heading"><h2 id="demo-title">Thay số để xem lợi nhuận</h2><button class="button button-outline" type="button" id="reset-demo">Đặt lại mẫu</button></div><p class="demo-intro">Số liệu chỉ nằm trong trang này. Nhập mức giảm do người bán chịu và tổng tiền vận chuyển cả lô. Demo áp dụng tỷ lệ phí biến đổi bạn nhập trên doanh thu sau giảm giá. Cơ sở tính phí thực tế tùy sàn; demo không tính thuế và không phải báo cáo đối soát thanh toán.</p><div class="demo-workspace"><form id="profit-form" novalidate>${groups.map(({legend,inputs})=>`<fieldset class="field-group"><legend>${legend}</legend><div class="field-grid">${inputs.map(field).join('')}</div><p class="group-result" aria-hidden="true"></p></fieldset>`).join('')}</form><div class="results" aria-live="polite" aria-atomic="true"><div><span>Lợi nhuận sau chi phí</span><strong id="profit-result">$118.00</strong></div><div><span>Biên lợi nhuận</span><strong id="margin-result">47.2%</strong><small id="margin-explanation"></small></div><div><span>Điểm hòa vốn</span><strong id="break-even-result">2 đơn vị</strong><small id="break-even-explanation"></small></div></div></div><p class="formula-note">Công thức demo (làm tròn tiền đến cent): doanh thu gộp = số đơn vị × giá niêm yết mỗi đơn vị; khoản giảm = doanh thu gộp × tỷ lệ giảm do người bán chịu. Doanh thu sau giảm giá = doanh thu gộp − khoản giảm; phí biến đổi = doanh thu sau giảm giá × tỷ lệ phí nhập. Lợi nhuận ước tính = doanh thu sau giảm giá − phí biến đổi − (số đơn vị × chi phí mỗi đơn vị) − phí cố định − vận chuyển cả lô − hoàn tiền − quảng cáo.</p><p class="form-status" id="form-status" role="status"></p></section>`;
}

function showcaseMediaSection(product) {
  const media = product.showcaseMedia;
  if (!media || (!media.video && !(media.images || []).length)) return '';
  const images = (media.images || []).map(({ file, alt }) => {
    const isPriceGuard=product.slug==='shop-profit-calculator' && product.verifiedRelease && file==='shop-profit-pro-guard-110.png';
    return `<figure class="showcase-media-image${isPriceGuard?' shop-price-guard':''}">${img(file, alt, '', isPriceGuard?'Mở bảng gốc 1733 × 313 (tab mới)':undefined)}<figcaption>${esc(product.marketingCover || isPriceGuard ? alt : product.name)}</figcaption></figure>`;
  }).join('');
  const video = media.video ? `<figure class="showcase-media-video"><video controls playsinline preload="metadata" poster="/media/${encodeURIComponent(media.poster)}" aria-label="Video thao tác: ${esc(product.name)}"><source src="/media/${encodeURIComponent(media.video)}" type="video/mp4">Trình duyệt của bạn không phát được video này.</video><figcaption>${esc(media.caption)}</figcaption></figure>` : '';
  const heading = media.video ? 'Ảnh và video' : 'Ảnh sản phẩm';
  const subheading = media.label || (media.video ? 'Video thao tác' : 'Ảnh candidate');
  return `<section class="showcase-media" id="showcase-media" aria-labelledby="showcase-media-title"><div class="section-heading"><h2 id="showcase-media-title">${heading}</h2><span>${subheading}</span></div><div class="showcase-media-grid${media.video ? '' : ' showcase-media-grid-images-only'}">${video}<div class="showcase-media-images">${images}</div></div></section>`;
}

const priorityPurchaseSpecs = {
  "shop-profit-calculator": {
    "lite": "https://hipe-studio.itch.io/shop-profit-calculator-lite",
    "pro": "https://hipestudiovn.gumroad.com/l/shop-profit-calculator-pro",
    "image": "shop-profit-lite-release-110.png",
    "note": "Cần Microsoft Excel bản desktop trên Windows. Không macro; tự nhập phí và chi phí, không tính thuế."
  },
  "product-image-batch-kit": {
    "lite": "https://hipe-studio.itch.io/product-image-batch-kit-lite",
    "pro": "https://hipe-studio.itch.io/product-image-batch-kit-pro",
    "image": "image-kit-lite-release-130.png",
    "note": "Windows x64 · tệp EXE chưa ký số; không bảo đảm đạt giới hạn dung lượng."
  },
  "product-listing-ai-playbook": {
    "lite": "https://hipe-studio.itch.io/product-listing-ai-playbook-lite-v101",
    "pro": "https://hipestudiovn.gumroad.com/l/product-listing-ai-playbook-pro",
    "image": "playbook-lite-release-110.png",
    "note": "Không gọi AI trực tiếp · cần tự duyệt nội dung."
  },
  "indie-launch-directory": {
    "lite": "https://hipe-studio.itch.io/indie-launch-directory-lite",
    "pro": "https://hipe-studio.itch.io/indie-launch-directory-pro",
    "image": "indie-lite-release-110.png",
    "note": "Dữ liệu có ngày kiểm tra · không bảo đảm được duyệt hoặc có traffic."
  }
};
const storeButton=(product,{url,label})=>`<a class="button" href="${esc(trackedUrl(url, product.utmCampaign || product.slug))}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
function priorityPurchase(product) {
  const spec=priorityPurchaseSpecs[product.slug];
  if(!product.verifiedRelease || !spec) return null;
  const lite=product.storeLinks.find(link=>link.url===spec.lite),pro=product.storeLinks.find(link=>link.url===spec.pro);
  const proof=product.showcaseMedia?.images?.find(entry=>entry.file===spec.image);
  if(!lite||!pro||!proof) throw Error('Missing verified purchase priority evidence: '+product.slug);
  const other=product.storeLinks.filter(link=>link!==lite&&link!==pro);
  const isShop=product.slug==='shop-profit-calculator';
  const editions=isShop?'<p class="shop-edition-note">Lite · miễn phí · 1 SKU</p>':'';
  const proNote=isShop?'<p class="shop-edition-note">Pro · tối đa 50 SKU</p><p class="shop-price-note">Giá tham khảo trên Gumroad ngày 28/12/2026: $6.29 USD. Xem giá cuối tại cửa hàng.</p>':'';
  const otherNote=isShop&&other.some(link=>link.url==='https://whop.com/niche-forgeh/shop-profit-margin-calculator-google-sheets-excel/')?'<p class="shop-price-note">Giá tham khảo trên Whop ngày 28/12/2026: $10 USD. Xem giá cuối tại cửa hàng.</p>':'';
  const actions=`<section class="priority-actions" id="download" aria-label="Chọn bản tải"><p class="purchase-note">${esc(spec.note)}</p><div class="priority-main"><div class="primary-store">${editions}${storeButton(product,lite)}</div><div class="secondary-store"${isShop?' id="shop-profit-pro"':''}>${proNote}${storeButton(product,pro)}</div></div><details class="other-stores"><summary>Các cửa hàng khác</summary>${otherNote}<div class="other-store-links">${other.map(link=>storeButton(product,link)).join(' ')}</div></details></section>`;
  return {actions, proof: `<figure class="purchase-proof"><p class="proof-kicker">Bằng chứng từ bản Lite</p>${img(proof.file,proof.alt,'hero-image')}<figcaption>${esc(proof.alt)}</figcaption></figure>`};
}

function shopProfitFaq() {
  const items=[
    ['Shop Profit phù hợp với ai?','Lite giúp kiểm tra một SKU trước khi giảm giá. Pro dùng Price Guard để so sánh tối đa 50 SKU đã được nhóm trước, nhằm phát hiện SKU lỗ hoặc dưới mục tiêu.'],
    ['Dùng phần mềm nào?','Giải nén tệp tải về và mở bảng XLSX bằng Microsoft Excel bản desktop trên Windows. Workbook không cần macro, tài khoản, API hoặc thuê bao riêng.'],
    ['Có tự lấy phí và đơn hàng từ sàn không?','Không. Nhập phí và chi phí của bạn; CSV của Pro cần được nhóm theo SKU và nhập hoặc dán thủ công. Không tính thuế, tỷ giá, kế toán hoặc dòng tiền. Kết quả phụ thuộc giả định.'],
    ['Demo và tệp tải khác nhau thế nào?','Các ảnh là kết quả thực tế từ workbook với dữ liệu giả lập. Demo trên web chỉ minh họa công thức; tệp Excel mới là sản phẩm tải về.']
  ];
  return `<section class="shop-faq" id="shop-profit-faq" aria-labelledby="shop-profit-faq-title"><h2 id="shop-profit-faq-title">Câu hỏi trước khi tải Shop Profit</h2><dl>${items.map(([question,answer])=>`<div><dt>${esc(question)}</dt><dd>${esc(answer)}</dd></div>`).join('')}</dl><a class="text-link" href="#download">Về lựa chọn Lite và Pro</a></section>`;
}

function productPage(product, productCount = 12) {
  let content = '';
  if (product.demoKind === 'shop-profit') content = demoForm();
  else if (product.slug === 'irregular-income-budget-2027') content = `<section class="walkthrough" id="walkthrough"><div class="section-heading"><h2>Ba bước lập kế hoạch ngân sách</h2><span>Start Here → Dashboard</span></div>${['Start Here','Transactions','Dashboard'].map((name,index)=>{const notes=["Chọn ngày chốt và kỳ xem cam kết chưa trả; ghi quỹ dự phòng riêng.", "Ghi các khoản thu đã nhận và nghĩa vụ chưa thanh toán; khoản thu tương lai không tính vào số tiền hiện có.", "Mẫu USD giả lập ngày 28/02/2027: $925 tiền ghi nhận trừ $600 cam kết chưa trả = $325. Quỹ dự phòng $250 riêng; khoản trích theo thu nhập tùy chọn $500 không tự động trừ. Mở rộng kỳ cam kết sang tháng 3: -$75."];return `<article class="walk-step budget-current-step" id="step-${index+1}"><div class="step-copy"><span class="step-num">0${index+1}</span><h3>${name}</h3><p>${esc(notes[index])}</p></div></article>`}).join('')}</section>`;
  else if (product.slug === 'product-image-batch-kit' && !product.listingOnly && !product.verifiedRelease) content = `<section class="image-kit-preview" id="input-example" aria-labelledby="image-kit-title"><div class="image-kit-intro"><h2 id="image-kit-title">Xem quy trình xử lý ảnh</h2><p>Minh họa giao diện</p></div><div class="image-kit-workspace"><div class="image-kit-head"><strong>Product Image Batch Kit</strong><span>Lite</span></div><div class="image-kit-grid"><div class="image-kit-panel"><h3>Chọn thư mục và kích thước</h3><div class="image-kit-line"><span>Thư mục ảnh gốc</span><b aria-hidden="true"></b></div><div class="image-kit-line"><span>Thư mục đầu ra</span><b aria-hidden="true"></b></div><div class="image-kit-size"><span>1600 × 1600 px</span><span>JPEG · PNG · WebP</span></div></div><div class="image-kit-panel image-kit-preview-panel"><h3>Xem trước rồi chạy</h3><p>Ảnh gốc được giữ nguyên; xem tên và trạng thái từng tệp trước khi tạo bản sao.</p></div></div><div class="image-kit-editions"><p>Lite · chọn thư mục đầu vào/đầu ra và preview tên file</p></div></div></section>`;
  else if (product.slug === 'reelday-studio') content = `<section class="reelday-detail" id="reelday-flow"><h2>Quy trình minh họa</h2><div class="reelday-flow"><ol><li><strong>Tạo tác vụ</strong><span>Nhập chủ đề</span></li><li><strong>Dựng video</strong><span>Theo dõi tiến trình</span></li><li><strong>Nhận MP4</strong><span>Xem và duyệt</span></li></ol></div><p>Đây là sơ đồ minh họa luồng làm việc, không phải ảnh giao diện.</p></section>`;
  else if (product.media?.length) content = `<section class="single-artifact">${img(product.media[0],product.media[0].startsWith('reelday')?'Ảnh review ReelDay audition v7':'Ảnh Excel Shop Profit')}<p class="image-caption">${product.media[0].startsWith('reelday')?'Bản thử nghiệm v7 · chỉ dùng để duyệt · quyền phân phối đang chờ':'Ảnh gốc đã chọn cho bản duyệt'}</p></section>`;
  if (product.slug === 'commerce-outline-icons') content += `<section class="icon-showcase" id="example"><h2>${esc(product.demoTitle)}</h2><div class="icon-samples">${iconSamples.map(({name,svg}) => `<figure>${svg}<figcaption translate="no">${esc(name)}</figcaption></figure>`).join('')}</div></section>`;
  if (product.table) content += csvDemo(product);
  if (product.slug === 'product-listing-ai-playbook') content += playbookDemo();
  if (product.example && !['product-listing-ai-playbook','commerce-outline-icons'].includes(product.slug)) content += `<section class="concept-demo" id="example"><h2>${esc(product.demoTitle)}</h2><p>${product.stage === 'Concept' ? 'Minh họa giả lập' : 'Luồng mẫu'}</p><ol>${product.example.map((item)=>`<li>${esc(item)}</li>`).join('')}</ol></section>`;
  content += showcaseMediaSection(product);
  if (product.slug === 'n8n-content-research-pack') content += `<section class="shop-faq" id="n8n-source-guard" aria-labelledby="n8n-source-guard-title"><h2 id="n8n-source-guard-title">Nguồn dẫn sai, dừng trước khi tạo bản nháp</h2><dl><div><dt>Nguồn gốc</dt><dd><code>https://example.org/story</code></dd></div><div><dt>Nguồn của bản tóm tắt</dt><dd><code>https://other.example.org/</code></dd></div></dl><p><code>A source-backed summary is required</code></p><p>Kết quả thử lại ngoại tuyến: từ chối bản nháp, không tạo dòng kết quả và không gọi model.</p><p>Ba workflow gốc đã được nhập và xuất trong n8n 2.50.20 ở lần kiểm thử trước; ví dụ này chỉ chạy lại Code node với dữ liệu giả lập.</p><p>Chưa kiểm thử RSS, Google Sheets hoặc model trực tiếp. So khớp nguồn dẫn không chứng minh nội dung đúng; cần người kiểm duyệt.</p></section>`;
  if (product.slug === 'shop-profit-calculator' && product.verifiedRelease) {
    content += shopProfitFaq();
    content += '<aside class="service-callout"><p>Cần chỉnh riêng file Excel hoặc CSV?</p><a class="text-link" href="/services/">Xem dịch vụ sửa một vấn đề</a></aside>';
  }
  const isConcept = product.group === 'Concept đang phát triển';
  const backHref = isConcept ? '/#concepts' : product.group === 'Công cụ liên quan' ? '/#related' : '/#products';
  const backLabel = isConcept ? '← Về danh mục concept' : product.group === 'Công cụ liên quan' ? '← Về công cụ liên quan' : '← Về danh mục sản phẩm';
  const finalHref = isConcept ? '/#products' : '/#concepts';
  const finalLabel = isConcept ? 'Xem sản phẩm đang duyệt' : 'Mở một concept';
  const buyLink = (product.storeLinks || []).map(link=>storeButton(product,link)).join(' ');
  const purchase = priorityPurchase(product);
  const demoLink = product.verifiedRelease && product.slug === 'product-image-batch-kit' ? '<a class="button button-light" href="#showcase-media">Xem ảnh kết quả</a>' : product.demoKind==='shop-profit'?'<a class="button button-light" href="#demo">Thử với số liệu mẫu</a>':product.slug==='laser-3d-quote-calculator'?'<a class="button button-light" href="#laser-quote-example">Xem ví dụ báo giá.</a>':product.slug==='irregular-income-budget-2027'?'<a class="button button-light" href="#walkthrough">Xem quy trình lập ngân sách</a>':product.cta?`<a class="button button-light" href="#${product.slug === 'product-image-batch-kit' ? 'input-example' : product.slug === 'reelday-studio' ? 'reelday-flow' : 'example'}">${esc(product.cta)}</a>`:'';
  const headerCopy=`<h1>${esc(product.headline || product.name)}</h1><div class="feature-meta">${badge(product.stage)}${isConcept ? '' : `<span>${esc(product.group)}</span>`}</div><p class="lede">${esc(product.summary)}</p>`;
  const bodyCopy=product.body?.trim()?`<p class="product-body">${esc(product.body)}</p>`:'';
  const laserProof=product.slug==='laser-3d-quote-calculator' ? `<section class="laser-quote-proof" id="laser-quote-example" aria-labelledby="laser-quote-example-title"><h2 id="laser-quote-example-title">Giá báo cho khách có phải là lợi nhuận không?</h2><p class="laser-proof-note">Ví dụ giả lập · 10 sản phẩm. Không phải giá mua công cụ, bản demo chạy trực tiếp hay thu nhập cam kết.</p><dl><div><dt>Tổng giá báo (đơn hàng)</dt><dd>$88.20</dd></div><div><dt>Giá báo mỗi sản phẩm</dt><dd>$8.82</dd></div><div><dt>Chi phí đã nhập (đơn hàng)</dt><dd>−$52.25</dd></div><div><dt>Phí ước tính (đơn hàng)</dt><dd>−$9.82</dd></div><div class="laser-proof-profit"><dt>Lợi nhuận ước tính (đơn hàng)</dt><dd>$26.13</dd></div></dl><p class="laser-proof-note">Hãy nhập chi phí và phí của chính đơn hàng; kết quả chỉ là ước tính, không bảo đảm thu nhập.</p></section>` : '';
  const intro=purchase?`<section class="product-intro priority-intro"><div class="purchase-copy">${headerCopy}${purchase.actions}</div>${purchase.proof}<div class="purchase-details">${bodyCopy}${demoLink.replace('class="button button-light"','class="text-link"')}</div></section>`:product.purchaseRequirement && buyLink ? `<section class="product-intro">${headerCopy}<p class="purchase-note business-purchase-note">${esc(product.purchaseRequirement)}</p>${buyLink}${demoLink}${bodyCopy}</section>` : laserProof ? `<section class="product-intro laser-quote-intro">${headerCopy}${demoLink}${laserProof}${bodyCopy}${buyLink}</section>` : `<section class="product-intro">${headerCopy}${bodyCopy}${buyLink}${demoLink}</section>`;
  return layout(product.seoTitle || product.name, `<div class="product-page"><a class="back-link" href="${backHref}">${backLabel}</a>${intro}${content}<nav class="product-pagination" aria-label="Điều hướng sản phẩm"><a href="/">← Trang chủ</a><a href="${finalHref}">${finalLabel}</a></nav></div>`, '', productCount, product.metaDescription || product.summary);
}

// Synthetic fixture independently checked against the local CSV correction sample.
const serviceCsvExample = Object.freeze({
  before: 'sku,name,amount\n" A "," x, y ",001\nB,  note ,0',
  after: 'sku,name,amount\nA," x, y ",001\nB,  note ,0',
});

function quoteActions(locale) {
  const copy = {
    en: {
      quote: 'Prepare a quote request',
      helper: 'Copy your brief and send it yourself via Payhip Contact.',
      scope: 'One redacted catalog PDF with selectable text. Up to 4 pages, 30 rows and 8 columns. 2 days · 1 revision · No scans or OCR.',
      link: 'View $15 PDF scope & CSV sample',
    },
    vi: {
      quote: 'Soạn yêu cầu báo giá',
      helper: 'Sao chép nội dung và tự gửi qua mục Contact trên Payhip.',
      scope: 'Một PDF danh mục đã ẩn thông tin nhạy cảm, có thể chọn văn bản. Tối đa 4 trang, 30 dòng và 8 cột. 2 ngày · 1 lần chỉnh sửa · Không nhận bản quét hoặc OCR.',
      link: 'Xem phạm vi gói PDF 15 USD và mẫu CSV',
    },
  }[locale];
  if (!copy) return '<a class="button button-light" href="#request-quote">Gửi yêu cầu báo giá</a><a class="text-link service-pdf-link" href="#pdf-service-proof">Chuyển bảng danh mục PDF: US$15. Xem ví dụ và gói dịch vụ.</a>';
  return `<a class="button button-light" href="#request-quote">${esc(copy.quote)}</a><p><small>${esc(copy.helper)}</small></p>
    <div class="service-pdf-card"><a class="text-link service-pdf-link" href="#pdf-service-proof">${esc(copy.link)}</a><p>${esc(copy.scope)}</p></div>`;
}

function servicesPage(productCount, locale) {
  const optionList = Object.entries(serviceKinds).map(([value,label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join('');
  return layout('Custom Excel & CSV Fix', `<div class="product-page service-page">
    <a class="back-link" href="/#products">← Về danh mục sản phẩm</a>
    <section class="service-intro" aria-labelledby="service-title">
      <div><p class="service-kicker">Dịch vụ</p><h1 id="service-title">Custom Excel &amp; CSV Fix</h1><p class="service-hook">Một vấn đề Excel hoặc CSV. Một bản sửa đã kiểm thử.</p><p class="service-intro-text">Sửa một vấn đề cụ thể mà không cần làm lại toàn bộ quy trình của bạn.</p></div>
      <aside class="service-quote"><p class="service-price">Báo giá pilot: US$25–60</p><p>Phạm vi, giá, thời gian dự kiến, đầu ra và cách nghiệm thu được thống nhất trước khi bắt đầu. Không mất phí để gửi yêu cầu báo giá.</p>${quoteActions(locale)}</aside>
    </section>
    <div class="service-scope">
      <section><h2>Phù hợp với</h2><ul><li>Một lỗi công thức, giá bán, lợi nhuận hoặc phí trong Excel.</li><li>Một tác vụ làm sạch CSV (dấu phân cách, mã hóa, cột) hoặc tự động hóa báo cáo nhỏ, chạy cục bộ.</li></ul></section>
      <section><h2>Bạn sẽ nhận</h2><p>Bản sao workbook hoặc script đã sửa, ví dụ kiểm thử có thể lặp lại bằng dữ liệu giả lập hoặc đã ẩn thông tin, và hướng dẫn sử dụng ngắn.</p></section>
      <section><h2>Không phù hợp với</h2><p>Xây lại toàn bộ hệ thống, kết nối live hoặc triển khai production; tư vấn thuế, kế toán hay bảng lương; bảo đảm lợi nhuận, thời hạn cố định hoặc sửa không giới hạn.</p></section>
    </div>
    <section class="service-example" id="service-example" aria-labelledby="service-example-title">
      <h2 id="service-example-title">Ví dụ đã kiểm thử với dữ liệu giả lập</h2>
      <p>Chỉ xóa khoảng trắng đầu và cuối ở cột sku. Các giá trị khác, kể cả dấu phẩy trong tên và số 0 đầu chuỗi, được giữ nguyên.</p>
      <div class="service-example-grid">
        <figure><figcaption>CSV trước khi sửa</figcaption><pre><code translate="no">${esc(serviceCsvExample.before)}</code></pre></figure>
        <figure><figcaption>CSV sau khi sửa</figcaption><pre><code translate="no">${esc(serviceCsvExample.after)}</code></pre></figure>
      </div>
      <p class="service-example-note">Đây là ví dụ giả lập, không phải kết quả của khách hàng. Trang chỉ hiển thị ví dụ, không nhận tệp hoặc chỉnh sửa dữ liệu.</p>
    </section>
    <section class="service-example" id="pdf-service-proof" aria-labelledby="pdf-service-proof-title">
      <h2 id="pdf-service-proof-title">Chuyển bảng danh mục PDF sang CSV hoặc XLSX</h2>
      <p>Ví dụ CSV giả lập, không phải kết quả khách hàng: 8 dòng đầu vào, 5 dòng được xuất, 3 dòng giữ lại để kiểm tra. Báo cáo ngoại lệ ghi rõ giá trị thiếu, mã trùng và số tiền không khớp. Ví dụ này chỉ kiểm chứng CSV, không kiểm chứng XLSX.</p>
      <p>Gói Upwork US$15: 1 PDF đã ẩn thông tin, có văn bản chọn được; tối đa 4 trang, 30 dòng, 8 cột; 2 ngày, 1 lần sửa. Không OCR hoặc PDF dạng ảnh quét.</p>
      <p>Cần tệp PDF bạn có quyền sử dụng, tên cột và định dạng đầu ra mong muốn, cùng quy tắc kiểm tra. Chỉ gửi tài liệu đã ẩn thông tin qua Upwork.</p>
      <a class="button" href="https://www.upwork.com/services/product/admin-customer-support-convert-your-product-catalog-pdf-to-csv-xlsx-with-an-exception-report-2138151109419951443" target="_blank" rel="noopener noreferrer">Xem gói PDF US$15 trên Upwork</a>
    </section>
    <section class="service-request" id="request-quote" aria-labelledby="service-request-title">
      <h2 id="service-request-title">Chuẩn bị nội dung yêu cầu</h2>
      <p id="service-privacy" class="service-privacy">Chỉ dùng ví dụ đã ẩn thông tin hoặc giả lập. Không gửi mật khẩu, API key, dữ liệu khách hàng, ngân hàng hoặc hồ sơ riêng tư. Không cần tải tệp lên.</p>
      <p class="service-local">Trang này chỉ tạo nội dung trong trình duyệt, không gửi hoặc lưu dữ liệu.</p>
      <noscript><p>Nếu JavaScript tắt, sao chép mẫu bên dưới và điền trực tiếp ở Payhip.</p></noscript>
      <div class="service-request-grid">
        <div class="service-fields" id="service-fields" role="group" aria-labelledby="service-request-title" aria-describedby="service-privacy">
          <div><label for="service-kind">Loại vấn đề</label><select id="service-kind" autocomplete="off"><option value="">Chọn một</option>${optionList}</select></div>
          <div><label for="service-environment">Môi trường (phiên bản Excel / hệ điều hành hoặc dấu phân cách / mã hóa CSV)</label><input id="service-environment" type="text" maxlength="180" autocomplete="off"></div>
          <div><label for="service-problem">Điều gì đang sai?</label><textarea id="service-problem" rows="3" maxlength="600" autocomplete="off"></textarea></div>
          <div><label for="service-expected">Đầu ra mong muốn và cách kiểm tra</label><textarea id="service-expected" rows="3" maxlength="600" autocomplete="off"></textarea></div>
          <div><label for="service-deadline">Thời hạn mong muốn (không bắt buộc)</label><input id="service-deadline" type="text" maxlength="120" autocomplete="off"></div>
        </div>
        <div class="service-output">
          <label for="service-brief">Nội dung để sao chép</label><textarea id="service-brief" rows="12" readonly autocomplete="off">${esc(buildServiceBrief({}, 'vi'))}</textarea>
          <div class="service-actions"><button class="button button-light" type="button" id="copy-service-brief" disabled>Sao chép nội dung yêu cầu</button><button class="button button-outline" type="button" id="clear-service-brief" disabled>Xóa nội dung</button></div>
          <p id="service-copy-status" class="form-status" role="status" aria-live="polite"></p>
          <p class="service-contact-note">Mở cửa hàng Hipe Studio trên Payhip, chọn Contact, dán nội dung, điền thông tin liên hệ và tự gửi. Không có thanh toán tự động.</p>
          <a class="button" href="https://payhip.com/HipeStudio" target="_blank" rel="noopener noreferrer">Mở Hipe Studio trên Payhip</a>
        </div>
      </div>
    </section>
  </div>`, '', productCount, 'Báo giá pilot cho một vấn đề Excel hoặc CSV: US$25–60; thống nhất phạm vi và nghiệm thu trước khi làm.');
}

// Service-page search and sharing copy only; keep the localized body and routing unchanged.
const serviceMetadata = {
  en: ['PDF to CSV/XLSX & Excel/CSV Fixes', 'Convert a selectable-text PDF catalog to CSV/XLSX for US$15 (up to 4 pages, no OCR). Excel/CSV fix pilot quote: US$25–60.'],
  vi: ['Chuyển PDF sang CSV/XLSX và sửa Excel/CSV', 'Chuyển danh mục PDF có thể chọn văn bản sang CSV/XLSX với giá US$15 (tối đa 4 trang, không OCR). Báo giá pilot sửa Excel/CSV: US$25–60.'],
  es: ['Conversión PDF a CSV/XLSX y corrección Excel/CSV', 'Convierte un catálogo PDF con texto seleccionable a CSV/XLSX por US$15 (hasta 4 páginas, sin OCR). Presupuesto piloto para Excel/CSV: US$25–60.'],
  pt: ['Conversão de PDF em CSV/XLSX e correção de Excel/CSV', 'Converta um catálogo PDF com texto selecionável em CSV/XLSX por US$15 (até 4 páginas, sem OCR). Orçamento piloto para Excel/CSV: US$25–60.'],
  fr: ['Conversion PDF en CSV/XLSX et correction Excel/CSV', 'Convertissez un catalogue PDF à texte sélectionnable en CSV/XLSX pour 15 US$ (4 pages max., sans OCR). Devis pilote Excel/CSV : 25–60 US$.'],
  de: ['PDF in CSV/XLSX umwandeln & Excel/CSV korrigieren', 'PDF-Katalog mit auswählbarem Text in CSV/XLSX umwandeln: 15 US$ (bis zu 4 Seiten, ohne OCR). Pilotangebot für Excel/CSV-Korrektur: 25–60 US$.'],
  ja: ['PDFからCSV/XLSXへの変換とExcel/CSVの修正', 'テキスト選択可能なPDFカタログをCSV/XLSXに変換：15米ドル（最大4ページ、OCRなし）。Excel/CSV修正のお試し見積もり：25–60米ドル。'],
  ko: ['PDF를 CSV/XLSX로 변환하고 Excel/CSV 수정', '텍스트 선택이 가능한 PDF 카탈로그를 CSV/XLSX로 변환: 미화 15달러(최대 4페이지, OCR 제외). Excel/CSV 수정 시범 견적: 미화 25–60달러.'],
  'zh-CN': ['PDF 转 CSV/XLSX 及 Excel/CSV 修复', '将文本可选中的 PDF 产品目录转为 CSV/XLSX，15 美元（最多 4 页，不含 OCR）。Excel/CSV 修复试单报价：25–60 美元。'],
  hi: ['PDF से CSV/XLSX में बदलाव और Excel/CSV सुधार', 'चयन योग्य टेक्स्ट वाले PDF कैटलॉग को CSV/XLSX में बदलें: US$15 (अधिकतम 4 पेज, OCR नहीं)। Excel/CSV सुधार का पायलट कोट: US$25–60।'],
};

export function renderServices(locale = 'en', origin, productCount = 12) {
  const html = servicesPage(productCount, locale).replace('<a href="/services/">Dịch vụ</a>', '<a href="/services/" aria-current="page">Dịch vụ</a>');
  const localized = localizePage(html, locale, '/services/', origin);
  const [heading, summary] = serviceMetadata[locale];
  const title = esc(heading + ' · Hipe Studio'), description = esc(summary);
  return localized.replace(/<head>[^]*?<\/head>/, head => head
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + title + '</title>')
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(">)/g, (_, prefix, suffix) => prefix + title + suffix)
    .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(">)/g, (_, prefix, suffix) => prefix + description + suffix));
}

export function renderHome(products, locale = 'en', origin) { return localizePage(home(products.map(resolveTableSnapRelease)), locale, '/', origin); }
export function renderProduct(product, locale = 'en', origin, productCount = 12) { return product ? localizePage(productPage(resolveTableSnapRelease(product), productCount), locale, href(product.slug), origin) : renderNotFound(locale, origin); }
export function renderNotFound(locale = 'en', origin) { return localizePage(layout('Không tìm thấy trang', `<section class="not-found"><h1>Trang này chưa có trong danh mục.</h1><p class="not-found-code">404 · Không tìm thấy</p><p>Địa chỉ có thể đã thay đổi hoặc chưa được thêm vào bản duyệt.</p><a class="button button-light" href="/">Về trang chủ Hipe Studio</a></section>`), locale, '/', origin, false); }

