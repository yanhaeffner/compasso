// Compasso — servidor local da família.
// Serve o app para todos os aparelhos da rede de casa e sincroniza os caminhos, guardando tudo em SQLite.
const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = +(process.env.PORT || 1112);
const HOST = process.env.HOST || '0.0.0.0';
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const SRC = process.env.SRC_DIR || path.join(__dirname, '..', 'src');
const APP = process.env.APP_FILE || path.join(__dirname, 'Compasso.html');
const TLS_CERT = process.env.TLS_CERT, TLS_KEY = process.env.TLS_KEY;
const MAX_BODY = 8 * 1024 * 1024;

// O app servido é sempre o mais recente: montado a partir de src/ quando existe, senão o Compasso.html pronto.
let builder = null;
try { builder = require(path.join(__dirname, '..', 'build.js')).buildHtml; } catch (e) { }
function appHtml() {
  if (builder && fs.existsSync(path.join(SRC, 'index.html'))) return builder(SRC);
  return fs.readFileSync(APP, 'utf8');
}
let cached = null, cachedAt = 0;
function getApp() { // recarrega no máximo a cada 2 s (edições em src/ aparecem sem reiniciar)
  if (!cached || Date.now() - cachedAt > 2000) { cached = appHtml(); cachedAt = Date.now(); }
  return cached;
}

const ICON = (size, pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${pad ? 0 : 14}" fill="#1d4f91"/><g transform="translate(8 6) scale(.75)" fill="#fff"><rect x="30.2" y="1" width="3.6" height="13" rx="1"/><rect x="25.5" y="4.6" width="13" height="3.6" rx="1"/><circle cx="32" cy="38" r="22" fill="none" stroke="#fff" stroke-width="3"/><path d="M32 19 L36.5 38 L27.5 38 Z" fill="#e2bb55"/><path d="M32 57 L36.5 38 L27.5 38 Z" opacity=".6"/><circle cx="32" cy="38" r="2.6"/></g></svg>`;
const MANIFEST = JSON.stringify({
  name: 'Compasso', short_name: 'Compasso', lang: 'pt-BR', start_url: './', display: 'standalone',
  background_color: '#fbfaf6', theme_color: '#1d4f91',
  description: 'Educação personalizada e católica, do nascimento à primeira infância.',
  icons: [{ src: 'icon-512.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: 'icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }]
});

fs.mkdirSync(DATA, { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'compasso.db'));
db.exec(`CREATE TABLE IF NOT EXISTS caminhos (
  familia TEXT NOT NULL, tutor_id TEXT NOT NULL, child_id TEXT NOT NULL,
  payload TEXT NOT NULL, atualizado TEXT NOT NULL,
  PRIMARY KEY (familia, tutor_id, child_id));
CREATE TABLE IF NOT EXISTS historico (
  id INTEGER PRIMARY KEY AUTOINCREMENT, familia TEXT NOT NULL, tutor_id TEXT NOT NULL,
  child_id TEXT NOT NULL, payload TEXT NOT NULL, criado TEXT NOT NULL);`);
const upsert = db.prepare(`INSERT INTO caminhos (familia, tutor_id, child_id, payload, atualizado) VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (familia, tutor_id, child_id) DO UPDATE SET payload = excluded.payload, atualizado = excluded.atualizado`);
const hist = db.prepare('INSERT INTO historico (familia, tutor_id, child_id, payload, criado) VALUES (?, ?, ?, ?, ?)');
const lastHist = db.prepare('SELECT criado FROM historico WHERE familia = ? AND tutor_id = ? AND child_id = ? ORDER BY id DESC LIMIT 1');
const list = db.prepare('SELECT tutor_id, child_id, payload, atualizado FROM caminhos WHERE familia = ?');

// A palavra da família nunca é guardada: só o seu hash identifica o espaço da família.
const familyId = tok => crypto.createHash('sha256').update('compasso:' + tok.normalize('NFC').trim()).digest('hex');

const proto = TLS_CERT && TLS_KEY ? 'https' : 'http';
// Endereços para abrir em outros aparelhos. Em container, PUBLIC_URL informa o endereço visto pela rede de casa.
function lanUrls() {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.split(',').map(s => s.trim()).filter(Boolean);
  if (process.env.IN_CONTAINER) return []; // o IP interno do container não serve para os outros aparelhos
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || [])
    if (a.family === 'IPv4' && !a.internal) out.push(`${proto}://${a.address}:${PORT}`);
  return out;
}

function send(res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(code, Object.assign({
    'Content-Type': type,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-Compasso-Familia',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }, extra));
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, fail) => {
    let n = 0; const parts = [];
    req.on('data', c => { n += c.length; if (n > MAX_BODY) { fail(new Error('grande demais')); req.destroy(); } else parts.push(c); });
    req.on('end', () => ok(Buffer.concat(parts).toString('utf8')));
    req.on('error', fail);
  });
}

async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'OPTIONS') return send(res, 204, '');
    if (req.method === 'GET' && ['/', '/index.html', '/Compasso.html'].includes(url.pathname)) return send(res, 200, getApp(), 'text/html; charset=utf-8');
    if (url.pathname === '/manifest.webmanifest') return send(res, 200, MANIFEST, 'application/manifest+json');
    if (url.pathname === '/icon-512.svg' || url.pathname === '/icon-180.svg') return send(res, 200, ICON(512, false), 'image/svg+xml', { 'Cache-Control': 'max-age=86400' });
    if (url.pathname === '/icon-maskable.svg') return send(res, 200, ICON(512, true), 'image/svg+xml', { 'Cache-Control': 'max-age=86400' });
    if (url.pathname === '/favicon.ico') return send(res, 200, ICON(64, false), 'image/svg+xml');
    if (url.pathname === '/api/ping') return send(res, 200, { app: 'compasso', v: 1 });
    if (url.pathname === '/api/info') return send(res, 200, { app: 'compasso', v: 1, enderecos: lanUrls(), https: proto === 'https' });
    if (url.pathname === '/api/caminhos') {
      const tok = req.headers['x-compasso-familia'] || '';
      if (tok.length < 8) return send(res, 401, { erro: 'Palavra da família ausente ou curta.' });
      const fam = familyId(tok);
      if (req.method === 'GET') {
        return send(res, 200, list.all(fam).map(r => ({ tutorId: r.tutor_id, childId: r.child_id, atualizado: r.atualizado, payload: JSON.parse(r.payload) })));
      }
      if (req.method === 'POST') {
        const b = JSON.parse(await readBody(req));
        if (!b.tutorId || !b.childId || b.payload?.tipo !== 'compasso-caminho') return send(res, 400, { erro: 'Dados inválidos.' });
        const t = new Date().toISOString(), p = JSON.stringify(b.payload);
        upsert.run(fam, String(b.tutorId), String(b.childId), p, t);
        // histórico: no máximo uma foto por hora, para poder voltar atrás
        const last = lastHist.get(fam, String(b.tutorId), String(b.childId));
        if (!last || Date.now() - Date.parse(last.criado) > 3600e3) hist.run(fam, String(b.tutorId), String(b.childId), p, t);
        return send(res, 200, { ok: true, atualizado: t });
      }
    }
    send(res, 404, { erro: 'Não encontrado.' });
  } catch (e) {
    send(res, 400, { erro: e.message });
  }
}

const server = proto === 'https'
  ? https.createServer({ cert: fs.readFileSync(TLS_CERT), key: fs.readFileSync(TLS_KEY) }, handler)
  : http.createServer(handler);
server.listen(PORT, HOST, () => {
  console.log(`Compasso rodando. Dados em ${DATA}`);
  console.log(`  Neste computador: ${proto}://localhost:${PORT}`);
  const urls = lanUrls();
  for (const u of urls) console.log(`  Na rede de casa:  ${u}`);
  if (!urls.length) console.log('  Na rede de casa:  use o IP deste computador na porta ' + PORT + ' (defina PUBLIC_URL para o app mostrá-lo)');
});
