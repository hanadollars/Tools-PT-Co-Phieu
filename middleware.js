// Vercel Edge Middleware – khóa toàn bộ website phía máy chủ bằng mã truy cập.
// Chạy trên Edge Runtime (không có Node "crypto"), nên dùng Web Crypto (crypto.subtle).
// Cookie "access" được ký cùng định dạng với api/_lib/session.js (header.payload.sig,
// HMAC-SHA256, base64url) để api/unlock.js (chạy Node) và middleware này tương thích nhau.

const BYPASS_PATHS = new Set(['/api/unlock', '/api/lock', '/lock.html', '/robots.txt', '/favicon.svg']);

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  header.split(';').forEach(part => {
    const i = part.indexOf('=');
    if (i === -1) return;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  });
  return out;
}

function bytesToB64url(bytes) {
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlToBytes(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const bin = atob(str);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function hmacSha256B64url(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return bytesToB64url(new Uint8Array(sig));
}

async function sha256Hex(message) {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(message));
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function normalizeCode(code) {
  return String(code || '').replace(/\s+/g, '').toLowerCase();
}

async function verifyToken(token, secret) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, sig] = parts;
  const expected = await hmacSha256B64url(secret, h + '.' + p);
  if (!constantTimeEqual(sig, expected)) return null;
  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(p)));
  } catch {
    return null;
  }
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

async function hasValidAccess(request) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;
  const cookies = parseCookies(request.headers.get('cookie'));
  const payload = await verifyToken(cookies.access, secret);
  if (!payload || !payload.h) return false;

  // Mã đã dùng để tạo cookie này phải VẪN còn trong ACCESS_CODES hiện tại –
  // nếu admin đã xóa mã đó, cookie cũ bị từ chối ngay ở lần tải trang kế tiếp.
  const validCodes = String(process.env.ACCESS_CODES || '').split(',').map(s => s.trim()).filter(Boolean);
  let stillValid = false;
  for (const candidate of validCodes) {
    const h = await sha256Hex(normalizeCode(candidate));
    if (constantTimeEqual(h, payload.h)) stillValid = true;
  }
  return stillValid;
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (BYPASS_PATHS.has(url.pathname)) return;

  if (await hasValidAccess(request)) return;

  url.pathname = '/lock.html';
  url.search = '';
  return Response.redirect(url, 302);
}
