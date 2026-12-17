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
const HTTPS_PORT = +(process.env.HTTPS_PORT || 0); // porta extra com HTTPS (certificado da própria casa), para ditado por voz e criptografia nativa no celular
const MAX_BODY = 8 * 1024 * 1024;
// Modo hospedado (internet): palavra forte, limite de tentativas, backups e cabeçalhos de segurança.
const HOSTED = process.env.HOSTED === '1';
const PEPPER = process.env.FAMILY_PEPPER || ''; // segredo do servidor; guardar bem (veja DEPLOY.md)
if (HOSTED && PEPPER.length < 16) { console.error('Modo hospedado exige FAMILY_PEPPER (16+ caracteres). Veja DEPLOY.md.'); process.exit(1); }
const BACKUP_KEEP = +(process.env.BACKUP_KEEP || 14);
const BACKUP_EVERY_H = +(process.env.BACKUP_EVERY_H || 6);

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
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }, { src: 'icon-512.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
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
db.exec(`CREATE TABLE IF NOT EXISTS convites (hash TEXT PRIMARY KEY, familia TEXT NOT NULL, expira INTEGER NOT NULL, usado INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS pedidos (id TEXT PRIMARY KEY, familia TEXT NOT NULL, cv_hash TEXT NOT NULL, nome TEXT NOT NULL, pub TEXT NOT NULL,
  criado INTEGER NOT NULL, estado TEXT NOT NULL DEFAULT 'pendente', blob TEXT);`);
// Cada família é registrada na criação (palavra gerada pelo app). O identificador (hash) é chave primária: unicidade garantida pelo banco.
db.exec(`CREATE TABLE IF NOT EXISTS familias (familia TEXT PRIMARY KEY, criada TEXT NOT NULL);
INSERT OR IGNORE INTO familias (familia, criada) SELECT DISTINCT familia, MIN(atualizado) FROM caminhos GROUP BY familia;`);
const famCria = db.prepare('INSERT INTO familias (familia, criada) VALUES (?, ?)');
const famTem = db.prepare('SELECT 1 FROM familias WHERE familia = ?');
const famConta = db.prepare('SELECT COUNT(*) n FROM familias');
const MAX_FAMILIAS = +(process.env.MAX_FAMILIAS || (HOSTED ? 500 : 100000));
const sha = x => crypto.createHash('sha256').update(x).digest('hex');
const ConviteIns = db.prepare('INSERT OR REPLACE INTO convites (hash, familia, expira, usado) VALUES (?, ?, ?, 0)');
const ConviteGet = db.prepare('SELECT familia, expira, usado FROM convites WHERE hash = ?');
const ConviteUso = db.prepare('UPDATE convites SET usado = 1 WHERE hash = ?');
const ConviteConta = db.prepare('SELECT COUNT(*) n FROM convites WHERE familia = ? AND usado = 0 AND expira > ?');
const PedIns = db.prepare('INSERT INTO pedidos (id, familia, cv_hash, nome, pub, criado) VALUES (?, ?, ?, ?, ?, ?)');
const PedGet = db.prepare('SELECT * FROM pedidos WHERE id = ?');
const PedLista = db.prepare("SELECT id, nome, pub, criado FROM pedidos WHERE familia = ? AND estado = 'pendente' AND criado > ? ORDER BY criado");
const PedSet = db.prepare('UPDATE pedidos SET estado = ?, blob = ? WHERE id = ? AND familia = ?');
const PedDel = db.prepare('DELETE FROM pedidos WHERE id = ?');
const limpar = () => { const t = Date.now(); db.prepare('DELETE FROM convites WHERE expira < ?').run(t - 864e5); db.prepare('DELETE FROM pedidos WHERE criado < ?').run(t - 864e5); };
limpar(); setInterval(limpar, 3600e3).unref?.();
const list = db.prepare('SELECT tutor_id, child_id, payload, atualizado FROM caminhos WHERE familia = ?');

// A palavra da família nunca é guardada: só o seu hash identifica o espaço da família.
// No modo hospedado usa scrypt (lento de propósito) com o segredo do servidor, para que um vazamento do banco não revele as palavras.
const famCache = new Map();
function familyId(tok) {
  const t = tok.normalize('NFC').trim();
  if (!HOSTED) return crypto.createHash('sha256').update('compasso:' + t).digest('hex');
  let v = famCache.get(t);
  if (!v) {
    v = crypto.scryptSync(t, 'compasso:v2:' + PEPPER, 32, { N: 16384, r: 8, p: 1 }).toString('hex');
    if (famCache.size > 500) famCache.clear();
    famCache.set(t, v);
  }
  return v;
}
// Conta palavras DISTINTAS desconhecidas por endereço (repetir a mesma, como no sincronismo automático, não conta).
const novas = new Map();
function novaPalavraDemais(ip, fam) {
  const now = Date.now(); let m = novas.get(ip);
  if (!m) { m = new Map(); novas.set(ip, m); }
  for (const [f, t] of m) if (now - t > 3600e3) m.delete(f);
  if (m.has(fam)) return false;
  if (m.size >= 10) return true;
  m.set(fam, now); return false;
}

// Limite de tentativas por endereço (só em memória). Janela deslizante simples.
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now(); let a = hits.get(key);
  if (!a) { a = []; hits.set(key, a); }
  while (a.length && now - a[0] > windowMs) a.shift();
  if (a.length >= max) return true;
  a.push(now); return false;
}
setInterval(() => { const now = Date.now(); for (const [k, a] of hits) if (!a.length || now - a[a.length - 1] > 3600e3) hits.delete(k); }, 600e3).unref?.();
const clientIp = req => (process.env.TRUST_PROXY === '1' && (req.headers['fly-client-ip'] || (req.headers['x-forwarded-for'] || '').split(',')[0].trim())) || req.socket.remoteAddress || '?';

// Backup automático: cópia consistente do banco (VACUUM INTO), mantendo as últimas BACKUP_KEEP.
const BK_DIR = path.join(DATA, 'backups');
function backup() {
  try {
    fs.mkdirSync(BK_DIR, { recursive: true });
    const f = path.join(BK_DIR, 'compasso-' + new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-') + '.db');
    if (!fs.existsSync(f)) db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`);
    const all = fs.readdirSync(BK_DIR).filter(n => /^compasso-.*\.db$/.test(n)).sort();
    for (const n of all.slice(0, Math.max(0, all.length - BACKUP_KEEP))) fs.rmSync(path.join(BK_DIR, n), { force: true });
  } catch (e) { console.log('Backup falhou:', e.message); }
}
if (BACKUP_EVERY_H > 0) { setTimeout(backup, 30e3).unref?.(); setInterval(backup, BACKUP_EVERY_H * 3600e3).unref?.(); }

const proto = TLS_CERT && TLS_KEY ? 'https' : 'http';
// Certificado autoassinado para a rede de casa, gerado uma vez com openssl e guardado em DATA/tls.
function httpsHosts() {
  const hosts = new Set(['localhost']);
  const ips = new Set(['127.0.0.1']);
  for (const u of (process.env.PUBLIC_URL || '').split(',')) { try { const h = new URL(u.trim()).hostname; if (h) (/^[\d.]+$/.test(h) ? ips : hosts).add(h); } catch (e) { } }
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal) ips.add(a.address);
  return { hosts: [...hosts], ips: [...ips] };
}
function selfSigned() {
  const dir = path.join(DATA, 'tls'), cert = path.join(dir, 'cert.pem'), key = path.join(dir, 'key.pem'), meta = path.join(dir, 'hosts.json');
  const { hosts, ips } = httpsHosts(), sig = JSON.stringify({ hosts, ips });
  if (!(fs.existsSync(cert) && fs.existsSync(key) && fs.existsSync(meta) && fs.readFileSync(meta, 'utf8') === sig)) {
    fs.mkdirSync(dir, { recursive: true });
    const san = [...hosts.map(h => 'DNS:' + h), ...ips.map(i => 'IP:' + i)].join(',');
    require('node:child_process').execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert, '-days', '3650', '-subj', '/CN=Compasso', '-addext', 'subjectAltName=' + san], { stdio: 'ignore' });
    fs.writeFileSync(meta, sig);
  }
  return { cert: fs.readFileSync(cert), key: fs.readFileSync(key) };
}
function httpsUrls() {
  if (!HTTPS_PORT) return [];
  const { hosts, ips } = httpsHosts(), out = [];
  const pub = (process.env.PUBLIC_URL || '').split(',').map(u => { try { return new URL(u.trim()).hostname; } catch (e) { return ''; } }).filter(Boolean);
  for (const h of (pub.length ? pub : (process.env.IN_CONTAINER ? [] : ips.filter(i => i !== '127.0.0.1')))) out.push('https://' + h + ':' + HTTPS_PORT);
  return out;
}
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
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY'
  }, HOSTED ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}, extra));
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

/* ---------- Evangelho do dia (busca no Vatican News, com cache em disco, para funcionar depois sem internet) ---------- */
const EV_DIR = path.join(DATA, 'evangelho');
const evUrl = d => 'https://www.vaticannews.va/pt/palavra-do-dia/' + d.replaceAll('-', '/') + '.html';
const ENT = { laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ordm: 'º', ordf: 'ª' }, ACC = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', cedil: '\u0327', uml: '\u0308' };
const htmlDecode = s => s.replace(/&([a-zA-Z])(acute|grave|circ|tilde|cedil|uml);/g, (m, b, a) => (b + ACC[a]).normalize('NFC')).replace(/&(laquo|raquo|ndash|mdash|hellip|rsquo|lsquo|ldquo|rdquo|ordm|ordf);/g, (m, n) => ENT[n]).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCharCode(parseInt(n, 16))).replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
function parseEvangelho(html) {
  let t = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ').replace(/<\/(p|div|h\d|li|section|article|span)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ');
  t = htmlDecode(t).replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n');
  const refRe = /(Mateus|Marcos|Lucas|João)\s+(\d+)\s*[,.]\s*(\d[\d\-–—.,\sab]*\d[ab]?|\d)/g;
  const clean = s => s.replace(/[–—]/g, '-').replace(/\s+/g, ' ').replace(/\s*([,.\-])\s*/g, '$1').trim();
  const h = /Proclamação do Evangelho de Jesus Cristo segundo\s+(Mateus|Marcos|Lucas|João)/i.exec(t);
  let ref = null, texto = '';
  if (h) {
    const before = t.slice(Math.max(0, h.index - 500), h.index), after = t.slice(h.index, h.index + 400);
    let last = null, m; refRe.lastIndex = 0; while ((m = refRe.exec(before))) last = m;
    if (!last) { refRe.lastIndex = 0; last = refRe.exec(after); }
    if (last) ref = clean(last[1] + ' ' + last[2] + ',' + last[3]);
    const rest = t.slice(h.index), end = /\n\s*(Palavra da Salvação|Palavra do Senhor)/i.exec(rest);
    const lines = rest.slice(0, end ? end.index : 3000).split('\n').slice(1).map(s => s.trim()).filter(s => s && !/^(Glória a vós|Aleluia)/i.test(s) && !/^(Mateus|Marcos|Lucas|João)\s+\d/.test(s));
    texto = lines.join('\n');
  }
  if (!ref) { const k = t.search(/Evangelho do Dia/i); if (k >= 0) { refRe.lastIndex = 0; const m = refRe.exec(t.slice(k, k + 1200)); if (m) ref = clean(m[1] + ' ' + m[2] + ',' + m[3]); } }
  if (!ref) return null;
  if (texto.length < 60) texto = '';
  return { ref, texto };
}
const evInflight = new Map();
async function evangelhoDe(date) {
  const f = path.join(EV_DIR, date + '.json');
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  if (evInflight.has(date)) return evInflight.get(date);
  const p = (async () => {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 9000);
    try {
      const r = await fetch(evUrl(date), { signal: ac.signal, headers: { 'User-Agent': 'Compasso/1.0 (app local da familia)', 'Accept-Language': 'pt-BR' } });
      if (!r.ok) throw new Error('a fonte respondeu ' + r.status);
      const j = parseEvangelho(await r.text()); if (!j) throw new Error('não consegui ler a página da fonte');
      j.data = date; j.fonte = evUrl(date);
      fs.mkdirSync(EV_DIR, { recursive: true }); fs.writeFileSync(f, JSON.stringify(j));
      return j;
    } finally { clearTimeout(to); evInflight.delete(date); }
  })();
  evInflight.set(date, p); return p;
}
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
async function prefetchEvangelho() { // hoje e os próximos 14 dias, devagar, para continuar funcionando sem internet
  for (let i = 0; i < 15; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    try { await evangelhoDe(isoLocal(d)); } catch (e) { if (i === 0) console.log('Evangelho do dia: ' + e.message); break; }
    await new Promise(r => setTimeout(r, 1500));
  }
}
setTimeout(prefetchEvangelho, 5000); setInterval(prefetchEvangelho, 6 * 3600e3).unref?.();

async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const ip = clientIp(req);
  try {
    if (HOSTED && url.pathname === '/api/ping') return send(res, 200, { app: 'compasso', v: 1 });
    if (HOSTED && url.pathname.startsWith('/api/') && limited('api:' + ip, 120, 60e3)) return send(res, 429, { erro: 'Muitas requisições. Tente de novo em instantes.' }, undefined, { 'Retry-After': '60' });
    if (req.method === 'OPTIONS') return send(res, 204, '');
    if (req.method === 'GET' && ['/', '/index.html', '/Compasso.html'].includes(url.pathname)) return send(res, 200, getApp(), 'text/html; charset=utf-8');
    if (url.pathname === '/manifest.webmanifest') return send(res, 200, MANIFEST, 'application/manifest+json');
    { // PNG: o iPhone ignora SVG no apple-touch-icon e mostraria só a letra "C"
      const mm = /^\/(icon-(?:180|192|512|maskable))\.png$/.exec(url.pathname);
      if (mm) { try { return send(res, 200, fs.readFileSync(path.join(__dirname, 'icons', mm[1] + '.png')), 'image/png', { 'Cache-Control': 'max-age=86400' }); } catch (e) { } }
    }
    if (url.pathname === '/apple-touch-icon.png' || url.pathname === '/apple-touch-icon-precomposed.png') { try { return send(res, 200, fs.readFileSync(path.join(__dirname, 'icons', 'icon-180.png')), 'image/png', { 'Cache-Control': 'max-age=86400' }); } catch (e) { } }
    if (url.pathname === '/icon-512.svg' || url.pathname === '/icon-180.svg') return send(res, 200, ICON(512, false), 'image/svg+xml', { 'Cache-Control': 'max-age=86400' });
    if (url.pathname === '/icon-maskable.svg') return send(res, 200, ICON(512, true), 'image/svg+xml', { 'Cache-Control': 'max-age=86400' });
    if (url.pathname === '/favicon.ico') return send(res, 200, ICON(64, false), 'image/svg+xml');
    if (url.pathname === '/api/ping') return send(res, 200, { app: 'compasso', v: 1 });
    if (url.pathname === '/api/info') return send(res, 200, { app: 'compasso', v: 1, codigoDerivado: HOSTED, enderecos: lanUrls(), enderecosHttps: httpsUrls(), https: proto === 'https' || !!req.socket.encrypted });
    if (url.pathname === '/api/evangelho' && req.method === 'GET') {
      const dt = url.searchParams.get('data') || '';
      const t0 = /^\d{4}-\d{2}-\d{2}$/.test(dt) ? Date.parse(dt + 'T12:00:00') : NaN;
      if (isNaN(t0) || Math.abs(t0 - Date.now()) > 400 * 864e5) return send(res, 400, { erro: 'Data inválida.' });
      try { return send(res, 200, await evangelhoDe(dt)); } catch (e) { return send(res, 502, { erro: e.message || 'sem acesso à fonte' }); }
    }
    // --- Entrada na família com aprovação: o convite NÃO leva a palavra; um responsável precisa permitir ---
    if (url.pathname === '/api/entrar' || url.pathname.startsWith('/api/entrar/')) {
      if (HOSTED && limited('entrar:' + ip, 20, 3600e3)) return send(res, 429, { erro: 'Muitas tentativas. Aguarde um pouco.' }, undefined, { 'Retry-After': '3600' });
      if (req.method === 'POST' && url.pathname === '/api/entrar') {
        const b = JSON.parse(await readBody(req));
        const cv = String(b.cv || ''), nome = String(b.nome || '').trim().slice(0, 60), pub = JSON.stringify(b.pub || {});
        if (cv.length < 16 || !nome || pub.length > 600 || !b.pub?.x || !b.pub?.y) return send(res, 400, { erro: 'Dados inválidos.' });
        const c = ConviteGet.get(sha(cv));
        if (!c || c.usado || c.expira < Date.now()) return send(res, 410, { erro: 'Convite inválido, usado ou vencido. Peça um novo.' });
        ConviteUso.run(sha(cv));
        const id = crypto.randomBytes(16).toString('hex');
        PedIns.run(id, c.familia, sha(cv), nome, pub, Date.now());
        return send(res, 200, { id });
      }
      if (req.method === 'GET') {
        const id = url.pathname.split('/')[3] || '', cv = url.searchParams.get('cv') || '';
        const r = /^[0-9a-f]{32}$/.test(id) ? PedGet.get(id) : null;
        if (!r || r.cv_hash !== sha(cv)) return send(res, 404, { erro: 'Pedido não encontrado ou vencido.' });
        if (r.estado === 'aprovado') { PedDel.run(id); return send(res, 200, { estado: 'aprovado', blob: r.blob }); }
        if (r.estado === 'recusado') { PedDel.run(id); return send(res, 200, { estado: 'recusado' }); }
        return send(res, 200, { estado: 'pendente' });
      }
    }
    if (['/api/caminhos', '/api/convites', '/api/pedidos', '/api/familias'].includes(url.pathname) || url.pathname.startsWith('/api/pedidos/')) {
      const tok = req.headers['x-compasso-familia'] || '';
      if (tok.length < 8) return send(res, 401, { erro: 'Palavra da família ausente ou curta.' });
      // Hospedado: o app manda só um código derivado ("v2." + 64 hex); a força da palavra é checada no app.
      if (HOSTED && !/^v2\.[0-9a-f]{64}$/.test(tok)) return send(res, 401, { erro: 'Atualize o Compasso: este servidor só aceita a versão nova do app.' });
      // Tentar palavras diferentes é tentativa de adivinhar: poucas "palavras desconhecidas" por hora e por endereço.
      const fam = familyId(tok);
      // Criar família: a palavra é gerada pelo app; o banco rejeita palavra repetida (409) e o app gera outra.
      if (url.pathname === '/api/familias' && req.method === 'POST') {
        if (HOSTED && limited('criar:' + ip, 5, 3600e3)) return send(res, 429, { erro: 'Muitas famílias criadas deste endereço. Aguarde um pouco.' }, undefined, { 'Retry-After': '3600' });
        if (famConta.get().n >= MAX_FAMILIAS) return send(res, 503, { erro: 'Este servidor atingiu o limite de famílias.' });
        try { famCria.run(fam, new Date().toISOString()); } catch (e) { return send(res, 409, { erro: 'Palavra já existe.' }); }
        return send(res, 201, { ok: true });
      }
      if (!famTem.get(fam)) {
        if (HOSTED && novaPalavraDemais(ip, fam)) return send(res, 429, { erro: 'Muitas tentativas com palavras desconhecidas. Aguarde um pouco.' }, undefined, { 'Retry-After': '3600' });
        return send(res, 401, { erro: 'Família não encontrada. Crie uma família ou use a palavra de uma família que já existe.', codigo: 'sem-familia' });
      }
      // Convites e pedidos: só quem já é da família (tem a palavra) cria convites, vê pedidos e decide.
      if (url.pathname === '/api/convites' && req.method === 'POST') {
        const b = JSON.parse(await readBody(req)); const h = String(b.hash || '');
        if (!/^[0-9a-f]{64}$/.test(h)) return send(res, 400, { erro: 'Dados inválidos.' });
        if (ConviteConta.get(fam, Date.now()).n >= 10) return send(res, 429, { erro: 'Convites demais em aberto. Aguarde vencerem.' });
        ConviteIns.run(h, fam, Date.now() + 864e5);
        return send(res, 200, { ok: true, expira: Date.now() + 864e5 });
      }
      if (url.pathname === '/api/pedidos' && req.method === 'GET') {
        return send(res, 200, PedLista.all(fam, Date.now() - 864e5).map(r => ({ id: r.id, nome: r.nome, pub: JSON.parse(r.pub), criado: r.criado })));
      }
      if (url.pathname.startsWith('/api/pedidos/') && req.method === 'POST') {
        const id = url.pathname.split('/')[3] || '', b = JSON.parse(await readBody(req));
        const r = /^[0-9a-f]{32}$/.test(id) ? PedGet.get(id) : null;
        if (!r || r.familia !== fam || r.estado !== 'pendente') return send(res, 404, { erro: 'Pedido não encontrado.' });
        if (b.acao === 'aprovar') { if (!b.blob || String(b.blob).length > 2000) return send(res, 400, { erro: 'Dados inválidos.' }); PedSet.run('aprovado', String(b.blob), id, fam); }
        else if (b.acao === 'recusar') PedSet.run('recusado', null, id, fam);
        else return send(res, 400, { erro: 'Ação inválida.' });
        return send(res, 200, { ok: true });
      }
      if (url.pathname === '/api/caminhos' && req.method === 'GET') {
        return send(res, 200, list.all(fam).map(r => ({ tutorId: r.tutor_id, childId: r.child_id, atualizado: r.atualizado, payload: JSON.parse(r.payload) })));
      }
      if (url.pathname === '/api/caminhos' && req.method === 'POST') {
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
if (HTTPS_PORT && proto !== 'https') {
  try {
    const c = selfSigned();
    https.createServer(c, handler).listen(HTTPS_PORT, HOST, () => console.log('  HTTPS (certificado da casa): porta ' + HTTPS_PORT + (httpsUrls().length ? '  ' + httpsUrls().join('  ') : '')));
  } catch (e) { console.log('HTTPS não iniciado (precisa do openssl):', e.message); }
}
