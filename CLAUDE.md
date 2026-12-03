# HanaDollars Stock Analyzer – hướng dẫn cho Claude Code

Frontend tĩnh (HTML/CSS/JS thuần, không build) phân tích báo cáo tài chính cổ phiếu Việt Nam của HanaDollars. Đăng ký/đăng nhập/quản trị chạy qua Vercel Serverless Functions (`/api`, Node 20) + Supabase (Postgres, lưu khách hàng) + Resend (gửi email). Deploy tự động lên Vercel mỗi khi push lên nhánh `main` của repo GitHub `hanadollars/Tools-PT-Co-Phieu`.

## Cấu trúc
- `index.html` – khung trang, 7 view theo hash: `#trang-chu`, `#demo`, `#phan-tich`, `#ke-hoach` (Mô phỏng quản lý vốn), `#kien-thuc`, `#quan-tri`, `#chinh-sach-bao-mat`
- `assets/css/style.css` – giao diện chung + khối trang chủ phong cách điện ảnh (tiền tố `.hx-`)
- `assets/js/config.js` – email, Zalo liên hệ hiển thị cho khách (không còn `adminHash`/`secret` – xác thực nay ở `/api`)
- `assets/js/data.js` – danh mục mã cổ phiếu, sàn, công ty chứng khoán
- `assets/js/app.js` – phân tích (`analyze`), báo cáo (`reportHTML`), đọc file BCTC (`readFile`, `extract`, `mergeInto`), kế hoạch đầu tư (`renderPlan`), đăng ký/đăng nhập/quản trị (gọi API qua hàm `api()`, state `ME`/`ADMIN`), trang chủ (`renderHome`), điều hướng (`route`)
- `api/` – Serverless Functions: `register.js`, `login.js`, `resend-code.js`, `me.js`, `logout.js`, `delete-account.js`, `admin/{login,logout,customers,resend,export}.js`, dùng chung qua `api/_lib/` (Supabase client, băm mật khẩu/mã, JWT phiên qua cookie, gửi email Resend). `customers` chỉ lưu họ tên, email, số điện thoại (không bắt buộc), mật khẩu và mã kích hoạt đã băm – không thu thập ngày sinh/địa chỉ/tỉnh-thành/thông tin tài khoản chứng khoán. Biến môi trường: xem `.env.example`.
- Ngôn từ sản phẩm: không dùng nhãn khuyến nghị mua/bán (MUA, TRÁNH, Khuyến nghị…); dùng mô tả trung tính theo mô hình (xem `recOf`, `LEGAL_NOTICE` trong `app.js`). Mọi báo cáo và chân trang phải giữ khối miễn trừ trách nhiệm cố định.
- `supabase/schema.sql` – bảng `customers` (RLS bật, không có policy – chỉ service role đọc/ghi được)
- `vercel.json` – header bảo mật, cache
- `favicon.svg`, `robots.txt`, `README.md` – tài nguyên tĩnh và giới thiệu dự án

## Quy tắc
- Giao diện và nội dung bằng tiếng Việt.
- Giữ frontend tĩnh: không thêm framework hay bước build cho giao diện trừ khi được yêu cầu. Thư viện ngoài chỉ nạp từ CDN (jsdelivr/cdnjs). Logic server chỉ đặt trong `/api` dưới dạng Serverless Functions, không thêm server riêng.
- Dữ liệu từ file người dùng tải lên luôn escape trước khi chèn HTML (dùng hàm `esc`).
- Không bao giờ gửi mật khẩu qua email; mã kích hoạt chỉ lưu dạng băm (SHA-256 + `CODE_PEPPER`), không lưu mã gốc.
- Sau khi sửa: chạy `node --check assets/js/app.js` và mọi file trong `api/`, mở thử `index.html` nếu có thể, rồi commit với thông điệp tiếng Việt ngắn gọn và `git push` để Vercel cập nhật.
- Không commit thông tin bí mật: `.env` đã có trong `.gitignore`, chỉ `.env.example` (không chứa giá trị thật) được commit.
- Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư – giữ dòng miễn trừ này.
