const { sb } = require('../_lib/supabase');
const { requireAdmin } = require('../_lib/admin');
const { send, withHandler } = require('../_lib/http');

const DAY = 24 * 60 * 60 * 1000;
const STATUS_LABEL = { pending: 'Chờ kích hoạt', active: 'Đang hoạt động', expired: 'Hết hạn do không hoạt động' };

function statusOf(c) {
  if (!c.activated) return 'pending';
  if (c.last_active_at && Date.now() - new Date(c.last_active_at).getTime() > 90 * DAY) return 'expired';
  return 'active';
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

module.exports = withHandler(async (req, res) => {
  if (!requireAdmin(req)) return send(res, 401, { ok: false, msg: 'Chưa đăng nhập quản trị' });

  const { data, error } = await sb().from('customers').select(
    'full_name, email, phone, dob, city, address, has_account, account_duration, broker, activated, last_active_at, created_at'
  ).order('created_at', { ascending: false });
  if (error) throw error;

  const header = ['Ngày đăng ký', 'Họ tên', 'Email', 'Điện thoại', 'Ngày sinh', 'Tỉnh/Thành phố', 'Địa chỉ', 'Tài khoản chứng khoán', 'Trạng thái', 'Lần hoạt động cuối'];
  const lines = [header.map(csvCell).join(',')];
  (data || []).forEach(c => {
    const acct = c.has_account ? `Đã có (${c.account_duration || ''}) tại ${c.broker || ''}` : 'Chưa có';
    lines.push([
      new Date(c.created_at).toLocaleString('vi-VN'),
      c.full_name, c.email, c.phone, c.dob, c.city, c.address, acct,
      STATUS_LABEL[statusOf(c)],
      c.last_active_at ? new Date(c.last_active_at).toLocaleString('vi-VN') : '',
    ].map(csvCell).join(','));
  });

  const csv = '﻿' + lines.join('\r\n');
  res.status(200)
    .setHeader('Content-Type', 'text/csv; charset=utf-8')
    .setHeader('Content-Disposition', 'attachment; filename="hanadollars-khach-hang.csv"')
    .send(csv);
}, ['GET']);
