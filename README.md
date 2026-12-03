# HanaDollars Stock Analyzer

Website phân tích báo cáo tài chính cổ phiếu Việt Nam của HanaDollars: chấm điểm doanh nghiệp, định giá theo 4 phương pháp, so sánh đối thủ, lập kế hoạch đầu tư và tra cứu kiến thức thị trường.

Giao diện là website tĩnh (HTML + CSS + JavaScript, **không cần build**); đăng ký, đăng nhập và quản trị chạy qua Vercel Serverless Functions (thư mục `/api`) kết nối Supabase (lưu khách hàng) và Resend (gửi email). Tất cả deploy chung trên Vercel.

## Cấu trúc thư mục

```
hanadola-stock-analyzer/
├── index.html            # Trang chính (6 tab: Trang chủ, Demo, Phân tích, Kế hoạch, Kiến thức, Quản trị)
├── favicon.svg
├── robots.txt
├── vercel.json           # Cấu hình Vercel: header bảo mật, cache
├── .env.example          # Danh sách biến môi trường cần khai báo (không chứa giá trị thật)
├── assets/
│   ├── css/style.css     # Giao diện
│   ├── img/              # Ảnh trang chủ (nền hero, các bước, thẻ trụ cột, ảnh thành phố) – xem mục Nguồn ảnh
│   └── js/
│       ├── config.js     # ← CẤU HÌNH: email, Zalo liên hệ hiển thị cho khách
│       ├── data.js       # Danh mục mã cổ phiếu, sàn, công ty chứng khoán
│       └── app.js        # Logic phân tích, đọc file BCTC, kế hoạch, gọi API đăng ký/đăng nhập/quản trị
├── api/                  # Vercel Serverless Functions (Node 20)
│   ├── package.json      # @supabase/supabase-js, resend
│   ├── _lib/             # Dùng chung: Supabase client, băm mật khẩu/mã, JWT phiên, gửi email
│   ├── register.js       # POST – đăng ký khách hàng mới
│   ├── login.js          # POST – đăng nhập
│   ├── resend-code.js    # POST – gửi lại mã kích hoạt
│   ├── me.js             # GET  – kiểm tra phiên đăng nhập hiện tại
│   ├── logout.js         # POST – đăng xuất
│   ├── delete-account.js # POST – khách tự xóa tài khoản (yêu cầu nhập mật khẩu)
│   └── admin/            # login, logout, customers (danh sách), resend, export (CSV)
├── supabase/
│   ├── schema.sql        # Chạy trong Supabase SQL Editor để tạo bảng customers
│   └── migration_giam_du_lieu.sql  # Chạy nếu bảng đã tồn tại từ schema.sql cũ, để xóa cột dữ liệu cá nhân không còn thu thập
└── README.md
```

## Đưa lên GitHub

1. Vào github.com → **New repository** → đặt tên `hanadola-stock-analyzer` → **Create repository**.
2. Bấm **uploading an existing file**, kéo thả **toàn bộ nội dung** thư mục này (gồm cả thư mục `assets`) → **Commit changes**.

Hoặc dùng dòng lệnh:

```bash
cd hanadola-stock-analyzer
git init
git add .
git commit -m "HanaDollars Stock Analyzer"
git branch -M main
git remote add origin https://github.com/<tài-khoản>/hanadola-stock-analyzer.git
git push -u origin main
```

## Deploy lên Vercel

1. Vào vercel.com → **Add New… → Project** → chọn repository `hanadola-stock-analyzer` → **Import**.
2. **Framework Preset:** `Other`. Để trống **Build Command** và **Output Directory**.
3. Bấm **Deploy**. Mỗi lần commit lên nhánh `main`, Vercel tự cập nhật website.

### Gắn tên miền riêng (ví dụ `stock.hanadola.com`)

1. Vercel → Project → **Settings → Domains** → nhập `stock.hanadola.com` → **Add**.
2. Tại nơi quản lý tên miền hanadola.com, thêm bản ghi **CNAME**: tên `stock`, giá trị theo đúng chỉ dẫn Vercel hiển thị (thường là `cname.vercel-dns.com`).
3. Chờ vài phút để Vercel xác minh và cấp chứng chỉ HTTPS.

## Hệ thống tài khoản (Supabase + Resend)

### 1. Tạo Supabase

1. Vào [supabase.com](https://supabase.com) → **New project** (chọn vùng Singapore cho gần Việt Nam) → đặt mật khẩu database, chờ project khởi tạo.
2. Vào **SQL Editor → New query**, dán toàn bộ nội dung file `supabase/schema.sql` trong repo này → **Run**. Lệnh này tạo bảng `customers` (chỉ thu thập họ tên, email, số điện thoại không bắt buộc, mật khẩu và mã kích hoạt đã băm – không thu thập ngày sinh, địa chỉ, tỉnh/thành hay thông tin tài khoản chứng khoán), bật Row Level Security và **không** tạo policy nào, nghĩa là chỉ server (dùng khóa service role bên dưới) đọc/ghi được, trình duyệt không thể truy cập trực tiếp.
   - Nếu bảng `customers` đã được tạo từ trước bằng phiên bản `schema.sql` cũ (có thêm các cột ngày sinh, địa chỉ, tỉnh/thành, tài khoản chứng khoán), chạy thêm file `supabase/migration_giam_du_lieu.sql` để xóa các cột đó khỏi bảng hiện có.
3. Vào **Project Settings → API**, lấy:
   - **Project URL** → biến `SUPABASE_URL`.
   - **service_role key** (mục *Project API keys*, không phải `anon` key) → biến `SUPABASE_SERVICE_ROLE_KEY`. Khóa này có toàn quyền trên database, **không** để lộ ra frontend hay commit lên Git – chỉ khai báo trong biến môi trường server.

### 2. Tạo Resend và xác minh tên miền hanadola.com

1. Vào [resend.com](https://resend.com) → đăng ký → **API Keys → Create API Key** → biến `RESEND_API_KEY`.
2. Vào **Domains → Add Domain**, nhập `hanadola.com`. Resend hiển thị các bản ghi DNS (thường là 1 bản ghi **MX**, 1–2 bản ghi **TXT** cho SPF/DKIM).
3. Tại nơi quản lý DNS của `hanadola.com`, thêm đúng các bản ghi đó → quay lại Resend bấm **Verify**. Có thể mất vài phút đến vài giờ để DNS lan truyền.
4. Sau khi tên miền hiện **Verified**, đặt biến `MAIL_FROM` dạng `"HanaDollars <no-reply@hanadola.com>"` (địa chỉ gửi phải thuộc tên miền đã xác minh).
5. Biến `ADMIN_NOTIFY_EMAIL`: email nội bộ (có thể là hộp thư thường, Gmail…) nhận thông báo mỗi khi có khách đăng ký mới.

### 3. Khai báo biến môi trường trên Vercel

Project trên Vercel → **Settings → Environment Variables**, thêm đủ các biến liệt kê trong `.env.example`:

| Biến | Ý nghĩa |
|---|---|
| `SUPABASE_URL` | Project URL của Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Khóa service role của Supabase (bí mật) |
| `RESEND_API_KEY` | API key của Resend |
| `MAIL_FROM` | Địa chỉ gửi email, thuộc tên miền đã xác minh trên Resend |
| `ADMIN_NOTIFY_EMAIL` | Email nội bộ nhận thông báo khách đăng ký mới |
| `ADMIN_PASSWORD` | Mật khẩu đăng nhập trang Quản trị (`#quan-tri`) |
| `SESSION_SECRET` | Chuỗi bí mật ngẫu nhiên, dài (≥32 ký tự) để ký phiên đăng nhập (JWT) |
| `CODE_PEPPER` | Chuỗi bí mật trộn khi băm mã kích hoạt; đổi chuỗi này sẽ làm mọi mã đã cấp trước đó mất hiệu lực |
| `SITE_URL` | `https://hanadola.com` (hoặc tên miền bạn dùng) – chèn vào email gửi khách |

Đặt **Node.js Version** của project (Vercel → Settings → General) là **20.x** để khớp với `engines` trong `api/package.json`. Sau khi khai báo đủ biến, **Redeploy** để Vercel áp dụng.

Đổi `ADMIN_PASSWORD` bất cứ lúc nào bằng cách sửa biến môi trường trên Vercel rồi redeploy – không cần sửa code.

## Quy trình đăng ký / cấp mã (tự động)

1. Khách bấm **Đăng ký**, điền họ tên, email, số điện thoại (không bắt buộc) và đặt mật khẩu. Hệ thống lưu khách vào Supabase, tạo mã kích hoạt dạng `HD-xxxx-xxxx` và gửi email cho khách (qua Resend) kèm hướng dẫn; đồng thời gửi email thông báo tới `ADMIN_NOTIFY_EMAIL`.
2. Khách bấm **Đăng nhập**, nhập email + mật khẩu + mã kích hoạt (chỉ cần ở lần đầu) để mở tab Phân tích và Mô phỏng quản lý vốn. Từ lần sau chỉ cần email + mật khẩu.
3. Nếu khách không truy cập trong 90 ngày, lần đăng nhập tiếp theo cần nhập lại mã kích hoạt; khách có thể tự bấm **Gửi lại mã** ngay trên form đăng nhập.
4. Vào **#quan-tri**, nhập `ADMIN_PASSWORD` để xem danh sách khách hàng, tìm kiếm, xem trạng thái (chờ kích hoạt / đang hoạt động / hết hạn do không hoạt động), gửi lại mã cho từng khách hoặc **Xuất CSV** toàn bộ danh sách.
5. Khách có thể tự xóa tài khoản bất cứ lúc nào bằng nút **Xóa tài khoản** (cần nhập mật khẩu để xác nhận), hoặc xem chi tiết việc thu thập/lưu trữ dữ liệu tại trang **#chinh-sach-bao-mat**.

## Nguồn ảnh

Ảnh trang chủ (`assets/img/`) lấy từ Pexels, giấy phép Pexels License (miễn phí cho mục đích thương mại, không cần ghi nguồn bắt buộc – vẫn ghi lại đây để minh bạch):

| File | Ảnh gốc | Tác giả |
|---|---|---|
| `hero-bg.webp` | [Close-Up Shot of a Graph](https://www.pexels.com/photo/close-up-shot-of-a-graph-7947742/) | RDNE Stock project |
| `what-1-doc.webp` | [Close-up Photo of a Document with Pens on Top](https://www.pexels.com/photo/close-up-photo-of-a-document-with-pens-on-top-7821566/) | RDNE Stock project |
| `what-2-score.webp` | [Business professional analyzing charts at desk](https://www.pexels.com/photo/business-professional-analyzing-charts-at-desk-30535623/) | Vitaly Gariev |
| `what-3-value.webp` | [Stock Exchange Charts](https://www.pexels.com/photo/stock-exchange-charts-4960438/) | George Morina |
| `what-4-plan.webp` | [Modern Digital Trading Workspace with Charts](https://www.pexels.com/photo/modern-digital-trading-workspace-with-charts-31738798/) | Jakub Zerdzicki |
| `card-1-growth.webp` | [White Blue and Black Paper](https://www.pexels.com/photo/white-blue-and-black-paper-7947849/) | RDNE Stock project |
| `card-2-profit.webp` | [Woman in a Beige Jacket Analyzing the Graph on her Laptop](https://www.pexels.com/photo/woman-in-a-beige-jacket-analyzing-the-graph-on-her-laptop-7173026/) | Nataliya Vaitkevich |
| `card-3-health.webp` | [Report Paper on a White Board](https://www.pexels.com/photo/report-paper-on-a-white-board-7876383/) | Karola G (kaboompics) |
| `card-4-cashflow.webp` | [Photo of Paper with Graphs](https://www.pexels.com/photo/photo-of-paper-with-graphs-7947757/) | RDNE Stock project |
| `card-5-valuation.webp` | [Close-up of Finance Document with Calculator and Glasses](https://www.pexels.com/photo/close-up-of-finance-document-with-calculator-and-glasses-33175673/) | Bia Limova |
| `city-hcm.webp` | [Ho Chi Minh City at Night](https://www.pexels.com/photo/ho-chi-minh-city-at-night-8228852/) | Dương Nhân |

## Lưu ý

- Mật khẩu khách hàng được băm bằng `crypto.scrypt` (có salt ngẫu nhiên từng người); mã kích hoạt lưu dưới dạng băm SHA-256 trộn `CODE_PEPPER` – không ai, kể cả quản trị viên, đọc được mật khẩu hay mã gốc từ database.
- `SUPABASE_SERVICE_ROLE_KEY` có toàn quyền trên database: chỉ dùng trong biến môi trường server (`/api`), tuyệt đối không đưa vào file JS phía trình duyệt.
- Phiên đăng nhập (khách và quản trị) lưu trong cookie `HttpOnly, Secure, SameSite=Lax`, ký bằng `SESSION_SECRET` – JavaScript phía trình duyệt không đọc được.
- Thư viện đọc PDF, Word, Excel (pdf.js, mammoth, SheetJS) và phông chữ tải từ CDN, nên người dùng cần có kết nối mạng.
- Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư.
