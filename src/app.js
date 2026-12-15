{
/* ================= Compasso — lógica ================= */
const KEY = 'compasso.v1';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => new Date().toISOString();
const pad = n => String(n).padStart(2, '0');
const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseLocal = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDate = s => { if (!s) return ''; const d = parseLocal(s.slice(0, 10)); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); };

const LOGO = (size = 32, cls = '') => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <rect x="30.2" y="1" width="3.6" height="13" rx="1" fill="currentColor"/><rect x="25.5" y="4.6" width="13" height="3.6" rx="1" fill="currentColor"/>
  <circle cx="32" cy="38" r="22" fill="none" stroke="currentColor" stroke-width="2.6"/>
  <g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M32 57v-3M54 38h-3M10 38h3"/></g>
  <g class="compass-needle" style="transform-origin:32px 38px"><path d="M32 19 L36.5 38 L27.5 38 Z" fill="#d9a92b"/><path d="M32 57 L36.5 38 L27.5 38 Z" fill="currentColor" opacity=".55"/></g>
  <circle cx="32" cy="38" r="2.6" fill="currentColor"/></svg>`;

const ICONS = {
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  trilhas: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  plano: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M4 10h16M8 14l2 2 4-4"/>',
  diario: '<path d="M5 3h11l3 3v15H5z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
  mais: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

/* ---------- estado ---------- */
const blank = () => ({ v: 1, me: null, children: [], current: null, plans: {}, journal: [], marcos: {}, reunioes: [], familia: { missao: '', valores: '', metas: '', atualizado: null } });
let S;
let memoryOnly = false;
function load() {
  try { const raw = localStorage.getItem(KEY); S = raw ? Object.assign(blank(), JSON.parse(raw)) : blank(); }
  catch (e) { memoryOnly = true; S = blank(); }
}
function saveRaw() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { memoryOnly = true; } }
function save() { saveRaw(); if (typeof scheduleSync === 'function') scheduleSync(); }
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

/* ---------- idade e fase ---------- */
function ageMonths(birth) {
  const b = parseLocal(birth), n = new Date();
  let m = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
  if (n.getDate() < b.getDate()) m -= 1;
  if (n < b) return -((b - n) / (30.44 * 864e5));
  return m + (n.getDate() >= b.getDate() ? (n.getDate() - b.getDate()) / 30.44 : 0);
}
function stageOf(child) {
  if (!child?.nascimento) return STAGES[1];
  const m = ageMonths(child.nascimento);
  if (m < 0) return STAGES[0];
  return STAGES.find(s => m >= s.min && m < s.max) || STAGES[STAGES.length - 1];
}
function ageLabel(child) {
  const m = ageMonths(child.nascimento);
  if (m < 0) { const w = Math.round(-m * 4.345); return `nasce em cerca de ${w} semana${w === 1 ? '' : 's'}`; }
  if (m < 1) { const d = Math.floor((new Date() - parseLocal(child.nascimento)) / 864e5); return `${d} dia${d === 1 ? '' : 's'}`; }
  if (m < 24) { const mm = Math.floor(m); return `${mm} ${mm === 1 ? 'mês' : 'meses'}`; }
  const y = Math.floor(m / 12), r = Math.floor(m % 12);
  return `${y} ano${y > 1 ? 's' : ''}${r ? ` e ${r} ${r === 1 ? 'mês' : 'meses'}` : ''}`;
}
const isSmall = st => ['gest', 'rn', 'b1', 'b2', 't1'].includes(st.id);
const contentFor = (mod, stId) => { for (const k in mod.conteudo) if (k.split(',').includes(stId)) return mod.conteudo[k]; return null; };
const child = () => S.children.find(c => c.id === S.current) || S.children[0] || null;

/* ---------- temperamento ---------- */
function scoreQuiz(quiz, ans) {
  let R = 0, P = 0, nR = 0, nP = 0;
  quiz.forEach((q, i) => { const v = q.s * ((ans[i] ?? 2) - 2) / 2; if (q.e === 'R') { R += v; nR++; } else { P += v; nP++; } });
  R /= nR; P /= nP;
  const raw = { colerico: (1 + R) * (1 + P), sanguineo: (1 + R) * (1 - P), melancolico: (1 - R) * (1 + P), fleumatico: (1 - R) * (1 - P) };
  const tot = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
  const pct = {}; for (const k in raw) pct[k] = Math.round(raw[k] / tot * 100);
  const ord = Object.keys(pct).sort((a, b) => pct[b] - pct[a]);
  return { R: +R.toFixed(2), P: +P.toFixed(2), pct, primario: ord[0], secundario: ord[1], data: localDate() };
}
const tempName = t => t ? `${TEMPS[t.primario].nome}${t.pct[t.secundario] >= 22 ? '-' + TEMPS[t.secundario].nome.toLowerCase() : ''}` : 'Ainda não identificado';
const childTemp = c => c?.temps?.length ? c.temps[c.temps.length - 1] : null;
function tempBars(t) {
  return Object.keys(TEMPS).map(k => `<div class="trow"><span>${TEMPS[k].nome}</span><div class="bar"><i style="width:${t.pct[k]}%;background:${TEMPS[k].cor}"></i></div><span>${t.pct[k]}%</span></div>`).join('');
}

/* ---------- plano semanal ---------- */
function weekStart(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return localDate(x); }
const weekNum = ws => Math.floor(parseLocal(ws).getTime() / (7 * 864e5));
const planKey = (c, ws) => `${S.me.id}|${c.id}|${ws}`;

const VIRTUDE_SEMANA = {
  gest: [{ t: 'Unidade do casal', a: ['Rezar juntos pelo bebê todos os dias', 'Conversar sobre como cada um foi educado e o que querem para o filho'] }],
  rn: [{ t: 'Confiança', a: ['Responder ao choro com calma e presença', 'Olhar nos olhos e conversar com o bebê nas mamadas'] }],
  b1: [{ t: 'Confiança e ordem do corpo', a: ['Manter horários de sono parecidos todos os dias', 'Tempo de chão (de bruços) várias vezes ao dia'] }],
  b2: [{ t: 'Ordem do corpo', a: ['Manter a mesma sequência no ritual da noite', 'Refeições em horários regulares, à mesa com a família'] }],
  t1: [{ t: 'Ordem', a: ['Guardar um brinquedo antes de pegar outro', 'Dizer "obrigado" em casa, de todos para todos'] }, { t: 'Obediência como confiança', a: ['Dar uma instrução simples por vez e acompanhar', 'Comemorar quando atender de primeira'] }],
  t2: [{ t: 'Ordem', a: ['Guardar os brinquedos juntos antes do jantar', 'Ter um lugar fixo para sapatos e casaco'] }, { t: 'Obediência', a: ['Ordens curtas, com motivo de uma frase', 'Acompanhar até ser cumprida, sem repetir dez vezes'] }, { t: 'Generosidade', a: ['Oferecer um pedaço da fruta a alguém', 'Ajudar a guardar algo de outra pessoa'] }],
  p1: [{ t: 'Obediência', a: ['Ordem clara, com motivo breve', 'Reconhecer quando obedecer de primeira'] }, { t: 'Sinceridade', a: ['Agradecer quando contar a verdade, mesmo tendo errado', 'Contar uma história sobre a verdade'] }, { t: 'Ordem', a: ['Encargo fixo diário', 'Cada coisa no seu lugar no quarto'] }, { t: 'Generosidade', a: ['Ajudar alguém sem ser pedido', 'Separar um brinquedo para doar'] }],
  p2: [{ t: 'Obediência', a: ['Ordem clara, com motivo breve', 'Reconhecer quando obedecer de primeira'] }, { t: 'Sinceridade', a: ['Agradecer quando contar a verdade, mesmo tendo errado', 'Contar a história de um santo que foi sincero'] }, { t: 'Ordem', a: ['Preparar a roupa do dia seguinte', 'Encargo fixo diário cumprido sem lembrete'] }, { t: 'Fortaleza', a: ['Terminar o que começou', 'Esperar a vez sem reclamar, ao menos uma vez por dia'] }, { t: 'Generosidade', a: ['Uma pequena renúncia oferecida a Jesus', 'Ajudar o irmão ou um colega'] }]
};
const DEFAULT_DESAFIO = { gest: 'paciencia', rn: 'sono', b1: 'sono', b2: 'rotina', t1: 'rotina', t2: 'birras', p1: 'birras', p2: 'obediencia' };

function previousPlan(c, ws) {
  return Object.values(S.plans).filter(p => p.tutorId === S.me.id && p.childId === c.id && p.semana < ws).sort((a, b) => b.semana.localeCompare(a.semana))[0];
}
function generatePlan(c, ws) {
  const st = stageOf(c), band = isSmall(st) ? 'peq' : 'gde', wn = weekNum(ws);
  const prev = previousPlan(c, ws);
  const list = (c.desafios?.length ? c.desafios : [DEFAULT_DESAFIO[st.id]]);
  let desId = list[0], ajuste = '', n = 3;
  if (prev) {
    const pm = prev.metas.find(m => m.tipo === 'desafio');
    const idx = Math.max(0, list.indexOf(pm?.desafio));
    const nota = prev.avaliacao?.notas?.[pm?.id];
    if (nota && nota <= 2) { desId = pm.desafio; n = 2; ajuste = 'Na semana passada esta meta foi difícil. Mantivemos o foco com menos ações, para dar um passo de cada vez.'; }
    else if (nota && nota >= 4) { desId = list[(idx + 1) % list.length]; ajuste = list.length > 1 ? 'A meta anterior foi bem. Avançamos para o próximo desafio, sem abandonar o que já conquistaram.' : 'A meta foi bem na semana passada. Agora é consolidar o hábito.'; }
    else if (pm && list.includes(pm.desafio)) { desId = pm.desafio; ajuste = prev.avaliacao ? 'Mantivemos o foco para consolidar o hábito.' : ''; }
  }
  const des = DESAFIOS.find(d => d.id === desId) || DESAFIOS[0];
  const mod = MODULOS.find(m => m.id === des.modulo);
  const ct = childTemp(c);
  const metas = [];
  const acoes = arr => arr.map(t => ({ id: uid(), t, feito: [] }));
  metas.push({ id: uid(), tipo: 'desafio', desafio: des.id, titulo: des.nome, modulo: des.modulo, dica: ct && mod?.tempo?.[ct.primario] ? mod.tempo[ct.primario] : '', ajuste, acoes: acoes(des.acoes[band].slice(0, n)) });
  const vs = VIRTUDE_SEMANA[st.id]; const v = vs[wn % vs.length];
  metas.push({ id: uid(), tipo: 'virtude', titulo: `Virtude da semana: ${v.t}`, modulo: 'virtudes', dica: ct ? MODULOS.find(m => m.id === 'virtudes').tempo[ct.primario] : '', acoes: acoes(v.a) });
  const enc = ENCARGOS[st.id];
  if (enc) metas.push({ id: uid(), tipo: 'encargo', titulo: 'Encargo da semana', modulo: 'rotina', dica: 'Um encargo pequeno, todos os dias, ensina ordem e responsabilidade. Faça junto no começo.', acoes: acoes([enc[wn % enc.length]]) });
  const mt = S.me.temp;
  if (mt) { const T = TEMPS[mt.primario]; const i = wn % T.tutor.length; metas.push({ id: uid(), tipo: 'eu', titulo: `Para você: ${T.virtude.toLowerCase()}`, modulo: 'pais', dica: ct ? TEMP_COMBO[mt.primario][ct.primario] : '', acoes: acoes([T.tutor[i], T.tutor[(i + 1) % T.tutor.length]]) }); }
  else metas.push({ id: uid(), tipo: 'eu', titulo: 'Para você: conhecer-se', modulo: 'pais', dica: 'Educar começa por conhecer o próprio temperamento.', acoes: acoes(['Responder o questionário de temperamento no Compasso', 'Fazer um exame de consciência de 2 minutos antes de dormir']) });
  return { key: planKey(c, ws), tutorId: S.me.id, tutorNome: S.me.nome, childId: c.id, semana: ws, fase: st.id, metas, avaliacao: null, criado: now(), atualizado: now() };
}
function currentPlan(c) {
  const ws = weekStart(), k = planKey(c, ws);
  if (!S.plans[k]) { S.plans[k] = generatePlan(c, ws); save(); }
  return S.plans[k];
}


/* ---------- sincronização com o servidor local da família (opcional) ---------- */
const syncCfg = () => S.sync || (S.sync = { url: '', token: '', ultimo: null, auto: true });
let syncTimer = null, syncing = false;
async function syncNow(manual) {
  const cfg = syncCfg(); if (!cfg.url || !cfg.token || !S.me || syncing) return;
  syncing = true;
  try {
    const base = cfg.url.replace(/\/+$/, ''), h = { 'Content-Type': 'application/json', 'X-Compasso-Familia': cfg.token };
    for (const c of S.children) {
      const r = await fetch(base + '/api/caminhos', { method: 'POST', headers: h, body: JSON.stringify({ tutorId: S.me.id, childId: c.id, payload: buildShare(c) }) });
      if (!r.ok) throw new Error('servidor respondeu ' + r.status);
    }
    const r = await fetch(base + '/api/caminhos', { headers: h }); if (!r.ok) throw new Error('servidor respondeu ' + r.status);
    const rows = await r.json(); const cur = S.current; let n = 0;
    for (const row of rows) if (row.tutorId !== S.me.id) { mergeShare(row.payload); n++; }
    S.current = cur || S.current; cfg.ultimo = now(); cfg.erro = ''; saveRaw();
    if (manual) toast(n ? `Sincronizado com ${n} caminho(s) de outros responsáveis.` : 'Sincronizado.');
    render();
  } catch (e) { cfg.erro = e.message || 'falha de conexão'; saveRaw(); if (manual) toast('Não foi possível sincronizar: ' + cfg.erro); }
  finally { syncing = false; }
}
function scheduleSync() { const cfg = syncCfg(); if (syncing || !cfg.url || !cfg.token || !cfg.auto) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(false), 4000); }

/* ---------- criptografia para compartilhar ---------- */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFC').trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encrypt(obj, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pass, salt);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return JSON.stringify({ app: 'compasso', v: 1, salt: b64(salt), iv: b64(iv), data: b64(data) });
}
async function decrypt(text, pass) {
  const o = JSON.parse(text.trim());
  if (o.app !== 'compasso') throw new Error('Este arquivo não é do Compasso.');
  const key = await deriveKey(pass, unb64(o.salt));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
const newPass = () => { const r = crypto.getRandomValues(new Uint32Array(4)); const w = i => PALAVRAS_SENHA[r[i] % PALAVRAS_SENHA.length]; return `${w(0)}-${w(1)}-${w(2)}-${r[3] % 90 + 10}`; };

function buildShare(c) {
  return {
    tipo: 'compasso-caminho', v: 1, enviadoEm: now(),
    de: { id: S.me.id, nome: S.me.nome, papel: S.me.papel, temp: S.me.temp },
    crianca: c,
    plans: Object.values(S.plans).filter(p => p.childId === c.id),
    journal: S.journal.filter(j => j.childId === c.id),
    marcos: S.marcos[c.id] || {},
    reunioes: S.reunioes.filter(r => r.childId === c.id),
    familia: S.familia
  };
}
function mergeShare(p) {
  if (p.tipo !== 'compasso-caminho') throw new Error('Conteúdo desconhecido.');
  const inc = p.crianca; let c = S.children.find(x => x.id === inc.id); let novo = false;
  if (!c) { c = JSON.parse(JSON.stringify(inc)); S.children.push(c); novo = true; }
  else {
    if ((inc.atualizado || '') > (c.atualizado || '')) { for (const k of ['nome', 'nascimento', 'sexo', 'notas', 'desafios', 'perfil', 'atualizado']) if (k in inc) c[k] = inc[k]; }
    const seen = new Set((c.temps || []).map(t => t.data + t.por));
    c.temps = (c.temps || []).concat((inc.temps || []).filter(t => !seen.has(t.data + t.por))).sort((a, b) => a.data.localeCompare(b.data));
    c.tutores = Object.assign({}, inc.tutores, c.tutores);
  }
  c.tutores = c.tutores || {};
  c.tutores[p.de.id] = { nome: p.de.nome, papel: p.de.papel, temp: p.de.temp };
  c.tutores[S.me.id] = { nome: S.me.nome, papel: S.me.papel, temp: S.me.temp };
  let nPlans = 0, nJ = 0;
  for (const pl of p.plans || []) { const cur = S.plans[pl.key]; if (!cur || (pl.atualizado || '') > (cur.atualizado || '')) { S.plans[pl.key] = pl; nPlans++; } }
  const ids = new Set(S.journal.map(j => j.id));
  for (const j of p.journal || []) if (!ids.has(j.id)) { S.journal.push(j); nJ++; }
  const mk = S.marcos[c.id] = S.marcos[c.id] || {};
  for (const k in p.marcos || {}) if (!mk[k] || (p.marcos[k].ts || '') > (mk[k].ts || '')) mk[k] = p.marcos[k];
  const rids = new Set(S.reunioes.map(r => r.id));
  for (const r of p.reunioes || []) if (!rids.has(r.id)) S.reunioes.push(r);
  if (p.familia && (p.familia.atualizado || '') > (S.familia.atualizado || '')) S.familia = p.familia;
  S.current = c.id; save();
  return { c, novo, nPlans, nJ, de: p.de.nome };
}

function downloadText(name, text) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; }
  catch (e) { return false; }
}
async function copyText(text) { try { await navigator.clipboard.writeText(text); toast('Copiado.'); } catch (e) { toast('Não foi possível copiar automaticamente. Selecione o texto e copie.'); } }

/* ================= Telas ================= */
const routes = {};
let shareCache = null;

function layout(body, tab) {
  const c = child();
  const opts = S.children.map(x => `<option value="${esc(x.id)}" ${c && x.id === c.id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('');
  const tabs = [['inicio', 'Início'], ['trilhas', 'Trilhas'], ['plano', 'Plano'], ['diario', 'Diário'], ['mais', 'Mais']];
  return `<header class="top"><a class="brand" href="#inicio">${LOGO(30)}Compasso</a>
    ${S.children.length ? `<select id="childSel" aria-label="Criança">${opts}<option value="__new">+ Nova criança</option></select>` : ''}</header>
    <main>${memoryOnly ? '<div class="note warn">Este navegador não permite salvar dados. O que você fizer agora será perdido ao fechar. Abra o arquivo do Compasso direto no navegador do aparelho.</div>' : ''}${body}</main>
    <nav class="bottom">${tabs.map(([id, n]) => `<a href="#${id}" class="${tab === id ? 'on' : ''}">${icon(id)}${n}</a>`).join('')}</nav>`;
}

/* --- Boas-vindas --- */
routes.boasvindas = () => `<main>
  <div class="hero"><div><h1>Compasso</h1><p>Um caminho de educação personalizada para cada filho e cada pai ou mãe, do nascimento à primeira infância, rumo ao que importa: a santidade.</p></div>${LOGO(96, 'logo')}</div>
  <div class="card"><h2>Comece por você</h2>
  <p class="mute">Tudo fica guardado só neste aparelho. Nada vai para a internet.</p>
  <form data-form="me">
    <label for="nome">Seu nome</label><input id="nome" name="nome" required autocomplete="given-name">
    <label for="papel">Você é</label><select id="papel" name="papel"><option>Mãe</option><option>Pai</option><option>Avó ou avô</option><option>Outro responsável</option></select>
    <p></p><div class="row"><button type="submit">Começar</button><button type="button" class="ghost" data-act="tojauso">Carregar dados salvos</button></div>
  </form></div>
  <div class="card" id="jauso"><h2>Já usa o Compasso?</h2><p>Carregue o que você já tem salvo, em vez de começar do zero.</p>
    <h3>Restaurar uma cópia de segurança</h3>
    <p class="mute"><small>O arquivo <b>compasso-copia-….json</b> que você baixou em Mais › Cópia de segurança.</small></p>
    <label for="bk">Arquivo da cópia</label><input id="bk" type="file" accept=".json,application/json,text/plain">
    <label for="bkt">Ou cole o conteúdo da cópia</label><textarea id="bkt" placeholder='{"v":1,"me":{...}}'></textarea>
    <p></p><button class="ghost" data-act="restorepaste">Restaurar cópia colada</button>
    <h3 style="margin-top:22px">Entrar pelo servidor da família</h3>
    <p class="mute"><small>Se vocês rodam o servidor do Compasso em casa, traga tudo de lá.</small></p>
    <label for="wu">Endereço do servidor</label><input id="wu" inputmode="url" placeholder="http://192.168.0.10:1112" value="${esc(welcomeSrv.url || (/^https?:/.test(location.protocol) && welcomeSrv.detected ? location.origin : ''))}">
    <label for="wt">Palavra da família</label><input id="wt" autocomplete="off" autocapitalize="none" value="${esc(welcomeSrv.token || '')}">
    <p></p><button class="ghost" data-act="welcomesrv">Buscar no servidor</button>
    ${welcomeSrv.tutores ? (welcomeSrv.tutores.length ? `<p style="margin-top:12px">Quem é você?</p><div class="row">${welcomeSrv.tutores.map(t => `<button data-act="welcomeas" data-id="${esc(t.id)}">${esc(t.nome)} <small>(${esc(t.papel || '')})</small></button>`).join('')}<button class="ghost" data-act="welcomenew">Sou um novo responsável</button></div>` : '<div class="note">O servidor respondeu, mas ainda não há caminhos com essa palavra da família.</div>') : ''}
    <p class="mute" style="margin-top:18px"><small>Recebeu um arquivo <b>.compasso</b> do outro responsável? Crie seu perfil acima e depois vá em Mais › Compartilhar › Receber.</small></p></div>
</main>`;
let srvInfo = null;
let welcomeSrv = { url: '', token: '', tutores: null, rows: null, detected: false };

/* --- Início --- */
routes.inicio = () => {
  const c = child();
  if (!c) return layout(`<div class="hero"><div><h1>Olá, ${esc(S.me.nome)}</h1><p>Cadastre seu filho ou filha para o Compasso montar o caminho de vocês. Pode ser ainda na gestação.</p></div>${LOGO(96, 'logo')}</div>
    <div class="row"><a class="btn" href="#crianca">Cadastrar criança</a><a class="btn ghost" href="#compartilhar">Receber de outro responsável</a></div>
    ${!S.me.temp ? `<div class="card"><h3>Conheça seu temperamento</h3><p>Leva 2 minutos e torna as orientações mais pessoais.</p><a class="btn ghost" href="#temp-eu">Fazer o questionário</a></div>` : ''}`, 'inicio');
  const st = stageOf(c), ct = childTemp(c), pl = currentPlan(c);
  const total = pl.metas.reduce((a, m) => a + m.acoes.length, 0);
  const today = localDate();
  const feitosHoje = pl.metas.reduce((a, m) => a + m.acoes.filter(x => x.feito.includes(today)).length, 0);
  const pend = [];
  if (!S.me.temp) pend.push(['#temp-eu', 'Descubra seu temperamento', 'As metas para você ficam mais pessoais.']);
  if (!ct && st.id !== 'gest') pend.push(['#temp-crianca', `Observe o temperamento de ${esc(c.nome)}`, 'Dicas específicas para o jeito dele(a).']);
  else if (ct && monthsSince(ct.data) >= 6) pend.push(['#temp-crianca', 'Reavalie o temperamento', 'Já se passaram 6 meses; a criança muda e se revela.']);
  if (!c.desafios?.length) pend.push(['#crianca', 'Escolha os desafios atuais', 'O plano semanal se ajusta a eles.']);
  if (!S.familia.missao) pend.push(['#projeto', 'Escreva o projeto educativo da família', 'A missão e os valores que guiam vocês.']);
  const others = Object.entries(c.tutores || {}).filter(([id]) => id !== S.me.id);
  const meModules = ['sono', 'frustracao', 'expectativas', 'virtudes'];
  return layout(`
    <div class="hero"><div><span class="pill" style="background:rgba(255,255,255,.18);color:inherit">${esc(st.curto)}</span>
      <h1>${esc(c.nome)}</h1><p>${esc(ageLabel(c))} · Temperamento: ${esc(tempName(ct))}</p>
      ${others.length ? `<p style="margin-top:6px">Caminho compartilhado com ${others.map(([, t]) => esc(t.nome)).join(', ')}</p>` : ''}</div>${LOGO(96, 'logo')}</div>
    <div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Hoje</h2><span class="pill">${feitosHoje} de ${total} ações</span></div>
      ${pl.metas.map(m => `<h3 style="margin-top:14px">${esc(m.titulo)}</h3>${m.acoes.map(a => checkItem(pl, m, a)).join('')}`).join('')}
      <p style="margin-top:12px"><a href="#plano">Ver o plano da semana e avaliar</a></p></div>
    ${pend.length ? `<h2>Próximos passos</h2><div class="grid">${pend.map(([h, t, d]) => `<a class="tile" href="${h}"><b>${t}</b><span>${d}</span></a>`).join('')}</div>` : ''}
    <h2 style="margin-top:20px">Para esta fase</h2>
    <div class="grid">${meModules.map(id => { const m = MODULOS.find(x => x.id === id); const ct2 = contentFor(m, st.id); return `<a class="tile" href="#trilha-${m.id}"><b>${esc(m.nome)}</b><span>${esc((ct2?.resumo || m.desc).slice(0, 110))}${(ct2?.resumo || '').length > 110 ? '…' : ''}</span></a>`; }).join('')}
    <a class="tile" href="#marcos"><b>Marcos do desenvolvimento</b><span>${esc(MARCOS[st.id]?.ate || 'Preparação')}</span></a>
    <a class="tile" href="#reuniao"><b>Conversa semanal do casal</b><span>Olhar juntos para ${esc(c.nome)} com calma.</span></a></div>`, 'inicio');
};
const monthsSince = d => (new Date() - parseLocal(d)) / (30.44 * 864e5);
function checkItem(pl, m, a) {
  const today = localDate(), on = a.feito.includes(today);
  return `<label class="check ${on ? 'done' : ''}"><input type="checkbox" data-act="toggle" data-plan="${esc(pl.key)}" data-meta="${m.id}" data-acao="${a.id}" ${on ? 'checked' : ''}><span>${esc(a.t)} <small>· ${a.feito.length}/7 dias</small></span></label>`;
}

/* --- Criança (cadastro/edição) --- */
routes.crianca = (arg) => {
  const novo = arg === 'nova' || !child();
  const c = novo ? { nome: '', nascimento: '', sexo: '', notas: '', desafios: [], perfil: {} } : child();
  return layout(`<h1>${novo ? 'Nova criança' : 'Sobre ' + esc(c.nome)}</h1>
  <form data-form="child" data-id="${novo ? '' : esc(c.id)}" class="card">
    <label for="cn">Nome</label><input id="cn" name="nome" required value="${esc(c.nome)}">
    <label for="cb">Data de nascimento (ou data prevista do parto)</label><input id="cb" name="nascimento" type="date" required value="${esc(c.nascimento)}">
    <label for="cs">Sexo</label><select id="cs" name="sexo"><option value="">Prefiro não informar</option><option value="m" ${c.sexo === 'm' ? 'selected' : ''}>Menino</option><option value="f" ${c.sexo === 'f' ? 'selected' : ''}>Menina</option></select>
    <label>Desafios atuais <small class="mute">(o plano semanal começa pelo primeiro marcado)</small></label>
    ${DESAFIOS.map(d => `<label class="check" style="font-weight:400"><input type="checkbox" name="desafios" value="${d.id}" ${c.desafios?.includes(d.id) ? 'checked' : ''}><span>${esc(d.nome)}</span></label>`).join('')}
    <h3 style="margin-top:18px">Retrato do seu filho</h3>
    <p class="mute">A educação personalizada começa por conhecer. Escreva com liberdade; você pode voltar e mudar.</p>
    <label for="p1">O que o(a) torna único(a)? Gostos, talentos, jeito de ser</label><textarea id="p1" name="singularidade">${esc(c.perfil?.singularidade)}</textarea>
    <label for="p2">O que já faz sozinho(a)?</label><textarea id="p2" name="autonomia">${esc(c.perfil?.autonomia)}</textarea>
    <label for="p3">Como se relaciona com os outros e com Deus?</label><textarea id="p3" name="abertura">${esc(c.perfil?.abertura)}</textarea>
    <label for="p4">Saúde, sono, alimentação: algo importante a lembrar</label><textarea id="p4" name="notas">${esc(c.notas)}</textarea>
    <p></p><div class="row"><button type="submit">Salvar</button>${novo ? '' : `<a class="btn ghost" href="#temp-crianca">Temperamento</a>`}</div>
  </form>
  ${novo ? '' : `<div class="card"><h3>Remover ${esc(c.nome)} deste aparelho</h3><p class="mute">Apaga a criança, os planos, o diário e os marcos dela só neste aparelho.</p><button class="danger" data-act="delchild" data-id="${esc(c.id)}">Remover</button></div>`}`, 'mais');
};

/* --- Trilhas --- */
routes.trilhas = () => {
  const c = child(), st = c ? stageOf(c) : STAGES[1];
  return layout(`<h1>Trilhas</h1><p class="mute">Orientações para a fase ${c ? 'de ' + esc(c.nome) : ''}: <b>${esc(st.nome)}</b>.</p>
  <div class="grid">${MODULOS.map(m => `<a class="tile" href="#trilha-${m.id}"><b>${esc(m.nome)}</b><span>${esc(m.desc)}</span></a>`).join('')}
  <a class="tile" href="#marcos"><b>Marcos do desenvolvimento</b><span>O que observar em cada idade e quando procurar o pediatra.</span></a>
  <a class="tile" href="#temp-crianca"><b>Temperamento da criança</b><span>Observar, entender e educar o jeito de ser.</span></a>
  <a class="tile" href="#temp-eu"><b>Seu temperamento</b><span>Forças, riscos e a virtude que você precisa cultivar.</span></a>
  <a class="tile" href="#fundamentos"><b>Fundamentos</b><span>Os princípios da educação personalizada e católica.</span></a></div>`, 'trilhas');
};
let viewStage = null;
routes.trilha = (id) => {
  const m = MODULOS.find(x => x.id === id); if (!m) return routes.trilhas();
  const c = child(), real = c ? stageOf(c) : STAGES[1];
  const st = STAGES.find(s => s.id === viewStage) || real;
  const k = contentFor(m, st.id), ct = childTemp(c), mt = S.me.temp;
  return layout(`<p><a href="#trilhas">‹ Trilhas</a></p><h1>${esc(m.nome)}</h1>
  <div class="tabs">${STAGES.map(s => `<button class="${s.id === st.id ? 'on' : ''}" data-act="stage" data-stage="${s.id}" data-mod="${m.id}">${esc(s.curto)}${s.id === real.id ? ' ●' : ''}</button>`).join('')}</div>
  ${k ? `<div class="card"><p style="font-size:17px">${esc(k.resumo)}</p>
    ${k.praticas?.length ? `<h3>Na prática</h3><ul class="list">${k.praticas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${k.evitar?.length ? `<h3>Evite</h3><ul class="list">${k.evitar.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>` : '<p>Sem conteúdo para esta fase ainda.</p>'}
  ${ct && m.tempo[ct.primario] ? `<div class="note"><b>Para o temperamento de ${esc(c.nome)} (${esc(TEMPS[ct.primario].nome.toLowerCase())}):</b> ${esc(m.tempo[ct.primario])}</div>` : ''}
  ${m.id === 'pais' && mt ? `<div class="note"><b>Para você (${esc(TEMPS[mt.primario].nome.toLowerCase())}):</b><ul class="list">${TEMPS[mt.primario].tutor.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  ${m.id === 'pais' && mt && ct ? `<div class="note"><b>Você e ${esc(c.nome)}:</b> ${esc(TEMP_COMBO[mt.primario][ct.primario])}</div>` : ''}
  ${m.id === 'rotina' && ENCARGOS[st.id] ? `<div class="card"><h3>Encargos para esta idade</h3><ul class="list">${ENCARGOS[st.id].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  <p class="mute"><small>Orientação educativa, não substitui o pediatra. Em dúvidas de saúde, procure o médico da criança.</small></p>`, 'trilhas');
};

/* --- Marcos --- */
routes.marcos = () => {
  const c = child(); if (!c) return routes.inicio();
  const real = stageOf(c); const st = STAGES.find(s => s.id === viewStage && MARCOS[s.id]) || (MARCOS[real.id] ? real : STAGES[1]);
  const M = MARCOS[st.id], mk = S.marcos[c.id] || {};
  let n = 0, ok = 0;
  const body = M.area.map(([area, items]) => `<h3>${esc(area)}</h3>${items.map((it, i) => { const k = `${st.id}|${area}|${i}`; const on = mk[k]?.v; n++; if (on) ok++; return `<label class="check ${on ? 'done' : ''}"><input type="checkbox" data-act="marco" data-k="${esc(k)}" ${on ? 'checked' : ''}><span>${esc(it)}${on && mk[k].data ? ` <small>· ${fmtDate(mk[k].data)}</small>` : ''}</span></label>`; }).join('')}`).join('');
  return layout(`<p><a href="#trilhas">‹ Trilhas</a></p><h1>Marcos do desenvolvimento</h1>
  <div class="tabs">${STAGES.filter(s => MARCOS[s.id]).map(s => `<button class="${s.id === st.id ? 'on' : ''}" data-act="stage" data-stage="${s.id}" data-mod="marcos">${esc(s.curto)}${s.id === real.id ? ' ●' : ''}</button>`).join('')}</div>
  <div class="card"><div class="row" style="justify-content:space-between"><b>${esc(M.ate)}</b><span class="pill">${ok} de ${n}</span></div><div class="bar"><i style="width:${n ? ok / n * 100 : 0}%;background:var(--gold)"></i></div>
  <p class="mute">A maioria das crianças (cerca de 3 em cada 4) já faz isto ao fim da fase. Cada criança tem seu ritmo; marque o que já observou.</p>${body}</div>
  <div class="card"><h3>Converse com o pediatra se notar</h3><ul class="list">${ALERTAS.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <p class="mute"><small>Baseado nos marcos do CDC (2022) e na Caderneta da Criança do Ministério da Saúde. Não é diagnóstico.</small></p></div>`, 'trilhas');
};

/* --- Temperamento --- */
let quizAns = [];
routes['temp-eu'] = () => tempScreen('eu');
routes['temp-crianca'] = () => tempScreen('crianca');
function tempScreen(who) {
  const c = child(); if (who === 'crianca' && !c) return routes.inicio();
  const quiz = who === 'eu' ? QUIZ_ADULTO : QUIZ_CRIANCA;
  const res = who === 'eu' ? S.me.temp : childTemp(c);
  const st = c ? stageOf(c) : null;
  const intro = who === 'eu'
    ? '<p>Responda pensando em como você <b>normalmente</b> é, não em como gostaria de ser. Não há respostas certas.</p>'
    : `<p>Responda pelo que você <b>observa</b> em ${esc(c.nome)} no dia a dia.</p>${st.id === 'gest' ? '<div class="note">Volte aqui depois que o bebê nascer, por volta dos 4 a 6 meses.</div>' : ['rn', 'b1'].includes(st.id) ? '<div class="note">Em bebês tão pequenos, o temperamento ainda está se revelando. Trate o resultado como uma primeira impressão e refaça aos 6 e aos 12 meses.</div>' : ''}`;
  let out = `<p><a href="#trilhas">‹ Trilhas</a></p><h1>${who === 'eu' ? 'Seu temperamento' : 'Temperamento de ' + esc(c.nome)}</h1>`;
  if (res && quizAns.length === 0) {
    const T = TEMPS[res.primario];
    out += `<div class="card"><span class="tag" style="background:${T.cor}">${esc(tempName(res))}</span> <small class="mute">em ${fmtDate(res.data)}</small>
      <p style="margin-top:10px">${esc(T.resumo)}</p>${tempBars(res)}
      <h3>Forças</h3><ul class="list">${T.forcas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3>Pontos de atenção</h3><ul class="list">${T.riscos.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3>Virtude a cultivar</h3><p>${esc(T.virtude)}</p>
      <h3>${who === 'eu' ? 'Na sua forma de educar' : 'Como educar este temperamento'}</h3><ul class="list">${(who === 'eu' ? T.tutor : T.crianca).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${res.pct[res.secundario] >= 22 ? `<div class="note">Traço secundário <b>${esc(TEMPS[res.secundario].nome.toLowerCase())}</b>: ${esc(TEMPS[res.secundario].resumo)}</div>` : ''}</div>`;
    const ct = childTemp(c), mt = S.me.temp;
    if (mt && ct) out += `<div class="card"><h3>Você (${esc(TEMPS[mt.primario].nome.toLowerCase())}) e ${esc(c.nome)} (${esc(TEMPS[ct.primario].nome.toLowerCase())})</h3><p>${esc(TEMP_COMBO[mt.primario][ct.primario])}</p></div>`;
    if (who === 'crianca' && c.temps.length > 1) out += `<div class="card"><h3>Histórico</h3>${c.temps.slice().reverse().map(t => `<div class="entry">${fmtDate(t.data)} · <b>${esc(tempName(t))}</b> <small class="mute">${esc(c.tutores?.[t.por]?.nome || '')}</small></div>`).join('')}</div>`;
    out += `<div class="note">O temperamento é o ponto de partida, não um rótulo. Ninguém é "puro"; a graça e a educação constroem o caráter sobre ele.</div><button class="ghost" data-act="quizstart" data-who="${who}">Refazer o questionário</button>`;
  } else {
    if (!quizAns.length) quizAns = new Array(quiz.length).fill(null);
    out += intro + `<div class="card">${quiz.map((q, i) => `<p style="margin-bottom:4px"><b>${i + 1}.</b> ${esc(q.t)}</p><div class="scale" role="group">${ESCALA.map((e, v) => `<button type="button" class="${quizAns[i] === v ? 'on' : ''}" data-act="ans" data-i="${i}" data-v="${v}" aria-pressed="${quizAns[i] === v}">${e}</button>`).join('')}</div>`).join('')}
      <button data-act="quizdone" data-who="${who}">Ver resultado</button> <small class="mute">${quizAns.filter(x => x !== null).length} de ${quiz.length} respondidas</small></div>`;
  }
  return layout(out, 'trilhas');
}

/* --- Plano --- */
routes.plano = () => {
  const c = child(); if (!c) return routes.inicio();
  const pl = currentPlan(c), av = pl.avaliacao;
  const hist = Object.values(S.plans).filter(p => p.childId === c.id && p.semana < pl.semana && p.tutorId === S.me.id).sort((a, b) => b.semana.localeCompare(a.semana));
  const outros = Object.values(S.plans).filter(p => p.childId === c.id && p.semana === pl.semana && p.tutorId !== S.me.id);
  const fim = parseLocal(pl.semana); fim.setDate(fim.getDate() + 6);
  return layout(`<h1>Plano da semana</h1><p class="mute">${fmtDate(pl.semana)} a ${fmtDate(localDate(fim))} · ${esc(c.nome)} · feito para você, ${esc(S.me.nome)}</p>
  ${pl.metas.map(m => `<div class="card"><h3>${esc(m.titulo)}</h3>
    ${m.ajuste ? `<div class="note">${esc(m.ajuste)}</div>` : ''}
    ${m.acoes.map(a => checkItem(pl, m, a)).join('')}
    ${m.dica ? `<p class="mute" style="margin-top:8px"><small>${esc(m.dica)}</small></p>` : ''}
    <a href="#trilha-${m.modulo}"><small>Ler a trilha</small></a></div>`).join('')}
  <div class="card"><h2>Avaliação da semana</h2>
  <p class="mute">No fim da semana, avalie cada meta. O plano seguinte se ajusta: o que foi difícil fica mais simples, o que foi bem avança.</p>
  <form data-form="aval" data-plan="${esc(pl.key)}">
    ${pl.metas.map(m => `<label>${esc(m.titulo)}</label><div class="scale">${['Não deu', 'Difícil', 'Razoável', 'Bem', 'Muito bem'].map((e, v) => `<button type="button" class="${av?.notas?.[m.id] === v + 1 ? 'on' : ''}" data-act="nota" data-meta="${m.id}" data-v="${v + 1}">${e}</button>`).join('')}</div>`).join('')}
    <label for="af">O que funcionou?</label><textarea id="af" name="funcionou">${esc(av?.funcionou)}</textarea>
    <label for="aa">O que ajustar? O que aprendi sobre meu filho ou sobre mim?</label><textarea id="aa" name="ajustar">${esc(av?.ajustar)}</textarea>
    <p></p><button type="submit">Salvar avaliação</button></form></div>
  ${outros.map(o => `<div class="card"><h3>Plano de ${esc(o.tutorNome)} nesta semana</h3>${o.metas.map(m => `<p><b>${esc(m.titulo)}</b><br><small class="mute">${m.acoes.map(a => esc(a.t) + ` (${a.feito.length}/7)`).join(' · ')}</small></p>`).join('')}</div>`).join('')}
  ${hist.length ? `<div class="card"><h2>Semanas anteriores</h2>${hist.map(h => { const ns = Object.values(h.avaliacao?.notas || {}); const md = ns.length ? (ns.reduce((a, b) => a + b, 0) / ns.length) : 0; return `<div class="entry"><b>${fmtDate(h.semana)}</b> · ${esc(h.metas[0]?.titulo || '')}<div class="bar"><i style="width:${md / 5 * 100}%;background:var(--gold)"></i></div><small class="mute">${ns.length ? 'Média ' + md.toFixed(1) + ' de 5' : 'Sem avaliação'}${h.avaliacao?.funcionou ? ' · ' + esc(h.avaliacao.funcionou) : ''}</small></div>`; }).join('')}</div>` : ''}
  <button class="ghost" data-act="regen">Refazer o plano desta semana</button> <small class="mute">Use se mudou os desafios.</small>`, 'plano');
};

/* --- Diário --- */
const TIPOS = { obs: 'Observação', sono: 'Sono', emocao: 'Emoções', marco: 'Conquista', fe: 'Fé', saude: 'Saúde' };
let diarioFiltro = '';
routes.diario = () => {
  const c = child(); if (!c) return routes.inicio();
  const items = S.journal.filter(j => j.childId === c.id && (!diarioFiltro || j.tipo === diarioFiltro)).sort((a, b) => (b.data + b.ts).localeCompare(a.data + a.ts));
  return layout(`<h1>Diário de ${esc(c.nome)}</h1>
  <form data-form="journal" class="card">
    <div class="row"><select name="tipo" aria-label="Tipo" style="flex:1">${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><input type="date" name="data" value="${localDate()}" aria-label="Data" style="flex:1"></div>
    <label for="jt">O que você observou?</label><textarea id="jt" name="texto" required placeholder="Ex.: Dormiu às 19h40 sem chorar. Pela primeira vez guardou os sapatos sozinho."></textarea>
    <p></p><button type="submit">Registrar</button></form>
  <div class="tabs"><button class="${!diarioFiltro ? 'on' : ''}" data-act="filtro" data-v="">Tudo</button>${Object.entries(TIPOS).map(([k, v]) => `<button class="${diarioFiltro === k ? 'on' : ''}" data-act="filtro" data-v="${k}">${v}</button>`).join('')}</div>
  <div class="card">${items.length ? items.map(j => `<div class="entry"><small class="mute">${fmtDate(j.data)} · ${esc(TIPOS[j.tipo] || j.tipo)} · ${esc(j.autor || '')}</small><p style="margin:4px 0;white-space:pre-wrap">${esc(j.texto)}</p>${j.por === S.me.id ? `<button class="ghost" style="min-height:32px;padding:2px 10px;font-size:13px" data-act="deljournal" data-id="${esc(j.id)}">Apagar</button>` : ''}</div>`).join('') : '<p class="mute">Nada registrado ainda. Pequenas observações, ao longo do tempo, revelam quem seu filho é.</p>'}</div>`, 'diario');
};

/* --- Conversa semanal do casal --- */
routes.reuniao = () => {
  const c = child(); if (!c) return routes.inicio();
  const hist = S.reunioes.filter(r => r.childId === c.id).sort((a, b) => b.data.localeCompare(a.data));
  return layout(`<h1>Conversa semanal sobre ${esc(c.nome)}</h1>
  <p>Uma vez por semana, os pais se sentam com calma, sem telas, para olhar juntos para cada filho. É o coração da educação personalizada em família.</p>
  <ol class="steps"><li>Comecem com uma breve oração, pedindo luz ao Espírito Santo.</li><li>Agradeçam algo bom que cada um viu na semana.</li><li>Respondam juntos às perguntas abaixo.</li><li>Combinem uma meta comum e quem faz o quê.</li></ol>
  <form data-form="reuniao" class="card">
    ${PRINCIPIOS.map(p => `<label for="r-${p.id}">${esc(p.nome)}: ${esc(p.pergunta)}</label><textarea id="r-${p.id}" name="${p.id}"></textarea>`).join('')}
    <label for="r-meta">Nossa meta comum para a próxima semana</label><input id="r-meta" name="meta">
    <label for="r-quem">Quem faz o quê</label><input id="r-quem" name="quem">
    <p></p><button type="submit">Guardar conversa</button></form>
  ${hist.length ? `<div class="card"><h2>Conversas anteriores</h2>${hist.map(r => `<div class="entry"><b>${fmtDate(r.data)}</b> <small class="mute">${esc(r.autor || '')}</small>${r.meta ? `<p style="margin:4px 0">Meta: ${esc(r.meta)}${r.quem ? ' · ' + esc(r.quem) : ''}</p>` : ''}${PRINCIPIOS.filter(p => r[p.id]).map(p => `<p style="margin:2px 0"><small><b>${esc(p.nome)}:</b> ${esc(r[p.id])}</small></p>`).join('')}</div>`).join('')}</div>` : ''}`, 'mais');
};

/* --- Projeto educativo familiar --- */
routes.projeto = () => layout(`<h1>Projeto educativo da família</h1>
  <p>O que queremos para nossa família e para nossos filhos? Um projeto simples, escrito pelos pais, dá direção a todas as pequenas decisões. Revisem uma vez por ano, ou quando chegar um novo filho.</p>
  <form data-form="familia" class="card">
    <label for="fm">Nossa missão como família</label><textarea id="fm" name="missao" placeholder="Ex.: Ser uma família que ama a Deus, se serve com alegria e acolhe quem chega.">${esc(S.familia.missao)}</textarea>
    <label for="fv">Os valores e virtudes que mais queremos viver</label><textarea id="fv" name="valores" placeholder="Ex.: Fé, alegria, ordem, generosidade, sinceridade.">${esc(S.familia.valores)}</textarea>
    <label for="fg">Metas deste ano</label><textarea id="fg" name="metas" placeholder="Ex.: Oração da noite todos os dias; jantar juntos sem telas; Missa todo domingo.">${esc(S.familia.metas)}</textarea>
    <p></p><button type="submit">Salvar</button></form>
  ${S.familia.atualizado ? `<p class="mute"><small>Atualizado em ${fmtDate(S.familia.atualizado)}</small></p>` : ''}`, 'mais');

/* --- Fundamentos --- */
routes.fundamentos = () => layout(`<p><a href="#trilhas">‹ Trilhas</a></p><h1>Fundamentos</h1>
  <div class="card"><ul class="list">${FUNDAMENTOS.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <h2>Os princípios da educação personalizada</h2>
  ${PRINCIPIOS.map(p => `<div class="card"><h3>${esc(p.nome)}</h3><p>${esc(p.texto)}</p><p class="mute"><small>Pergunta para os pais: ${esc(p.pergunta)}</small></p></div>`).join('')}
  <div class="card"><h3>Como o Compasso aplica isso</h3><ul class="list">
    <li><b>Conhecer</b>: retrato do filho, temperamento da criança e do responsável, diário de observações.</li>
    <li><b>Planejar</b>: plano semanal pessoal para cada combinação de responsável e filho.</li>
    <li><b>Agir</b>: poucas ações concretas por semana, com encargos e virtudes da idade.</li>
    <li><b>Avaliar</b>: avaliação semanal e conversa do casal; o plano seguinte se adapta.</li></ul></div>`, 'trilhas');

/* --- Compartilhar --- */
routes.compartilhar = () => {
  const c = child();
  const canShareFiles = !!(navigator.canShare && window.File);
  return layout(`<h1>Compartilhar o caminho</h1>
  <p>Envie o caminho de um filho para o outro responsável. Tudo vai protegido por uma palavra-passe: só quem a souber consegue abrir. Cada responsável continua com seu próprio plano, adaptado ao seu temperamento, e ambos veem o progresso da criança.</p>
  ${c ? `<div class="card"><h2>Enviar ${esc(c.nome)}</h2>
    ${shareCache && shareCache.childId === c.id ? `<p>Palavra-passe (diga pessoalmente ou por telefone, não junto com o arquivo):</p><code class="big">${esc(shareCache.pass)}</code>
      <div class="row" style="margin-top:12px">${canShareFiles ? '<button data-act="sharenative">Enviar por aproximação</button>' : ''}<button class="${canShareFiles ? 'ghost' : ''}" data-act="sharefile">Baixar arquivo</button><button class="ghost" data-act="sharecopy">Copiar código</button></div>
      <p class="mute"><small>"Enviar por aproximação" abre o compartilhamento do aparelho (Compartilhamento por Proximidade no Android, AirDrop no iPhone, Bluetooth). Se não funcionar, baixe o arquivo e envie como preferir.</small></p>`
      : `<button data-act="sharemake">Preparar envio</button>`}</div>` : ''}
  <div class="card"><h2>Receber</h2>
    <label for="sf">Arquivo recebido (.compasso)</label><input id="sf" type="file" accept=".compasso,.json,application/json,text/plain">
    <label for="sc">Ou cole o código</label><textarea id="sc" placeholder='{"app":"compasso",...}'></textarea>
    <label for="sp">Palavra-passe</label><input id="sp" autocomplete="off" autocapitalize="none" placeholder="ex.: luz-trigo-farol-42">
    <p></p><button data-act="receive">Receber caminho</button></div>
  <div class="card"><h2>Servidor da família</h2>
    <p>Se vocês rodam o servidor do Compasso em casa (um container no computador ou num mini servidor), os aparelhos sincronizam sozinhos pela rede de casa e tudo fica guardado num banco de dados.</p>
    <form data-form="sync">
      <label for="su">Endereço do servidor</label><input id="su" name="url" inputmode="url" placeholder="http://192.168.0.10:1112" value="${esc(syncCfg().url)}">
      <label for="st">Palavra da família <small class="mute">(a mesma em todos os aparelhos; mínimo 8 letras)</small></label><input id="st" name="token" autocomplete="off" autocapitalize="none" value="${esc(syncCfg().token)}">
      <label class="check" style="font-weight:400"><input type="checkbox" name="auto" ${syncCfg().auto ? 'checked' : ''}><span>Sincronizar automaticamente ao salvar</span></label>
      <div class="row"><button type="submit">Salvar e sincronizar</button>${syncCfg().url ? '<button type="button" class="ghost" data-act="syncnow">Sincronizar agora</button>' : ''}</div>
    </form>
    ${syncCfg().ultimo ? `<p class="mute"><small>Última sincronização: ${new Date(syncCfg().ultimo).toLocaleString('pt-BR')}</small></p>` : ''}
    ${syncCfg().erro ? `<div class="note warn">Última tentativa falhou: ${esc(syncCfg().erro)}</div>` : ''}</div>
  <p class="mute"><small>Os dados de ambos se juntam: diário, marcos, avaliações e conversas. Quando os dois editam a mesma coisa, vale a versão mais recente. Compartilhe de novo sempre que quiserem sincronizar.</small></p>`, 'mais');
};

/* --- Acesso pelo servidor --- */
function serverCard() {
  if (!srvInfo) return '';
  const urls = srvInfo.enderecos?.length ? srvInfo.enderecos : [location.origin];
  const sameOrigin = (S.sync?.url || '').replace(/\/+$/, '') === location.origin;
  return `<div class="card"><h2>Abrir em outros aparelhos</h2>
    <p>Você está usando o Compasso pelo servidor da família. Em qualquer celular, tablet ou computador conectado ao mesmo Wi-Fi, abra no navegador:</p>
    ${urls.map(u => `<code class="big">${esc(u)}</code>`).join('<p></p>')}
    <p class="mute"><small>No celular, use "Adicionar à tela inicial" para ter o ícone do Compasso. ${sameOrigin && S.sync?.token ? 'A sincronização com este servidor está ativa.' : 'Para os aparelhos compartilharem os dados, defina a palavra da família em Mais › Compartilhar.'}</small></p>
    ${srvInfo.https ? '' : '<p class="mute"><small>Pela rede, sem HTTPS, o envio por arquivo com palavra-passe pode não funcionar no celular; a sincronização pelo servidor funciona normalmente.</small></p>'}</div>`;
}

/* --- Mais --- */
let wipeArm = false;
routes.mais = () => layout(`<h1>Mais</h1>${serverCard()}
  <div class="grid">
    <a class="tile" href="#reuniao"><b>Conversa semanal do casal</b><span>Olhar juntos para cada filho.</span></a>
    <a class="tile" href="#projeto"><b>Projeto educativo da família</b><span>Missão, valores e metas do ano.</span></a>
    <a class="tile" href="#compartilhar"><b>Compartilhar</b><span>Enviar ou receber o caminho de um filho.</span></a>
    <a class="tile" href="#crianca"><b>Dados da criança</b><span>Nome, data, desafios e retrato.</span></a>
    <a class="tile" href="#crianca-nova"><b>Cadastrar outra criança</b><span>Cada filho tem seu próprio caminho.</span></a>
    <a class="tile" href="#perfil"><b>Meu perfil</b><span>${esc(S.me.nome)} · ${esc(tempName(S.me.temp))}</span></a>
    <a class="tile" href="#fundamentos"><b>Fundamentos</b><span>Por que o Compasso propõe o que propõe.</span></a>
  </div>
  <div class="card"><h2>Cópia de segurança</h2><p>Os dados ficam só neste aparelho. Guarde uma cópia de vez em quando.</p>
    <div class="row"><button class="ghost" data-act="backup">Baixar cópia</button><button class="ghost" data-act="backupcopy">Copiar cópia</button></div>
    <label for="bk">Restaurar uma cópia (substitui tudo neste aparelho)</label><input id="bk" type="file" accept=".json,application/json">
  </div>
  <div class="card"><h3>Apagar tudo</h3><button class="danger" data-act="wipe">${wipeArm ? 'Toque de novo para apagar tudo' : 'Apagar todos os dados deste aparelho'}</button></div>
  <p class="mute" style="text-align:center"><small>Compasso · versão 0.1 · Ad maiorem Dei gloriam</small></p>`, 'mais');

routes.perfil = () => layout(`<h1>Meu perfil</h1><form data-form="me" class="card">
  <label for="nome">Nome</label><input id="nome" name="nome" required value="${esc(S.me.nome)}">
  <label for="papel">Você é</label><select id="papel" name="papel">${['Mãe', 'Pai', 'Avó ou avô', 'Outro responsável'].map(p => `<option ${S.me.papel === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
  <p></p><div class="row"><button type="submit">Salvar</button><a class="btn ghost" href="#temp-eu">Meu temperamento</a></div></form>`, 'mais');

/* ================= Roteador e eventos ================= */
function render() {
  const h = location.hash.slice(1) || 'inicio';
  let html;
  if (!S.me) html = routes.boasvindas();
  else if (h.startsWith('trilha-')) html = routes.trilha(h.slice(7));
  else if (h === 'crianca-nova') html = routes.crianca('nova');
  else html = (routes[h] || routes.inicio)();
  $('#app').innerHTML = html;
  const sel = $('#childSel');
  if (sel) sel.onchange = () => { if (sel.value === '__new') { location.hash = 'crianca-nova'; } else { S.current = sel.value; save(); render(); } };
  const bk = $('#bk'); if (bk) bk.onchange = restoreBackup;
}
let lastHash = '';
window.addEventListener('hashchange', () => { const h = location.hash; if (!h.startsWith('#trilha-') && h !== '#marcos') viewStage = null; if (!h.startsWith('#temp-')) quizAns = []; if (h !== lastHash) window.scrollTo(0, 0); lastHash = h; wipeArm = false; render(); });

function findAcao(key, mid, aid) { const pl = S.plans[key]; const m = pl?.metas.find(x => x.id === mid); return { pl, m, a: m?.acoes.find(x => x.id === aid) }; }

const actions = {
  toggle: el => { const { pl, a } = findAcao(el.dataset.plan, el.dataset.meta, el.dataset.acao); if (!a) return; const d = localDate(); a.feito = a.feito.includes(d) ? a.feito.filter(x => x !== d) : a.feito.concat(d); pl.atualizado = now(); save(); render(); },
  stage: el => { viewStage = el.dataset.stage; render(); },
  ans: el => { quizAns[+el.dataset.i] = +el.dataset.v; render(); },
  quizstart: () => { quizAns = []; forceQuiz = true; render(); },
  quizdone: el => {
    const who = el.dataset.who, quiz = who === 'eu' ? QUIZ_ADULTO : QUIZ_CRIANCA;
    const faltam = quizAns.filter(x => x === null || x === undefined).length;
    if (faltam) { toast(`Faltam ${faltam} respostas.`); return; }
    const r = scoreQuiz(quiz, quizAns);
    if (who === 'eu') { S.me.temp = r; for (const c of S.children) { c.tutores = c.tutores || {}; c.tutores[S.me.id] = { nome: S.me.nome, papel: S.me.papel, temp: r }; } }
    else { const c = child(); r.por = S.me.id; c.temps = (c.temps || []).concat(r); c.atualizado = now(); }
    quizAns = []; forceQuiz = false; save(); window.scrollTo(0, 0); render();
  },
  nota: el => { const f = el.closest('form'); const pl = S.plans[f.dataset.plan]; pl.avaliacao = pl.avaliacao || { notas: {} }; pl.avaliacao.notas[el.dataset.meta] = +el.dataset.v; pl.atualizado = now(); save(); el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); },
  regen: () => { const c = child(); const k = planKey(c, weekStart()); delete S.plans[k]; save(); render(); toast('Plano refeito.'); },
  marco: el => { const c = child(); const mk = S.marcos[c.id] = S.marcos[c.id] || {}; const on = !mk[el.dataset.k]?.v; mk[el.dataset.k] = { v: on, ts: now(), data: localDate(), por: S.me.id }; save(); render(); },
  filtro: el => { diarioFiltro = el.dataset.v; render(); },
  deljournal: el => { S.journal = S.journal.filter(j => j.id !== el.dataset.id); save(); render(); },
  delchild: el => { const id = el.dataset.id; if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'Toque de novo para confirmar'; return; } S.children = S.children.filter(c => c.id !== id); S.journal = S.journal.filter(j => j.childId !== id); for (const k in S.plans) if (S.plans[k].childId === id) delete S.plans[k]; delete S.marcos[id]; S.reunioes = S.reunioes.filter(r => r.childId !== id); S.current = S.children[0]?.id || null; save(); location.hash = 'inicio'; },
  sharemake: async el => { if (!window.crypto?.subtle) { toast('Este navegador não oferece criptografia aqui. Abra o Compasso em um navegador atualizado.'); return; } el.disabled = true; el.textContent = 'Protegendo…'; const c = child(); const pass = newPass(); const text = await encrypt(buildShare(c), pass); shareCache = { childId: c.id, pass, text, name: `compasso-${c.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}-${localDate()}.compasso` }; render(); },
  sharenative: async () => { try { const f = new File([shareCache.text], shareCache.name, { type: 'application/octet-stream' }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Compasso', text: 'Caminho do Compasso. A palavra-passe vai em separado.' }); else toast('Este aparelho não envia arquivos assim. Use "Baixar arquivo".'); } catch (e) { if (e.name !== 'AbortError') toast('Não foi possível abrir o compartilhamento. Use "Baixar arquivo".'); } },
  sharefile: () => { if (!downloadText(shareCache.name, shareCache.text)) toast('Download bloqueado. Use "Copiar código".'); },
  sharecopy: () => copyText(shareCache.text),
  receive: async el => {
    const f = $('#sf').files[0]; let text = $('#sc').value.trim(); const pass = $('#sp').value;
    if (f) text = await f.text();
    if (!text || !pass) { toast('Escolha o arquivo (ou cole o código) e digite a palavra-passe.'); return; }
    el.disabled = true; el.textContent = 'Abrindo…';
    try { const p = await decrypt(text, pass); const r = mergeShare(p); shareCache = null; toast(`${r.novo ? 'Recebido' : 'Atualizado'}: ${r.c.nome}, enviado por ${r.de}.`); location.hash = 'inicio'; render(); }
    catch (e) { el.disabled = false; el.textContent = 'Receber caminho'; toast(e.name === 'OperationError' ? 'Palavra-passe incorreta.' : 'Não foi possível abrir: ' + (e.message || 'arquivo inválido')); }
  },
  syncnow: () => syncNow(true),
  tojauso: () => $('#jauso').scrollIntoView({ behavior: 'smooth' }),
  restorepaste: () => { const t = $('#bkt').value; if (!t.trim()) { toast('Cole o conteúdo da cópia.'); return; } restoreFromText(t); },
  welcomesrv: async el => {
    const url = $('#wu').value.trim().replace(/\/+$/, ''), token = $('#wt').value.trim();
    if (!url || token.length < 8) { toast('Informe o endereço e a palavra da família (mínimo 8 letras).'); return; }
    el.disabled = true; el.textContent = 'Buscando…';
    try {
      const r = await fetch(url + '/api/caminhos', { headers: { 'X-Compasso-Familia': token } });
      if (!r.ok) throw new Error('servidor respondeu ' + r.status);
      const rows = await r.json(); const seen = {};
      for (const row of rows) { const d = row.payload?.de; if (d?.id && !seen[d.id]) seen[d.id] = d; }
      welcomeSrv = { url, token, rows, tutores: Object.values(seen), detected: welcomeSrv.detected };
    } catch (e) { toast('Não foi possível falar com o servidor: ' + (e.message || 'falha de conexão')); }
    render();
  },
  welcomeas: el => {
    const d = welcomeSrv.tutores.find(t => t.id === el.dataset.id); if (!d) return;
    S = blank(); S.me = { id: d.id, nome: d.nome, papel: d.papel, temp: d.temp || null, criado: now() };
    S.sync = { url: welcomeSrv.url, token: welcomeSrv.token, ultimo: null, auto: true };
    syncing = true; try { for (const row of welcomeSrv.rows) mergeShare(row.payload); } finally { syncing = false; }
    S.current = S.children[0]?.id || null; S.sync.ultimo = now(); saveRaw();
    toast(`Tudo carregado. Bem-vindo(a) de volta, ${d.nome}.`); location.hash = 'inicio'; render();
  },
  welcomenew: () => { S.sync = { url: welcomeSrv.url, token: welcomeSrv.token, ultimo: null, auto: true }; saveRaw(); toast('Servidor guardado. Crie seu perfil acima; os caminhos da família chegam em seguida.'); $('#nome')?.focus(); },
  backup: () => { if (!downloadText(`compasso-copia-${localDate()}.json`, JSON.stringify(S))) toast('Download bloqueado. Use "Copiar cópia".'); },
  backupcopy: () => copyText(JSON.stringify(S)),
  wipe: () => { if (!wipeArm) { wipeArm = true; render(); return; } try { localStorage.removeItem(KEY); } catch (e) { } S = blank(); wipeArm = false; location.hash = ''; render(); }
};
let forceQuiz = false;
function restoreFromText(text) {
  try {
    const o = JSON.parse(text.trim());
    if (o?.app === 'compasso') { toast('Este é um arquivo de compartilhamento (.compasso). Crie seu perfil e use Mais › Compartilhar › Receber.'); return; }
    if (!o || o.v !== 1 || !('children' in o)) throw 0;
    S = Object.assign(blank(), o); save();
    toast(S.me ? `Cópia restaurada. Bem-vindo(a) de volta, ${S.me.nome}.` : 'Cópia restaurada.');
    location.hash = 'inicio'; render();
  } catch (_) { toast('Cópia inválida. Confira se é o arquivo compasso-copia-….json.'); }
}
async function restoreBackup(e) { const f = e.target.files[0]; if (f) restoreFromText(await f.text()); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.tagName === 'INPUT' && el.type === 'checkbox') { e.preventDefault(); setTimeout(() => actions[el.dataset.act]?.(el), 0); return; }
  e.preventDefault(); actions[el.dataset.act]?.(el);
});

const forms = {
  me: fd => {
    const nome = fd.get('nome').trim(), papel = fd.get('papel');
    if (!S.me) S.me = { id: uid(), nome, papel, temp: null, criado: now() }; else Object.assign(S.me, { nome, papel });
    for (const c of S.children) { c.tutores = c.tutores || {}; c.tutores[S.me.id] = { nome, papel, temp: S.me.temp }; }
    save(); if (S.sync?.url && S.sync?.token && !S.sync.ultimo) { syncNow(true).then(() => { if (S.children.length) { location.hash = 'inicio'; render(); } }); }
    location.hash = S.children.length ? 'inicio' : 'crianca-nova'; render();
  },
  child: (fd, f) => {
    const id = f.dataset.id; let c = id ? S.children.find(x => x.id === id) : null; const novo = !c;
    if (!c) { c = { id: uid(), temps: [], tutores: {}, criado: now() }; S.children.push(c); }
    Object.assign(c, { nome: fd.get('nome').trim(), nascimento: fd.get('nascimento'), sexo: fd.get('sexo'), notas: fd.get('notas'), desafios: fd.getAll('desafios'), perfil: { singularidade: fd.get('singularidade'), autonomia: fd.get('autonomia'), abertura: fd.get('abertura') }, atualizado: now() });
    c.tutores[S.me.id] = { nome: S.me.nome, papel: S.me.papel, temp: S.me.temp };
    S.current = c.id; save(); toast(novo ? 'Criança cadastrada. O plano da semana está pronto.' : 'Salvo.'); location.hash = 'inicio'; render();
  },
  journal: (fd, f) => { const c = child(); S.journal.push({ id: uid(), childId: c.id, tipo: fd.get('tipo'), data: fd.get('data') || localDate(), texto: fd.get('texto').trim(), por: S.me.id, autor: S.me.nome, ts: now() }); save(); f.reset(); render(); toast('Registrado.'); },
  reuniao: (fd, f) => { const c = child(); const r = { id: uid(), childId: c.id, data: localDate(), por: S.me.id, autor: S.me.nome, meta: fd.get('meta'), quem: fd.get('quem') }; PRINCIPIOS.forEach(p => r[p.id] = fd.get(p.id)); S.reunioes.push(r); save(); render(); toast('Conversa guardada.'); },
  familia: fd => { Object.assign(S.familia, { missao: fd.get('missao'), valores: fd.get('valores'), metas: fd.get('metas'), atualizado: localDate() }); save(); render(); toast('Projeto salvo.'); },
  sync: fd => { const t = (fd.get('token') || '').trim(); if (t && t.length < 8) { toast('A palavra da família precisa de pelo menos 8 letras.'); return; } Object.assign(syncCfg(), { url: (fd.get('url') || '').trim(), token: t, auto: !!fd.get('auto') }); saveRaw(); render(); syncNow(true); },
  aval: (fd, f) => { const pl = S.plans[f.dataset.plan]; pl.avaliacao = Object.assign(pl.avaliacao || { notas: {} }, { funcionou: fd.get('funcionou'), ajustar: fd.get('ajustar'), data: localDate() }); pl.atualizado = now(); save(); render(); toast('Avaliação salva. O próximo plano vai se ajustar.'); }
};
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); forms[f.dataset.form]?.(new FormData(f), f); });

/* Refazer o questionário: mostra o formulário mesmo havendo resultado */
const _tempScreen = tempScreen;
routes['temp-eu'] = () => { if (forceQuiz && !quizAns.length) quizAns = new Array(QUIZ_ADULTO.length).fill(null); return _tempScreen('eu'); };
routes['temp-crianca'] = () => { if (forceQuiz && !quizAns.length) quizAns = new Array(QUIZ_CRIANCA.length).fill(null); return _tempScreen('crianca'); };

load();
(async () => {
  if (!/^https?:/.test(location.protocol)) return;
  try {
    const r = await fetch('api/info'); const j = await r.json(); if (j.app !== 'compasso') return;
    srvInfo = j;
    if (!S.sync?.url) { if (S.me) { syncCfg().url = location.origin; saveRaw(); } else welcomeSrv.detected = true; }
    render();
  } catch (e) { }
})();
if (S.sync?.url && S.sync?.token) setTimeout(() => syncNow(false), 800);
if (S.current && !S.children.find(c => c.id === S.current)) S.current = S.children[0]?.id || null;
render();
}
