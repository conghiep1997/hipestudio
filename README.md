# Hipe Studio Showcase

Portfolio tĩnh với 12 trang sản phẩm public cho Hipe Studio. Fixture giữ 18 mục; sáu sản phẩm `Candidate cục bộ` và media liên quan không được xuất bản cho tới khi qua các cổng phát hành. Build chỉ cần Node.js; không cần Niche Forge hay ReelDay sau khi checkout.

## Rà soát hiện tại

Kế hoạch rà soát và index sản phẩm trong workspace Niche Forge ghi kết quả kiểm tra localhost 12 trang, lỗi theo mức ưu tiên và nguồn đối chiếu. Các vấn đề về calculator, nhãn trạng thái, form Lite mô phỏng và nội dung Indie/Icons đã được xử lý trong mã local; kiểm tra lại bản public và các nguồn marketplace là công việc riêng. Kiểm tra zoom thực 200%, screen reader và nhiều trường hợp tương tác vẫn còn mở. Chỉ kiểm tra server sau khi cải thiện và kiểm tra lại localhost; không coi trạng thái fixture là bằng chứng marketplace.

## Chạy local

```powershell
npm run build
npm run preview
```

Mở [http://127.0.0.1:4173/](http://127.0.0.1:4173/). `npm run preview` phục vụ `dist/`, mở URL sản phẩm trực tiếp và trả trang `dist/404.html` cùng HTTP 404 cho đường dẫn không tồn tại. Đổi cổng bằng biến môi trường `PORT`.

## Kiểm tra

```powershell
npm run verify:ci
```

`verify:ci` chạy bộ test, gồm 8 ca oracle; build tạo 120 route sản phẩm và 10 trang chủ theo ngôn ngữ. Kiểm tra xác nhận các ứng viên không có route public, media output chỉ gồm tệp được chọn, media bị loại trả 404, và các route, module trình duyệt, sitemap cùng trang 404 hoạt động trên server tạm. Các bước browser đã làm, ảnh trước/sau và phần chưa xác nhận được ghi trong [checklist](docs/review-checklist.md); [bảng đối chiếu nghiệm thu](docs/acceptance-audit.md) liên kết từng yêu cầu với bằng chứng.

## Production deployment

Run `npm run verify:ci` and upload the contents of `dist/` to the `hipe-studio` Cloudflare Pages project.
ClouDNS points `www` to `hipe-studio.pages.dev`. Verify HTTPS on `www.hipestudio.abrdns.com` before deploying the apex redirect.
For the Netlify apex deployment, add [the redirect rules](netlify-redirect/_redirects) at the root of the upload package.
Check that an apex product URL returns 301 with the same path and query string on the `www` host.
The Netlify fallback sends clients with a cached old `www` CNAME to the Pages hostname with a temporary redirect.
Netlify pairs the apex and `www` on its certificate. After moving `www` to Pages, Netlify reported a renewal failure.
The apex certificate currently expires March 15, 2027. Netlify support can separate the paired names for apex-only certificate provisioning.

## Languages and public URLs

English is the default at `/` and `/products/[slug]/`; Vietnamese is under `/vi/`. The local build also generates Spanish, Portuguese, French, German, Japanese, Korean, Simplified Chinese and Hindi routes. The header switcher keeps the current product. Vietnamese source copy stays in `content/fixtures/products.json` and the templates; translation modules supply the other locales, including demo labels and feedback. Product names stay the same. Local generation is not proof that every locale is published or editorially reviewed.

Builds generate canonical URLs, reciprocal hreflang links across 10 languages (with x-default), and `dist/sitemap.xml` with 211 URLs: 19 public product pages, one homepage and the /services/ page per locale, plus the Vietnamese HahaBop landing at /hahabop/. The legacy /pronapper/ and /napper-chill/ entries and their original asset URLs redirect permanently (HTTP 301) directly to their equivalent HahaBop URLs. Set `SITE_URL` to the production origin when building if it differs from `https://hipestudio.xyz`. Use the same value when running `scripts/check-output.mjs`. Neither 404 page is indexed in the sitemap.

Product `storeLinks` contain the destination URL and Vietnamese button label, with an English translation in the dictionary. Store buttons append `utm_source=hipe-showcase`, `utm_medium=web`, and the product's `utmCampaign` (or slug). The Lite email form remains a local demo.


## Demo tương tác

- `/products/table-to-csv-extension/`: chọn cột từ bảng HTML mẫu, xem và sao chép CSV. Mọi ô được đặt trong dấu ngoặc kép; ô bắt đầu bằng ký hiệu công thức (kể cả sau khoảng trắng/ký tự điều khiển) được thêm dấu nháy đơn để giảm rủi ro công thức; hành vi import của từng phiên bản Excel/Sheets chưa được xác nhận trong demo này.
- `/products/product-listing-ai-playbook/`: thay tên, thông tin, khách hàng và giọng văn để xem/sao chép prompt theo mẫu. Không gọi AI.
- Mọi trang sản phẩm có biểu mẫu Lite: kiểm tra email và xác nhận nhận tin, báo lỗi tại trường và thông báo kết quả. Đây là bản demo cục bộ, không gửi/lưu email hay tạo đăng ký thật. Nút chỉ hoạt động khi JavaScript đã khởi tạo.

Kiểm thử gồm logic CSV/prompt/validation, adapter trình duyệt với DOM giả lập và kiểm tra HTTP các module. Chưa thay thế kiểm thử bằng trình duyệt và công nghệ hỗ trợ thực tế.

## Cấu trúc nội dung

- `content/fixtures/products.json`: danh mục, trạng thái, `visibility` public/private và ví dụ concept.
- `content/media-sources.json`: nguồn, hash, phạm vi chia sẻ và cờ `publishable` rõ ràng cho từng ảnh/video.
- `content/media/`: ảnh/video đã duyệt chia sẻ, media review local-only và logo Hipe Studio do người dùng cung cấp; build chỉ chép các tệp được `src/public-catalog.mjs` chọn. Không có workbook hoặc phụ thuộc đường dẫn nguồn trong public build.
- `src/public-catalog.mjs`: default-deny sản phẩm không có `visibility: "public"`; build dừng nếu media được tham chiếu chưa có `publishable: true`.
- `src/`: template, CSS và phép tính độc lập.
- `assets/fonts/`: Be Vietnam Pro subset cho Latin và tiếng Việt, kèm SIL OFL 1.1.
- `scripts/build.mjs`: chỉ chép media có trong manifest vào `dist/`.

Thêm sản phẩm bằng slug mới trong `content/fixtures/products.json`, khai báo trạng thái và ví dụ/hành động. Khi cập nhật ảnh hoặc video, sao chép tệp được phép vào `content/media/`, ghi nguồn, hash và phạm vi chia sẻ trong `content/media-sources.json`, cập nhật kích thước ảnh trong `src/templates.mjs`, rồi chạy `npm run verify:ci`.

## Trạng thái nội dung

Shop Profit Calculator, Product Image Batch Kit, Product Listing AI Playbook và Indie Launch Directory được gắn trạng thái “Đang xác minh khả năng nhận Lite”; website không còn CTA dẫn sang gói Pro cho các SKU này. Các listing bán hàng bên ngoài chưa được sửa, và khả năng giao Lite vẫn cần xác minh. Các trang public còn lại giữ nhóm và trạng thái trong fixture. Sáu SKU bổ sung (Laser, Reseller, Home Bakery, Marketplace, Shopify và Dev Utility) vẫn là `Candidate cục bộ` và không có route/media trong build public cho tới khi quyền, tier, package buyer và review được xác nhận. Media candidate được giữ ở nguồn và manifest để duyệt nội bộ; candidate CLI được ghi rõ là output replay. Showcase không có checkout, tài khoản, telemetry hay upload. Trang /services/ chuẩn bị yêu cầu báo giá Excel/CSV ngay trong trình duyệt; khách sao chép nội dung rồi tự gửi qua Contact của cửa hàng Hipe Studio trên Payhip.

## Repo

`D:\Projects\Web\hipe-studio` · Git repo độc lập. Demo local: [http://127.0.0.1:4173/](http://127.0.0.1:4173/).

Ảnh bản build hiện tại và kết quả kiểm tra bổ sung trong [checklist](docs/review-checklist.md) và [review-final](docs/review-final/). Các tiêu chí accessibility và browser còn thiếu được ghi trong [đối chiếu nghiệm thu](docs/acceptance-audit.md); dự án chưa được xác nhận nghiệm thu toàn bộ.


## Expanded local media catalog — 15 December 2026

- Added six local candidate routes for Laser & 3D Print Quote, Reseller Profit Tax Tracker, Home Bakery Costing Tracker, Marketplace Profit Calculator, Shopify Net Profit Calculator, and Dev Local Utility Kit. The latter shows only images verified against its latest package candidate; an older video was excluded.
- Added 25 image/video assets with per-file SHA-256, source, package basis, sharing limits and role in content/media-sources.json. Captions identify the CLI output replays and the app/workbook mismatch where applicable.
- Source fixture has 18 entries, but `src/public-catalog.mjs` keeps the six local candidates out of the 12-page public catalog and excludes their assets. No product is marked DONE by the presence of media; review, rights, tier, buyer parity and publishing gates remain open for local candidates.
