const { sb } = require('./_lib/supabase');
const { verifyPassword, codeMatches, hashPassword } = require('./_lib/crypto');
const { sign, cookieHeader } = require('./_lib/session');
const { send, readBody, withHandler } = require('./_lib/http');

const DAY = 24 * 60 * 60 * 1000;
const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // giây
// băm giả dùng khi không tìm thấy email, để thời gian phản hồi không lộ email có tồn tại hay không
const DUMMY_HASH = hashPassword('mat-khau-khong-ton-tai');

module.exports = withHandler(async (req, res) => {
  const v = await readBody(req);
  const email = String(v.email || '').trim().toLowerCase();
  const password = String(v.password || '');
  if (!email || !password) return send(res, 400, { ok: false, msg: 'Vui lòng nhập email và mật khẩu' });

  const { data: c, error } = await sb().from('customers').select('*').eq('email', email).maybeSingle();
  if (error) throw error;

  const passOk = verifyPassword(password, c ? c.password_hash : DUMMY_HASH);
  if (!c || !passOk) return send(res, 401, { ok: false, msg: 'Email hoặc mật khẩu không đúng' });

  if (c.last_active_at && Date.now() - new Date(c.last_active_at).getTime() > 90 * DAY) {
    await sb().from('customers').update({ activated: false }).eq('id', c.id);
    return send(res, 200, { ok: false, expired: true, msg: 'Mã của bạn đã hết hiệu lực do không truy cập trong 3 tháng' });
  }

  const patch = { last_active_at: new Date().toISOString() };
  if (!c.activated) {
    const code = String(v.code || '').trim();
    if (!code) return send(res, 400, { ok: false, msg: 'Cần nhập mã kích hoạt cho lần đăng nhập đầu tiên' });
    if (!codeMatches(code, c.code_hash, process.env.CODE_PEPPER)) {
      return send(res, 400, { ok: false, msg: 'Mã kích hoạt không đúng' });
    }
    patch.activated = true;
  }

  const { error: updErr } = await sb().from('customers').update(patch).eq('id', c.id);
  if (updErr) throw updErr;

  const token = sign({ sub: c.id }, process.env.SESSION_SECRET, SESSION_MAX_AGE);
  res.setHeader('Set-Cookie', cookieHeader('hd_session', token, { maxAge: SESSION_MAX_AGE }));
  send(res, 200, { ok: true, name: c.full_name, email: c.email });
}, ['POST']);
