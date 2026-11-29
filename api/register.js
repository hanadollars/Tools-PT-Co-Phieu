const { sb } = require('./_lib/supabase');
const { hashPassword, genCode, hashCode } = require('./_lib/crypto');
const { sendMail, welcomeEmail, adminNotifyEmail } = require('./_lib/mail');
const { regError } = require('./_lib/validate');
const { send, readBody, withHandler } = require('./_lib/http');

module.exports = withHandler(async (req, res) => {
  const v = await readBody(req);
  const err = regError(v);
  if (err) return send(res, 400, { ok: false, msg: err });

  const email = String(v.email).trim().toLowerCase();
  const { data: existing, error: selErr } = await sb()
    .from('customers').select('id').eq('email', email).maybeSingle();
  if (selErr) throw selErr;
  if (existing) return send(res, 409, { ok: false, msg: 'Email này đã được đăng ký' });

  const code = genCode();
  const now = new Date().toISOString();
  const broker = v.has === 'yes' ? (v.brk === 'Khác' ? v.brk2 : v.brk) : null;

  const row = {
    full_name: String(v.name).trim(),
    dob: v.dob,
    email,
    phone: String(v.phone).trim(),
    city: String(v.city).trim(),
    address: String(v.addr).trim(),
    has_account: v.has === 'yes',
    account_duration: v.has === 'yes' ? (v.dur || null) : null,
    broker,
    password_hash: hashPassword(v.password),
    code_hash: hashCode(code, process.env.CODE_PEPPER),
    code_issued_at: now,
    code_sent_at: now,
    activated: false,
    consent_at: now,
  };

  const { error: insErr } = await sb().from('customers').insert(row);
  if (insErr) {
    if (insErr.code === '23505') return send(res, 409, { ok: false, msg: 'Email này đã được đăng ký' });
    throw insErr;
  }

  const w = welcomeEmail({ name: row.full_name, email, code });
  await sendMail({ to: email, subject: w.subject, html: w.html });
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    const a = adminNotifyEmail(row);
    await sendMail({ to: process.env.ADMIN_NOTIFY_EMAIL, subject: a.subject, html: a.html });
  }

  send(res, 200, { ok: true, email });
}, ['POST']);
