const { Resend } = require('resend');

let client = null;
function resend() {
  if (!client) {
    if (!process.env.RESEND_API_KEY) throw new Error('Thiếu cấu hình RESEND_API_KEY');
    client = new Resend(process.env.RESEND_API_KEY);
  }
  return client;
}

async function sendMail({ to, subject, html }) {
  try {
    await resend().emails.send({ from: process.env.MAIL_FROM, to, subject, html });
    return true;
  } catch (e) {
    console.error('Gửi email thất bại:', e && e.message ? e.message : e);
    return false;
  }
}

const site = () => process.env.SITE_URL || 'https://hanadola.com';

function welcomeEmail({ name, email, code }) {
  return {
    subject: 'Chào mừng bạn đến với HanaDollars Stock Analyzer',
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0b0d0f;line-height:1.6">
<p>Chào ${esc(name) || 'bạn'},</p>
<p>Cảm ơn bạn đã đăng ký <b>HanaDollars Stock Analyzer</b>. Mã kích hoạt của bạn là:</p>
<p style="font-size:24px;font-weight:800;letter-spacing:1px;background:#f4f8f7;border-radius:10px;padding:12px 18px;display:inline-block">${esc(code)}</p>
<p><b>Cách đăng nhập lần đầu:</b> mở <a href="${site()}">${site()}</a>, bấm "Đăng nhập", nhập đúng email <b>${esc(email)}</b>, mật khẩu bạn đã tạo khi đăng ký, và mã kích hoạt ở trên. Từ lần sau bạn chỉ cần email và mật khẩu.</p>
<p>Mã này chỉ dùng một lần để kích hoạt tài khoản; nếu mã hết hiệu lực, bạn có thể bấm "Gửi lại mã" ngay trên trang đăng nhập.</p>
<p style="color:#58706a;font-size:13px">Kết quả phân tích chỉ mang tính tham khảo, không phải lời khuyên đầu tư.</p>
</div>`,
  };
}

function resendCodeEmail({ name, code }) {
  return {
    subject: 'Mã kích hoạt mới – HanaDollars Stock Analyzer',
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0b0d0f;line-height:1.6">
<p>Chào ${esc(name) || 'bạn'},</p>
<p>Mã kích hoạt mới của bạn là:</p>
<p style="font-size:24px;font-weight:800;letter-spacing:1px;background:#f4f8f7;border-radius:10px;padding:12px 18px;display:inline-block">${esc(code)}</p>
<p>Mở <a href="${site()}">${site()}</a>, bấm "Đăng nhập", nhập email, mật khẩu và mã này để tiếp tục sử dụng.</p>
</div>`,
  };
}

function adminNotifyEmail(c) {
  const rows = [
    ['Họ tên', c.full_name], ['Email', c.email], ['Điện thoại', c.phone],
    ['Ngày sinh', c.dob], ['Tỉnh/Thành phố', c.city], ['Địa chỉ', c.address],
    ['Đã có tài khoản CK', c.has_account ? 'Đã có' : 'Chưa có'],
    ['Thời gian mở TK', c.account_duration || '—'], ['Công ty chứng khoán', c.broker || '—'],
  ];
  return {
    subject: `Khách mới đăng ký: ${c.full_name}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0b0d0f;line-height:1.6">
<p>Có khách hàng mới đăng ký HanaDollars Stock Analyzer:</p>
<table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#58706a">${esc(k)}</td><td style="padding:4px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table>
</div>`,
  };
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

module.exports = { sendMail, welcomeEmail, resendCodeEmail, adminNotifyEmail };
