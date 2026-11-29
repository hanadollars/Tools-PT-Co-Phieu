function regError(v) {
  if (!v.name || v.name.trim().split(/\s+/).length < 2) return 'Vui lòng nhập đầy đủ họ và tên';
  if (!v.dob) return 'Vui lòng nhập ngày sinh';
  const age = (Date.now() - new Date(v.dob)) / 31557600000;
  if (!(age >= 18 && age < 100)) return 'Dịch vụ dành cho người từ 18 tuổi trở lên – kiểm tra lại ngày sinh';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email || '')) return 'Email chưa hợp lệ';
  if (!/^(0|\+84)(3|5|7|8|9)\d{8}$/.test(String(v.phone || '').replace(/[\s.-]/g, ''))) return 'Số điện thoại chưa hợp lệ (VD: 0912345678)';
  if (!v.city || !v.addr) return 'Vui lòng nhập nơi ở hiện tại';
  if (!v.has) return 'Cho biết bạn đã có tài khoản chứng khoán chưa';
  if (v.has === 'yes' && (!v.dur || !v.brk || (v.brk === 'Khác' && !v.brk2))) return 'Cho biết thời gian mở và công ty chứng khoán của bạn';
  if (!v.ok) return 'Bạn cần đồng ý với điều khoản cung cấp thông tin';
  if (!v.password || String(v.password).length < 8) return 'Mật khẩu cần ít nhất 8 ký tự';
  if (v.password !== v.password2) return 'Nhập lại mật khẩu chưa khớp';
  return '';
}

module.exports = { regError };
