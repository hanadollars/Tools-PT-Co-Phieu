function regError(v) {
  if (!v.name || v.name.trim().split(/\s+/).length < 2) return 'Vui lòng nhập đầy đủ họ và tên';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email || '')) return 'Email chưa hợp lệ';
  if (v.phone && !/^(0|\+84)(3|5|7|8|9)\d{8}$/.test(String(v.phone).replace(/[\s.-]/g, ''))) return 'Số điện thoại chưa hợp lệ (VD: 0912345678)';
  if (!v.ok) return 'Bạn cần đồng ý với điều khoản cung cấp thông tin';
  if (!v.password || String(v.password).length < 8) return 'Mật khẩu cần ít nhất 8 ký tự';
  if (v.password !== v.password2) return 'Nhập lại mật khẩu chưa khớp';
  return '';
}

module.exports = { regError };
