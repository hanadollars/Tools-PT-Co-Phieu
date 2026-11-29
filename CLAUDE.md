# Hanadola Stock Analyzer – hướng dẫn cho Claude Code

Website tĩnh (HTML/CSS/JS thuần, không build) phân tích báo cáo tài chính cổ phiếu Việt Nam của Hanadola Media & Technology. Deploy tự động lên Vercel mỗi khi push lên nhánh `main` của repo GitHub `hanadollars/Tools-PT-Co-Phieu`.

## Cấu trúc
- `index.html` – khung trang, 6 view theo hash: `#trang-chu`, `#demo`, `#phan-tich`, `#ke-hoach`, `#kien-thuc`, `#quan-tri`
- `assets/css/style.css` – giao diện chung + khối trang chủ phong cách điện ảnh (tiền tố `.hx-`)
- `assets/js/config.js` – email, Zalo, `adminHash`, `secret` (không đổi `secret` nếu không được yêu cầu, vì sẽ vô hiệu mọi mã kích hoạt đã cấp)
- `assets/js/data.js` – danh mục mã cổ phiếu, sàn, công ty chứng khoán
- `assets/js/app.js` – phân tích (`analyze`), báo cáo (`reportHTML`), đọc file BCTC (`readFile`, `extract`, `mergeInto`), kế hoạch đầu tư (`renderPlan`), đăng ký/đăng nhập mã kích hoạt, quản trị, trang chủ (`renderHome`), điều hướng (`route`)
- `vercel.json` – header bảo mật, cache
- `favicon.svg`, `robots.txt`, `README.md` – tài nguyên tĩnh và giới thiệu dự án

## Quy tắc
- Giao diện và nội dung bằng tiếng Việt.
- Giữ web tĩnh: không thêm framework hay bước build trừ khi được yêu cầu. Thư viện ngoài chỉ nạp từ CDN (jsdelivr/cdnjs).
- Dữ liệu từ file người dùng tải lên luôn escape trước khi chèn HTML (dùng hàm `esc`).
- Sau khi sửa: chạy `node --check assets/js/app.js`, mở thử `index.html` nếu có thể, rồi commit với thông điệp tiếng Việt ngắn gọn và `git push` để Vercel cập nhật.
- Không commit thông tin bí mật ngoài những gì đã có trong `config.js`.
- Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư – giữ dòng miễn trừ này.
