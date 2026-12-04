const { normalizeCode, sha256Hex, codeMatchesAny } = require('./_lib/crypto');
const { sign, cookieHeader } = require('./_lib/session');
const { send, readBody, withHandler } = require('./_lib/http');

const COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 ngày, tính bằng giây
const WRONG_CODE_DELAY_MS = 1000;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = withHandler(async (req, res) => {
  const v = await readBody(req);
  const submitted = String(v.code || '');
  const validCodes = String(process.env.ACCESS_CODES || '').split(',').map(s => s.trim()).filter(Boolean);

  const ok = submitted.trim() !== '' && validCodes.length > 0 && codeMatchesAny(submitted, validCodes);
  if (!ok) {
    await sleep(WRONG_CODE_DELAY_MS);
    return send(res, 401, { ok: false, msg: 'Mã không đúng, vui lòng kiểm tra lại' });
  }

  const codeHash = sha256Hex(normalizeCode(submitted));
  const token = sign({ h: codeHash }, process.env.SESSION_SECRET, COOKIE_MAX_AGE);
  res.setHeader('Set-Cookie', cookieHeader('access', token, { maxAge: COOKIE_MAX_AGE }));
  send(res, 200, { ok: true });
}, ['POST']);
