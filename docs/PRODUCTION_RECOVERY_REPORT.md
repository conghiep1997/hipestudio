# Khôi phục production · 20/12/2026

**SOURCE_UNRECOVERABLE trong các nguồn đã kiểm.** Local `master`, `origin/master` và GitHub master cùng ở `608fbc0717bdc657a1f7b60c2617920d7a0adc73`. Ref SEO hiện có là `0b0bf74`. Git object, refs, tags, reflog và `git fsck --full --no-reflogs --unreachable` không cung cấp SHA production. Bản lưu baseline cục bộ là site Git, không có landing ProNapper. Hai đường dẫn ổ D cũ trong hồ sơ không tồn tại. Lượt trước GitHub trả 404 và fetch SHA báo `not our ref`. Dừng truy tìm cùng SHA cho đến khi có repo, ref hoặc snapshot mới.

## Pages

- Project **hipe-studio**, Git integration `conghiep1997/hipestudio`, production branch `master`, cấu hình build hiện tại `npm run build` → `dist`. Production Variables and secrets không thấy `SITE_URL`. Wrangler local khai báo static assets `./dist`. Cấu hình project và metadata upload được xem riêng.
- Deployment live `fd8dfefa-06ae-4d0e-8568-b96abcb50761`, trạng thái success, 19/12/2026 18:05 ICT, metadata SHA `d624ed4118d95c37ee48d5d72be19cbe2af01d17`, nhãn “ProNapper.Lab landing on production base d624ed4”. Log chỉ có dòng deploy thành công, không có transcript clone/build hay thời lượng build. Tab Assets uploaded có 165 tệp. Các dấu hiệu phù hợp với artifact dựng trước gắn metadata commit. SHA trên dashboard chưa đủ để xác định Git tree. [Deployment công khai](https://fd8dfefa.hipe-studio.pages.dev/).

## Đối chiếu artifact

| Hạng mục | Kết quả |
|---|---|
| Sitemap | Cùng 130 path, gồm 10 homepage và 120 trang sản phẩm, 130/130 live trả 200. Ngôn ngữ HTML và bộ ID trong vùng main khớp cả 130 route. |
| Nội dung | 41/130 route khác văn bản body sau chuẩn hóa, gồm 10 homepage, Budget EN và 30 trang bản địa hóa của Product Image Batch Kit, Product Listing AI Playbook, Indie Launch Directory. Có 30/130 trang khác tập link ngoài, thuộc ba nhóm sau. Live có nhãn/CTA Lite, Git ghi trạng thái đang xác minh và bỏ CTA. Cần chủ dự án chọn bản nội dung và CTA cho ba nhóm trước release. |
| Media | Năm tệp catalog được tham chiếu đều trả 200 và khớp SHA-256 với build. Logo, ảnh Shop Profit và ba ảnh Budget. Không thấy video Budget/ReelDay trong manifest public. Giữ sáu mục private. |
| Ngoài sitemap | `/pronapper/` đang public, thiếu trong Git. Assets uploaded liệt kê đúng `index.html`, `style.css`, `avatar.png`, `banner.png`. Bốn phản hồi tại apex và alias deployment trùng byte trước khi sửa. Đã đưa đủ bốn tệp vào source candidate. Canonical và URL ảnh OG đổi host, CSS và ảnh giữ nguyên byte. Hai ảnh tải được trong iab. |
| Chức năng | So tập ID xác nhận vị trí các demo vẫn có trong output. CI chạy logic calculator/CSV/prompt local. Chưa kiểm tay toàn bộ tương tác live trên 10 locale. |
| Rollback | Bản hiện tại success và đang Active. Một deployment production lịch sử khác `d03fc112-822b-438a-952d-f8caa5806fdb` hiển thị mục **Rollback to this deployment**. Quy trình và giới hạn nằm trong [Release Review](RELEASE_READINESS.md). |

Baseline thay thế đề xuất là Git `608fbc0` + diff đã kiểm, gồm landing khôi phục từ artifact và quyết định nội dung/CTA được ghi nhận. Không suy diễn phần còn thiếu của d624ed4. Giữ deployment hiện tại làm mốc rollback và dùng Git preview trước khi cập nhật production.

## Kiểm lại tại lượt bàn giao

Fetch thành công. Local và remote master cùng ở `608fbc0717bdc657a1f7b60c2617920d7a0adc73`. HEAD và nhánh review remote cùng ở `d8da06d6482d9d352b0527c3b6011223a249b815`, trước diff local mới. Ba commit hiện có lần lượt sửa CI, SEO/landing và tích hợp Validator. Đã kiểm lại refs/reflog, `git cat-file` không tìm được object d624ed4 và fsck không tìm được object thất lạc. Mốc Git review là baseline có thể dựng lại. Bản ứng viên hiện cần thêm diff nhãn Budget và workflow trước khi có SHA mới.

iAb lỗi khởi động sandbox Windows hai lần, gồm lần sau reset. Các quan sát Pages, quyền rollback, inventory và so sánh production ở trên là bằng chứng 20/12 đã lưu từ lượt trước. Kiểm lại deployment active, cấu hình branch/biến và các deployment rollback trong iab trước khi duyệt preview hoặc production. Đối chiếu quyền phân phối và package của ba CTA Lite khác live. Giữ fd8dfefa làm mốc rollback dự kiến nếu dashboard xác nhận vẫn hoạt động tại lúc release.
