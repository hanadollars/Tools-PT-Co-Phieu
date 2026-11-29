const { sb } = require('../_lib/supabase');
const { requireAdmin } = require('../_lib/admin');
const { send, withHandler } = require('../_lib/http');

const DAY = 24 * 60 * 60 * 1000;

function statusOf(c) {
  if (!c.activated) return 'pending';
  if (c.last_active_at && Date.now() - new Date(c.last_active_at).getTime() > 90 * DAY) return 'expired';
  return 'active';
}

module.exports = withHandler(async (req, res) => {
  if (!requireAdmin(req)) return send(res, 401, { ok: false, msg: 'Chưa đăng nhập quản trị' });

  let q = sb().from('customers').select(
    'id, full_name, email, phone, city, address, dob, has_account, account_duration, broker, activated, last_active_at, created_at'
  ).order('created_at', { ascending: false });

  const term = (req.query && req.query.q ? String(req.query.q) : '').trim();
  if (term) q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);

  const { data, error } = await q;
  if (error) throw error;

  const rows = (data || []).map(c => ({ ...c, status: statusOf(c) }));
  send(res, 200, { ok: true, customers: rows });
}, ['GET']);
