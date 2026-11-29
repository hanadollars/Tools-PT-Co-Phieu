const { sb } = require('../_lib/supabase');
const { requireAdmin } = require('../_lib/admin');
const { genCode, hashCode } = require('../_lib/crypto');
const { sendMail, resendCodeEmail } = require('../_lib/mail');
const { send, readBody, withHandler } = require('../_lib/http');

module.exports = withHandler(async (req, res) => {
  if (!requireAdmin(req)) return send(res, 401, { ok: false, msg: 'Chưa đăng nhập quản trị' });

  const v = await readBody(req);
  const email = String(v.email || '').trim().toLowerCase();
  if (!email) return send(res, 400, { ok: false, msg: 'Thiếu email' });

  const { data: c, error } = await sb().from('customers').select('id, full_name, email').eq('email', email).maybeSingle();
  if (error) throw error;
  if (!c) return send(res, 404, { ok: false, msg: 'Không tìm thấy khách hàng với email này' });

  const code = genCode();
  const now = new Date().toISOString();
  const { error: updErr } = await sb().from('customers').update({
    code_hash: hashCode(code, process.env.CODE_PEPPER),
    code_issued_at: now,
    code_sent_at: now,
    activated: false,
  }).eq('id', c.id);
  if (updErr) throw updErr;

  const m = resendCodeEmail({ name: c.full_name, code });
  await sendMail({ to: c.email, subject: m.subject, html: m.html });

  send(res, 200, { ok: true });
}, ['POST']);
