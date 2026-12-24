const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const specPath = path.join(__dirname, '../../../docs/openapi.json');

// GET /api/docs/openapi.json
router.get('/openapi.json', (_req, res) => {
  res.sendFile(specPath);
});

// GET /api/docs - Lightweight, zero-dependency API explorer
router.get('/', (_req, res) => {
  let spec = { info: { title: 'NicheLink API', version: '1.0.0' }, paths: {} };
  try {
    spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  } catch (_err) {
    // Fallback empty spec
  }

  const rows = [];
  for (const [route, methods] of Object.entries(spec.paths || {})) {
    for (const [method, meta] of Object.entries(methods)) {
      const m = method.toUpperCase();
      const badgeColor =
        m === 'GET' ? '#059669' : m === 'POST' ? '#4f46e5' : m === 'PUT' ? '#d97706' : '#dc2626';
      const locked = meta.security?.length ? 'Auth' : 'Public';
      const tag = meta.tags?.[0] || 'General';
      rows.push(
        `<tr>
          <td><span style="background:${badgeColor};color:#fff;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;">${m}</span></td>
          <td><code>/api${route}</code></td>
          <td>${tag}</td>
          <td>${locked}</td>
          <td>${meta.summary || ''}</td>
        </tr>`
      );
    }
  }

  res.setHeader('Content-Type', 'text/html');
  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${spec.info.title} — Docs</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #fafaf9; color: #0f172a; max-width: 1080px; margin: 0 auto; padding: 32px 20px; }
    h1 { margin: 0 0 6px; font-size: 28px; }
    p.sub { color: #475569; margin: 0 0 24px; }
    a.json { display: inline-block; margin-bottom: 20px; color: #4338ca; font-weight: 600; text-decoration: none; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    th, td { text-align: left; padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
    th { background: #f8fafc; color: #475569; text-transform: uppercase; font-size: 11px; letter-spacing: .04em; }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 5px; font-size: 12px; }
  </style>
</head>
<body>
  <h1>${spec.info.title} <span style="color:#64748b;font-weight:500;font-size:18px;">v${spec.info.version}</span></h1>
  <p class="sub">${spec.info.description || ''}</p>
  <a class="json" href="/api/docs/openapi.json">Download OpenAPI 3.0 Spec (JSON) →</a>
  <table>
    <thead><tr><th>Method</th><th>Endpoint</th><th>Group</th><th>Access</th><th>Description</th></tr></thead>
    <tbody>${rows.join('')}</tbody>
  </table>
</body>
</html>`);
});

module.exports = router;
