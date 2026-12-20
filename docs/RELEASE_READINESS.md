# Trình duyệt release Hipe Studio · 20/12/2026

**HOLD production.** Build cục bộ đạt CI, có thể trình duyệt để chuẩn bị preview. Chi mua mới 0 VNĐ.

| Việc | Status | Bằng chứng | Điểm còn mở | Quyền cần duyệt |
|---|---|---|---|---|
| Source production | BLOCKED | SHA d624ed4 hiện trên Pages, Git không có object. Landing được khôi phục từ artifact | Không đối chiếu được source tree d624ed4 | Duyệt Git 608fbc0 + diff làm baseline thay thế |
| Catalog/CI | VERIFIED | 42/46 ở snapshot sạch, 47/47 ở ứng viên. 18 nguồn, 12 public, 6 private | Quyết định 3 nhóm nội dung và CTA khác live | Duyệt đúng nội dung/CTA trước production |
| Domain/TLS | VERIFIED | 16/16 tới HTTPS apex, giữ path/query, hai binding Active/SSL | Legacy còn 2–3 hop ở một số biến thể | Duyệt riêng nếu muốn rút gọn đường legacy |
| SEO | PARTIAL | 130 canonical và sitemap dùng apex ở build, landing cũng dùng apex. Live vẫn cũ | Chạy lại trên preview và sau deploy; kiểm managed robots | Duyệt preview và production |
| CSV kỹ thuật | VERIFIED | 6/6 unit artifact, iab thử mẫu/picker/biên 1 MiB và 10 tệp | QA theo đúng artifact preview | Duyệt scope route pilot. Có thể chọn release SEO riêng khi gate CSV còn mở |
| Privacy/touch | BLOCKED | CSP và luồng đọc local đã rà | Network log và điện thoại thật | Duyệt pilot khi kiểm xong |
| Rollback | PARTIAL | Deployment live success, có nút rollback trên bản production lịch sử cùng project | Xác nhận mục rollback vào đúng deployment cũ sau khi có release mới. Chưa thực thi | Quyền rollback production theo điều kiện đã duyệt |
| DNSSEC/GSC | PARTIAL | Cloudflare hiện nút Enable DNSSEC; truy vấn 1.1.1.1 không có DS. Chưa đối chiếu điều khiển Spaceship | Xác minh parent/registrar, sau đó GSC và sitemap | Duyệt riêng DS/TXT/submit |
| Production | HOLD | 170 tệp, tệp lớn nhất 5.641.347 byte. Build, output, HTTP, media và diff check đạt | Catalog, preview, cổng CSV và quyền release | Commit, push, merge và production deploy theo thứ tự |

[Báo cáo production](PRODUCTION_RECOVERY_REPORT.md) · [CI](CI_REPAIR_REPORT.md) · [SEO và domain](SEO_MIGRATION_REPORT.md) · [Validator](CSV_VALIDATOR_QA_REPORT.md).

## Diff đề nghị sau khi duyệt

Nhánh dự kiến `codex/hipe-studio-release-recovery` từ `608fbc0`. Production target là Pages `hipe-studio`, branch `master`. Preview là branch khác master ở cùng project sau khi được duyệt. Với Git integration, build từ source theo project. Dùng `npm run verify:ci` cho cổng review và build Pages `npm run build` → `dist`. Production mặc định dùng apex, không cần thêm biến nếu cấu hình vẫn như quan sát. Nếu gặp override legacy trong môi trường thực, duyệt sửa/xóa riêng. Free có giới hạn 20.000 tệp và 25 MiB/tệp, 500 build/tháng. Kích thước ứng viên nằm trong giới hạn; quota build còn lại cần kiểm trước khi kích hoạt preview. [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/).

| Commit dự kiến | Tệp |
|---|---|
| `test: align catalog assertions with review states` | `tests/catalog.test.mjs`, `tests/ten-locales.test.mjs` |
| `fix: recover ProNapper landing and migrate canonical URLs` | `src/i18n.mjs`, `src/product-page.mjs`, `tests/i18n.test.mjs`, `tests/language-switcher.test.mjs`, `scripts/preview.mjs`, phần SEO/landing trong `scripts/build.mjs`, `scripts/check-output.mjs`, `scripts/check-http.mjs`, bốn tệp `public/pronapper/` |
| `feat: include CSV validator pilot in the static build` | Bốn tệp `public/vi/tools/csv-validator/`, phần pilot trong build và các script kiểm tra trên |
| `docs: record production recovery and release gates` | `README.md` và năm báo cáo trong `docs/` |

`netlify-redirect/_redirects` xuất hiện giữa hai lần kiểm tra trạng thái Git. Diff này có sẵn trong cây làm việc khi bàn giao, không thuộc danh sách commit đề nghị. Khi được duyệt commit, stage theo hunk cho các script dùng chung, xác nhận từng snapshot xanh và xem lại cả staged lẫn untracked. Không triển khai nhánh SEO remote cũ thay ứng viên đã kiểm.

## Xác minh và rollback

1. Chốt scope, catalog/CTA và mốc rollback trước khi push preview. Nếu phát hành chung, lặp CSV QA ở preview thật. Kiểm Deployment ID, commit, log, landing/media, 130 route, hai locale đại diện EN/VI, trang private 404, sitemap, robots, metadata, demo và 16 biến thể redirect. Với preview công khai, route noindex vẫn truy cập được qua URL, nên chỉ dùng dữ liệu giả.
2. Sau khi production được duyệt, xác nhận Pages đang chạy đúng SHA mới rồi lặp các phép kiểm tại apex. Điều kiện rollback gồm mất route/media, draft/CTA ngoài scope, sitemap/canonical sai hoặc lỗi chính của pilot nếu phát hành chung.
3. Rollback trên Pages **hipe-studio** → Deployments → deployment **fd8dfefa-06ae-4d0e-8568-b96abcb50761** → Manage deployment → **Rollback to this deployment** → xác nhận theo quyền đã duyệt. Xác minh lại alias apex, landing, media, 16 biến thể và trạng thái active. Bản trở về sẽ có SEO cũ và Validator 404 như đã kiểm. Không retry build SHA không truy xuất. [Cloudflare Pages rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/).

## DNSSEC và Search Console

Chưa xác minh phiên Spaceship. Sau khi migration ổn định, đối chiếu NS và DS tại Spaceship, parent `.xyz` và Cloudflare. Sau phê duyệt, nếu hiện trạng cho phép thì bật DNSSEC tại Cloudflare, so key tag/algorithm/digest type/digest trước khi thêm DS ở Spaceship. Kiểm lại qua resolver xác thực, sau TTL phải có DS/DNSKEY phù hợp và không SERVFAIL. Nếu phải hoàn tác, gỡ DS và chờ hết TTL trước khi tắt ký ở Cloudflare. [Cloudflare DNSSEC](https://developers.cloudflare.com/dns/dnssec/).

Trong Search Console Free, mở Domain property `hipestudio.xyz`, xác minh bằng DNS TXT nếu được duyệt. Sau deploy, gửi `https://hipestudio.xyz/sitemap.xml`, dùng URL Inspection cho apex và trang sản phẩm EN/VI, theo dõi indexing và canonical Google chọn. Giữ Validator ngoài sitemap và không yêu cầu index trong pilot. [Xác minh quyền sở hữu Search Console](https://support.google.com/webmasters/answer/9008080).

Dừng tại trình duyệt release. Chưa commit, push, merge, preview từ xa, deploy, rollback hoặc sửa DNS/DNSSEC. Creator Ops chỉ đọc.

## Chốt phạm vi trình duyệt

Thu hồi giả định ở mục diff dự kiến. Ba commit mã đã có trên nhánh review remote d8da06d, master vẫn ở 608fbc0. Diff mới trong lượt này gồm bốn nhãn Budget và regression tương ứng, workflow PR/manual cùng cập nhật báo cáo. README, fallback Netlify và năm báo cáo đã có trước lượt. Fallback Netlify local chờ quyết định riêng, hiện không thuộc gói Pages đề xuất.

| Issue | Root cause | Fix | Evidence | Status | Remaining gate |
|---|---|---|---|---|---|
| SHA production | Dashboard chứa metadata của artifact, Git object vắng trong phạm vi tìm kiếm | Dựng lại từ Git và khôi phục landing từ output đã đối chiếu ở lượt trước | Fetch, reflog/fsck, kiểm output, hồ sơ 165 asset của deployment | Nguồn gốc BLOCKED, baseline thay thế READY | Xác nhận active và rollback trong Pages, duyệt parity và ba CTA Lite |
| Catalog/CI | Assertion cũ và dấu thừa khi ẩn RC ở bốn locale | Đồng bộ đúng trạng thái, chỉnh bản dịch, chuẩn bị GitHub workflow | 42/46 tái hiện, ứng viên 47/47, 170 hash trùng qua hai build | PASS local | Duyệt diff và kiểm Actions Node 24 trên exact SHA, trong quota miễn phí |
| SEO | Metadata live ghi nhận dùng host cũ | Apex mặc định, kiểm legacy và đối chiếu toàn bộ output | 130/130 URL apex, canonical/hreflang/social/robots đạt | PASS local | Preview và hậu kiểm production, robots ở edge |
| DNS, TLS và redirect | Quyền cấu hình nằm ở Cloudflare và các registrar; legacy nhiều hop | Giữ cấu hình và đo lại sau khi iab hoạt động | NS/A/AAAA/CNAME/MX/TXT/DS/CAA read-only. Hops và TLS ở hồ sơ lượt trước | PARTIAL | Dashboard, registrar, HTTP status/Location từng hop. Bảo toàn MX legacy |
| Pilot CSV | Route cần nghiệm thu từ edge và thiết bị thật | Giữ bốn tệp QA nguyên hash, chạy client-side | 6/6, HTTP localhost, oracle 3 / 3 / 3 / 87.000 VNĐ | PASS kỹ thuật local | Preview Network và điện thoại thật, duyệt mở pilot |

| Hành động | Đề xuất | Điều kiện mở |
|---|---|---|
| Git commit/push | **GO để trình duyệt diff; HOLD thực hiện** | Xác nhận tập tệp, commit/push nhánh review, kiểm Actions quota và quyền riêng nếu Pages tự tạo preview |
| Cloudflare preview | **HOLD** | Chốt SHA và scope, quyền tạo preview công khai và quota Free. Ưu tiên kiểm xem nhánh remote đã có preview trước khi kích hoạt build |
| Production | **HOLD** | CTA và parity, exact preview pass, phê duyệt production và rollback theo ID; master có thể tự deploy khi merge |
| DNS/DNSSEC | **HOLD** | iAb và registrar, xác nhận chính sách email, duyệt riêng nếu cần thay đổi. Không dùng việc thay DNSSEC làm điều kiện mặc định của pilot |
| Pilot route | **HOLD public** | Cổng kỹ thuật local đạt. Chờ Network từ edge, desktop/mobile trên preview, điện thoại thật và duyệt mở đúng bản |

Dùng fixture giả cho toàn bộ smoke. Trước chuyển production, xác nhận rollback ID đang active, scope route, quota và trigger branch. Khôi phục deployment cũ theo checklist phía trên nếu mất route/media, xuất hiện CTA ngoài scope, sai canonical hoặc pilot không đạt privacy. Chạy lại smoke ở apex sau deploy và sau rollback.

**HANDOFF Sprint 03.** Review diff mới trên d8da06d. Mở lại iAb để đối chiếu Pages và Spaceship, kiểm có sẵn preview của nhánh review, rồi duyệt exact SHA và scope trước khi tạo preview mới. Xác minh ba CTA Lite, chạy Network và picker trên điện thoại thật. Sau GO riêng cho route mới tiếp tục P01–P05. Chi phát sinh 0 VNĐ. Lượt này chưa phát hành, gửi lời mời hay tạo giao dịch.

## Phê duyệt lượt push

Chủ dự án duyệt commit và push gói review vào nhánh codex/hipe-studio-release-recovery để chạy CI và kiểm preview của đúng SHA qua iAb. Workflow kích hoạt khi push vào nhánh này. Master, production, DNS và mở pilot vẫn HOLD. Fallback Netlify giữ ở cây làm việc local.
