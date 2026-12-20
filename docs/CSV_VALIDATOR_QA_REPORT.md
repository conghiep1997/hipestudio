# CSV Validator · QA vòng pilot · 20/12/2026

Route cục bộ `/vi/tools/csv-validator/`. Giữ bốn tệp tích hợp Hipe Studio. SHA-256 từng tệp khớp artifact Sprint 02 Creator Ops. Hai phần tích hợp ban đầu trong build và HTTP smoke chép/kiểm bốn tệp. Không thêm server, API, analytics hay tài khoản. Noindex/nofollow, không sitemap, không navigation công khai. Noindex không kiểm soát ai có thể mở URL khi đã deploy.

| Ca | Kết quả |
|---|---|
| Desktop iab, bàn phím | Enter trên nút mẫu cho 3 tệp, 3 dòng hợp lệ, 3 vấn đề, 87.000 đ. Focus chuyển tới tiêu đề Kết quả kiểm tra. |
| 360 px và 390 px | Kết quả đọc được; document scrollWidth 345/375 px, vùng bảng nằm trong viewport. Viewport đã trả mặc định. |
| File picker nhiều tệp | BOM + field có quote và dấu phẩy → 1 dòng, 12.000 đ. Một lần click input trực tiếp hết thời gian chờ sự kiện; chọn qua nút hiển thị hoạt động. |
| CSV lỗi và biên | Batch 4 tệp gồm BOM, quote lỗi, 1.048.576 byte và 1.048.577 byte → 2 dòng hợp lệ, 2 vấn đề, 12.010 đ. Đúng thông báo lỗi dấu ngoặc và vượt 1 MiB. |
| Quá số lượng | 11 tệp → “Chọn từ 1 đến 10 tệp CSV.” và ẩn kết quả cũ. |
| Node | 6/6 test artifact Creator Ops. Bốn tệp Hipe Studio trùng byte, HTTP smoke trả đúng kiểu phản hồi. |
| Network | **BLOCKED.** Iab hiện có console log và page assets, không có Network log với request/body sau khi xóa log. |
| Điện thoại thật và touch | **BLOCKED.** Chưa có phiên trên điện thoại để xác minh touch, picker và scroll thật. |

`app.js` đọc File.arrayBuffer, xử lý bằng validator trong trình duyệt, đổ tên/giá trị bằng textContent và chặn submit. CSP có `default-src 'none'`, `connect-src 'none'`, `form-action 'none'`; chỉ script/style cùng origin. Đây là bằng chứng từ mã và cấu hình. Tại preview được duyệt, mở Network, tải xong, xóa log, chạy mẫu và các tệp giả có tên/nội dung nhận diện. Đối chiếu request headers, query, body và destination trước khi kết luận về lưu lượng. Kiểm thêm touch và file picker trên điện thoại thật. Production hiện trả 404 ở route pilot.

## Kiểm lại mã nguồn và tích hợp

Bốn SHA-256 trùng byte với `creator-ops/docs/production/revenue-sprint-02/tool`. Suite gốc **6/6**, gồm oracle 3 tệp, 3 dòng hợp lệ, 3 vấn đề, 87.000 VNĐ, BOM/CRLF, UTF-8 sai, quote lỗi, thiếu/thừa cột, vượt byte, số lớn và adapter bàn phím/kết quả. HTTP localhost tự động đạt cho route và ba asset, pilot ngoài sitemap và meta noindex, nofollow. Suite **47/47** của showcase cũng đạt.

Desktop iab, 360/390 px và picker ở bảng trên là bằng chứng lịch sử cho artifact tích hợp cùng bốn tệp. Lượt này iab không khởi động nên chưa chạy lại giao diện. Điện thoại thật và traffic preview đầy đủ vẫn **BLOCKED**, kể cả kiểm script Cloudflare chèn tại edge. Dùng tệp giả có marker, kiểm URL, request body, headers và telemetry theo hồ sơ privacy của Creator Ops trên đúng deployment trước khi mở pilot.
