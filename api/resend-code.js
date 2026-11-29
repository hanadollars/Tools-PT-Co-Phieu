const { sb } = require('./_lib/supabase');
const { verifyPassword, genCode, hashCode } = require('./_lib/crypto');
const { sendMail, resendCodeEmail } = require('./_lib/mail');
const { send, readBody, withHandler } = require('./_lib/http');

const MIN_INTERVAL_MS = 2 * 60 * 1000;

module.exports = withHandler(async (req, res) => {
  const v = await readBody(req);
  const email = String(v.email || '').trim().toLowerCase();
  const password = String(v.password || '');
  if (!email || !password) return send(res, 400, { ok: false, msg: 'Vui lòng nhập email và mật khẩu' });

  const { data: c, error } = await sb().from('customers').select('*').eq('email', email).maybeSingle();
  if (error) throw error;
  if (!c || !verifyPassword(password, c.password_hash)) {
    return send(res, 401, { ok: false, msg: 'Email hoặc mật khẩu không đúng' });
  }

  if (c.code_sent_at && Date.now() - new Date(c.code_sent_at).getTime() < MIN_INTERVAL_MS) {
    return send(res, 429, { ok: false, msg: 'Vui lòng đợi ít nhất 2 phút trước khi gửi lại mã' });
  }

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
  await sendMail({ to: email, subject: m.subject, html: m.html });

  send(res, 200, { ok: true });
}, ['POST']);
