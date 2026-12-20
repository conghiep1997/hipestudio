# Migration SEO · 20/12/2026

| Điểm kiểm | Production | Build ứng viên |
|---|---|---|
| Canonical | 130/130 trang sitemap + ProNapper vẫn dùng www.hipestudio.abrdns.com | 130/130 trang có đúng một canonical HTTPS apex, cộng canonical riêng của ProNapper |
| Sitemap | 130 URL trên host cũ | 130 URL HTTPS apex, cùng path, ProNapper giữ ngoài sitemap như live, Validator ngoài sitemap |
| Hreflang | Site có 10 locale | 10 locale + x-default cùng origin và đối ứng trong HTML/XML, ID và locale không mất |
| Social và structured data | Landing có OG image trên host cũ | OG/Twitter/JSON-LD của 130 trang đồng bộ. Landing đổi OG image sang apex. Thử đổi EN → VI trong iab, canonical, OG URL và locale JSON-LD cùng cập nhật |
| Robots | GET 200 có phần nội dung từ lớp Cloudflare, phép lọc không thấy Sitemap | Build có Sitemap apex. Kiểm lại status và chỉ thị hiệu lực từ xa sau deploy |
| Feed, manifest, share | Không thấy output RSS/web manifest hoặc endpoint share riêng trong các route kiểm kê | Không có feed/manifest/share route riêng. Link ngoài và link nội bộ tương đối giữ theo nguồn ứng viên |

Mặc định `SITE_URL=https://hipestudio.xyz`. Build từ chối hai hostname legacy, kể cả trailing dot. Kiểm thử origin local override build/output/HTTP đạt. Guard kiểm đúng một canonical cho mỗi route và kiểm landing riêng. Không thấy chuỗi abrdns trong HTML, XML hay TXT sinh ra. Tên host cũ còn ở denylist trong module JS, tài liệu và cấu hình redirect. Các tệp xác minh Google có sẵn tiếp tục được copy.

## 16 biến thể HTTP

Mỗi dòng đã đo cả `/` và `/vi/products/shop-profit-calculator/?release_check=1`. Tất cả kết thúc HTTP 200 tại apex HTTPS, chính xác path/query, TLS verify=0, không vòng lặp.

| Host | HTTP → HTTPS apex | HTTPS → HTTPS apex |
|---|---|---|
| hipestudio.xyz | 1 × 301 | 0 redirect |
| www.hipestudio.xyz | 1 × 301 | 1 × 301 |
| hipestudio.abrdns.com | 3 × 301, qua HTTPS legacy apex và HTTPS legacy www | 2 × 301, qua HTTPS legacy www |
| www.hipestudio.abrdns.com | 2 × 301, qua HTTPS legacy www | 1 × 301 |

Binding apex trong `hipe-studio` và legacy www trong `hipe-studio-redirect` đều Active/SSL enabled. Zone Free theo hồ sơ cùng ngày. Redirect project dùng Direct Upload, khác project Git production. Giữ nguyên hệ thống đang hoạt động. Nếu cần rút gọn chuỗi legacy, trình riêng cấu hình đầu mối legacy để chuyển thẳng apex, kèm phép thử và rollback DNS/redirect tương ứng. Chưa cần thay rule tại apex.

## Kiểm lại artifact Git

`SITE_URL` để trống khi build kiểm chứng. 130/130 sitemap URL dùng `https://hipestudio.xyz/`. `check-output` đối chiếu canonical duy nhất, OG/Twitter, JSON-LD, hreflang và x-default của 130 trang, canonical/social của ProNapper, sitemap và chỉ thị robots. `check-http` kiểm sitemap, robots và pilot noindex, nofollow. Test i18n khóa literal apex mặc định và chặn cả hai host legacy kể cả hostname có dấu chấm cuối. URL HTTP/Location tại bảng trên là số đo lưu từ lượt trước. iAb hiện lỗi khởi động, nên cổng xác nhận wire và artifact trên Cloudflare vẫn mở.
