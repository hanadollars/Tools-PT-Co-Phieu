# HanaDollars Stock Analyzer – hướng dẫn cho Claude Code

Frontend tĩnh (HTML/CSS/JS thuần, không build) phân tích báo cáo tài chính cổ phiếu Việt Nam của HanaDollars. Toàn bộ website khóa bằng **một mã truy cập dùng chung** (không tài khoản, không dữ liệu cá nhân): Vercel Edge Middleware (`middleware.js`) chặn mọi request chưa có cookie hợp lệ và đưa về `lock.html`; `/api/unlock` (Node) cấp cookie khi nhập đúng mã. Deploy tự động lên Vercel mỗi khi push lên nhánh `main` của repo GitHub `hanadollars/Tools-PT-Co-Phieu`.

## Cấu trúc
- `index.html` – khung trang, 5 view theo hash: `#trang-chu`, `#demo`, `#phan-tich`, `#ke-hoach` (Mô phỏng quản lý vốn), `#kien-thuc`. Không còn tab Quản trị hay Chính sách bảo mật (đã bỏ cùng hệ thống tài khoản).
- `lock.html` – trang khóa độc lập (không tải `assets/js/app.js`), gọi `POST /api/unlock`.
- `middleware.js` – Edge Runtime, dùng Web Crypto (`crypto.subtle`), **không** được `require('crypto')` hay dùng API Node khác. Định dạng cookie "access" (header.payload.sig, HMAC-SHA256, base64url) phải khớp với `api/_lib/session.js` (Node) – đổi một bên thì phải đổi bên kia tương ứng, đã có test tay xác nhận hai bên tương thích.
- `assets/css/style.css` – giao diện chung + khối trang chủ phong cách điện ảnh (tiền tố `.hx-`)
- `assets/js/data.js` – danh mục mã cổ phiếu, sàn, công ty chứng khoán
- `assets/js/app.js` – phân tích (`analyze`), báo cáo (`reportHTML`), đọc file BCTC (`readFile`, `extract`, `mergeInto`), mô phỏng quản lý vốn (`renderPlan`), trang chủ (`renderHome`), điều hướng (`route`). Không còn state đăng nhập/tài khoản – mọi tab luôn mở (việc khóa truy cập diễn ra ở `middleware.js`, không phải trong app.js). Nút "Thoát" (`#b-lock`) gọi `POST /api/lock`.
- Ngôn từ sản phẩm: không dùng nhãn khuyến nghị mua/bán (MUA, TRÁNH, Khuyến nghị…); dùng mô tả trung tính theo mô hình (xem `recOf`, `LEGAL_NOTICE` trong `app.js`). Mọi báo cáo và chân trang phải giữ khối miễn trừ trách nhiệm cố định.
- `api/` – Serverless Functions (Node 20, không dependency ngoài): `unlock.js` (kiểm tra mã, cấp cookie), `lock.js` (xóa cookie), dùng chung qua `api/_lib/` (`crypto.js`: băm/so khớp mã chống dò thời gian; `session.js`: ký/xác minh cookie; `http.js`: helper request/response). Biến môi trường: `ACCESS_CODES`, `SESSION_SECRET` – xem `.env.example`.
- `vercel.json` – header bảo mật, cache, `X-Robots-Tag: noindex, nofollow`
- `robots.txt` – `Disallow: /` (chặn toàn bộ crawler)
- `favicon.svg`, `README.md` – tài nguyên tĩnh và giới thiệu dự án

## Quy tắc
- Giao diện và nội dung bằng tiếng Việt.
- Giữ frontend tĩnh: không thêm framework hay bước build cho giao diện trừ khi được yêu cầu. Thư viện ngoài chỉ nạp từ CDN (jsdelivr/cdnjs). Logic server chỉ đặt trong `/api` (Serverless Functions, Node) và `middleware.js` (Edge) – không thêm server riêng, không thêm database/dịch vụ ngoài trừ khi được yêu cầu rõ ràng.
- Không thu thập thông tin cá nhân của khách (tên, email, số điện thoại…) dưới bất kỳ hình thức nào; không thêm lại form đăng ký/đăng nhập trừ khi được yêu cầu rõ ràng.
- Dữ liệu từ file người dùng tải lên luôn escape trước khi chèn HTML (dùng hàm `esc`).
- So khớp mã truy cập luôn dùng `crypto.timingSafeEqual` trên toàn bộ danh sách `ACCESS_CODES` (không dừng sớm khi khớp) để chống dò thời gian; sai mã phải chờ ~1 giây trước khi trả kết quả.
- Sau khi sửa: chạy `node --check assets/js/app.js` và mọi file trong `api/`, mở thử `index.html` và `lock.html` nếu có thể, rồi commit với thông điệp tiếng Việt ngắn gọn và `git push` để Vercel cập nhật.
- Không commit thông tin bí mật: `.env` đã có trong `.gitignore`, chỉ `.env.example` (không chứa giá trị thật) được commit.
- Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư – giữ dòng miễn trừ này.
