# HanaDollars Stock Analyzer

Website phân tích báo cáo tài chính cổ phiếu Việt Nam của HanaDollars: chấm điểm doanh nghiệp, định giá theo 4 phương pháp, so sánh đối thủ, mô phỏng quản lý vốn và tra cứu kiến thức thị trường.

Giao diện là website tĩnh (HTML + CSS + JavaScript, **không cần build**). Toàn bộ website được khóa phía máy chủ bằng **một mã truy cập dùng chung** (không có tài khoản, không thu thập thông tin cá nhân nào của khách): một Vercel Edge Middleware (`middleware.js`) chặn mọi request chưa có cookie hợp lệ và hiển thị trang khóa `lock.html`; khi nhập đúng mã, một Vercel Serverless Function (`/api/unlock`) cấp cookie ký số cho phép truy cập trong 30 ngày.

## Cấu trúc thư mục

```
hanadola-stock-analyzer/
├── index.html            # Trang chính (5 tab: Trang chủ, Demo, Phân tích, Mô phỏng quản lý vốn, Kiến thức)
├── lock.html              # Trang khóa – nhập mã truy cập (hiển thị khi chưa mở khóa)
├── middleware.js          # Vercel Edge Middleware – chặn mọi request chưa có cookie "access" hợp lệ
├── favicon.svg
├── robots.txt             # Disallow: / (chặn toàn bộ công cụ tìm kiếm)
├── vercel.json            # Cấu hình Vercel: header bảo mật, cache, X-Robots-Tag
├── .env.example           # Danh sách biến môi trường cần khai báo (không chứa giá trị thật)
├── assets/
│   ├── css/style.css      # Giao diện
│   ├── img/               # Ảnh trang chủ (nền hero, các bước, thẻ trụ cột, ảnh thành phố) – xem mục Nguồn ảnh
│   └── js/
│       ├── data.js        # Danh mục mã cổ phiếu, sàn, công ty chứng khoán
│       └── app.js         # Toàn bộ logic phân tích, đọc file BCTC, mô phỏng quản lý vốn, điều hướng
├── api/                   # Vercel Serverless Functions (Node 20)
│   ├── package.json       # Không có dependency ngoài (chỉ dùng module crypto có sẵn của Node)
│   ├── _lib/              # Dùng chung: so khớp mã an toàn chống dò thời gian, ký/xác minh cookie phiên
│   ├── unlock.js          # POST – kiểm tra mã truy cập, cấp cookie "access"
│   └── lock.js            # POST – xóa cookie "access" (nút "Thoát")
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
3. Bấm **Deploy**. Mỗi lần commit lên nhánh `main`, Vercel tự cập nhật website (bao gồm cả `middleware.js`).

### Gắn tên miền riêng (ví dụ `stock.hanadola.com`)

1. Vercel → Project → **Settings → Domains** → nhập `stock.hanadola.com` → **Add**.
2. Tại nơi quản lý tên miền hanadola.com, thêm bản ghi **CNAME**: tên `stock`, giá trị theo đúng chỉ dẫn Vercel hiển thị (thường là `cname.vercel-dns.com`).
3. Chờ vài phút để Vercel xác minh và cấp chứng chỉ HTTPS.

## Khóa website bằng mã truy cập

### Biến môi trường

Project trên Vercel → **Settings → Environment Variables**, khai báo đủ 2 biến trong `.env.example`:

| Biến | Ý nghĩa |
|---|---|
| `ACCESS_CODES` | Danh sách mã truy cập hợp lệ, cách nhau bằng dấu phẩy, ví dụ `hana-2026,ban-be-2026`. So khớp không phân biệt hoa/thường và bỏ khoảng trắng. |
| `SESSION_SECRET` | Chuỗi bí mật ngẫu nhiên, dài (≥32 ký tự), dùng để ký cookie phiên truy cập. |

Đặt **Node.js Version** của project (Vercel → Settings → General) là **20.x** để khớp với `engines` trong `api/package.json`. Sau khi khai báo đủ biến, **Redeploy** để Vercel áp dụng (cả Serverless Functions lẫn Edge Middleware đều đọc được 2 biến này).

### Cấp, đổi hoặc thu hồi mã

- **Cấp mã mới:** thêm vào danh sách `ACCESS_CODES` (cách nhau bằng dấu phẩy) → Redeploy. Gửi mã cho người cần dùng qua kênh bạn chọn (Telegram, Zalo, email…).
- **Thu hồi một mã:** xóa mã đó khỏi `ACCESS_CODES` → Redeploy. `middleware.js` kiểm tra lại mã của mỗi cookie ở **mọi request**, nên người đang dùng mã đã xóa bị khóa ngay ở lần tải trang kế tiếp, không cần đợi cookie hết hạn.
- **Khóa toàn bộ người dùng ngay lập tức:** đổi `SESSION_SECRET` sang chuỗi khác → Redeploy. Mọi cookie đã cấp trước đó sẽ không còn hợp lệ (chữ ký không khớp).

### Cách hoạt động

1. `middleware.js` (Edge Runtime) chạy trước mọi request, trừ `/api/unlock`, `/api/lock`, `/lock.html`, `/robots.txt`, `/favicon.svg`. Nếu cookie `access` không có, sai chữ ký, hết hạn, hoặc mã đã dùng để cấp cookie không còn trong `ACCESS_CODES` → chuyển hướng sang `/lock.html`. Nội dung thật (`index.html`, `assets/js/app.js`, ảnh…) không bao giờ được trả về cho người chưa mở khóa.
2. Người dùng nhập mã ở `lock.html` → gọi `POST /api/unlock`. Mã nhập vào được băm và so khớp với từng mã trong `ACCESS_CODES` bằng `crypto.timingSafeEqual`, luôn so khớp hết toàn bộ danh sách (không dừng sớm) để chống dò mã qua thời gian phản hồi; sai mã còn phải đợi 1 giây trước khi nhận kết quả.
3. Đúng mã → server ký cookie `access` (HttpOnly, Secure, SameSite=Lax, 30 ngày) chứa bản băm của mã đã dùng, rồi chuyển người dùng về trang chính.
4. Nút **"Thoát"** trên thanh menu gọi `POST /api/lock` để xóa cookie, sau đó quay lại `/` và bị `middleware.js` đưa về `lock.html`.

### Chặn công cụ tìm kiếm

`robots.txt` (`Disallow: /`), thẻ `<meta name="robots" content="noindex,nofollow">` ở cả `index.html` và `lock.html`, và header `X-Robots-Tag: noindex, nofollow` (khai báo trong `vercel.json`, áp dụng cho mọi response) cùng đảm bảo công cụ tìm kiếm không thu thập và không hiển thị trang này.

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

- Không có tài khoản, không có form đăng ký: công cụ không thu thập tên, email, số điện thoại hay bất kỳ dữ liệu cá nhân nào của người dùng.
- Số liệu báo cáo tài chính người dùng nhập để phân tích chỉ lưu trên trình duyệt của chính họ (`localStorage`), không gửi lên máy chủ.
- `SESSION_SECRET` là bí mật dùng để ký cookie phiên; không commit giá trị thật lên Git, chỉ khai báo trong biến môi trường server.
- Thư viện đọc PDF, Word, Excel (pdf.js, mammoth, SheetJS) và phông chữ tải từ CDN, nên người dùng cần có kết nối mạng.
- Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư.
