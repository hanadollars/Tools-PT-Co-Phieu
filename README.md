# Hanadola Stock Analyzer

Website phân tích báo cáo tài chính cổ phiếu Việt Nam của Hanadola Media & Technology: chấm điểm doanh nghiệp, định giá theo 4 phương pháp, so sánh đối thủ, lập kế hoạch đầu tư và tra cứu kiến thức thị trường.

Website tĩnh (HTML + CSS + JavaScript), **không cần build**, chạy trực tiếp trên Vercel.

## Cấu trúc thư mục

```
hanadola-stock-analyzer/
├── index.html            # Trang chính (6 tab: Trang chủ, Demo, Phân tích, Kế hoạch, Kiến thức, Quản trị)
├── favicon.svg
├── robots.txt
├── vercel.json           # Cấu hình Vercel: header bảo mật, cache
├── assets/
│   ├── css/style.css     # Giao diện
│   ├── img/              # Ảnh trang chủ (nền hero, các bước, thẻ trụ cột, ảnh thành phố) – xem mục Nguồn ảnh
│   └── js/
│       ├── config.js     # ← CẤU HÌNH: email, Zalo, mật khẩu quản trị
│       ├── data.js       # Danh mục mã cổ phiếu, sàn, công ty chứng khoán
│       └── app.js        # Logic phân tích, đọc file BCTC, kế hoạch, đăng ký/đăng nhập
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
git commit -m "Hanadola Stock Analyzer"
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

## Cấu hình (assets/js/config.js)

| Mục | Ý nghĩa |
|---|---|
| `email` | Email nhận đăng ký của khách |
| `zalo` | Số Zalo nhận đăng ký |
| `web` | Website liên hệ |
| `adminHash` | Mã băm mật khẩu trang Quản trị (mặc định: `Hanadola@2026`) |
| `secret` | Chuỗi bí mật tạo mã kích hoạt; đổi chuỗi này thì mọi mã cũ hết hiệu lực |

**Đổi mật khẩu quản trị ngay sau khi deploy:** mở `https://<tên-miền>/#quan-tri` → đăng nhập bằng `Hanadola@2026` → mục **Đổi mật khẩu quản trị** → nhập mật khẩu mới → sao chép mã băm → dán vào `adminHash` trong `config.js` → commit.

## Quy trình cấp mã cho khách

1. Khách bấm **Đăng ký**, điền thông tin, sao chép và gửi cho Hanadola qua email/Zalo.
2. Bạn vào **#quan-tri**, dán nội dung khách gửi, chọn thời hạn (1–12 tháng hoặc vĩnh viễn), bấm **Tạo mã kích hoạt**, gửi tin nhắn cho khách.
3. Khách bấm **Đăng nhập**, nhập email và mã để mở tab Phân tích và Kế hoạch đầu tư.

Danh sách khách đã cấp mã lưu trên trình duyệt dùng để quản trị. Thường xuyên bấm **Sao chép danh sách dán vào Excel** để sao lưu.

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

- Đây là website tĩnh: khóa bằng mã kích hoạt là lớp bảo vệ mức cơ bản, chạy trên trình duyệt. Muốn quản lý tài khoản và lưu đăng ký trên máy chủ, cần bổ sung backend (ví dụ Supabase) ở phiên bản sau.
- Thư viện đọc PDF, Word, Excel (pdf.js, mammoth, SheetJS) và phông chữ tải từ CDN, nên người dùng cần có kết nối mạng.
- Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư.
