import { iconSamples } from './icon-samples.mjs';
import { csvDemo, playbookDemo } from './product-demo-templates.mjs';
import { localizePage } from './i18n.mjs';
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
const dimensions = { ...{"bakery-costing-cover-130.png":[1600,900]}, ...{"indie-lite-release-110.png":[1280,900],"indie-pro-release-110.png":[1280,900]}, ...{"playbook-lite-release-110.png":[1600,1000],"playbook-pro-release-110.png":[1600,1000]}, ...{"shop-profit-lite-release-110.png":[851,780],"shop-profit-pro-guard-110.png":[1733,313],"shop-profit-pro-dashboard-110.png":[474,472],"image-kit-lite-release-130.png":[1600,980],"image-kit-pro-release-130.png":[1600,980]}, 'shop-profit-lite.png':[1170,624], 'shop-profit-pro-inputs.png':[1425,168], 'shop-profit-pro-results.png':[1429,122], 'shop-profit-scenarios.png':[1432,339], 'budget-start-here.png':[806,385], 'budget-transactions.png':[960,362], 'budget-dashboard.png':[1149,920], 'reelday-audition-v7.png':[540,1000], 'image-batch-lite.png':[1096,799], 'image-batch-pro.png':[1096,799], 'image-batch-output.png':[1100,700], 'shop-profit-pro-video-review.jpg':[960,1620], 'batch-lite-v124.png':[1082,792], 'playbook-review.jpg':[1280,960], 'indie-directory-pro-preview.png':[1280,720], 'commerce-icons-full60-overview.png':[1280,720], 'commerce-icons-full60-truck-detail.png':[1280,720], 'laser-quote-live.png':[1280,1464], 'laser-quote-focus.png':[1280,720], 'laser-quote-zoom-out.png':[1280,720], 'laser-quote-reset.png':[1280,1464], 'reseller-profit-after-sale.png':[1280,1491], 'reseller-profit-focus.png':[1280,720], 'bakery-full-preview.png':[1280,2080], 'bakery-calculation-focus.png':[1052,594], 'bakery-zoom-in-focus.png':[1280,720], 'bakery-zoom-out-overview.png':[1280,720], 'dev-utility-bytes-320.png':[320,900], 'dev-utility-bytes-1280.png':[1280,900], 'marketplace-cli-overview.png':[1280,720], 'marketplace-cli-result-focus.png':[1280,720], 'marketplace-cli-zoom-in.png':[1280,720], 'marketplace-cli-zoom-out.png':[1280,720], 'shopify-cli-overview.png':[1280,720], 'shopify-cli-result-focus.png':[1280,720], 'shopify-cli-zoom-in.png':[1280,720], 'shopify-cli-zoom-out.png':[1280,720] };
const img = (file, alt, cls = '') => `<a class="image-link ${cls}" href="/media/${encodeURIComponent(file)}" target="_blank" rel="noreferrer" aria-label="Mở ảnh lớn trong tab mới: ${esc(alt)}"><img src="/media/${encodeURIComponent(file)}" alt="${esc(alt)}" width="${dimensions[file][0]}" height="${dimensions[file][1]}" ${cls === 'hero-image' ? 'fetchpriority="high"' : 'loading="lazy"'}><span class="image-action" aria-hidden="true">Mở ảnh lớn (tab mới)</span></a>`;
const card = (product) => `<article class="catalog-row"><div><h3><a href="${href(product.slug)}">${esc(product.name)}</a></h3><p>${esc(product.summary)}</p>${product.showcaseMedia ? `<a class="text-link" href="${href(product.slug)}#showcase-media">${product.marketingCover ? "Xem ảnh bìa và ví dụ" : product.verifiedRelease ? "Xem ảnh kết quả" : product.showcaseMedia.video ? 'Xem ảnh và video' : 'Xem ảnh candidate'}</a>` : ''}</div><div class="row-action">${badge(product.stage)}</div></article>`;
const header = `<header class="site-header"><a class="brand" href="/" aria-label="Hipe Studio, trang chủ"><span class="brand-mark"><img src="/media/hipe-studio.png" alt="" width="2048" height="2048"></span><span>hipe studio</span></a><nav aria-label="Điều hướng chính"><a href="/#products">Sản phẩm</a><a href="/#concepts">Concept</a><a href="/#related">Công cụ liên quan</a></nav></header>`;
const footer = (productCount) => `<footer class="site-footer"><a class="brand" href="/"><span class="brand-mark"><img src="/media/hipe-studio.png" alt="" width="2048" height="2048"></span><span>hipe studio</span></a><p>Hipe Studio · ${productCount} sản phẩm</p></footer>`;
const layout = (title, body, extra = '', productCount = 12, description = title) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fffbf5"><meta name="description" content="${esc(description)}"><title>${esc(title)} · Hipe Studio</title><link rel="stylesheet" href="/site.css"><script type="module" src="/product-page.mjs"></script>${extra}</head><body><a class="skip-link" href="#main">Chuyển đến nội dung chính</a>${header}<main id="main">${body}</main>${footer(productCount)}</body></html>`;

function home(products) {
  const [shop, budget, ...rest] = products;
  const imageKit = products.find(({ slug }) => slug === 'product-image-batch-kit');
  const available = rest.filter((product) => ['Sản phẩm có sẵn', 'Sản phẩm đang duyệt'].includes(product.group) && product.slug !== 'product-image-batch-kit');
  const concepts = rest.filter((product) => product.group === 'Concept đang phát triển');
  const related = rest.filter((product) => product.group === 'Công cụ liên quan');
  return layout("Công cụ cho shop nhỏ và người bán online", `<section class="home-intro first-sale-hero"><div class="home-hero-copy"><h1>Tính giá bán đúng mục tiêu. Chuẩn bị ảnh nhanh.</h1><div class="intro-content"><p class="lede">Công cụ tải về cho shop nhỏ và người bán độc lập. Thử bản Lite trước, rồi chọn Pro khi cần xử lý nhiều dữ liệu.</p><div class="home-actions"><a class="button button-light" href="${href(shop.slug)}#download">Thử Shop Profit Lite miễn phí</a><a class="text-link" href="${href(imageKit.slug)}#download">Thử Image Batch Lite · Trả tùy ý</a><a class="text-link" href="#products">Khám phá sản phẩm</a></div><p class="creator-link"><a class="text-link" href="/napper-chill/" hreflang="vi">Napper Chill (VI)</a></p></div></div><figure class="home-hero-proof"><div class="hero-result"><strong>$14.27</strong><span>Giá bán tối thiểu<br>Mục tiêu 15% · giảm tối đa 42.9%</span></div>${img('shop-profit-lite-release-110.png',"Bảng Excel Lite thực tế, dữ liệu mẫu USD với mục tiêu biên 15%.",'hero-image')}<figcaption>Bảng Excel Lite thực tế, dữ liệu mẫu USD với mục tiêu biên 15%.</figcaption></figure></section>
  <section class="featured" id="products" aria-labelledby="featured-title"><h2 class="visually-hidden" id="featured-title">Sản phẩm</h2>
    <article class="feature-shop"><div class="feature-copy"><h3><a href="${href(shop.slug)}">Shop Profit Calculator</a></h3><div class="feature-meta">${badge(shop.stage)}<span>Số liệu mẫu từ bảng tính</span></div><p>${esc(shop.summary)}</p><div class="home-feature-actions"><a class="button button-light" href="${href(shop.slug)}#download">Thử Shop Profit Lite miễn phí</a><a class="text-link" href="${href(shop.slug)}#demo">Thử với số liệu mẫu</a></div></div><div class="feature-visual">${img('shop-profit-pro-dashboard-110.png',shop.showcaseMedia.images.find(entry=>entry.file==='shop-profit-pro-dashboard-110.png').alt,'hero-image')}<p class="image-caption">${esc(shop.showcaseMedia.images.find(entry=>entry.file==='shop-profit-pro-dashboard-110.png').alt)}</p></div></article>
    <article class="feature-budget"><div class="budget-heading"><h3><a href="${href(budget.slug)}">${esc(budget.name)}</a></h3><div class="feature-meta">${badge(budget.stage)}</div><p>${esc(budget.summary)}</p><a class="text-link" href="${href(budget.slug)}#walkthrough">Xem quy trình lập ngân sách</a></div><div class="budget-strip">${['budget-start-here.png','budget-transactions.png','budget-dashboard.png'].map((file,index)=>`<a class="budget-thumb" href="${href(budget.slug)}#step-${index+1}"><span>0${index+1}</span><img src="/media/${file}" alt="" width="${dimensions[file][0]}" height="${dimensions[file][1]}" loading="lazy"><small>${['Start Here','Transactions','Dashboard'][index]}</small></a>`).join('')}</div></article>
    ${imageKit || available.length ? `<div class="catalog-list">${imageKit ? card(imageKit) : ''}${available.map(card).join('')}</div>` : ''}
  </section>
  <section class="concept-section" id="concepts"><div class="section-heading"><h2>Ý tưởng và concept</h2><span>${concepts.length} ý tưởng đang phát triển</span></div><div class="catalog-list">${concepts.map(card).join('')}</div></section>
  <section class="related-section" id="related"><div class="section-heading"><h2>Công cụ liên quan</h2><span>Chạy trên máy cá nhân</span></div><div class="related-feature"><div><h3><a href="${href(related[0].slug)}">ReelDay Studio</a></h3><div class="feature-meta">${badge(related[0].stage)}<span>Video studio</span></div><p>${esc(related[0].summary)} Sơ đồ bên cạnh minh họa luồng sử dụng.</p><a class="text-link" href="${href(related[0].slug)}">Xem quy trình dựng video</a></div><div class="reelday-flow" aria-label="Luồng ReelDay minh họa"><p>Luồng minh họa</p><ol><li><strong>Tạo tác vụ</strong><span>Nhập chủ đề</span></li><li><strong>Dựng video</strong><span>Theo dõi tiến trình</span></li><li><strong>Nhận MP4</strong><span>Xem và duyệt</span></li></ol></div></div></section>`, '', products.length, "Tính biên lợi nhuận, chuẩn bị ảnh sản phẩm và tạo prompt đăng bán bằng công cụ tải về. Thử Lite trước khi chọn Pro.");
}

function demoForm() {
  const groups = [
    { legend:'Giá và đơn hàng', inputs:[['units','Số đơn vị','10','1'],['listPrice','Giá niêm yết mỗi đơn vị ($)','25','0.01'],['discountRate','Giảm giá (%)','0','0.1']] },
    { legend:'Chi phí theo đơn vị', inputs:[['unitCost','Chi phí mỗi đơn vị ($)','8','0.01'],['feeRate','Phí sàn (%)','10','0.1']] },
    { legend:'Chi phí cho cả lô', inputs:[['fixedFee','Phí cố định ($)','2','0.01'],['shipping','Vận chuyển (tổng cho lô, $)','5','0.01'],['refunds','Hoàn tiền ($)','0','0.01'],['adSpend','Quảng cáo ($)','20','0.01']] },
  ];
  const field = ([name,label,value,step])=>`<div class="field"><label for="${name}">${label}</label><div class="input-wrap"><input type="number" id="${name}" name="${name}" value="${value}" min="0" step="${step}" aria-describedby="${name}-error" ${name.includes('Rate')?'max="100"':''} required>${name.includes('Rate')?'<span>%</span>':''}</div><span class="field-error" id="${name}-error"></span></div>`;
  return `<section class="demo-panel" id="demo" aria-labelledby="demo-title"><div class="demo-heading"><h2 id="demo-title">Thay số để xem lợi nhuận</h2><button class="button button-outline" type="button" id="reset-demo">Đặt lại mẫu</button></div><p class="demo-intro">Số liệu chỉ nằm trong trang này. Vận chuyển là tổng khoản của cả lô, không phải chi phí cho từng đơn vị. Công thức trừ phí sàn, giá vốn và các khoản chi đã nhập.</p><div class="demo-workspace"><form id="profit-form" novalidate>${groups.map(({legend,inputs})=>`<fieldset class="field-group"><legend>${legend}</legend><div class="field-grid">${inputs.map(field).join('')}</div><p class="group-result" aria-hidden="true"></p></fieldset>`).join('')}</form><div class="results" aria-live="polite" aria-atomic="true"><div><span>Lợi nhuận sau chi phí</span><strong id="profit-result">$118.00</strong></div><div><span>Biên lợi nhuận</span><strong id="margin-result">47.2%</strong><small id="margin-explanation"></small></div><div><span>Điểm hòa vốn</span><strong id="break-even-result">2 đơn vị</strong><small id="break-even-explanation"></small></div></div></div><p class="formula-note">Theo công thức bảng tính: lợi nhuận = doanh thu sau giảm giá − phí biến đổi − chi phí đơn vị − phí cố định − vận chuyển − hoàn tiền − quảng cáo.</p><p class="form-status" id="form-status" role="status"></p></section>`;
}

function showcaseMediaSection(product) {
  const media = product.showcaseMedia;
  if (!media || (!media.video && !(media.images || []).length)) return '';
  const images = (media.images || []).map(({ file, alt }) => `<figure class="showcase-media-image">${img(file, alt)}<figcaption>${esc(product.marketingCover ? alt : product.name)}</figcaption></figure>`).join('');
  const video = media.video ? `<figure class="showcase-media-video"><video controls playsinline preload="metadata" poster="/media/${encodeURIComponent(media.poster)}" aria-label="Video thao tác: ${esc(product.name)}"><source src="/media/${encodeURIComponent(media.video)}" type="video/mp4">Trình duyệt của bạn không phát được video này.</video><figcaption>${esc(media.caption)}</figcaption></figure>` : '';
  const heading = media.video ? 'Ảnh và video' : 'Ảnh sản phẩm';
  const subheading = media.label || (media.video ? 'Video thao tác' : 'Ảnh candidate');
  return `<section class="showcase-media" id="showcase-media" aria-labelledby="showcase-media-title"><div class="section-heading"><h2 id="showcase-media-title">${heading}</h2><span>${subheading}</span></div><div class="showcase-media-grid${media.video ? '' : ' showcase-media-grid-images-only'}">${video}<div class="showcase-media-images">${images}</div></div></section>`;
}

const priorityPurchaseSpecs = {
  "shop-profit-calculator": {
    "lite": "https://hipe-studio.itch.io/shop-profit-calculator-lite",
    "pro": "https://hipe-studio.itch.io/shop-profit-calculator-pro",
    "image": "shop-profit-lite-release-110.png",
    "note": "Excel · tự nhập dữ liệu phí và chi phí; không tự tính thuế."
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
  const actions=`<section class="priority-actions" id="download" aria-label="Chọn bản tải"><p class="purchase-note">${esc(spec.note)}</p><div class="priority-main"><div class="primary-store">${storeButton(product,lite)}</div><div class="secondary-store">${storeButton(product,pro)}</div></div><details class="other-stores"><summary>Các cửa hàng khác</summary><div class="other-store-links">${other.map(link=>storeButton(product,link)).join(' ')}</div></details></section>`;
  return {actions, proof: `<figure class="purchase-proof"><p class="proof-kicker">Bằng chứng từ bản Lite</p>${img(proof.file,proof.alt,'hero-image')}<figcaption>${esc(proof.alt)}</figcaption></figure>`};
}

function productPage(product, productCount = 12) {
  let content = '';
  if (product.demoKind === 'shop-profit') content = demoForm();
  else if (product.slug === 'irregular-income-budget-2027') content = `<section class="walkthrough" id="walkthrough"><div class="section-heading"><h2>Ba bước đọc bản duyệt RC5</h2><span>Start Here → Dashboard</span></div>${product.media.map((file,index)=>{const names=['Start Here','Transactions','Dashboard'];const notes=['Thiết lập kỳ ngân sách, nguồn thu và khoản dự phòng mục tiêu. Mẫu kiểm tra khoản còn lại sau cam kết là $800 trong tháng 1 và $625 trong tháng 2 sau một tháng không có khoản thu (ô January G và February G).','Ghi các khoản thu chi theo ngày để số dư luôn có ngữ cảnh. Sáu giao dịch mẫu gồm khoản thu $2,000, chi thiết yếu $900, chi linh hoạt $300 và các khoản chuyển dự phòng.','Đọc khoản có thể dùng sau cam kết và thời gian dự phòng. Bảng mẫu hiển thị $625 có thể dùng, $250 quỹ dự phòng và 0.6 tháng dự phòng.'];const alts=['Start Here RC5 hướng dẫn nhập kỳ và mục tiêu; kiểm tra mẫu January G $800, February G $625.','Transactions RC5 với sáu giao dịch mẫu tháng 1–2/2027, gồm khoản thu, chi thiết yếu, chi linh hoạt và chuyển quỹ dự phòng.','Dashboard RC5: safe-to-spend $625, reserve buffer $250, runway 0.6 tháng và biểu đồ dòng tiền mẫu.'];return `<article class="walk-step" id="step-${index+1}"><div class="step-copy"><span class="step-num">0${index+1}</span><h3>${names[index]}</h3><p>${notes[index]}</p>${index===2?'<dl class="budget-metrics"><div><dt>Có thể dùng</dt><dd>$625</dd></div><div><dt>Quỹ dự phòng</dt><dd>$250</dd></div><div><dt>Thời gian dự phòng</dt><dd>0.6 tháng</dd></div></dl><p class="metric-note"><strong>safe-to-spend</strong> là khoản có thể dùng sau các cam kết; <strong>reserve runway</strong> cho biết quỹ dự phòng còn đủ bao lâu theo mức chi mẫu.</p>':''}</div><figure><div class="mobile-crop budget-crop budget-crop-${index+1}" aria-hidden="true"><img src="/media/${file}" alt="" width="${dimensions[file][0]}" height="${dimensions[file][1]}"></div>${img(file,alts[index])}<figcaption>Hipe Studio RC5 · ảnh chụp từ Excel · dữ liệu mẫu. Mở ảnh đầy đủ trong tab mới.</figcaption></figure></article>`}).join('')}</section>`;
  else if (product.slug === 'product-image-batch-kit' && !product.listingOnly && !product.verifiedRelease) content = `<section class="image-kit-preview" id="input-example" aria-labelledby="image-kit-title"><div class="image-kit-intro"><h2 id="image-kit-title">Xem quy trình xử lý ảnh</h2><p>Minh họa giao diện</p></div><div class="image-kit-workspace"><div class="image-kit-head"><strong>Product Image Batch Kit</strong><span>Lite</span></div><div class="image-kit-grid"><div class="image-kit-panel"><h3>Chọn thư mục và kích thước</h3><div class="image-kit-line"><span>Thư mục ảnh gốc</span><b aria-hidden="true"></b></div><div class="image-kit-line"><span>Thư mục đầu ra</span><b aria-hidden="true"></b></div><div class="image-kit-size"><span>1600 × 1600 px</span><span>JPEG · PNG · WebP</span></div></div><div class="image-kit-panel image-kit-preview-panel"><h3>Xem trước rồi chạy</h3><p>Ảnh gốc được giữ nguyên; xem tên và trạng thái từng tệp trước khi tạo bản sao.</p></div></div><div class="image-kit-editions"><p>Lite · chọn thư mục đầu vào/đầu ra và preview tên file</p></div></div></section>`;
  else if (product.slug === 'reelday-studio') content = `<section class="reelday-detail" id="reelday-flow"><h2>Quy trình minh họa</h2><div class="reelday-flow"><ol><li><strong>Tạo tác vụ</strong><span>Nhập chủ đề</span></li><li><strong>Dựng video</strong><span>Theo dõi tiến trình</span></li><li><strong>Nhận MP4</strong><span>Xem và duyệt</span></li></ol></div><p>Đây là sơ đồ minh họa luồng làm việc, không phải ảnh giao diện.</p></section>`;
  else if (product.media?.length) content = `<section class="single-artifact">${img(product.media[0],product.media[0].startsWith('reelday')?'Ảnh review ReelDay audition v7':'Ảnh Excel Shop Profit')}<p class="image-caption">${product.media[0].startsWith('reelday')?'Bản thử nghiệm v7 · chỉ dùng để duyệt · quyền phân phối đang chờ':'Ảnh gốc đã chọn cho bản duyệt'}</p></section>`;
  if (product.slug === 'commerce-outline-icons') content += `<section class="icon-showcase" id="example"><h2>${esc(product.demoTitle)}</h2><div class="icon-samples">${iconSamples.map(({name,svg}) => `<figure>${svg}<figcaption translate="no">${esc(name)}</figcaption></figure>`).join('')}</div></section>`;
  if (product.table) content += csvDemo(product);
  if (product.slug === 'product-listing-ai-playbook') content += playbookDemo();
  if (product.example && !['product-listing-ai-playbook','commerce-outline-icons'].includes(product.slug)) content += `<section class="concept-demo" id="example"><h2>${esc(product.demoTitle)}</h2><p>${product.stage === 'Concept' ? 'Minh họa giả lập' : 'Luồng mẫu'}</p><ol>${product.example.map((item)=>`<li>${esc(item)}</li>`).join('')}</ol></section>`;
  content += showcaseMediaSection(product);
  const isConcept = product.group === 'Concept đang phát triển';
  const backHref = isConcept ? '/#concepts' : product.group === 'Công cụ liên quan' ? '/#related' : '/#products';
  const backLabel = isConcept ? '← Về danh mục concept' : product.group === 'Công cụ liên quan' ? '← Về công cụ liên quan' : '← Về danh mục sản phẩm';
  const finalHref = isConcept ? '/#products' : '/#concepts';
  const finalLabel = isConcept ? 'Xem sản phẩm đang duyệt' : 'Mở một concept';
  const buyLink = (product.storeLinks || []).map(link=>storeButton(product,link)).join(' ');
  const purchase = priorityPurchase(product);
  const demoLink = product.verifiedRelease && product.slug === 'product-image-batch-kit' ? '<a class="button button-light" href="#showcase-media">Xem ảnh kết quả</a>' : product.demoKind==='shop-profit'?'<a class="button button-light" href="#demo">Thử với số liệu mẫu</a>':product.slug==='irregular-income-budget-2027'?'<a class="button button-light" href="#walkthrough">Xem quy trình lập ngân sách</a>':product.cta?`<a class="button button-light" href="#${product.slug === 'product-image-batch-kit' ? 'input-example' : product.slug === 'reelday-studio' ? 'reelday-flow' : 'example'}">${esc(product.cta)}</a>`:'';
  const headerCopy=`<h1>${esc(product.headline || product.name)}</h1><div class="feature-meta">${badge(product.stage)}${isConcept ? '' : `<span>${esc(product.group)}</span>`}</div><p class="lede">${esc(product.summary)}</p>`;
  const bodyCopy=product.body?.trim()?`<p class="product-body">${esc(product.body)}</p>`:'';
  const intro=purchase?`<section class="product-intro priority-intro"><div class="purchase-copy">${headerCopy}${purchase.actions}</div>${purchase.proof}<div class="purchase-details">${bodyCopy}${demoLink.replace('class="button button-light"','class="text-link"')}</div></section>`:`<section class="product-intro">${headerCopy}${bodyCopy}${buyLink}${demoLink}</section>`;
  return layout(product.seoTitle || product.name, `<div class="product-page"><a class="back-link" href="${backHref}">${backLabel}</a>${intro}${content}<nav class="product-pagination" aria-label="Điều hướng sản phẩm"><a href="/">← Trang chủ</a><a href="${finalHref}">${finalLabel}</a></nav></div>`, '', productCount, product.metaDescription || product.summary);
}

export function renderHome(products, locale = 'en', origin) { return localizePage(home(products.map(resolveTableSnapRelease)), locale, '/', origin); }
export function renderProduct(product, locale = 'en', origin, productCount = 12) { return product ? localizePage(productPage(resolveTableSnapRelease(product), productCount), locale, href(product.slug), origin) : renderNotFound(locale, origin); }
export function renderNotFound(locale = 'en', origin) { return localizePage(layout('Không tìm thấy trang', `<section class="not-found"><h1>Trang này chưa có trong danh mục.</h1><p class="not-found-code">404 · Không tìm thấy</p><p>Địa chỉ có thể đã thay đổi hoặc chưa được thêm vào bản duyệt.</p><a class="button button-light" href="/">Về trang chủ Hipe Studio</a></section>`), locale, '/', origin, false); }

