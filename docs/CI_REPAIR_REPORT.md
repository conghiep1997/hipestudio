# Sửa kiểm tra catalog · 20/12/2026

Bản sạch xuất bằng `git archive HEAD` chạy `npm run verify:ci` và dừng ở 42/46. Cây làm việc lúc nhận đã có diff sửa đủ bốn ca, được rà theo fixture và kiểm lại nguyên vẹn. Hai commit `8f2b263` và `8208c5f` đã cập nhật trạng thái và bản dịch nhưng các assertion cũ vẫn dùng nhãn trước đó.

| Test và file | Mong đợi cũ → kết quả fixture | Phạm vi và sửa | Regression |
|---|---|---|---|
| `source catalog has eighteen records and the public catalog has twelve reviewed routes` · `tests/catalog.test.mjs` | Nhãn Lite cũ và nhãn RC5/ReelDay rút gọn → nhãn có điều kiện giao Lite, tình trạng video và media | Cập nhật kỳ vọng 4 điểm; giữ kiểm 18 mục, 12 public, slug độc nhất và 6 private | PASS |
| `Lite delivery review pages have no external store links` · `tests/catalog.test.mjs` | Assertion nhãn cũ chặn kiểm CTA ngay ở Shop Profit → cả 4 mục có nhãn giao Lite/media mới | Dùng nhãn hiện hành và giữ kiểm danh sách CTA trống cho đủ 4 sản phẩm | PASS |
| `reviewed catalog matches the available local product artifacts` · `tests/catalog.test.mjs` | Indie dùng nhãn cũ → nhãn giao Lite/media mới | Sửa riêng kỳ vọng nhãn; giữ kiểm mẫu dữ liệu Indie và các bằng chứng sản phẩm còn lại | PASS |
| `review badges have complete localized status without version identifiers` · `tests/ten-locales.test.mjs` | Hai nhãn dịch trước khi cập nhật → sáu SKU có trạng thái phát hành/thao tác cụ thể | Tìm theo slug, neo trạng thái nguồn và kiểm nhãn ở cả 10 locale. Ca riêng vẫn kiểm ẩn mã phiên bản | PASS |

Catalog JSON, template catalog, visibility và manifest giữ theo Git master. Output xác nhận 5 media đúng hash, media private và 6 slug private đều trả 404 ở các locale. Các gói còn thiếu media giữ nhãn tương ứng. Xem [Production Recovery](PRODUCTION_RECOVERY_REPORT.md) về khác biệt giữa chính sách CTA hiện tại của Git và nội dung live.

Node 26.15.1, npm 12.2.3. Không có dependencies hoặc lockfile trong package. CI ứng viên **47/47**, build, output và HTTP smoke đạt. Một ca mới chặn hostname legacy trong `SITE_URL`. Không có skip, không xóa ca kiểm thử. Node 26 dùng để xác minh local, bản Node của Cloudflare cần đọc từ build log preview thực tế.

## Kết quả chạy lại trên baseline và ứng viên

- Archive sạch của `origin/master` 608fbc0 tái hiện đúng bốn lỗi ở bảng trên, **42/46**, exit 1 trước build. Nhãn và bản dịch đã thay đổi trong fixture và dictionary theo hai commit nguồn. Sửa assertion ở 424ad00 khớp trạng thái có căn cứ và tiếp tục kiểm CTA, visibility, media và các locale. 8 ca oracle tính toán vẫn đạt.
- Rà HTML Budget phát hiện bộ ẩn RC làm lộ dấu gạch ở DE và khoảng trắng đầu ở KO, zh-CN, HI. Sửa bốn bản dịch của đúng nhãn tại nguồn. Ca regression vẫn đối chiếu chuỗi nguyên văn ở 10 locale, giữ điều kiện thiếu video và giữ kiểm ẩn mã phiên bản.
- Ứng viên gồm d8da06d và diff local. `npm test` **47/47**, `npm run build`, `npm run verify:ci` và `git diff --check` đều đạt. Hai lần build liên tiếp cho **170 tệp trùng SHA-256 từng tệp**, Node 26.15.1 và npm 12.2.3. Bộ Validator Creator Ops **6/6** chạy riêng.
- Chuẩn bị `.github/workflows/verify.yml` cho push vào nhánh codex/hipe-studio-release-recovery, pull request vào master và chạy thủ công. Dùng runner Ubuntu chuẩn, Node 24, quyền đọc, 5 phút và đúng lệnh verify hiện có. Workflow đang local. Cần kiểm quota miễn phí và lấy kết quả Actions của exact SHA sau khi duyệt push. Runtime Node 24/Linux chưa được xác minh từ lượt chạy Windows.
