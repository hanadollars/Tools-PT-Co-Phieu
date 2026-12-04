const crypto = require('crypto');

function normalizeCode(code) {
  return String(code || '').replace(/\s+/g, '').toLowerCase();
}

function sha256Hex(s) {
  return crypto.createHash('sha256').update(s).digest('hex');
}

// So sánh mã nhập vào với danh sách mã hợp lệ, không rò rỉ thời gian xử lý:
// luôn băm và so sánh với TOÀN BỘ danh sách (không dừng sớm khi tìm thấy).
function codeMatchesAny(submitted, validCodes) {
  const subHash = crypto.createHash('sha256').update(normalizeCode(submitted)).digest();
  let matched = false;
  for (const candidate of validCodes) {
    const candHash = crypto.createHash('sha256').update(normalizeCode(candidate)).digest();
    if (crypto.timingSafeEqual(candHash, subHash)) matched = true;
  }
  return matched;
}

module.exports = { normalizeCode, sha256Hex, codeMatchesAny };
