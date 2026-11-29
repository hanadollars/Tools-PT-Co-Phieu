/*
 * CẤU HÌNH HANADOLLARS STOCK ANALYZER
 * Sửa file này rồi commit lên GitHub, Vercel sẽ tự cập nhật website.
 *
 * email     : email nhận đăng ký của khách (để trống nếu không dùng)
 * zalo      : số điện thoại Zalo nhận đăng ký, VD '0912345678' (để trống nếu không dùng)
 * web       : website liên hệ hiển thị cho khách
 * adminHash : mã băm mật khẩu trang Quản trị. Mặc định ứng với mật khẩu Hanadola@2026.
 *             Đổi mật khẩu: vào #quan-tri → "Đổi mật khẩu quản trị" → dán mã băm mới vào đây.
 * secret    : chuỗi bí mật dùng tạo mã kích hoạt. Đổi chuỗi này thì mọi mã đã cấp trước đó hết hiệu lực.
 */
window.HND_CONFIG = {
  email: '',
  zalo: '',
  web: 'https://hanadola.com',
  adminHash: '2chdmpmz9ja',
  secret: 'HND|stock|2026|v1'
};
