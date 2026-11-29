function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').json(body);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body || '{}'); } catch { return {}; }
  }
  return new Promise(resolve => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

function withHandler(fn, methods) {
  return async (req, res) => {
    try {
      if (methods && !methods.includes(req.method)) {
        return send(res, 405, { ok: false, msg: 'Phương thức không được hỗ trợ' });
      }
      await fn(req, res);
    } catch (e) {
      console.error('Lỗi API', req.url, e && e.stack ? e.stack : e);
      if (!res.headersSent) send(res, 500, { ok: false, msg: 'Có lỗi xảy ra, vui lòng thử lại sau' });
    }
  };
}

module.exports = { send, readBody, withHandler };
