{
async function erroSrv(r) { try { const j = await r.json(); if (j && j.erro) return j.erro; } catch (e) { } return 'servidor respondeu ' + r.status; }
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
  caminho: '<path d="M12 21v-6"/><path d="M12 15c-4 0-7-2.6-7-6.2A5.6 5.6 0 0 1 12 3.5a5.6 5.6 0 0 1 7 5.3c0 3.600-3 6.200-7 6.200z"/><path d="M12 12l3-3M12 15l-3-3"/>',
  plano: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M4 10h16M8 14l2 2 4-4"/>',
  evolucao: '<path d="M4 20V4M4 20h16"/><path d="M8 15l4-4 3 3 5-6"/>',
  diario: '<path d="M5 3h11l3 3v15H5z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
  familia: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.300 2.700-5.500 6-5.500s6 2.200 6 5.500"/><circle cx="17" cy="9" r="2.300"/><path d="M17 14c2.500 0 4.500 1.700 4.500 4.500"/>',
  mais: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

/* ---------- estado ---------- */
const blank = () => ({ v: 1, me: null, children: [], current: null, plans: {}, journal: [], marcos: {}, reunioes: [], evangelho: {}, evCache: {}, leitura: { url: '' }, familia: { missao: '', valores: '', metas: '', atualizado: null } });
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
const isSmall = st => ['gest', 'rn', 'b1', 'b2', 'b3', 't1', 't1b', 't1c'].includes(st.id);
const contentFor = (mod, stId) => {
  if (mod.conteudo[stId]) return mod.conteudo[stId];
  for (const k in mod.conteudo) if (k.split(',').includes(stId)) return mod.conteudo[k];
  const base = STAGES.find(s => s.id === stId)?.base;
  return base ? contentFor(mod, base) : null;
};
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
Object.assign(VIRTUDE_SEMANA, {
  t1: [{ t: 'Confiança', a: ['Despedida curta e sempre igual, sem sair escondido', 'Ir até ele com calma quando chora de saudade'] }, { t: 'Ordem', a: ['Guardar um brinquedo na caixa junto com ele, cantando', 'Dizer "obrigado" em casa, de todos para todos'] }],
  t1b: [{ t: 'Ordem', a: ['Um lugar fixo para sapatos e casaco, guardados juntos', 'Guardar um brinquedo antes de pegar outro, com a sua ajuda'] }, { t: 'Obediência como confiança', a: ['Uma instrução simples por vez, com gesto e palavra', 'Comemorar quando ele atender'] }],
  t1c: [{ t: 'Ordem', a: ['Guardar os brinquedos juntos antes do almoço e do jantar', 'Ter um lugar fixo para sapatos e casaco'] }, { t: 'Obediência como confiança', a: ['Instruções de um passo ("traga o sapato") e acompanhar até cumprir', 'Reconhecer em uma frase quando ele obedecer'] }, { t: 'Generosidade', a: ['Oferecer um pedaço da fruta a alguém', 'Dar um abraço a quem está triste'] }]
});
const DEFAULT_DESAFIO = { gest: 'paciencia', rn: 'sono', b1: 'sono', b2: 'rotina', t1: 'rotina', t2: 'birras', p1: 'birras', p2: 'obediencia', b3: 'rotina', t1b: 'birras', t1c: 'birras', t2b: 'obediencia', p3: 'obediencia' };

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
  const prep = sonoPreparo(c);
  if (prep) metas.push({ id: uid(), tipo: 'sono', titulo: `Preparação para o sono: começa em ${prep.dias} ${prep.dias === 1 ? 'dia' : 'dias'}`, modulo: 'sono', dica: prep.t + '. ' + prep.prazo, acoes: acoes(prep.a) });
  { const pp = Object.entries(c.projetos || {}).filter(([, r]) => r.estado === 'planejado' && r.inicio && diasAte(r.inicio) > 0).map(([id, r]) => ({ id, dias: diasAte(r.inicio) })).sort((a, b) => a.dias - b.dias)[0], P = pp && PROJETOS.find(x => x.id === pp.id);
    if (P) { const G = PREP_GEN[pp.dias >= 14 ? 0 : pp.dias >= 7 ? 1 : 2]; metas.push({ id: uid(), tipo: 'preparo', proj: P.id, titulo: `Preparação: ${P.curto.toLowerCase()} começa em ${pp.dias} ${pp.dias === 1 ? 'dia' : 'dias'}`, modulo: DESAFIOS.find(d => d.id === P.desafio)?.modulo || 'rotina', dica: G.t + '.', acoes: acoes(G.a(P)) }); } }
  const sp = c.sono?.ativo ? sonoPassoAtual(c) : null, SM = sp ? SONO_METODOS[c.sono.metodo] : null, tend = sp ? sonoTend(c) : null;
  const ajSono = tend?.tipo === 'sem' ? 'Depois de várias noites sem melhora, vale rever o método com calma, e falar com o pediatra se algo parecer físico.' : tend?.tipo === 'melhora' ? 'As noites estão melhorando. Mantenham o mesmo plano.' : '';
  if (sp && des.id === 'sono') metas.push({ id: uid(), tipo: 'desafio', desafio: des.id, titulo: des.nome, modulo: 'sono', dica: `Método: ${SM.nome}. ${sp.t}.`, ajuste: ajSono || ajuste, acoes: acoes(sp.a.slice(0, Math.max(n, 2))) });
  else metas.push({ id: uid(), tipo: 'desafio', desafio: des.id, titulo: des.nome, modulo: des.modulo, dica: ct && mod?.tempo?.[ct.primario] ? mod.tempo[ct.primario] : '', ajuste, acoes: acoes((des.fase?.[st.id] || des.acoes[band]).slice(0, n)) });
  if (sp && des.id !== 'sono') metas.push({ id: uid(), tipo: 'sono', titulo: `Sono: ${SM.nome.toLowerCase()}`, modulo: 'sono', dica: `${sp.t}.`, ajuste: ajSono, acoes: acoes(sp.a.slice(0, 2)) });
  const fv = (S.familia.virtudes || []).filter(id => VIRT_ACOES[id]);
  let v;
  if (fv.length) { const id = fv[wn % fv.length]; v = { t: VIRT_ACOES[id].nome, a: VIRT_ACOES[id][band], fam: true }; }
  else { const vs = VIRTUDE_SEMANA[st.id] || VIRTUDE_SEMANA[st.base]; v = vs[wn % vs.length]; }
  metas.push({ id: uid(), tipo: 'virtude', titulo: `Virtude da semana: ${v.t}`, modulo: 'virtudes', dica: (v.fam ? 'Virtude do projeto educativo da família. ' : '') + (ct ? MODULOS.find(m => m.id === 'virtudes').tempo[ct.primario] : ''), acoes: acoes(v.a) });
  { const mm = c.nascimento ? ageMonths(c.nascimento) : 0, sem = missaSemana(ws);
    if (mm >= 0 && sem.length) metas.push({ id: uid(), tipo: 'missa', proj: mm >= 84 ? 'missa' : 'missainf', titulo: mm >= 84 ? 'Missa de domingo (preceito)' : 'Levar à Missa de domingo', modulo: 'pais', dica: mm >= 84 ? 'Dos 7 anos em diante a Missa de domingo e das festas de guarda é obrigação. Preparem o coração juntos.' : 'Ainda não é obrigação, mas levar a criança forma o hábito e o coração.', acoes: acoes(sem.map(x => (mm >= 84 ? 'Ir à Missa: ' : 'Levar à Missa: ') + x.nome + ' (' + dmCurto(x.data) + ')')) }); }
  const enc = ENCARGOS[st.id];
  if (enc) metas.push({ id: uid(), tipo: 'encargo', titulo: 'Encargo da semana', modulo: 'rotina', dica: 'Um encargo pequeno, todos os dias, ensina ordem e responsabilidade. Faça junto no começo.', acoes: acoes([enc[wn % enc.length]]) });
  const mt = S.me.temp;
  if (mt) { const T = TEMPS[mt.primario]; const i = wn % T.tutor.length; metas.push({ id: uid(), tipo: 'eu', titulo: `Para você: ${T.virtude.toLowerCase()}`, modulo: 'pais', dica: ct ? TEMP_COMBO[mt.primario][ct.primario] : '', acoes: acoes([T.tutor[i], T.tutor[(i + 1) % T.tutor.length]]) }); }
  else metas.push({ id: uid(), tipo: 'eu', titulo: 'Para você: conhecer-se', modulo: 'pais', dica: 'Educar começa por conhecer o próprio temperamento.', acoes: acoes(['Responder o questionário de temperamento no Compasso', 'Fazer um exame de consciência de 2 minutos antes de dormir']) });
  { const dp = dicaPadrao(c, des.id), m0 = metas.find(m => m.tipo === 'desafio'); if (dp && m0) m0.dica = (m0.dica ? m0.dica + ' ' : '') + dp; }
  return { key: planKey(c, ws), tutorId: S.me.id, tutorNome: S.me.nome, childId: c.id, semana: ws, fase: st.id, metas, avaliacao: null, criado: now(), atualizado: now() };
}
function currentPlan(c) {
  const ws = weekStart(), k = planKey(c, ws);
  if ((sonoSync(c) | projSync(c)) && S.plans[k] && !S.plans[k].metas.some(m => m.acoes.some(a => a.feito.length))) delete S.plans[k];
  if (!S.plans[k]) { S.plans[k] = generatePlan(c, ws); save(); }
  return S.plans[k];
}


/* ---------- sincronização com o servidor local da família (opcional) ---------- */
const SERVIDOR_PADRAO = 'https://compasso-edu.fly.dev'; // servidor do Compasso (não é mostrado ao usuário)
const urlEfetiva = v => (v || '').trim().replace(/\/+$/, '') || (S.sync?.url || '').replace(/\/+$/, '') || (srvInfo ? location.origin : SERVIDOR_PADRAO);
const servidorPadrao = u => !u || u.replace(/\/+$/, '') === SERVIDOR_PADRAO;
const syncCfg = () => S.sync || (S.sync = { url: '', token: '', ultimo: null, auto: true });
let syncTimer = null, syncing = false;
async function syncNow(manual) {
  const cfg = syncCfg(); if (!cfg.url || !cfg.token || !S.me || syncing) return;
  syncing = true;
  try {
    const base = cfg.url.replace(/\/+$/, ''), h = { 'Content-Type': 'application/json', 'X-Compasso-Familia': await authToken(base, cfg.token) };
    for (const c of S.children) {
      const r = await fetch(base + '/api/caminhos', { method: 'POST', headers: h, body: JSON.stringify({ tutorId: S.me.id, childId: c.id, payload: await cifrarSync(buildShare(c), cfg.token) }) });
      if (!r.ok) throw new Error(await erroSrv(r));
    }
    const r = await fetch(base + '/api/caminhos', { headers: h }); if (!r.ok) throw new Error(await erroSrv(r));
    const rows = await r.json(); const cur = S.current; let n = 0;
    for (const row of rows) if (row.tutorId !== S.me.id) { try { mergeShare(await abrirSync(row.payload, cfg.token)); n++; } catch (e) { } }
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
const hasSubtle = !!(window.crypto && crypto.subtle);
/* Em http fora de localhost o navegador esconde crypto.subtle; usamos a mesma cripto em JS puro (formato idêntico). */
async function deriveKey(pass, salt) {
  const pw = new TextEncoder().encode(pass.normalize('NFC').trim().toLowerCase());
  if (!hasSubtle) return NobleLite.pbkdf2Async(NobleLite.sha256, pw, salt, { c: 250000, dkLen: 32 });
  const base = await crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, 256));
}
async function aes(mode, keyBytes, iv, bytes) {
  if (!hasSubtle) { const g = NobleLite.gcm(keyBytes, iv); return mode === 'encrypt' ? g.encrypt(bytes) : g.decrypt(bytes); }
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, [mode]);
  return new Uint8Array(await crypto.subtle[mode]({ name: 'AES-GCM', iv }, key, bytes));
}
async function encrypt(obj, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await aes('encrypt', await deriveKey(pass, salt), iv, new TextEncoder().encode(JSON.stringify(obj)));
  return JSON.stringify({ app: 'compasso', v: 1, salt: b64(salt), iv: b64(iv), data: b64(data) });
}
async function decrypt(text, pass) {
  const o = JSON.parse(text.trim());
  if (o.app !== 'compasso') throw new Error('Este arquivo não é do Compasso.');
  let plain;
  try { plain = await aes('decrypt', await deriveKey(pass, unb64(o.salt)), unb64(o.iv), unb64(o.data)); }
  catch (e) { const err = new Error('Palavra-passe incorreta.'); err.name = 'OperationError'; throw err; }
  return JSON.parse(new TextDecoder().decode(plain));
}
/* Sincronização: o servidor só guarda o conteúdo cifrado (AES-GCM, chave derivada da palavra da família). */
const cifrarSync = async (obj, tok) => ({ tipo: 'compasso-caminho', cifrado: await encrypt(obj, tok) });
const abrirSync = async (p, tok) => (p && p.cifrado) ? decrypt(p.cifrado, tok) : p;
/* Servidor hospedado: ele nunca recebe a palavra, só um código derivado dela (PBKDF2, sal próprio). */
const authCache = new Map();
async function authToken(url, tok) {
  const k = url + '|' + tok; if (authCache.has(k)) return authCache.get(k);
  let v = tok;
  try {
    const j = await (await fetch(url.replace(/\/+$/, '') + '/api/info')).json();
    if (j.codigoDerivado) {
      if (tok.normalize('NFC').trim().length < 12) throw new Error('Na internet, a palavra da família precisa ter pelo menos 12 caracteres.');
      if (new Set(tok.toLowerCase()).size < 5) throw new Error('Na internet, a palavra da família precisa ter pelo menos 12 caracteres e não ser previsível.');
      v = 'v2.' + [...await deriveKey(tok, new TextEncoder().encode('compasso-auth-v2'))].map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) { if (/12 caracteres/.test(e.message)) throw e; }
  authCache.set(k, v); return v;
}
/* Regras da palavra da família: 8+ em casa; 12+ e não previsível se o servidor está na internet (modo hospedado). */
const PALAVRA_MIN = 8, PALAVRA_MIN_NET = 12;
function palavraErro(tok, hospedado) {
  const t = (tok || '').normalize('NFC').trim(), min = hospedado ? PALAVRA_MIN_NET : PALAVRA_MIN;
  if (t.length < min) return `A palavra da família precisa de pelo menos ${min} caracteres${hospedado ? ' (o servidor está na internet)' : ''}. Você digitou ${t.length}.`;
  if (hospedado && new Set(t.toLowerCase()).size < 5) return 'A palavra da família é previsível demais. Use uma frase longa que só a família conheça.';
  return '';
}
async function servidorNaInternet(url) {
  try { const j = await (await fetch(url.replace(/\/+$/, '') + '/api/info')).json(); return !!j.codigoDerivado; } catch (e) { return false; }
}
/* Palavra da família gerada pelo app: 16 caracteres aleatórios (≈79 bits), sem letras que se confundem. Ex.: k7mq-x3ra-p9tn-w4hd */
function novaPalavraFamilia() {
  const A = 'abcdefghjkmnpqrstuvwxyz23456789', out = [];
  while (out.length < 16) { const b = crypto.getRandomValues(new Uint8Array(32)); for (const x of b) if (x < 248 && out.length < 16) out.push(A[x % 31]); }
  return out.join('').replace(/(.{4})(?=.)/g, '$1-');
}
/* ---- Entrada na família com aprovação ----
   O convite NÃO leva a palavra: só um código de uso único. Quem abre pede entrada (mandando uma chave pública) e um responsável
   da família precisa permitir. A palavra viaja cifrada só para a chave de quem foi aprovado (ECDH P-256 + AES-GCM). */
const b64u = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256hex = async t => toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const ecGerar = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const ecPub = j => crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: j.x, y: j.y, ext: true }, { name: 'ECDH', namedCurve: 'P-256' }, true, []);
async function ecSegredo(priv, pub) { return new Uint8Array(await crypto.subtle.digest('SHA-256', await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256))); }
const codigoPub = async j => String(parseInt((await sha256hex(j.x + '.' + j.y)).slice(0, 8), 16) % 10000).padStart(4, '0');
async function srvFetch(base, path, { method = 'GET', body, auth = true } = {}) {
  const h = { 'Content-Type': 'application/json' };
  if (auth) h['X-Compasso-Familia'] = await authToken(base, syncCfg().token);
  const r = await fetch(base + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(await erroSrv(r));
  return r.json();
}
const baseSync = () => (syncCfg().url || '').replace(/\/+$/, '');
let conviteRecebido = null, conviteCriado = null, pedidosPend = [], pedido = null, pedidoTimer = null;
try { pedido = JSON.parse(localStorage.getItem('compasso.pedido') || 'null'); } catch (e) { }
const salvarConvite = () => { try { conviteRecebido ? localStorage.setItem('compasso.convite', JSON.stringify(conviteRecebido)) : localStorage.removeItem('compasso.convite'); } catch (e) { } };
const salvarPedido = () => { try { pedido ? localStorage.setItem('compasso.pedido', JSON.stringify(pedido)) : localStorage.removeItem('compasso.pedido'); } catch (e) { } };
(function lerConvite() {
  const m = /^#convite=([\w-]+)$/.exec(location.hash || '') || /[?&]convite=([\w-]+)/.exec(location.search || '');
  if (m) {
    try { const o = unb64u(m[1]); if (/^https?:\/\//.test(o.u) && typeof o.c === 'string' && o.c.length >= 16) { conviteRecebido = o; salvarConvite(); } } catch (e) { }
    history.replaceState(null, '', location.pathname);
  } else { try { const o = JSON.parse(localStorage.getItem('compasso.convite') || 'null'); if (o && o.u && o.c) conviteRecebido = o; } catch (e) { } } // reabriu o app sem o link: o convite continua valendo
})();

/* Responsável que já está na família: cria convites e decide os pedidos. */
async function criarConvite() {
  if (!hasSubtle) { toast('Convidar exige conexão segura (https). Abra o Compasso pelo endereço https do servidor.'); return; }
  const cfg = syncCfg(); if (!cfg.url || !cfg.token) { toast('Configure primeiro o servidor e a palavra da família.'); return; }
  const cv = toHex(crypto.getRandomValues(new Uint8Array(24)));
  try {
    await srvFetch(baseSync(), '/api/convites', { method: 'POST', body: { hash: await sha256hex(cv) } });
    conviteCriado = { link: baseSync() + '/#convite=' + b64u({ u: baseSync(), c: cv }) };
    render();
  } catch (e) { toast('Não foi possível criar o convite: ' + e.message); }
}
/* Criar família: a palavra é gerada pelo app (não editável) e o servidor garante que seja única. */
async function criarFamilia(urlInformada) {
  const url = urlEfetiva(urlInformada !== undefined ? urlInformada : document.getElementById('su')?.value);
  for (let i = 0; i < 5; i++) {
    const w = novaPalavraFamilia();
    try {
      const r = await fetch(url + '/api/familias', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Compasso-Familia': await authToken(url, w) }, body: '{}' });
      if (r.status === 409) continue;
      if (!r.ok) throw new Error(await erroSrv(r));
      Object.assign(syncCfg(), { url, token: w, auto: true }); saveRaw(); render(); syncNow(true);
      toast('Família criada. Anote a palavra e guarde em lugar seguro.'); return;
    } catch (e) { toast('Não foi possível criar a família: ' + (e.message || 'falha de conexão')); return; }
  }
  toast('Não foi possível gerar uma palavra única. Tente de novo.');
}
let pedidosVistos = new Set(), sairArm = false;
async function carregarPedidos() {
  const cfg = syncCfg(); if (!cfg.url || !cfg.token || !hasSubtle || document.hidden) return;
  try {
    const l = await srvFetch(baseSync(), '/api/pedidos');
    for (const p of l) p.cod = await codigoPub(p.pub);
    const novo = l.some(p => !pedidosVistos.has(p.id)); l.forEach(p => pedidosVistos.add(p.id));
    const mudou = JSON.stringify(l.map(p => p.id)) !== JSON.stringify(pedidosPend.map(p => p.id));
    pedidosPend = l;
    if (novo) toast('Alguém pediu para entrar na família. Veja em Família.');
    if (mudou && (location.hash.slice(1) || '') === 'familia' || (location.hash.slice(1) || '') === 'compartilhar' || (location.hash.slice(1) || '') === 'mais') render();
  } catch (e) { }
}
async function decidirPedido(id, acao) {
  const p = pedidosPend.find(x => x.id === id); if (!p) return;
  try {
    let body = { acao };
    if (acao === 'aprovar') {
      const eph = await ecGerar(), key = await ecSegredo(eph.privateKey, await ecPub(p.pub)), iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await aes('encrypt', key, iv, new TextEncoder().encode(syncCfg().token)), e = await crypto.subtle.exportKey('jwk', eph.publicKey);
      body.blob = JSON.stringify({ e: { x: e.x, y: e.y }, iv: b64(iv), d: b64(data) });
    }
    await srvFetch(baseSync(), '/api/pedidos/' + id, { method: 'POST', body });
    pedidosPend = pedidosPend.filter(x => x.id !== id);
    toast(acao === 'aprovar' ? p.nome + ' entrou na família.' : 'Pedido recusado.'); render();
  } catch (e) { toast('Não foi possível concluir: ' + e.message); }
}

/* Quem recebeu o convite: pede entrada e espera a permissão. */
async function pedirEntrada(nome) {
  if (!conviteRecebido) return;
  if (!hasSubtle) { toast('Este navegador só libera a criptografia em conexão segura (https). Abra o convite pelo endereço https.'); return; }
  nome = (nome || '').trim(); if (!nome) { toast('Digite seu nome para o pedido.'); return; }
  try {
    const par = await ecGerar(), pub = await crypto.subtle.exportKey('jwk', par.publicKey), priv = await crypto.subtle.exportKey('jwk', par.privateKey);
    const r = await srvFetch(conviteRecebido.u, '/api/entrar', { method: 'POST', auth: false, body: { cv: conviteRecebido.c, nome, pub: { x: pub.x, y: pub.y } } });
    pedido = { u: conviteRecebido.u, id: r.id, cv: conviteRecebido.c, priv, nome, cod: await codigoPub(pub), estado: 'pendente' };
    conviteRecebido = null; salvarConvite(); salvarPedido(); iniciarEspera(); render();
  } catch (e) { toast(e.message); }
}
function iniciarEspera() { clearInterval(pedidoTimer); if (pedido && pedido.estado === 'pendente') { pedidoTimer = setInterval(checarPedido, 3000); } }
async function checarPedido() {
  if (!pedido || pedido.estado !== 'pendente') { clearInterval(pedidoTimer); return; }
  try {
    const r = await srvFetch(pedido.u, '/api/entrar/' + pedido.id + '?cv=' + encodeURIComponent(pedido.cv), { auth: false });
    if (r.estado === 'recusado') { pedido.estado = 'recusado'; salvarPedido(); clearInterval(pedidoTimer); render(); return; }
    if (r.estado !== 'aprovado') return;
    clearInterval(pedidoTimer);
    const o = JSON.parse(r.blob), priv = await crypto.subtle.importKey('jwk', pedido.priv, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
    const key = await ecSegredo(priv, await ecPub(o.e));
    const palavra = new TextDecoder().decode(await aes('decrypt', key, unb64(o.iv), unb64(o.d)));
    const u = pedido.u, nomePedido = pedido.nome; pedido = null; salvarPedido();
    if (S.me) { Object.assign(syncCfg(), { url: u, token: palavra, auto: true }); saveRaw(); toast('Permitido! Você entrou na família.'); syncNow(true); render(); }
    else { welcomeMode = 'jauso'; welcomeSrv = { url: u, token: palavra, tutores: null, rows: null, detected: welcomeSrv.detected, convite: true, nome: nomePedido, buscando: true }; render(); buscarFamilia(u, palavra); }
  } catch (e) { }
}
/* Traz do servidor os caminhos da família e quem são os responsáveis (para a tela “Quem é você?”). */
async function buscarFamilia(url, token) {
  const base = { detected: welcomeSrv.detected, convite: welcomeSrv.convite, nome: welcomeSrv.nome };
  try {
    const r = await fetch(url + '/api/caminhos', { headers: { 'X-Compasso-Familia': await authToken(url, token) } });
    if (!r.ok) throw new Error(await erroSrv(r));
    const rows = await r.json(), seen = {};
    for (const row of rows) { try { row.payload = await abrirSync(row.payload, token); } catch (e) { continue; } const d = row.payload?.de; if (d?.id && !seen[d.id]) seen[d.id] = d; for (const [tid, t] of Object.entries(row.payload?.crianca?.tutores || {})) if (!seen[tid]) seen[tid] = { id: tid, nome: t.nome, papel: t.papel, temp: t.temp || null }; }
    welcomeSrv = { ...base, url, token, rows, tutores: Object.values(seen) };
  } catch (e) { welcomeSrv = { ...base, url, token, tutores: null, rows: null, erro: e.message || 'falha de conexão' }; toast('Não foi possível falar com o servidor: ' + welcomeSrv.erro); }
  render();
}
function cancelarPedido() { clearInterval(pedidoTimer); pedido = null; salvarPedido(); render(); }
/* Cartão de quem está entrando (usado na boas-vindas e em Compartilhar). */
function entradaCard() {
  if (pedido) return pedido.estado === 'recusado'
    ? `<div class="card"><h2>Pedido recusado</h2><p>Um responsável não permitiu a entrada. Se foi engano, peça um novo convite.</p><button class="ghost" data-act="cancelarpedido">Entendi</button></div>`
    : `<div class="card"><h2>Aguardando permissão</h2><p>Pedimos a um responsável da família que permita sua entrada. Ele verá seu nome e este código:</p><code class="big">${esc(pedido.cod)}</code>
       <button class="ghost" data-act="cancelarpedido">Cancelar pedido</button></div>`;
  if (conviteRecebido) return `<div class="card"><h2>Você foi convidado para uma família</h2>
    <p>Para proteger os dados da criança, um responsável da família precisa permitir sua entrada.</p>
    <label for="pn">Seu nome</label><input id="pn" autocomplete="given-name" value="${esc(S.me?.nome || '')}" placeholder="Como o outro responsável conhece você">
    <p></p><button data-act="pedirentrada" class="big">Pedir para entrar</button></div>`;
  return '';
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
    if ((inc.atualizado || '') > (c.atualizado || '')) { for (const k of ['nome', 'nascimento', 'sexo', 'cor', 'notas', 'desafios', 'perfil', 'atualizado']) if (k in inc) c[k] = inc[k]; }
    const seen = new Set((c.temps || []).map(t => t.data + t.por));
    c.temps = (c.temps || []).concat((inc.temps || []).filter(t => !seen.has(t.data + t.por))).sort((a, b) => a.data.localeCompare(b.data));
    c.tutores = Object.assign({}, inc.tutores, c.tutores);
    for (const k of ['sono', 'sonho']) if (inc[k] && (!c[k] || (inc.atualizado || '') > (c.atualizado || '') || (k === 'sono' && (inc.sono.atualizado || '') > (c.sono?.atualizado || '')))) c[k] = inc[k];
  }
  { const rm = new Map((c.registros || []).map(x => [x.id, x])); for (const x of inc.registros || []) { const o = rm.get(x.id); if (!o || (x.ts || '') > (o.ts || '')) rm.set(x.id, x); } c.registros = [...rm.values()]; }
  { const pm = c.projetos = c.projetos || {}; for (const id in inc.projetos || {}) if (!pm[id] || (inc.projetos[id].ts || '') > (pm[id].ts || '')) pm[id] = inc.projetos[id]; }
  { const lm = new Map((c.sonoLog || []).map(x => [x.data, x])); for (const x of inc.sonoLog || []) { const o = lm.get(x.data); if (!o || (x.ts || '') > (o.ts || '')) lm.set(x.data, x); } c.sonoLog = [...lm.values()].sort((a, b) => a.data.localeCompare(b.data)); }
  c.tutores = c.tutores || {};
  c.tutores[p.de.id] = { nome: p.de.nome, papel: p.de.papel, temp: p.de.temp };
  c.tutores[S.me.id] = { nome: S.me.nome, papel: S.me.papel, temp: S.me.temp };
  // equipe, divisão de tarefas e cuidados especiais: cada parte tem seu carimbo de tempo
  c.equipe = c.equipe || {}; for (const id in inc.equipe || {}) if (!c.equipe[id] || (inc.equipe[id].atualizado || '') > (c.equipe[id].atualizado || '')) c.equipe[id] = inc.equipe[id];
  c.divisao = c.divisao || {}; for (const a in inc.divisao || {}) if (!c.divisao[a] || (inc.divisao[a].ts || '') > (c.divisao[a].ts || '')) c.divisao[a] = inc.divisao[a];
  const cm = new Map((c.cuidados || []).map(x => [x.id, x])); for (const x of inc.cuidados || []) { const o = cm.get(x.id); if (!o || (x.ts || '') > (o.ts || '')) cm.set(x.id, x); } c.cuidados = [...cm.values()];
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
/* Imagem do resultado de temperamento (PNG feito no próprio aparelho, sem enviar nada para a internet) */
async function tempImage(who) {
  const c = child(), res = who === 'eu' ? S.me.temp : childTemp(c); if (!res) return null;
  const T = TEMPS[res.primario], nome = who === 'eu' ? S.me.nome : c.nome, pal = PALETAS[c?.cor] || PALETAS.azul;
  try { await document.fonts.ready; } catch (e) { }
  const W = 1080, P = 72, serif = 'Literata, Georgia, "Times New Roman", serif', sans = '"Source Sans 3", system-ui, -apple-system, "Segoe UI", sans-serif';
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  const wrap = (t, x, y, mw, lh, draw) => { let line = '', yy = y; for (const w of String(t).split(' ')) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > mw && line) { if (draw) ctx.fillText(line, x, yy); yy += lh; line = w; } else line = test; } if (draw) ctx.fillText(line, x, yy); return yy + lh; };
  const rr = (x, y, w, h, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); };
  const paint = (H, draw) => {
    ctx.textBaseline = 'alphabetic';
    if (draw) { ctx.fillStyle = '#faf6ee'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = pal.l; ctx.fillRect(0, 0, W, 340); }
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .85; ctx.font = `600 30px ${sans}`; if (draw) ctx.fillText(who === 'eu' ? 'MEU TEMPERAMENTO' : 'TEMPERAMENTO DE', P, 100); ctx.globalAlpha = 1;
    ctx.font = `600 76px ${serif}`; let y = wrap(nome, P, 190, W - 2 * P, 84, draw);
    ctx.font = `600 44px ${sans}`; if (draw) { ctx.globalAlpha = .95; ctx.fillText(tempName(res), P, 292); ctx.globalAlpha = 1; }
    y = 340 + 70; ctx.fillStyle = '#1a2333'; ctx.font = `400 36px ${sans}`; y = wrap(T.resumo, P, y, W - 2 * P, 54, draw) + 26;
    for (const k of Object.keys(TEMPS)) {
      ctx.fillStyle = '#1a2333'; ctx.font = `600 32px ${sans}`; if (draw) ctx.fillText(TEMPS[k].nome, P, y);
      const bx = P + 260, bw = W - 2 * P - 260 - 110;
      if (draw) { rr(bx, y - 26, bw, 30, 15, '#e7e1d3'); if (res.pct[k] > 0) rr(bx, y - 26, Math.max(30, bw * res.pct[k] / 100), 30, 15, TEMPS[k].cor); ctx.fillStyle = '#1a2333'; ctx.textAlign = 'right'; ctx.fillText(res.pct[k] + '%', W - P, y); ctx.textAlign = 'left'; }
      y += 62;
    }
    y += 30;
    const sec = (titulo, itens) => { ctx.fillStyle = pal.l; ctx.font = `600 42px ${serif}`; if (draw) ctx.fillText(titulo, P, y); y += 28; ctx.fillStyle = '#1a2333'; ctx.font = `400 34px ${sans}`; for (const it of itens) { y += 22; if (draw) ctx.fillText('•', P, y + 26); y = wrap(it, P + 40, y + 26, W - 2 * P - 40, 46, draw) - 26 + 4; } y += 44; };
    sec('Forças', T.forcas.slice(0, 3)); sec('Virtude a cultivar', [T.virtude]);
    if (draw) { ctx.fillStyle = '#ddd5c3'; ctx.fillRect(P, y, W - 2 * P, 2); ctx.fillStyle = '#5f6b7c'; ctx.font = `400 28px ${sans}`; ctx.fillText('Compasso · educação personalizada · ' + fmtDate(res.data), P, y + 56); }
    return y + 56 + 70;
  };
  const H = paint(0, false); cv.width = W; cv.height = H; paint(H, true);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function copyText(text) { try { await navigator.clipboard.writeText(text); toast('Copiado.'); } catch (e) { toast('Não foi possível copiar automaticamente. Selecione o texto e copie.'); } }

/* ================= Calendário litúrgico e Evangelho do dia (tudo calculado no aparelho) ================= */
const LEITURA_PADRAO = 'https://www.vaticannews.va/pt/palavra-do-dia/{AAAA}/{MM}/{DD}.html';
/* Endereço de leitura do dia. Aceita {AAAA}, {MM} e {DD}. O endereço antigo (sem data) deixou de existir e é trocado pelo padrão. */
function leituraUrl(d = new Date()) {
  let u = (S.leitura?.url || '').trim();
  if (!u || /vaticannews\.va\/pt\/evangelho-do-dia(\.html)?\/?$/i.test(u)) u = LEITURA_PADRAO;
  const p = n => String(n).padStart(2, '0');
  return u.replace(/\{AAAA\}/g, d.getFullYear()).replace(/\{MM\}/g, p(d.getMonth() + 1)).replace(/\{DD\}/g, p(d.getDate()));
}
const DIAS_SEMANA_CAL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const COR_LIT = { verde: ['Verde', '#2f7a55'], roxo: ['Roxo', '#6a45a8'], branco: ['Branco', '#e8e1cf'], vermelho: ['Vermelho', '#a5322a'], rosa: ['Rosa', '#d4708f'] };
const dAdd = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayN = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
function easterOf(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), t = h + l - 7 * m + 114;
  return new Date(y, Math.floor(t / 31) - 1, (t % 31) + 1);
}
function advent1Of(y) { const c = new Date(y, 11, 25), wd = c.getDay(); return dAdd(dAdd(c, wd === 0 ? -7 : -wd), -21); }
const epifaniaOf = y => { const j = new Date(y, 0, 2); return dAdd(j, (7 - j.getDay()) % 7); };
const batismoOf = y => { const e = epifaniaOf(y); return e.getDate() >= 7 ? dAdd(e, 1) : dAdd(e, 7); };
const ev = (r, t, v, s, g, k, q) => ({ r, t, v, s, g, k, q });
const evPlano = r => EV_PLANO.find(x => x.r === r);
const EV_FESTAS = {
  '12-25': ['Natal do Senhor', 'branco', ev('Lc 2,1-14', 'O nascimento de Jesus', 'Alegria e humildade', 'Jesus nasce em Belém, deitado numa manjedoura, porque não havia lugar na hospedaria. Um anjo anuncia aos pastores a boa notícia.', 'Em volta do presépio, cada um beija o Menino Jesus e diz um "obrigado".', 'Jesus nasceu pobrezinho para estar pertinho de todos nós.', 'Que lugar Jesus tem na minha casa neste Natal?')],
  '01-01': ['Santa Maria, Mãe de Deus', 'branco', ev('Lc 2,16-21', 'Maria guardava tudo no coração', 'Recolhimento', 'Os pastores encontram Maria, José e o Menino. Maria conserva todas estas coisas e as medita em seu coração.', 'Comece o ano com uma oração em família pedindo a proteção de Maria.', 'Maria guardava as coisas boas no coração.', 'O que desejo guardar e meditar neste ano?')],
  '02-02': ['Apresentação do Senhor', 'branco', ev('Lc 2,22-40', 'A apresentação no Templo', 'Oferta', 'Maria e José levam Jesus ao Templo. Simeão e Ana reconhecem nele a salvação de Deus.', null, null, null)],
  '03-19': ['São José', 'branco', ev('Mt 1,16.18-21.24a', 'José acolhe Maria e Jesus', 'Silêncio e obediência', 'José, homem justo, recebe em sonho a palavra do anjo e acolhe Maria como esposa, sem hesitar.', 'Faça hoje uma tarefa em silêncio, sem esperar reconhecimento.', 'São José cuidava de Jesus e de Maria com muito amor.', 'Que decisão de José me inspira a confiar em Deus?')],
  '03-25': ['Anunciação do Senhor', 'branco', evPlano('Lc 1,26-38')],
  '06-24': ['Natividade de São João Batista', 'branco', ev('Lc 1,57-66.80', 'O nascimento de João Batista', 'Docilidade', 'Isabel dá à luz um filho, e Zacarias, mudo, escreve: "João é o seu nome". Imediatamente ele recupera a fala e bendiz a Deus.', null, null, null)],
  '06-29': ['São Pedro e São Paulo', 'vermelho', ev('Mt 16,13-19', 'Tu és Pedro', 'Fé firme', 'Jesus pergunta quem os discípulos dizem que Ele é. Pedro responde: "Tu és o Cristo, o Filho do Deus vivo."', null, null, 'Quem é Jesus para mim, em palavras minhas?')],
  '08-15': ['Assunção de Nossa Senhora', 'branco', evPlano('Lc 1,39-56')],
  '09-14': ['Exaltação da Santa Cruz', 'vermelho', ev('Jo 3,13-17', 'Deus amou tanto o mundo', 'Amor à Cruz', 'Deus amou tanto o mundo que deu o seu Filho único, para que todo o que nele crê tenha a vida eterna.', 'Faça com a criança o sinal da cruz devagar, com carinho, antes de dormir.', 'A cruz nos lembra como Jesus nos ama.', 'Que cruz do dia posso oferecer por amor?')],
  '10-12': ['Nossa Senhora Aparecida', 'branco', ev('Jo 2,1-11', 'As bodas de Caná', 'Confiança em Maria', 'Em Caná, Maria percebe que faltou vinho e diz aos serventes: "Fazei tudo o que Ele vos disser." Jesus transforma a água em vinho.', 'Reze uma Ave-Maria em família entregando uma necessidade da casa.', 'Maria percebe o que precisamos e pede a Jesus por nós.', 'Que necessidade posso confiar à intercessão de Maria?')],
  '11-01': ['Todos os Santos', 'branco', evPlano('Mt 5,1-12')],
  '11-02': ['Finados', 'roxo', ev('Jo 6,37-40', 'Quem vem a mim não será rejeitado', 'Esperança na ressurreição', 'Jesus promete que não perderá nenhum dos que o Pai lhe confiou e que os ressuscitará no último dia.', 'Reze juntos pelos falecidos da família e conte uma lembrança boa de cada um.', 'Quem morreu está nas mãos de Jesus, que prometeu ressuscitá-los.', 'Por quem posso rezar hoje com gratidão?')],
  '12-08': ['Imaculada Conceição de Nossa Senhora', 'branco', evPlano('Lc 1,26-38')]
};
function litDay(d) {
  const y = d.getFullYear(), E = easterOf(y), n = dayN(d), off = n - dayN(E), wd = d.getDay();
  const adv1 = advent1Of(y), a1n = dayN(adv1), cyc = ['C', 'A', 'B'][(n >= a1n ? y : y - 1) % 3];
  const R = (nome, tempo, cor, e) => ({ nome, tempo, cor, ev: e || null, cyc, dom: wd === 0 });
  const por = (o, ciclo = cyc) => o[ciclo];
  const pad2 = v => String(v).padStart(2, '0'), md = `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  // Semana Santa e Páscoa
  if (off === -46) return R('Quarta-feira de Cinzas', 'Quaresma', 'roxo', ev('Mt 6,1-6.16-18', 'Oração, esmola e jejum em segredo', 'Penitência', 'Jesus ensina a rezar, dar esmola e jejuar sem aparência, apenas diante do Pai, que vê o que está escondido.', 'Escolha um jejum pequeno e escondido para hoje, por exemplo, abrir mão de um doce.', 'Quando fazemos o bem escondido, só Deus vê, e Ele fica feliz.', 'O que, na minha vida, preciso purificar nesta Quaresma?'));
  if (off === -7) return R('Domingo de Ramos', 'Semana Santa', 'vermelho', por({ A: ev('Mt 21,1-11', 'A entrada em Jerusalém', 'Acolher Jesus como Rei', 'Jesus entra em Jerusalém montado num jumentinho e a multidão estende mantos e ramos, aclamando: "Hosana!"', null, null, null), B: ev('Mc 11,1-10', 'A entrada em Jerusalém', 'Acolher Jesus como Rei', 'Jesus entra em Jerusalém montado num jumentinho e a multidão estende mantos e ramos, aclamando: "Hosana!"', null, null, null), C: ev('Lc 19,28-40', 'A entrada em Jerusalém', 'Acolher Jesus como Rei', 'Jesus entra em Jerusalém montado num jumentinho e os discípulos o aclamam: "Bendito o que vem em nome do Senhor!"', null, null, null) }));
  if (off > -7 && off < -3) return R(`${DIAS_SEMANA_CAL[wd]} Santa`, 'Semana Santa', 'roxo');
  if (off === -3) return R('Quinta-feira Santa, Ceia do Senhor', 'Tríduo Pascal', 'branco', evPlano('Jo 13,1-15'));
  if (off === -2) return R('Sexta-feira da Paixão', 'Tríduo Pascal', 'vermelho', ev('Jo 18,1–19,42', 'A Paixão do Senhor', 'Amor até o fim', 'Jesus é preso, julgado e crucificado. Da cruz, entrega sua Mãe ao discípulo amado e diz: "Tudo está consumado."', 'Passe um tempo em silêncio diante de um crucifixo, sem telas.', 'Jesus deu a vida por nós porque nos ama muito.', 'Diante da cruz, o que quero agradecer e o que quero pedir?'));
  if (off === -1) return R('Sábado Santo', 'Tríduo Pascal', 'roxo');
  if (off === 0) return R('Domingo de Páscoa', 'Tempo Pascal', 'branco', ev('Jo 20,1-9', 'O sepulcro vazio', 'Esperança', 'Madalena encontra o sepulcro vazio. Pedro e o discípulo amado correm até lá: ele vê e acredita.', 'Diga a cada pessoa da casa: "Cristo ressuscitou!" e respondam juntos: "Aleluia!"', 'Jesus venceu a morte e está vivo!', 'O que a ressurreição muda no meu dia de hoje?'));
  if (off > 0 && off < 7) return R(`${DIAS_SEMANA_CAL[wd]} na Oitava da Páscoa`, 'Tempo Pascal', 'branco');
  if (off === 7) return R('2º Domingo da Páscoa, da Divina Misericórdia', 'Tempo Pascal', 'branco', ev('Jo 20,19-31', 'Jesus e Tomé', 'Fé', 'Jesus aparece aos discípulos, e oito dias depois a Tomé, que diz: "Meu Senhor e meu Deus!" Felizes os que creem sem ter visto.', null, null, 'Onde preciso confiar mais, mesmo sem ver?'));
  if (off === 42) return R('Ascensão do Senhor', 'Tempo Pascal', 'branco', por({ A: ev('Mt 28,16-20', 'Ide e fazei discípulos', 'Espírito missionário', 'Jesus envia os discípulos a todas as nações e promete: "Eu estou convosco todos os dias."', null, null, null), B: ev('Mc 16,15-20', 'Ide pelo mundo inteiro', 'Espírito missionário', 'Jesus envia os discípulos a proclamar o Evangelho e é elevado ao céu.', null, null, null), C: ev('Lc 24,46-53', 'A bênção da Ascensão', 'Alegria', 'Jesus abençoa os discípulos e é elevado ao céu. Eles voltam a Jerusalém com grande alegria.', null, null, null) }));
  if (off === 49) return R('Domingo de Pentecostes', 'Tempo Pascal', 'vermelho', por({ A: ev('Jo 20,19-23', 'Recebei o Espírito Santo', 'Docilidade ao Espírito Santo', 'Jesus aparece aos discípulos, sopra sobre eles e diz: "Recebei o Espírito Santo."', null, null, null), B: ev('Jo 15,26-27; 16,12-15', 'O Espírito da verdade', 'Docilidade ao Espírito Santo', 'Jesus promete o Espírito da verdade, que guiará os discípulos.', null, null, null), C: ev('Jo 14,15-16.23b-26', 'O Espírito vos ensinará tudo', 'Docilidade ao Espírito Santo', 'Jesus promete o Espírito Santo, que ensinará e recordará tudo o que Ele disse.', null, null, null) }));
  if (off === 56) return R('Santíssima Trindade', 'Tempo Comum', 'branco', por({ A: ev('Jo 3,16-18', 'Deus amou tanto o mundo', 'Amor a Deus', 'Deus amou tanto o mundo que deu seu Filho único, para que todo o que nele crê tenha a vida eterna.', null, null, null), B: ev('Mt 28,16-20', 'Batizai em nome do Pai, do Filho e do Espírito Santo', 'Amor a Deus', 'Jesus manda batizar todas as nações em nome do Pai, do Filho e do Espírito Santo.', null, null, null), C: ev('Jo 16,12-15', 'O Espírito vos guiará', 'Amor a Deus', 'Jesus promete que o Espírito da verdade guiará os discípulos à verdade plena.', null, null, null) }));
  if (off === 60) return R('Corpus Christi', 'Tempo Comum', 'branco', por({ A: ev('Jo 6,51-58', 'O pão vivo', 'Amor à Eucaristia', 'Jesus diz: "Eu sou o pão vivo que desceu do céu. Quem come deste pão viverá para sempre."', null, null, null), B: ev('Mc 14,12-16.22-26', 'Isto é o meu corpo', 'Amor à Eucaristia', 'Na última ceia, Jesus toma o pão e diz: "Tomai, isto é o meu corpo", e dá o cálice aos discípulos.', null, null, null), C: ev('Lc 9,11b-17', 'A multiplicação dos pães', 'Amor à Eucaristia', 'Jesus abençoa cinco pães e dois peixes e alimenta a multidão.', null, null, null) }));
  const adv4 = dAdd(adv1, 21), isAdvSun = n >= a1n && wd === 0 && n < dayN(new Date(y, 11, 25));
  const isLentSun = off > -46 && off < -7 && wd === 0, isEasterSun = off > 0 && off < 49 && wd === 0;
  // Festas e solenidades fixas
  if (EV_FESTAS[md] && !isAdvSun && !isLentSun && !isEasterSun) { const [nome, cor, e] = EV_FESTAS[md]; return R(nome, md === '12-25' || md === '01-01' ? 'Tempo do Natal' : (n >= a1n && n < dayN(new Date(y, 11, 25)) ? 'Advento' : 'Tempo Comum'), cor, e); }
  // Tempo do Natal
  const epi = epifaniaOf(y), bat = batismoOf(y);
  if (d.getMonth() === 11 && d.getDate() >= 25 || n <= dayN(bat) && d.getMonth() === 0) {
    if (n === dayN(epi)) return R('Epifania do Senhor', 'Tempo do Natal', 'branco', ev('Mt 2,1-12', 'Os magos do Oriente', 'Generosidade', 'Magos vêm do Oriente seguindo uma estrela, adoram o menino em Belém e lhe oferecem ouro, incenso e mirra.', 'Escolha com a criança um presente simbólico para oferecer a Jesus: um gesto bom.', 'Os magos seguiram a estrela até Jesus e lhe deram presentes.', 'Que presente posso oferecer a Jesus hoje?'));
    if (n === dayN(bat)) return R('Batismo do Senhor', 'Tempo do Natal', 'branco', por({ A: ev('Mt 3,13-17', 'O Batismo de Jesus', 'Filiação divina', 'Jesus é batizado por João no Jordão. Os céus se abrem e uma voz diz: "Este é o meu Filho amado."', null, null, null), B: ev('Mc 1,7-11', 'O Batismo de Jesus', 'Filiação divina', 'Jesus é batizado por João no Jordão. Uma voz do céu diz: "Tu és o meu Filho amado."', null, null, null), C: ev('Lc 3,15-16.21-22', 'O Batismo de Jesus', 'Filiação divina', 'Depois de Jesus ser batizado e rezar, o céu se abre e o Espírito desce sobre Ele.', null, null, null) }));
    if (wd === 0 && d.getMonth() === 11) return R('Sagrada Família: Jesus, Maria e José', 'Tempo do Natal', 'branco', por({ A: ev('Mt 2,13-15.19-23', 'A fuga para o Egito', 'Unidade familiar', 'José leva Maria e o Menino ao Egito para protegê-lo de Herodes e depois volta a Nazaré.', 'Faça hoje uma refeição de família sem telas e agradeçam uns pelos outros.', 'Jesus, Maria e José eram uma família que se protegia e se amava.', 'O que posso fazer para proteger a paz da minha família?'), B: ev('Lc 2,22-40', 'A apresentação no Templo', 'Unidade familiar', 'Maria e José apresentam Jesus no Templo. Simeão e Ana reconhecem nele a salvação.', null, null, null), C: evPlano('Lc 2,41-52') }));
    return R(`${DIAS_SEMANA_CAL[wd]} no Tempo do Natal`, 'Tempo do Natal', 'branco');
  }
  // Advento
  if (n >= a1n && n < dayN(new Date(y, 11, 25))) {
    const k = Math.floor((n - a1n) / 7) + 1;
    return wd === 0 ? R(`${k}º Domingo do Advento`, 'Advento', k === 3 ? 'rosa' : 'roxo') : R(`${DIAS_SEMANA_CAL[wd]} da ${k}ª semana do Advento`, 'Advento', 'roxo');
  }
  // Quaresma
  if (off > -46 && off < -7) {
    if (wd === 0) { const k = (off + 42) / 7 + 1; return R(`${k}º Domingo da Quaresma`, 'Quaresma', k === 4 ? 'rosa' : 'roxo'); }
    if (off < -42) return R(`${DIAS_SEMANA_CAL[wd]} depois das Cinzas`, 'Quaresma', 'roxo');
    return R(`${DIAS_SEMANA_CAL[wd]} da ${Math.floor((off + 42) / 7) + 1}ª semana da Quaresma`, 'Quaresma', 'roxo');
  }
  // Tempo Pascal
  if (off > 0 && off < 49) {
    if (wd === 0) return R(`${off / 7 + 1}º Domingo da Páscoa`, 'Tempo Pascal', 'branco');
    return R(`${DIAS_SEMANA_CAL[wd]} do Tempo Pascal`, 'Tempo Pascal', 'branco');
  }
  // Tempo Comum
  const s = dayN(d) - wd;
  if (n >= a1n - 7 && n < a1n && wd === 0) return R('Nosso Senhor Jesus Cristo, Rei do Universo', 'Tempo Comum', 'branco', por({ A: evPlano('Mt 25,31-46'), B: ev('Jo 18,33b-37', 'Meu Reino não é deste mundo', 'Fidelidade a Cristo Rei', 'Diante de Pilatos, Jesus declara: "Meu reino não é deste mundo. Eu vim para dar testemunho da verdade."', null, null, null), C: ev('Lc 23,35-43', 'Hoje estarás comigo no paraíso', 'Confiança', 'O bom ladrão pede: "Jesus, lembra-te de mim." Jesus responde: "Hoje estarás comigo no paraíso."', null, null, null) }));
  const bsun = dayN(bat) - bat.getDay();
  let w;
  if (off < -46) w = 1 + Math.floor((s - bsun) / 7);
  else w = 34 - Math.round((a1n - 7 - s) / 7);
  return wd === 0 ? R(`${w}º Domingo do Tempo Comum`, 'Tempo Comum', 'verde') : R(`${DIAS_SEMANA_CAL[wd]} da ${w}ª semana do Tempo Comum`, 'Tempo Comum', 'verde');
}
/* Evangelho exato do dia: vem do servidor (que busca na fonte e guarda em cache). Sem isso, o Compasso só sugere uma meditação. */
const LIVROS = { Mateus: 'Mt', Marcos: 'Mc', Lucas: 'Lc', 'João': 'Jo' };
const refCurta = r => r.replace(/^(Mateus|Marcos|Lucas|João)\s*/, (m, l) => LIVROS[l] + ' ').replace(/\s+/g, ' ').trim();
const VIRTUDE_POR_TEXTO = [[/vontade d[oe]/i, 'Fazer a vontade de Deus'], [/perdo|perdoa/i, 'Perdão'], [/humild|últim[oa]s?\b|pequenin/i, 'Humildade'], [/orai|oração|rezar|orar/i, 'Espírito de oração'], [/vigiai|vigilante|estai prontos|preparai|endireitai/i, 'Vigilância'], [/serv[ie]|servo/i, 'Espírito de serviço'], [/pobres|esmola|dai|partilh/i, 'Generosidade'], [/misericórdia|compaix/i, 'Misericórdia'], [/amai|amor/i, 'Caridade'], [/fé\b|crês|creio|acredit/i, 'Fé'], [/tende confiança|não tenhais medo|não temais|confia/i, 'Confiança'], [/converti|arrependei/i, 'Conversão'], [/gratid|agradec|graças/i, 'Gratidão'], [/paz\b/i, 'Paz']];
function virtudeDe(texto, tempo) {
  for (const [re, v] of VIRTUDE_POR_TEXTO) if (re.test(texto || '')) return v;
  return ({ Advento: 'Esperança e vigilância', Quaresma: 'Conversão', 'Tempo Pascal': 'Alegria pascal', 'Tempo do Natal': 'Alegria' })[tempo] || 'Escuta da Palavra';
}
function curadoPorRef(ref) {
  const k = refCurta(ref).replace(/\s/g, '');
  const todos = [...EV_PLANO, ...Object.values(EV_FESTAS).map(x => x[2]).filter(Boolean)];
  return todos.find(x => x.r.replace(/\s/g, '') === k);
}
function evangelhoDoDia(d = new Date()) {
  const L = litDay(d), real = S.evCache?.[localDate(d)];
  if (real?.ref) {
    const cur = curadoPorRef(real.ref), ref = refCurta(real.ref);
    const e = cur ? { ...cur, r: ref } : { r: ref, t: '', s: '', v: virtudeDe(real.texto, L.tempo), g: null, k: null, q: null };
    e.texto = real.texto || ''; e.fonte = real.fonte;
    return { L, ev: e, fixo: true, real: true };
  }
  let e = L.ev, fixo = !!e;
  if (!e) { const N = EV_PLANO.length; e = EV_PLANO[((dayN(d) % N) + N) % N]; }
  return { L, ev: e, fixo: false, real: false, festa: fixo };
}
const evTried = new Set();
async function buscarEvangelhos() {
  if (!/^https?:/.test(location.protocol)) return;
  S.evCache = S.evCache || {}; let mudou = false;
  for (let i = 0; i < 8; i++) {
    const d = dAdd(new Date(), i), k = localDate(d); if (S.evCache[k] || evTried.has(k)) continue; evTried.add(k);
    try { const r = await fetch('api/evangelho?data=' + k); if (!r.ok) throw 0; const j = await r.json(); if (j.ref) { S.evCache[k] = { ref: j.ref, texto: j.texto || '', fonte: j.fonte }; mudou = true; } } catch (e) { evTried.delete(k); break; }
  }
  const hoje = localDate(); for (const k of Object.keys(S.evCache)) if (k < localDate(dAdd(new Date(), -30))) { delete S.evCache[k]; mudou = true; }
  if (mudou) { saveRaw(); const a = document.activeElement; if (!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName)) && ['', 'inicio', 'plano', 'eu'].includes(location.hash.slice(1))) render(); }
}
const evG = e => e.g || `Leia o evangelho em família e escolham um gesto simples para viver hoje esta virtude: ${e.v}.`;
const evK = e => e.k || 'Conte à criança, em poucas palavras, o que Jesus fez ou disse nesta passagem e como podemos imitá-lo hoje.';
const evQ = e => e.q || 'O que este evangelho me pede hoje?';
function gospelStreak() {
  let n = 0, d = new Date(); const E = S.evangelho || {};
  if (!E[localDate(d)]?.lido) d = dAdd(d, -1);
  while (E[localDate(d)]?.lido) { n++; d = dAdd(d, -1); }
  return n;
}
function litBadge(L) { const [nm, cor] = COR_LIT[L.cor] || COR_LIT.verde; return `<span class="lcor" style="background:${cor}" title="Cor litúrgica: ${nm}"></span>`; }
function gospelCard() {
  const hoje = localDate(), { L, ev: e, real, festa } = evangelhoDoDia(), reg = (S.evangelho || {})[hoje] || {}, url = leituraUrl(), seq = gospelStreak(), c = child();
  const k = 'gosp', open = openState[k] ?? false;
  const chk = (key, txt) => `<label class="check ${reg[key] ? 'done' : ''}"><input type="checkbox" data-act="gosp" data-k="${key}" ${reg[key] ? 'checked' : ''}><span><span class="t">${txt}</span></span></label>`;
  return `<details class="fold meta" data-k="${k}" ${open ? 'open' : ''}><summary><span>📜 Evangelho e virtude de hoje</span><span class="pill ${reg.lido && reg.virt ? 'ok' : ''}">${esc(e.v)}</span></summary><div class="in">
    <p class="mute" style="font-size:15px;margin:0 0 6px">${litBadge(L)}${esc(L.nome)}${L.tempo && !L.nome.includes(L.tempo) ? ' · ' + esc(L.tempo) : ''}</p>
    <h3 style="margin-top:0">${esc(e.r)}${e.t ? ' · ' + esc(e.t) : ''}</h3>
    ${real ? '' : `<div class="note warn"><b>Este não é o evangelho da Missa de hoje.</b> Sem conexão com o servidor, o Compasso só sugere uma passagem para meditar${festa ? ' (aqui, a da festa do dia)' : ''}. Para o texto exato, use o botão abaixo ou abra o Compasso pelo servidor da família, com internet.</div>`}
    ${e.s ? `<p>${esc(e.s)}</p>` : ''}
    ${e.texto ? `<details class="how" data-k="gosp-txt" ${openState['gosp-txt'] ? 'open' : ''}><summary>Ler o evangelho aqui</summary><div class="gtext">${e.texto.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}</div><p class="mute"><small>Texto de Vatican News, guardado neste aparelho.</small></p></details>` : ''}
    <p><a class="btn ghost" href="${esc(url)}" target="_blank" rel="noopener">📖 Ler o evangelho do dia</a> ${real ? '' : '<small class="mute">Precisa de internet.</small>'}</p>
    <div class="note"><b>Virtude de hoje: ${esc(e.v)}</b><br>${esc(evG(e))}</div>
    <details class="how" data-k="gosp-fam" ${openState['gosp-fam'] ? 'open' : ''}><summary>Conversar em família</summary><p><b>Para contar à criança:</b> ${esc(evK(e))}</p><p><b>Para os pais:</b> ${esc(evQ(e))}</p></details>
    ${chk('lido', 'Li ou rezei o evangelho')}${chk('virt', 'Vivi a virtude de hoje')}
    ${seq > 1 ? `<div class="celebrate">${seq} dias seguidos com o evangelho. Que bonito!</div>` : ''}
    ${c ? `<form data-form="gospnota"><label for="gn">O que o evangelho me disse hoje? <small class="mute">(vai para o diário de ${esc(c.nome)})</small></label><textarea id="gn" name="texto" style="min-height:72px"></textarea><p></p><button class="ghost" type="submit">Guardar no diário</button></form>` : ''}
  </div></details>`;
}
function gospelWeek(pl) {
  const E = S.evangelho || {}, start = parseLocal(pl.semana), hoje = localDate();
  return Array.from({ length: 7 }, (_, i) => { const d = dAdd(start, i), k = localDate(d), x = evangelhoDoDia(d); return `<div class="entry"><b>${DIAS_SEMANA_CAL[d.getDay()].slice(0, 3)}${k === hoje ? ' · hoje' : ''}</b> · ${litBadge(x.L)}${x.real ? '' : '<span class="mute">sugestão · </span>'}${esc(x.ev.r)} · ${esc(x.ev.v)} ${E[k]?.lido ? '✅' : ''}<br><small class="mute">${esc(x.L.nome)}</small></div>`; }).join('');
}

/* ================= Ditado por voz (microfone) =================
   Usa o reconhecimento de voz do navegador (em pt-BR). Ele exige HTTPS ou localhost. Em http pela rede de casa,
   o jeito é usar o microfone do teclado do celular, que funciona em qualquer endereço. */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let vozRec = null, vozBtn = null, vozAvisou = false;
function stopVoz() { try { vozRec?.stop(); } catch (e) { } vozRec = null; vozBtn?.classList.remove('on'); vozBtn = null; }
function pontuar(t) {
  return t.replace(/\s*\bponto de interrogação\b/gi, '?').replace(/\s*\bponto final\b/gi, '.').replace(/\s*\bvírgula\b/gi, ',').replace(/\s*\bdois pontos\b/gi, ':').replace(/\s*\b(nova linha|novo parágrafo)\b\s*/gi, '\n');
}
function toggleVoz(btn, el) {
  if (vozBtn === btn) { stopVoz(); return; }
  stopVoz();
  if (!SR) { toast('Este navegador não tem ditado por voz. Use o microfone do teclado do celular.'); el.focus(); return; }
  if (!window.isSecureContext) { toast('O ditado do navegador só funciona em HTTPS ou localhost. Toque no campo e use o microfone do teclado do celular, ou abra o endereço https do servidor.'); el.focus(); return; }
  const rec = new SR(); rec.lang = 'pt-BR'; rec.continuous = true; rec.interimResults = true;
  const pos = el.selectionStart ?? el.value.length, antes = el.value.slice(0, pos), depois = el.value.slice(el.selectionEnd ?? pos);
  let final = '';
  rec.onresult = ev2 => {
    let interim = '';
    for (let i = ev2.resultIndex; i < ev2.results.length; i++) { const t = ev2.results[i][0].transcript; if (ev2.results[i].isFinal) final += pontuar(t) + ' '; else interim += t; }
    const sep = antes && !/\s$/.test(antes) ? ' ' : '';
    let txt = pontuar(final + interim); if (!antes.trim() || /[.!?]\s*$/.test(antes)) txt = txt.replace(/^\s*(\S)/, (m, c1) => c1.toUpperCase());
    el.value = antes + sep + txt + depois; el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Permita o uso do microfone para o ditado.'); else if (e.error === 'network') toast('O ditado precisa de internet. Use o microfone do teclado.'); };
  rec.onend = () => { if (vozRec === rec) stopVoz(); };
  try { rec.start(); } catch (e) { toast('Não foi possível iniciar o microfone.'); return; }
  vozRec = rec; vozBtn = btn; btn.classList.add('on'); toast('Ouvindo… fale agora. Diga "vírgula" ou "ponto final" para pontuar.');
  if (!vozAvisou) { vozAvisou = true; setTimeout(() => toast('O ditado usa o serviço de voz do navegador, que pode enviar o áudio ao fabricante.'), 2800); }
}
function addVoz() {
  document.querySelectorAll('#app textarea:not(#bkt):not(#sc), #app input[name=nome], #app input[name=meta], #app input[name=quem]').forEach(el => {
    if (el.closest('.voz')) return;
    const w = document.createElement('div'); w.className = 'voz' + (el.tagName === 'INPUT' ? ' in1' : '');
    el.parentNode.insertBefore(w, el); w.appendChild(el);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mic'; b.setAttribute('aria-label', 'Ditar por voz'); b.title = 'Ditar por voz'; b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span class="t-off">Ditar</span><span class="t-on">Ouvindo… toque para parar</span>';
    b.onclick = e => { e.preventDefault(); toggleVoz(b, el); }; w.appendChild(b);
  });
}

/* ================= Telas ================= */
const routes = {};
let shareCache = null;

const EMOJI = { sono: '🌙', frustracao: '🌧️', expectativas: '🎯', virtudes: '🌱', pais: '🤝', rotina: '🗓️', alimentacao: '🍎', fe: '✝️', marcos: '📏', 'temp-crianca': '🧒', 'temp-eu': '🪞', fundamentos: '📖' };
const emo = id => EMOJI[id] || '📖';
const tile = (href, ico, titulo, desc) => `<a class="tile" href="${href}"><div class="ico" aria-hidden="true">${ico}</div><div><b>${titulo}</b><span class="d">${desc}</span></div></a>`;
const rowLink = (href, ico, titulo, desc) => `<a href="${href}"><div><b>${titulo}</b>${/</.test(desc || '') ? `<small>${desc}</small>` : ''}</div><span class="chev" aria-hidden="true">›</span></a>`;
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };

const inicial = n => (n || '?').trim().charAt(0).toUpperCase();
const corDe = c => (PALETAS[c?.cor] || PALETAS.azul).l;
function layout(body, tab) {
  const c = child();
  const tabs = [['inicio', 'Início'], ['caminho', 'Caminho'], null, ['diario', 'Diário'], ['evolucao', 'Evolução']];
  if (tab === 'trilhas' || tab === 'arvore') tab = 'caminho';
  const nome1 = c ? c.nome.trim().split(/\s+/)[0] : 'Família';
  return `<header class="top"><a class="brand" href="#inicio">${LOGO(28)}Compasso</a>
    ${TOURS[tourChave()] ? '<button type="button" class="hbtn ajuda" data-act="ajuda" aria-label="Ajuda: passeio por esta tela" title="Ajuda desta tela">?</button>' : ''}<a class="hbtn fam" href="#familia" aria-label="Família${pedidosPend.length ? ' (pedido de entrada)' : ''}" ${tab === 'familia' ? 'aria-current="page"' : ''}>${icon('familia')}${pedidosPend.length ? '<span class="dot"></span>' : ''}</a>
    <a class="hbtn" href="#mais" aria-label="Mais opções" ${tab === 'mais' ? 'aria-current="page"' : ''}>${icon('mais')}</a></header>
    <main>${memoryOnly ? '<div class="note warn">Este navegador não permite salvar dados. O que você fizer agora será perdido ao fechar. Abra o arquivo do Compasso direto no navegador do aparelho.</div>' : ''}${body}</main>
    <nav class="bottom" aria-label="Navegação principal">${tabs.map(t => t ? `<a href="#${t[0]}" class="${tab === t[0] ? 'on' : ''}" ${tab === t[0] ? 'aria-current="page"' : ''}>${icon(t[0])}${t[1]}</a>`
      : `<div class="fabcell"><button class="fab" data-act="perfis" aria-label="Registrar ou trocar de perfil. Agora: ${esc(c ? c.nome : 'nenhum')}" aria-haspopup="dialog">${LOGO(36)}<span class="badge">${c ? esc(inicial(c.nome)) : '+'}</span></button><span class="fablabel">${esc(nome1)}</span></div>`).join('')}</nav>${regAberto && c ? regSheet(c) : ''}`;
}
/* Folha de perfis: trocar de criança ou ir ao caminho do responsável */
function sheetHtml() {
  const c = child(), me = S.me;
  const outros = {}; for (const k of S.children) for (const [id, t] of Object.entries(k.tutores || {})) if (id !== me.id) outros[id] = { ...t, id };
  const tile = (attrs, cor, ini, nome, sub, on) => `<button class="pf ${on ? 'on' : ''}" ${attrs}><span class="pfa" style="background:${cor}">${esc(ini)}</span><b>${esc(nome)}</b><small>${esc(sub || '')}</small></button>`;
  return `<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Quem estamos acompanhando"><div class="sheet-bg" data-act="sheetclose"></div><div class="panel">
    <div class="grab" aria-hidden="true"></div>
    ${c ? `<h2>Registrar</h2><div class="rtiles">${REG_TIPOS.map(([k, e, t]) => `<button type="button" class="rt" data-act="fabreg" data-t="${k}"><span>${e}</span><b>${t}</b></button>`).join('')}</div>` : ''}
    <h2 style="margin-top:18px">Quem estamos acompanhando?</h2>
    <h3 class="sec2">Crianças</h3>
    <div class="pfs">${S.children.map(k => tile(`data-act="pickchild" data-id="${esc(k.id)}"`, corDe(k), inicial(k.nome), k.nome, k.nascimento ? ageLabel(k) : '', c && k.id === c.id)).join('')}${tile('data-act="pickadd"', 'var(--soft)', '+', 'Adicionar', 'nova criança', false).replace('class="pf "', 'class="pf add"')}</div>
    <h3 class="sec2">Responsáveis</h3>
    <div class="pfs">${tile('data-act="pickme"', 'var(--gold)', inicial(me.nome), me.nome + ' (eu)', me.papel, false)}${Object.values(outros).map(t => tile(`data-act="pickother" data-id="${esc(t.id)}"`, 'var(--mute)', inicial(t.nome), t.nome, t.papel || '', false)).join('')}</div>
    <p style="text-align:center;margin:14px 0 0"><button class="link" data-act="sheetclose">Fechar</button></p></div></div>`;
}
function closeSheet() { document.getElementById('sheet')?.remove(); document.querySelector('.fab')?.focus(); }

/* --- Boas-vindas --- */
let welcomeMode = 'novo';
const emConvite = () => !!(conviteRecebido || pedido || welcomeSrv.convite);
const convitePagina = () => `<main>
  <div class="hero"><div><h1>Compasso</h1><p>Você foi convidado(a) para acompanhar uma família.</p></div>${LOGO(92, 'logo')}</div>
  ${welcomeSrv.convite ? (welcomeSrv.buscando && !welcomeSrv.tutores && !welcomeSrv.erro ? '<div class="card"><h2>Permitido!</h2><p>Buscando a família no servidor…</p></div>'
    : welcomeSrv.erro ? `<div class="card"><h2>Não deu para abrir a família</h2><div class="note warn">${esc(welcomeSrv.erro)}</div><button data-act="welcomeretry">Tentar de novo</button></div>`
    : `<div class="card"><h2>Quem é você?</h2>
      <div class="row">${(welcomeSrv.tutores || []).map(t => `<button data-act="welcomeas" data-id="${esc(t.id)}">${esc(t.nome)} <small style="color:inherit;opacity:.8">(${esc(t.papel || '')})</small></button>`).join('')}<button class="${welcomeSrv.tutores?.length ? 'ghost' : ''}" data-act="welcomenew">Sou um novo responsável</button></div></div>`)
    : entradaCard()}
  <p class="mute" style="text-align:center"><small>Não é isso? <button class="link" data-act="convitesair">Começar uma família nova</button></small></p></main>`;
/* --- Apresentação para quem ainda não conhece a educação personalizada --- */
let welcomeIntro = 'pergunta';
const ILUS = ["<svg viewBox=\"0 0 400 260\" role=\"img\" aria-label=\"Uma barca com a cruz na vela navega ao nascer do sol; uma pomba voa sobre ela e uma igreja aparece ao longe\"><defs><filter id=\"a1w\" x=\"-4%\" y=\"-4%\" width=\"108%\" height=\"108%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".03\" numOctaves=\"2\" seed=\"4\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"3\"/></filter><filter id=\"a1p\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"3\" seed=\"9\"/><feColorMatrix values=\"0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .55 0\"/></filter><filter id=\"a1b\"><feGaussianBlur stdDeviation=\"5\"/></filter><radialGradient id=\"a1v\" cx=\".5\" cy=\".5\" r=\".75\"><stop offset=\".6\" stop-color=\"#3a2410\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#3a2410\" stop-opacity=\".28\"/></radialGradient><linearGradient id=\"a1s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6fa6df\"/><stop offset=\".45\" stop-color=\"#b9d8f1\"/><stop offset=\".8\" stop-color=\"#ffe3a6\"/><stop offset=\"1\" stop-color=\"#ffc77a\"/></linearGradient><radialGradient id=\"a1g\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fff4c2\"/><stop offset=\".4\" stop-color=\"#ffe08a\" stop-opacity=\".7\"/><stop offset=\"1\" stop-color=\"#ffd27a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"a1m\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#78b4e6\"/><stop offset=\".5\" stop-color=\"#3f7bb8\"/><stop offset=\"1\" stop-color=\"#1f4a80\"/></linearGradient><linearGradient id=\"a1sail\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fffdf5\"/><stop offset=\"1\" stop-color=\"#ecdcb8\"/></linearGradient><radialGradient id=\"a1d\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#ffe9a8\" stop-opacity=\"0\"/></radialGradient><clipPath id=\"a1c\"><rect width=\"400\" height=\"260\" rx=\"22\"/></clipPath></defs><g clip-path=\"url(#a1c)\"><rect width=\"400\" height=\"260\" fill=\"url(#a1s)\"/><circle cx=\"215\" cy=\"140\" r=\"140\" fill=\"url(#a1g)\"/><path d=\"M215 140L253.1 -155.4L281.1 -155.4Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L332.5 -129.6L360.5 -129.6Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L401.7 -82.9L429.7 -82.9Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L455.4 -19L483.4 -19Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L489.4 57.3L517.4 57.3Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L501 140L529 140Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L489.4 222.7L517.4 222.7Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L455.4 299L483.4 299Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L401.7 362.9L429.7 362.9Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L332.5 409.6L360.5 409.6Z\" fill=\"#fff6cf\" opacity=\".16\"/><path d=\"M215 140L253.1 435.4L281.1 435.4Z\" fill=\"#fff6cf\" opacity=\".16\"/><circle cx=\"215\" cy=\"140\" r=\"27\" fill=\"#fff6c9\"/><circle cx=\"215\" cy=\"140\" r=\"21\" fill=\"#ffffff\" opacity=\".7\"/><g transform=\"translate(70 48) scale(1.1)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f3d9c0\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#ffffff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#ffffff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#ffffff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#ffffff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#ffffff\"/></g><g transform=\"translate(330 36) scale(0.9)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f6dcc4\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g transform=\"translate(300 92) scale(0.7)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f2cfae\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff3e0\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff3e0\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff3e0\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff3e0\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff3e0\"/></g><g transform=\"translate(40 104) scale(0.6)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f2cfae\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff3e0\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff3e0\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff3e0\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff3e0\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff3e0\"/></g><g filter=\"url(#a1w)\"><path d=\"M0 142 Q25 137.2 50 145.9 Q75 127.9 100 143.8 Q125 129.2 150 142.6 Q175 134.4 200 144.4 Q225 132.4 250 146 Q275 126.2 300 145.6 Q325 135.3 350 143 Q375 134 400 145.9 Q425 132.9 450 142.2 V260 H0Z\" fill=\"#8fa9cf\"/><path d=\"M0 147 Q25 137.2 50 145.9 Q75 127.9 100 143.8 Q125 129.2 150 142.6 Q175 134.4 200 144.4 Q225 132.4 250 146 Q275 126.2 300 145.6 Q325 135.3 350 143 Q375 134 400 145.9 Q425 132.9 450 142.2 V260 H0Z\" fill=\"#6f8cb8\" opacity=\".5\"/></g><g fill=\"#6b84ad\"><rect x=\"338\" y=\"116\" width=\"14\" height=\"22\"/><path d=\"M335 117l10-12 10 12z\"/><rect x=\"343\" y=\"97\" width=\"3\" height=\"10\"/><rect x=\"340\" y=\"101\" width=\"9\" height=\"3\"/><rect x=\"326\" y=\"124\" width=\"12\" height=\"14\"/><rect x=\"352\" y=\"126\" width=\"12\" height=\"12\"/></g><rect x=\"0\" y=\"140\" width=\"400\" height=\"120\" fill=\"url(#a1m)\"/><path d=\"M0 146 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0 q10 -1.5 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 154.5 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0 q10 -1.8 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.4\"/><path d=\"M0 163 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0 q10 -2.2 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 171.5 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0 q10 -2.5 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.4\"/><path d=\"M0 180 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0 q10 -2.9 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"1.7\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 188.5 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0 q10 -3.2 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"1.8\" fill=\"none\" opacity=\"0.4\"/><path d=\"M0 197 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0 q10 -3.6 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"1.9\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 205.5 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0 q10 -3.9 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"2\" fill=\"none\" opacity=\"0.4\"/><path d=\"M0 214 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0 q10 -4.3 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"2.2\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 222.5 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0 q10 -4.6 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"2.3\" fill=\"none\" opacity=\"0.4\"/><path d=\"M0 231 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0 q10 -5 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"2.4\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 239.5 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0 q10 -5.3 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"2.5\" fill=\"none\" opacity=\"0.4\"/><path d=\"M0 248 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0 q10 -5.7 20 0 t20 0\" stroke=\"#2c5b95\" stroke-width=\"2.6\" fill=\"none\" opacity=\"0.35\"/><path d=\"M0 256.5 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0 q10 -6 20 0 t20 0\" stroke=\"#c6e3fb\" stroke-width=\"2.8\" fill=\"none\" opacity=\"0.4\"/><rect x=\"196\" y=\"237.7\" width=\"3.8\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"232.9\" y=\"240.5\" width=\"5.1\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"201\" y=\"192\" width=\"3.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"237.3\" y=\"201.2\" width=\"4.7\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"227.2\" y=\"214\" width=\"4.1\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.7\"/><rect x=\"253.8\" y=\"241.5\" width=\"5.1\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.8\"/><rect x=\"236\" y=\"207.3\" width=\"4.6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"213\" y=\"161.8\" width=\"3.7\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"203.4\" y=\"229.2\" width=\"4.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"248.3\" y=\"225.6\" width=\"6.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"201\" y=\"200.6\" width=\"5.9\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"222.1\" y=\"204.1\" width=\"8.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"212.9\" y=\"179.1\" width=\"5.6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"242.7\" y=\"196.4\" width=\"5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"200.3\" y=\"210.9\" width=\"7.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"250.6\" y=\"226.8\" width=\"4.1\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"214.1\" y=\"153.9\" width=\"3.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"226\" y=\"214.1\" width=\"9.7\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"215.8\" y=\"162.6\" width=\"4.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"182.9\" y=\"241.6\" width=\"3.6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"194.9\" y=\"180.7\" width=\"5.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"237.7\" y=\"189.6\" width=\"6.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.7\"/><rect x=\"212.2\" y=\"147.2\" width=\"3.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"238.6\" y=\"223.7\" width=\"8.8\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"208.8\" y=\"158.4\" width=\"4.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"226.3\" y=\"203.4\" width=\"5.6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"211.2\" y=\"147.5\" width=\"3.1\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"188.7\" y=\"214.9\" width=\"9.1\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"201.1\" y=\"189.5\" width=\"6.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"265.8\" y=\"238.9\" width=\"7.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.7\"/><rect x=\"183.3\" y=\"239.6\" width=\"11.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.7\"/><rect x=\"238.7\" y=\"224.1\" width=\"9.9\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"244.2\" y=\"216.9\" width=\"4.8\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"228.6\" y=\"178\" width=\"5.2\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.8\"/><rect x=\"187.8\" y=\"205.6\" width=\"6.7\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"205.5\" y=\"156.8\" width=\"3.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"158\" y=\"240.7\" width=\"4.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"219.7\" y=\"159.2\" width=\"4.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"209\" y=\"211.6\" width=\"6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.7\"/><rect x=\"230.9\" y=\"181.5\" width=\"4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"189.5\" y=\"237.6\" width=\"9.6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"216.9\" y=\"150.5\" width=\"3.2\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"217.4\" y=\"185.8\" width=\"4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"216.5\" y=\"181.6\" width=\"3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"196.5\" y=\"223.9\" width=\"8.7\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"203.7\" y=\"165.7\" width=\"4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"246.7\" y=\"239.6\" width=\"5.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"221.3\" y=\"214.7\" width=\"6.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"202.1\" y=\"234.4\" width=\"4.7\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"218.7\" y=\"180.6\" width=\"3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"178.6\" y=\"216.9\" width=\"6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"207.3\" y=\"177.7\" width=\"4.9\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><rect x=\"210.8\" y=\"179.8\" width=\"6.6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"212.7\" y=\"178.9\" width=\"5.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"231.3\" y=\"171.2\" width=\"3.2\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"220.5\" y=\"203.9\" width=\"5.3\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.4\"/><rect x=\"193.3\" y=\"179.8\" width=\"6\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"248.1\" y=\"245.6\" width=\"4.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.3\"/><rect x=\"211.3\" y=\"146.3\" width=\"3.5\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.6\"/><rect x=\"183.4\" y=\"205.6\" width=\"5.4\" height=\"1.6\" rx=\".8\" fill=\"#fff6cf\" opacity=\"0.5\"/><g transform=\"translate(0 236) scale(1 -.5)\" opacity=\".28\" filter=\"url(#a1b)\"><g transform=\"translate(-6 4)\"><path d=\"M120 170Q196 200 282 166L266 196Q198 220 134 198Z\" fill=\"#7f4f26\"/><path d=\"M120 170Q196 200 282 166L279 173Q196 206 123 177Z\" fill=\"#c98f45\"/><path d=\"M128 182Q196 204 268 180\" stroke=\"#4d2f14\" stroke-width=\"1\" fill=\"none\" opacity=\".55\"/><path d=\"M132 187Q196 209 264 185\" stroke=\"#4d2f14\" stroke-width=\"1\" fill=\"none\" opacity=\".55\"/><path d=\"M136 192Q196 214 260 190\" stroke=\"#4d2f14\" stroke-width=\"1\" fill=\"none\" opacity=\".55\"/><path d=\"M282 166q20-10 16-30-8 10-20 14z\" fill=\"#7f4f26\"/><path d=\"M286 156q8-8 8-16\" stroke=\"#c98f45\" stroke-width=\"2\" fill=\"none\"/><rect x=\"122\" y=\"164\" width=\"10\" height=\"16\" fill=\"#6a4020\" transform=\"rotate(-10 122 164)\"/>\n <rect x=\"194\" y=\"62\" width=\"6\" height=\"112\" rx=\"2\" fill=\"#5e3b1c\"/><path d=\"M200 70Q268 98 274 162L200 166Z\" fill=\"url(#a1sail)\" stroke=\"#d9c79c\" stroke-width=\"1.5\"/><path d=\"M200 70Q238 100 242 164\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/><path d=\"M200 70Q222 104 224 165\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/><path d=\"M200 74Q254 108 262 160\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/>\n <rect x=\"232\" y=\"94\" width=\"8\" height=\"40\" rx=\"2\" fill=\"#2a5f9f\"/><rect x=\"218\" y=\"106\" width=\"36\" height=\"8\" rx=\"2\" fill=\"#2a5f9f\"/><rect x=\"233\" y=\"95\" width=\"2\" height=\"38\" fill=\"#fff\" opacity=\".35\"/>\n <path d=\"M194 72Q142 104 126 164L194 166Z\" fill=\"#f6ead0\" stroke=\"#d9c79c\" stroke-width=\"1.5\"/><path d=\"M194 72Q166 106 160 165\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/>\n <path d=\"M197 62l30 9-30 9z\" fill=\"#e6b034\"/><path d=\"M197 62l30 9-30 9z\" fill=\"#fff\" opacity=\".18\"/>\n <path d=\"M197 64L282 152M197 64L124 170\" stroke=\"#3d2916\" stroke-width=\".9\"/>\n <g transform=\"translate(238 170) scale(0.26)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#c25b7a\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><path d=\"M-13-58Q-14-76 0-75 14-76 13-58L14-40 10-44Q11-62 0-66-11-62-10-44L-14-40Z\" fill=\"#5b3a29\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(256 171) scale(0.19)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#e6a23c\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><circle cx=\"-10\" cy=\"-62.8\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"-6.6\" cy=\"-65.2\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"-3.2\" cy=\"-67.6\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"0.2\" cy=\"-70\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"3.6\" cy=\"-67.6\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"7\" cy=\"-65.2\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"10.4\" cy=\"-62.8\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(222 170) scale(0.28)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#3b6ea5\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><path d=\"M-12-60Q-12-74 0-74 12-74 12-60 8-66 0-67-8-66-12-60Z\" fill=\"#5b3a29\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g>\n <rect x=\"276\" y=\"150\" width=\"6\" height=\"9\" rx=\"1.5\" fill=\"#ffd966\"/><rect x=\"276\" y=\"148\" width=\"6\" height=\"2\" fill=\"#5e3b1c\"/></g></g><g filter=\"url(#a1w)\"><g transform=\"translate(-6 4)\"><path d=\"M120 170Q196 200 282 166L266 196Q198 220 134 198Z\" fill=\"#7f4f26\"/><path d=\"M120 170Q196 200 282 166L279 173Q196 206 123 177Z\" fill=\"#c98f45\"/><path d=\"M128 182Q196 204 268 180\" stroke=\"#4d2f14\" stroke-width=\"1\" fill=\"none\" opacity=\".55\"/><path d=\"M132 187Q196 209 264 185\" stroke=\"#4d2f14\" stroke-width=\"1\" fill=\"none\" opacity=\".55\"/><path d=\"M136 192Q196 214 260 190\" stroke=\"#4d2f14\" stroke-width=\"1\" fill=\"none\" opacity=\".55\"/><path d=\"M282 166q20-10 16-30-8 10-20 14z\" fill=\"#7f4f26\"/><path d=\"M286 156q8-8 8-16\" stroke=\"#c98f45\" stroke-width=\"2\" fill=\"none\"/><rect x=\"122\" y=\"164\" width=\"10\" height=\"16\" fill=\"#6a4020\" transform=\"rotate(-10 122 164)\"/>\n <rect x=\"194\" y=\"62\" width=\"6\" height=\"112\" rx=\"2\" fill=\"#5e3b1c\"/><path d=\"M200 70Q268 98 274 162L200 166Z\" fill=\"url(#a1sail)\" stroke=\"#d9c79c\" stroke-width=\"1.5\"/><path d=\"M200 70Q238 100 242 164\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/><path d=\"M200 70Q222 104 224 165\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/><path d=\"M200 74Q254 108 262 160\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/>\n <rect x=\"232\" y=\"94\" width=\"8\" height=\"40\" rx=\"2\" fill=\"#2a5f9f\"/><rect x=\"218\" y=\"106\" width=\"36\" height=\"8\" rx=\"2\" fill=\"#2a5f9f\"/><rect x=\"233\" y=\"95\" width=\"2\" height=\"38\" fill=\"#fff\" opacity=\".35\"/>\n <path d=\"M194 72Q142 104 126 164L194 166Z\" fill=\"#f6ead0\" stroke=\"#d9c79c\" stroke-width=\"1.5\"/><path d=\"M194 72Q166 106 160 165\" stroke=\"#d9c79c\" stroke-width=\"1\" fill=\"none\"/>\n <path d=\"M197 62l30 9-30 9z\" fill=\"#e6b034\"/><path d=\"M197 62l30 9-30 9z\" fill=\"#fff\" opacity=\".18\"/>\n <path d=\"M197 64L282 152M197 64L124 170\" stroke=\"#3d2916\" stroke-width=\".9\"/>\n <g transform=\"translate(238 170) scale(0.26)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#c25b7a\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><path d=\"M-13-58Q-14-76 0-75 14-76 13-58L14-40 10-44Q11-62 0-66-11-62-10-44L-14-40Z\" fill=\"#5b3a29\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(256 171) scale(0.19)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#e6a23c\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><circle cx=\"-10\" cy=\"-62.8\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"-6.6\" cy=\"-65.2\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"-3.2\" cy=\"-67.6\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"0.2\" cy=\"-70\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"3.6\" cy=\"-67.6\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"7\" cy=\"-65.2\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"10.4\" cy=\"-62.8\" r=\"5\" fill=\"#7a4a2b\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(222 170) scale(0.28)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#3b6ea5\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><path d=\"M-12-60Q-12-74 0-74 12-74 12-60 8-66 0-67-8-66-12-60Z\" fill=\"#5b3a29\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g>\n <rect x=\"276\" y=\"150\" width=\"6\" height=\"9\" rx=\"1.5\" fill=\"#ffd966\"/><rect x=\"276\" y=\"148\" width=\"6\" height=\"2\" fill=\"#5e3b1c\"/></g></g><ellipse cx=\"128\" cy=\"200\" rx=\"26\" ry=\"4\" fill=\"#fff\" opacity=\".7\"/><ellipse cx=\"270\" cy=\"194\" rx=\"22\" ry=\"3.6\" fill=\"#fff\" opacity=\".7\"/><ellipse cx=\"200\" cy=\"212\" rx=\"60\" ry=\"5\" fill=\"#fff\" opacity=\".35\"/><g transform=\"translate(112 54)\"><circle r=\"46\" fill=\"url(#a1d)\"/><g stroke=\"#ffe08a\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".9\"><path d=\"M0-34v-10M-24-24l-7-7M24-24l7-7M-34 0h-10M34 0h10\"/></g>\n  <g transform=\"scale(1.25)\"><path d=\"M-16 4Q-6-20 18-26 8-14 10-6Q2-4-6 2Q-12 6-16 4Z\" fill=\"#fff\" stroke=\"#cdd8e6\" stroke-width=\"1\"/><path d=\"M-6 2Q4-14 20-22 10-8 12-2\" fill=\"#f2f6fb\"/><path d=\"M-12-4Q-4-14 8-18M-8 0Q2-10 14-14\" stroke=\"#cdd8e6\" stroke-width=\".8\" fill=\"none\"/><ellipse cx=\"4\" cy=\"6\" rx=\"14\" ry=\"7\" fill=\"#fff\" stroke=\"#cdd8e6\" stroke-width=\"1\"/><path d=\"M-10 6Q-22 8-26 16Q-14 12-8 10Z\" fill=\"#f2f6fb\" stroke=\"#cdd8e6\" stroke-width=\".8\"/><circle cx=\"16\" cy=\"3\" r=\"5\" fill=\"#fff\" stroke=\"#cdd8e6\" stroke-width=\"1\"/><circle cx=\"18\" cy=\"2\" r=\"1.1\" fill=\"#3a2a1a\"/><path d=\"M21 4l7 2-7 2z\" fill=\"#e8a33d\"/></g></g><path transform=\"translate(300 70) scale(0.9)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#4a5d7c\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(326 82) scale(0.7)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#4a5d7c\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(60 150) scale(0.6)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#4a5d7c\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><rect width=\"400\" height=\"260\" filter=\"url(#a1p)\" opacity=\".22\" style=\"mix-blend-mode:multiply\"/><rect width=\"400\" height=\"260\" fill=\"url(#a1v)\"/></g></svg>", "<svg viewBox=\"0 0 400 260\" role=\"img\" aria-label=\"Três plantinhas diferentes crescem num jardim ensolarado: uma florzinha, um girassol alto e uma tulipa\"><defs><filter id=\"a2w\" x=\"-4%\" y=\"-4%\" width=\"108%\" height=\"108%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".03\" numOctaves=\"2\" seed=\"4\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"3\"/></filter><filter id=\"a2p\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"3\" seed=\"9\"/><feColorMatrix values=\"0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .55 0\"/></filter><filter id=\"a2b\"><feGaussianBlur stdDeviation=\"5\"/></filter><radialGradient id=\"a2v\" cx=\".5\" cy=\".5\" r=\".75\"><stop offset=\".6\" stop-color=\"#3a2410\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#3a2410\" stop-opacity=\".28\"/></radialGradient><linearGradient id=\"a2s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#bfe0f7\"/><stop offset=\"1\" stop-color=\"#fff1c9\"/></linearGradient><linearGradient id=\"a2g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9fd48a\"/><stop offset=\"1\" stop-color=\"#5fa65a\"/></linearGradient><radialGradient id=\"a2o\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fff3b8\"/><stop offset=\"1\" stop-color=\"#ffe08a\" stop-opacity=\"0\"/></radialGradient><clipPath id=\"a2c\"><rect width=\"400\" height=\"260\" rx=\"22\"/></clipPath></defs><g clip-path=\"url(#a2c)\"><rect width=\"400\" height=\"260\" fill=\"url(#a2s)\"/><circle cx=\"332\" cy=\"50\" r=\"60\" fill=\"url(#a2o)\"/><circle cx=\"332\" cy=\"50\" r=\"22\" fill=\"#ffd966\"/><path d=\"M360 50L372 50\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M356.2 64L366.6 70\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M346 74.2L352 84.6\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M332 78L332 90\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M318 74.2L312 84.6\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M307.8 64L297.4 70\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M304 50L292 50\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M307.8 36L297.4 30\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M318 25.8L312 15.4\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M332 22L332 10\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M346 25.8L352 15.4\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M356.2 36L366.6 30\" stroke=\"#ffd966\" stroke-width=\"3\" stroke-linecap=\"round\"/><g transform=\"translate(70 44) scale(0.9)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f0e2d0\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g transform=\"translate(190 30) scale(0.6)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f0e2d0\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g filter=\"url(#a2w)\"><path d=\"M0 150 Q25 143.6 50 152.4 Q75 139.3 100 152.3 Q125 134 150 153.9 Q175 141.3 200 150.2 Q225 143 250 154.8 Q275 141.2 300 153.3 Q325 135.7 350 150.6 Q375 141 400 153.5 Q425 143.4 450 150.1 V260 H0Z\" fill=\"#a9d79a\"/><path d=\"M0 155 Q25 143.6 50 152.4 Q75 139.3 100 152.3 Q125 134 150 153.9 Q175 141.3 200 150.2 Q225 143 250 154.8 Q275 141.2 300 153.3 Q325 135.7 350 150.6 Q375 141 400 153.5 Q425 143.4 450 150.1 V260 H0Z\" fill=\"#8cc47e\" opacity=\".5\"/><path d=\"M0 172 Q25 167.2 50 172.3 Q75 166.7 100 176 Q125 164.1 150 176.5 Q175 162.7 200 174.6 Q225 162 250 174.9 Q275 166.4 300 172.9 Q325 159.4 350 173.7 Q375 162.1 400 173.4 Q425 162.8 450 172.4 V260 H0Z\" fill=\"#8dca7c\"/><path d=\"M0 177 Q25 167.2 50 172.3 Q75 166.7 100 176 Q125 164.1 150 176.5 Q175 162.7 200 174.6 Q225 162 250 174.9 Q275 166.4 300 172.9 Q325 159.4 350 173.7 Q375 162.1 400 173.4 Q425 162.8 450 172.4 V260 H0Z\" fill=\"#6fb064\" opacity=\".5\"/></g><path d=\"M0 190Q100 176 200 188T400 184V260H0Z\" fill=\"url(#a2g)\"/><g stroke=\"#e9d3a8\" stroke-width=\"2\"><path d=\"M20 190V164\"/><path d=\"M60 190V164\"/><path d=\"M100 190V164\"/><path d=\"M300 190V164\"/><path d=\"M340 190V164\"/><path d=\"M380 190V164\"/></g><path d=\"M0 172H120M280 172H400\" stroke=\"#e9d3a8\" stroke-width=\"3\"/><path d=\"M0 214Q200 196 400 214V260H0Z\" fill=\"#8a5a36\"/><path d=\"M0 224Q200 208 400 224\" stroke=\"#6f4528\" stroke-width=\"2\" fill=\"none\" opacity=\".6\"/><path d=\"M26.9 214q0 -5.2 1.3 -8.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M177.4 214q0.9 -4.6 -1.6 -7.7\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M131.2 214q-1.6 -5 -2.4 -8.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M151.9 214q-1.8 -6.6 -2.7 -11\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M371.3 214q1.4 -8.3 1.7 -13.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M10.7 214q-1.8 -6.4 -2.5 -10.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M72.7 214q1.3 -4.2 2.4 -7.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M79.7 214q1.6 -5.2 -1.9 -8.7\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M109.5 214q-1.9 -4.7 -2.2 -7.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M220.9 214q-1.5 -8.2 1.4 -13.6\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M232.8 214q-1.7 -3.6 -1.7 -6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M124.2 214q0.1 -7 -0.6 -11.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M36.8 214q-2 -6.6 -2.2 -11\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M203.1 214q1.6 -3.8 1.8 -6.3\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M398.3 214q-0.2 -7.8 1.8 -12.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M42.5 214q-0.8 -7.3 1.4 -12.1\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M61.8 214q1 -5 -1.2 -8.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M170.6 214q-0.3 -6.4 -1.4 -10.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M110.2 214q1.9 -6.7 -0.4 -11.1\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M50.4 214q-0.9 -7.1 1.2 -11.9\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M287.1 214q-1.2 -7.1 -2.9 -11.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M125.7 214q0 -6.9 2.5 -11.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M178.9 214q-1.1 -4.1 -1.8 -6.8\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M180.3 214q2 -4.1 -1.9 -6.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M279 214q0.6 -7.1 -0.3 -11.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M74.1 214q-1.5 -4.9 0.1 -8.2\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M6.8 214q0.8 -7 -3 -11.7\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M239.2 214q-1.9 -3.8 -1.7 -6.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M389.2 214q1.2 -8.3 -2.3 -13.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M250.4 214q-0.4 -4.6 -2.2 -7.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M232 214q-1.7 -3.8 1.4 -6.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M119 214q-1.9 -8 -2.5 -13.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M106.1 214q0.5 -7.4 -0.2 -12.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M181.4 214q-0.3 -7.1 -1.4 -11.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0.4 214q-1.8 -7.3 1.8 -12.2\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M216.2 214q0.4 -7 -2.6 -11.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M205.9 214q0.5 -6.1 2.4 -10.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M254.1 214q-0.8 -5.1 -2.3 -8.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M331 214q-1.9 -6.5 0.1 -10.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M335.2 214q-0.4 -7.1 0.9 -11.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M373.5 214q-1.2 -4 1.2 -6.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M208.6 214q-0.6 -8 -0.3 -13.3\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M238.6 214q-1.5 -8 -0.9 -13.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M45.4 214q0.9 -8 0.4 -13.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M210.3 214q0.1 -3.8 1.4 -6.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M181.3 214q2 -6.9 -1.6 -11.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M17.6 214q-2 -3.6 -1.9 -6\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M327.5 214q-0.2 -5.2 -0.3 -8.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M256.8 214q0.5 -6.8 1.5 -11.4\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M261.6 214q0.8 -3.8 1.3 -6.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M259.4 214q0.3 -6.6 -2.3 -10.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M61.5 214q-1.1 -4.9 -1.4 -8.2\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M151.9 214q-1.6 -6.2 0.2 -10.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M346.4 214q-1.6 -6.3 -1.9 -10.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M323.2 214q-1 -6.6 2.4 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M22.9 214q1 -7.5 -2.5 -12.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M227.2 214q-1.9 -6.3 -0.9 -10.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M27 214q1.3 -7.4 0.3 -12.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M239.5 214q-1.2 -4.1 -0.4 -6.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M281.6 214q-1.4 -6.6 -1.2 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M353 214q-0.2 -6 2.5 -10\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M211.2 214q-0.1 -4.7 1.2 -7.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M57.9 214q1.8 -3.9 -2.1 -6.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M230 214q-1.1 -4.1 0.8 -6.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M383.2 214q-0.4 -5.4 -2.3 -9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M331.5 214q0.7 -6.3 0.1 -10.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M229 214q-0.8 -4.3 -1.7 -7.1\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M338 214q-0.6 -4.6 1.5 -7.6\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M133.5 214q-1.5 -6.6 -1.8 -11.1\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M57.5 214q-1.5 -5.2 1.6 -8.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><g filter=\"url(#a2w)\"><g transform=\"translate(88 214)\"><path d=\"M0 0Q-2-28 2-52\" stroke=\"#3f8a3d\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path transform=\"translate(0 -14) rotate(-62)\" d=\"M0 0Q14.3 -9.9 0 -22Q-14.3 -9.9 0 0Z\" fill=\"#5fb04f\"/><path transform=\"translate(1 -22) rotate(64)\" d=\"M0 0Q14.3 -9.9 0 -22Q-14.3 -9.9 0 0Z\" fill=\"#74c25f\"/><path transform=\"translate(2 -36) rotate(-48)\" d=\"M0 0Q10.4 -7.2 0 -16Q-10.4 -7.2 0 0Z\" fill=\"#5fb04f\"/><g transform=\"translate(2 -58)\"><ellipse cx=\"0\" cy=\"-9.9\" rx=\"5.5\" ry=\"8.3\" fill=\"#f6a6c1\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-9.9\" rx=\"5.5\" ry=\"8.3\" fill=\"#f6a6c1\" transform=\"rotate(60)\"/><ellipse cx=\"0\" cy=\"-9.9\" rx=\"5.5\" ry=\"8.3\" fill=\"#f6a6c1\" transform=\"rotate(120)\"/><ellipse cx=\"0\" cy=\"-9.9\" rx=\"5.5\" ry=\"8.3\" fill=\"#f6a6c1\" transform=\"rotate(180)\"/><ellipse cx=\"0\" cy=\"-9.9\" rx=\"5.5\" ry=\"8.3\" fill=\"#f6a6c1\" transform=\"rotate(240)\"/><ellipse cx=\"0\" cy=\"-9.9\" rx=\"5.5\" ry=\"8.3\" fill=\"#f6a6c1\" transform=\"rotate(300)\"/><circle r=\"4.6\" fill=\"#ffd966\"/></g></g><g transform=\"translate(196 214)\"><path d=\"M0 0Q4-60 0-112\" stroke=\"#3f8a3d\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/><path transform=\"translate(0 -20) rotate(-70)\" d=\"M0 0Q22.1 -15.3 0 -34Q-22.1 -15.3 0 0Z\" fill=\"#5fb04f\"/><path transform=\"translate(0 -34) rotate(68)\" d=\"M0 0Q22.1 -15.3 0 -34Q-22.1 -15.3 0 0Z\" fill=\"#74c25f\"/><path transform=\"translate(0 -58) rotate(-60)\" d=\"M0 0Q18.2 -12.6 0 -28Q-18.2 -12.6 0 0Z\" fill=\"#5fb04f\"/><path transform=\"translate(0 -72) rotate(62)\" d=\"M0 0Q16.9 -11.7 0 -26Q-16.9 -11.7 0 0Z\" fill=\"#74c25f\"/><g transform=\"translate(0 -120)\"><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(25.7)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(51.4)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(77.1)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(102.9)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(128.6)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(154.3)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(180)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(205.7)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(231.4)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(257.1)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(282.9)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(308.6)\"/><ellipse cx=\"0\" cy=\"-21.6\" rx=\"12\" ry=\"18\" fill=\"#ffc233\" transform=\"rotate(334.3)\"/><circle r=\"10.1\" fill=\"#7a4a1e\"/></g><circle cx=\"0\" cy=\"-120\" r=\"9\" fill=\"#5e3a18\"/><circle cx=\"4\" cy=\"-120\" r=\"1.2\" fill=\"#a9763a\"/><circle cx=\"1.1\" cy=\"-116.1\" r=\"1.2\" fill=\"#a9763a\"/><circle cx=\"-3.4\" cy=\"-117.9\" r=\"1.2\" fill=\"#a9763a\"/><circle cx=\"-2.9\" cy=\"-122.8\" r=\"1.2\" fill=\"#a9763a\"/><circle cx=\"1.9\" cy=\"-123.5\" r=\"1.2\" fill=\"#a9763a\"/></g><g transform=\"translate(304 214)\"><path d=\"M0 0Q-3-30 0-72\" stroke=\"#3f8a3d\" stroke-width=\"4.5\" fill=\"none\" stroke-linecap=\"round\"/><path transform=\"translate(0 -4) rotate(-18)\" d=\"M0 0Q29.9 -20.7 0 -46Q-29.9 -20.7 0 0Z\" fill=\"#5fb04f\"/><path transform=\"translate(0 -4) rotate(22)\" d=\"M0 0Q27.3 -18.9 0 -42Q-27.3 -18.9 0 0Z\" fill=\"#74c25f\"/><path d=\"M-12-72Q-14-96 0-100 14-96 12-72Q6-66 0-76-6-66-12-72Z\" fill=\"#e8554e\"/><path d=\"M-3-74Q-6-92 0-100 6-92 3-74Z\" fill=\"#f78a7e\"/></g></g><g transform=\"translate(140 110)\"><ellipse cx=\"-7\" cy=\"-3\" rx=\"8\" ry=\"6\" fill=\"#f5a04a\" transform=\"rotate(-25 -7 -3)\"/><ellipse cx=\"7\" cy=\"-3\" rx=\"8\" ry=\"6\" fill=\"#f5a04a\" transform=\"rotate(25 7 -3)\"/><ellipse cx=\"-5\" cy=\"5\" rx=\"5\" ry=\"4\" fill=\"#e6773a\"/><ellipse cx=\"5\" cy=\"5\" rx=\"5\" ry=\"4\" fill=\"#e6773a\"/><rect x=\"-1\" y=\"-6\" width=\"2\" height=\"14\" rx=\"1\" fill=\"#4a2f1b\"/></g><g transform=\"translate(250 130)\"><ellipse rx=\"6\" ry=\"4.5\" fill=\"#ffcf3a\"/><path d=\"M-2-4v8M2-4v8\" stroke=\"#3a2a14\" stroke-width=\"1.6\"/><ellipse cx=\"-3\" cy=\"-6\" rx=\"4\" ry=\"2.5\" fill=\"#fff\" opacity=\".8\"/><ellipse cx=\"3\" cy=\"-6\" rx=\"4\" ry=\"2.5\" fill=\"#fff\" opacity=\".8\"/></g><path d=\"M236 130q-8-4-14 2\" stroke=\"#9aa\" stroke-dasharray=\"2 3\" fill=\"none\"/><g transform=\"translate(112 218)\"><ellipse rx=\"5\" ry=\"3.6\" fill=\"#d83a2e\"/><circle cx=\"-1.5\" cy=\"-1\" r=\".9\" fill=\"#222\"/><circle cx=\"1.5\" cy=\"1\" r=\".9\" fill=\"#222\"/></g><g transform=\"translate(342 206)\"><path d=\"M0 0h20l-3 16h-14z\" fill=\"#5f8fc0\"/><path d=\"M20 4l12-5v6l-10 5z\" fill=\"#5f8fc0\"/><path d=\"M-2 4q-8 0-8 6\" stroke=\"#4a77a6\" stroke-width=\"3\" fill=\"none\"/></g><g fill=\"#f3dfb5\" stroke=\"#b08a50\" stroke-width=\"1\"><rect x=\"56\" y=\"230\" width=\"22\" height=\"14\" rx=\"2\"/><rect x=\"172\" y=\"232\" width=\"22\" height=\"14\" rx=\"2\"/><rect x=\"270\" y=\"230\" width=\"22\" height=\"14\" rx=\"2\"/></g><g fill=\"#fff\" opacity=\".85\"><path d=\"M296 18q4 10 0 14-4-4 0-14z\" transform=\"translate(-20 22)\"/><circle cx=\"226\" cy=\"58\" r=\"1.6\"/><circle cx=\"44\" cy=\"96\" r=\"1.6\"/></g><rect width=\"400\" height=\"260\" filter=\"url(#a2p)\" opacity=\".22\" style=\"mix-blend-mode:multiply\"/><rect width=\"400\" height=\"260\" fill=\"url(#a2v)\"/></g></svg>", "<svg viewBox=\"0 0 400 260\" role=\"img\" aria-label=\"Pai, mãe e filho de mãos dadas diante de uma casa com uma cruz no telhado, ao entardecer\"><defs><filter id=\"a3w\" x=\"-4%\" y=\"-4%\" width=\"108%\" height=\"108%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".03\" numOctaves=\"2\" seed=\"4\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"3\"/></filter><filter id=\"a3p\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"3\" seed=\"9\"/><feColorMatrix values=\"0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .55 0\"/></filter><filter id=\"a3b\"><feGaussianBlur stdDeviation=\"5\"/></filter><radialGradient id=\"a3v\" cx=\".5\" cy=\".5\" r=\".75\"><stop offset=\".6\" stop-color=\"#3a2410\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#3a2410\" stop-opacity=\".28\"/></radialGradient><linearGradient id=\"a3s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9cc7ec\"/><stop offset=\".6\" stop-color=\"#ffe6b8\"/><stop offset=\"1\" stop-color=\"#ffc98b\"/></linearGradient><linearGradient id=\"a3r\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d9684d\"/><stop offset=\"1\" stop-color=\"#b24a3a\"/></linearGradient><linearGradient id=\"a3g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a6d48f\"/><stop offset=\"1\" stop-color=\"#5ea35a\"/></linearGradient><radialGradient id=\"a3o\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fff0b0\"/><stop offset=\"1\" stop-color=\"#ffd27a\" stop-opacity=\"0\"/></radialGradient><clipPath id=\"a3c\"><rect width=\"400\" height=\"260\" rx=\"22\"/></clipPath></defs><g clip-path=\"url(#a3c)\"><rect width=\"400\" height=\"260\" fill=\"url(#a3s)\"/><circle cx=\"70\" cy=\"60\" r=\"80\" fill=\"url(#a3o)\"/><circle cx=\"70\" cy=\"60\" r=\"24\" fill=\"#ffe08a\"/><g transform=\"translate(190 40) scale(0.9)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f3d9c0\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g transform=\"translate(330 70) scale(0.7)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f2cfae\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff3e0\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff3e0\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff3e0\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff3e0\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff3e0\"/></g><path transform=\"translate(150 70) scale(0.8)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#55627a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(176 82) scale(0.6)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#55627a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(100 110) scale(0.6)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#55627a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><g filter=\"url(#a3w)\"><path d=\"M0 160 Q25 154.4 50 164.7 Q75 146.9 100 164.5 Q125 151.6 150 161.9 Q175 150.4 200 160.4 Q225 153.3 250 163.6 Q275 150.2 300 160.7 Q325 140.6 350 161.2 Q375 149.9 400 161.1 Q425 154 450 160.3 V260 H0Z\" fill=\"#98cf86\"/><path d=\"M0 165 Q25 154.4 50 164.7 Q75 146.9 100 164.5 Q125 151.6 150 161.9 Q175 150.4 200 160.4 Q225 153.3 250 163.6 Q275 150.2 300 160.7 Q325 140.6 350 161.2 Q375 149.9 400 161.1 Q425 154 450 160.3 V260 H0Z\" fill=\"#7fba70\" opacity=\".5\"/></g><g transform=\"translate(30 176) scale(1)\"><rect x=\"-4\" y=\"-20\" width=\"8\" height=\"30\" fill=\"#6b4423\"/><circle cx=\"0\" cy=\"-34\" r=\"22\" fill=\"#4f9a47\"/><circle cx=\"-14\" cy=\"-24\" r=\"14\" fill=\"#5fb04f\"/><circle cx=\"14\" cy=\"-26\" r=\"15\" fill=\"#6fbf5e\"/><circle cx=\"2\" cy=\"-44\" r=\"14\" fill=\"#7fcb68\"/></g><g transform=\"translate(372 170) scale(0.9)\"><rect x=\"-4\" y=\"-20\" width=\"8\" height=\"30\" fill=\"#6b4423\"/><circle cx=\"0\" cy=\"-34\" r=\"22\" fill=\"#4f9a47\"/><circle cx=\"-14\" cy=\"-24\" r=\"14\" fill=\"#5fb04f\"/><circle cx=\"14\" cy=\"-26\" r=\"15\" fill=\"#6fbf5e\"/><circle cx=\"2\" cy=\"-44\" r=\"14\" fill=\"#7fcb68\"/></g><path d=\"M0 186Q200 168 400 188V260H0Z\" fill=\"url(#a3g)\"/><g filter=\"url(#a3w)\"><g transform=\"translate(236 0)\"><rect x=\"0\" y=\"108\" width=\"132\" height=\"84\" fill=\"#f6dcb0\"/><rect x=\"0\" y=\"108\" width=\"132\" height=\"6\" fill=\"#e5c391\"/><path d=\"M-12 112L66 50 144 112Z\" fill=\"url(#a3r)\"/><path d=\"M-12 112L66 50 144 112\" stroke=\"#8c3a2b\" stroke-width=\"2\" fill=\"none\"/><path d=\"M-2 112L46 56\" stroke=\"#a14633\" stroke-width=\"1.2\" opacity=\".5\"/><path d=\"M22 112L54 56\" stroke=\"#a14633\" stroke-width=\"1.2\" opacity=\".5\"/><path d=\"M46 112L62 56\" stroke=\"#a14633\" stroke-width=\"1.2\" opacity=\".5\"/><path d=\"M70 112L70 56\" stroke=\"#a14633\" stroke-width=\"1.2\" opacity=\".5\"/><path d=\"M94 112L78 56\" stroke=\"#a14633\" stroke-width=\"1.2\" opacity=\".5\"/><path d=\"M118 112L86 56\" stroke=\"#a14633\" stroke-width=\"1.2\" opacity=\".5\"/><rect x=\"104\" y=\"62\" width=\"14\" height=\"28\" fill=\"#b5593f\"/><rect x=\"101\" y=\"58\" width=\"20\" height=\"6\" fill=\"#8c3a2b\"/>\n <path d=\"M108 52q-6-12 2-22t-4-22\" stroke=\"#e8e2da\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\" opacity=\".7\"/>\n <rect x=\"62\" y=\"22\" width=\"7\" height=\"32\" rx=\"2\" fill=\"#d6a32a\"/><rect x=\"52\" y=\"31\" width=\"27\" height=\"7\" rx=\"2\" fill=\"#d6a32a\"/><rect x=\"63\" y=\"23\" width=\"2\" height=\"30\" fill=\"#fff\" opacity=\".4\"/>\n <rect x=\"54\" y=\"132\" width=\"26\" height=\"60\" rx=\"13\" fill=\"#8a5a2b\"/><circle cx=\"74\" cy=\"162\" r=\"2\" fill=\"#e8c97a\"/><path d=\"M54 150h26\" stroke=\"#6b4423\" stroke-width=\"1\" opacity=\".6\"/>\n <rect x=\"14\" y=\"122\" width=\"24\" height=\"26\" rx=\"3\" fill=\"#ffe9a0\"/><rect x=\"14\" y=\"122\" width=\"24\" height=\"26\" rx=\"3\" fill=\"none\" stroke=\"#8a5a2b\" stroke-width=\"3\"/><path d=\"M26 122V148M14 135H38\" stroke=\"#8a5a2b\" stroke-width=\"2\"/><rect x=\"11\" y=\"148\" width=\"30\" height=\"5\" rx=\"1\" fill=\"#b5593f\"/><g transform=\"translate(19 154)\"><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#ffd966\"/></g><g transform=\"translate(32 154)\"><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#fff\"/></g><rect x=\"96\" y=\"122\" width=\"24\" height=\"26\" rx=\"3\" fill=\"#ffe9a0\"/><rect x=\"96\" y=\"122\" width=\"24\" height=\"26\" rx=\"3\" fill=\"none\" stroke=\"#8a5a2b\" stroke-width=\"3\"/><path d=\"M108 122V148M96 135H120\" stroke=\"#8a5a2b\" stroke-width=\"2\"/><rect x=\"93\" y=\"148\" width=\"30\" height=\"5\" rx=\"1\" fill=\"#b5593f\"/><g transform=\"translate(101 154)\"><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#ffd966\"/></g><g transform=\"translate(114 154)\"><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#fff\"/></g></g></g><path d=\"M300 192Q270 214 190 232L330 232Q330 214 316 192Z\" fill=\"#ecd3a0\" opacity=\".9\"/><g stroke=\"#f4e6c8\" stroke-width=\"2.5\"><path d=\"M372 196V176\"/><path d=\"M386 196V176\"/><path d=\"M398 196V176\"/></g><path d=\"M360 182H400\" stroke=\"#f4e6c8\" stroke-width=\"3\"/><path d=\"M120.2 200q-1.5 -5.4 0.2 -9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M233 200q0.2 -3.9 2.5 -6.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M198.4 200q0.3 -5.2 0.4 -8.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M113.9 200q1.2 -7.4 0.2 -12.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M378.5 200q1.6 -5.3 -1 -8.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M208.1 200q1.2 -5.1 -1.2 -8.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M254.5 200q1.5 -5.8 -0.4 -9.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M259.8 200q1.7 -7.6 -0.7 -12.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M182.1 200q-1.9 -5.1 -2.4 -8.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M365.7 200q0.4 -7.4 0.3 -12.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M274.6 200q-0.8 -3.3 1 -5.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M193.2 200q0.6 -6.6 -1.2 -11.1\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M227.6 200q1 -7.4 -2.4 -12.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M52.3 200q-0.3 -6.6 -0.9 -11\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M398.7 200q1.4 -5 -2.4 -8.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M31.9 200q-0.1 -3.6 -2.7 -5.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M246.4 200q1.2 -4.2 1.3 -7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M28 200q1.3 -5.1 -1.8 -8.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M82.7 200q0 -6.4 -1 -10.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M137.8 200q1.8 -3.5 -1.3 -5.8\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M115.3 200q0.6 -5.6 -2.9 -9.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M194.3 200q0.5 -4.4 -0.4 -7.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M34.2 200q1.6 -4.6 2.4 -7.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M35.2 200q2 -4.6 2.3 -7.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M209.2 200q0.9 -5.6 -1 -9.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M355.6 200q1.4 -5.2 -0.7 -8.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M205.1 200q1.1 -6.6 1.5 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M79.4 200q1 -6.6 2.4 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M291.9 200q1.4 -5.3 -1 -8.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M87.8 200q0.2 -5 2.1 -8.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M274 200q-0.7 -6.6 0.3 -11.1\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M389.3 200q0.1 -4.1 1.9 -6.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M279.6 200q0.9 -3.7 2.1 -6.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M236 200q-1.7 -4.5 -0.3 -7.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M200.3 200q-1.9 -6.8 0.6 -11.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M362.1 200q0.8 -6.6 1.8 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M254.4 200q-1.1 -3.8 2.5 -6.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M290.6 200q-1.1 -6.4 -2.5 -10.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M248.2 200q-1 -5.2 0.8 -8.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M151.4 200q1.2 -4.5 -1.6 -7.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M180.1 200q-1.4 -4.6 1.7 -7.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M156.5 200q-2 -7.3 -2.4 -12.1\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M78.9 200q-0.6 -4.1 -1.4 -6.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M334.1 200q-0.8 -7.3 1.1 -12.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M357.8 200q0.6 -4.5 1.8 -7.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M336 200q2 -4.4 2.5 -7.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M313.2 200q-2 -3.3 0.8 -5.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M145.6 200q-1.6 -5.4 -2.5 -9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M92.6 200q1.9 -4.3 0.4 -7.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M196.2 200q-0.9 -6.6 -1.3 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><g transform=\"translate(210 196)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M210 196v8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(224 204)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M224 204v8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(348 200)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M348 200v8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(30 210)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffb347\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffb347\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffb347\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffb347\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffb347\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M30 210v8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(48 216)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M48 216v8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(360 214)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M360 214v8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g filter=\"url(#a3w)\"><g transform=\"translate(92 236) scale(1.04)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#3d6ea8\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><path d=\"M-12-60Q-12-74 0-74 12-74 12-60 8-66 0-67-8-66-12-60Z\" fill=\"#4a2f1f\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(188 236) scale(1)\"><path d=\"M-16 0Q-14-44 0-48 14-44 16 0Z\" fill=\"#c8587a\"/><path d=\"M-16 0Q0 6 16 0\" stroke=\"#0003\" fill=\"none\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><path d=\"M-13-58Q-14-76 0-75 14-76 13-58L14-40 10-44Q11-62 0-66-11-62-10-44L-14-40Z\" fill=\"#7a4a2b\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(140 238) scale(0.64)\"><path d=\"M-15 0Q-14-42 0-46 14-42 15 0Z\" fill=\"#e9a23c\"/><path d=\"M0-44V0\" stroke=\"#0002\"/><rect x=\"-3.2\" y=\"-52\" width=\"6.4\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-60\" r=\"11.5\" fill=\"#f1c9a2\"/><circle cx=\"-10\" cy=\"-62.8\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"-6.6\" cy=\"-65.2\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"-3.2\" cy=\"-67.6\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"0.2\" cy=\"-70\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"3.6\" cy=\"-67.6\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"7\" cy=\"-65.2\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"10.4\" cy=\"-62.8\" r=\"5\" fill=\"#8a5a2a\"/><circle cx=\"-4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"4\" cy=\"-60\" r=\"1.4\" fill=\"#2a1a12\"/><circle cx=\"-7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><circle cx=\"7\" cy=\"-56\" r=\"2.2\" fill=\"#f08a8a\" opacity=\".5\"/><path d=\"M-3.5-55Q0-52 3.5-55\" stroke=\"#8a3d2d\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></g><path d=\"M106 196L128 204M174 198L154 204\" stroke=\"#f1c9a2\" stroke-width=\"5\" stroke-linecap=\"round\"/></g><ellipse cx=\"140\" cy=\"240\" rx=\"70\" ry=\"5\" fill=\"#3a5a2a\" opacity=\".18\"/><path d=\"M326 30q4 9 0 13\" stroke=\"#fff\" opacity=\".0\"/><rect width=\"400\" height=\"260\" filter=\"url(#a3p)\" opacity=\".22\" style=\"mix-blend-mode:multiply\"/><rect width=\"400\" height=\"260\" fill=\"url(#a3v)\"/></g></svg>", "<svg viewBox=\"0 0 400 260\" role=\"img\" aria-label=\"Uma grande árvore de frutos dourados com raízes fortes, e uma cruz luminosa entre as raízes\"><defs><filter id=\"a4w\" x=\"-4%\" y=\"-4%\" width=\"108%\" height=\"108%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".03\" numOctaves=\"2\" seed=\"4\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"3\"/></filter><filter id=\"a4p\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"3\" seed=\"9\"/><feColorMatrix values=\"0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .55 0\"/></filter><filter id=\"a4b\"><feGaussianBlur stdDeviation=\"5\"/></filter><radialGradient id=\"a4v\" cx=\".5\" cy=\".5\" r=\".75\"><stop offset=\".6\" stop-color=\"#3a2410\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#3a2410\" stop-opacity=\".28\"/></radialGradient><linearGradient id=\"a4s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a9d0f0\"/><stop offset=\"1\" stop-color=\"#fff1c8\"/></linearGradient><linearGradient id=\"a4e\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8a6240\"/><stop offset=\"1\" stop-color=\"#5c3f27\"/></linearGradient><radialGradient id=\"a4c\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fff3b8\"/><stop offset=\"1\" stop-color=\"#ffd966\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"a4o\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fff0b0\" stop-opacity=\".9\"/><stop offset=\"1\" stop-color=\"#ffe08a\" stop-opacity=\"0\"/></radialGradient><clipPath id=\"a4c\"><rect width=\"400\" height=\"260\" rx=\"22\"/></clipPath></defs><g clip-path=\"url(#a4c)\"><rect width=\"400\" height=\"260\" fill=\"url(#a4s)\"/><circle cx=\"330\" cy=\"40\" r=\"60\" fill=\"url(#a4o)\"/><circle cx=\"330\" cy=\"40\" r=\"18\" fill=\"#ffe08a\"/><g transform=\"translate(60 38) scale(0.8)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f0e2d0\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g transform=\"translate(250 26) scale(0.55)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f0e2d0\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g filter=\"url(#a4w)\"><path d=\"M0 134 Q25 129.2 50 135.1 Q75 119.6 100 134.8 Q125 119.7 150 139.8 Q175 124.1 200 134.7 Q225 127.8 250 136.5 Q275 123.8 300 138 Q325 123.5 350 135.9 Q375 123.4 400 138.6 Q425 128.7 450 134.4 V260 H0Z\" fill=\"#a5d395\"/><path d=\"M0 139 Q25 129.2 50 135.1 Q75 119.6 100 134.8 Q125 119.7 150 139.8 Q175 124.1 200 134.7 Q225 127.8 250 136.5 Q275 123.8 300 138 Q325 123.5 350 135.9 Q375 123.4 400 138.6 Q425 128.7 450 134.4 V260 H0Z\" fill=\"#8fc482\" opacity=\".5\"/></g><path d=\"M0 142Q200 126 400 144V160H0Z\" fill=\"#7fbf6d\"/><rect y=\"150\" width=\"400\" height=\"110\" fill=\"url(#a4e)\"/><circle cx=\"180.3\" cy=\"216.2\" r=\"2.3\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"120.3\" cy=\"193.4\" r=\"2\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"331.1\" cy=\"244.5\" r=\"2.3\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"77.2\" cy=\"242\" r=\"1.5\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"249.9\" cy=\"251.4\" r=\"2.2\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"367.7\" cy=\"184.8\" r=\"1.2\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"201.6\" cy=\"234\" r=\"2.5\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"273.9\" cy=\"252.2\" r=\"1.7\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"359.4\" cy=\"186\" r=\"1.1\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"93.4\" cy=\"205.9\" r=\"1.6\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"73.1\" cy=\"210.5\" r=\"1.1\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"258.7\" cy=\"243.1\" r=\"2.6\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"158.1\" cy=\"237.7\" r=\"1.9\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"202.5\" cy=\"201.7\" r=\"1.8\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"307.1\" cy=\"174\" r=\"1.7\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"341.5\" cy=\"249.2\" r=\"1.7\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"57.1\" cy=\"175.6\" r=\"2.4\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"250.4\" cy=\"208.9\" r=\"2.8\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"39.5\" cy=\"231.7\" r=\"1.1\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"128\" cy=\"217.4\" r=\"2.2\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"169.5\" cy=\"229.9\" r=\"2.5\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"234\" cy=\"216.5\" r=\"1.6\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"88.7\" cy=\"185.7\" r=\"2.4\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"239.3\" cy=\"229.5\" r=\"2.8\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"249.5\" cy=\"213.8\" r=\"1.7\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"173\" cy=\"173.4\" r=\"2.4\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"10.8\" cy=\"228.9\" r=\"1.3\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"176.4\" cy=\"171.9\" r=\"2.1\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"393.2\" cy=\"242.9\" r=\"1.5\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"188.9\" cy=\"205\" r=\"1.8\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"113.9\" cy=\"217\" r=\"1.4\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"2.1\" cy=\"189.3\" r=\"2.5\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"110.6\" cy=\"164.4\" r=\"1.3\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"70.5\" cy=\"221\" r=\"1.1\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"349.3\" cy=\"222.3\" r=\"1.1\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"237.9\" cy=\"178.8\" r=\"1.3\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"201.5\" cy=\"238.9\" r=\"1.3\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"335.4\" cy=\"183.8\" r=\"1.9\" fill=\"#76523a\" opacity=\".6\"/><circle cx=\"72.3\" cy=\"253.1\" r=\"2.5\" fill=\"#9a7452\" opacity=\".6\"/><circle cx=\"255.8\" cy=\"184.8\" r=\"1.4\" fill=\"#9a7452\" opacity=\".6\"/><path d=\"M0 150Q200 134 400 152\" stroke=\"#5a8a48\" stroke-width=\"3\" fill=\"none\"/><g stroke=\"#4a3220\" stroke-linecap=\"round\" fill=\"none\" filter=\"url(#a4w)\"><path d=\"M196 150Q170 170 120 178Q90 184 60 176\" stroke-width=\"7\"/><path d=\"M204 150Q232 172 286 182Q320 186 346 176\" stroke-width=\"7\"/><path d=\"M200 152Q196 190 176 224Q168 240 150 248\" stroke-width=\"6\"/><path d=\"M200 152Q206 192 226 226Q234 240 256 246\" stroke-width=\"6\"/><path d=\"M198 152Q186 176 152 200Q132 214 112 238\" stroke-width=\"4\"/><path d=\"M202 152Q216 178 252 204Q272 216 296 240\" stroke-width=\"4\"/></g><g stroke=\"#7a5638\" stroke-linecap=\"round\" fill=\"none\" opacity=\".6\"><path d=\"M196 150Q170 170 120 178Q90 184 60 176\" stroke-width=\"2.5\"/><path d=\"M204 150Q232 172 286 182Q320 186 346 176\" stroke-width=\"2.5\"/><path d=\"M200 152Q196 190 176 224Q168 240 150 248\" stroke-width=\"2\"/><path d=\"M200 152Q206 192 226 226Q234 240 256 246\" stroke-width=\"2\"/><path d=\"M198 152Q186 176 152 200Q132 214 112 238\" stroke-width=\"2\"/><path d=\"M202 152Q216 178 252 204Q272 216 296 240\" stroke-width=\"2\"/></g><circle cx=\"200\" cy=\"196\" r=\"34\" fill=\"url(#a4c)\"/><rect x=\"196.5\" y=\"178\" width=\"7\" height=\"34\" rx=\"2\" fill=\"#ffe08a\" stroke=\"#d6a32a\" stroke-width=\"1.2\"/><rect x=\"186\" y=\"188\" width=\"28\" height=\"7\" rx=\"2\" fill=\"#ffe08a\" stroke=\"#d6a32a\" stroke-width=\"1.2\"/><g filter=\"url(#a4w)\"><path d=\"M178 152Q184 120 176 92Q172 74 168 64L232 64Q226 76 224 92Q218 122 224 152Z\" fill=\"#7a5230\"/><path d=\"M190 150Q194 118 188 92\" stroke=\"#94673c\" stroke-width=\"6\" fill=\"none\" opacity=\".7\"/><path d=\"M212 150Q208 120 214 90\" stroke=\"#5c3d22\" stroke-width=\"3\" fill=\"none\" opacity=\".7\"/><path d=\"M196 130q4 5 0 10\" stroke=\"#4a3018\" stroke-width=\"1.4\" fill=\"none\"/><path d=\"M210 114q4 5 0 10\" stroke=\"#4a3018\" stroke-width=\"1.4\" fill=\"none\"/><path d=\"M194 102q4 5 0 10\" stroke=\"#4a3018\" stroke-width=\"1.4\" fill=\"none\"/><path d=\"M208 140q4 5 0 10\" stroke=\"#4a3018\" stroke-width=\"1.4\" fill=\"none\"/>\n  <path d=\"M184 104Q150 98 124 70\" stroke=\"#7a5230\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M218 102Q252 96 280 66\" stroke=\"#7a5230\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M200 70Q198 50 200 32\" stroke=\"#7a5230\" stroke-width=\"8\" fill=\"none\" stroke-linecap=\"round\"/></g><g filter=\"url(#a4w)\"><circle cx=\"203.3\" cy=\"46.9\" r=\"17.5\" fill=\"#3f8a3d\"/><circle cx=\"208.9\" cy=\"49.6\" r=\"19.9\" fill=\"#3f8a3d\"/><circle cx=\"221.6\" cy=\"25\" r=\"17.2\" fill=\"#3f8a3d\"/><circle cx=\"203.7\" cy=\"52.8\" r=\"23.5\" fill=\"#3f8a3d\"/><circle cx=\"201.1\" cy=\"62.4\" r=\"20\" fill=\"#3f8a3d\"/><circle cx=\"182.4\" cy=\"64.6\" r=\"17.6\" fill=\"#3f8a3d\"/><circle cx=\"177.5\" cy=\"38.1\" r=\"25.5\" fill=\"#3f8a3d\"/><circle cx=\"143.8\" cy=\"65.9\" r=\"13.1\" fill=\"#3f8a3d\"/><circle cx=\"158.5\" cy=\"56\" r=\"15.4\" fill=\"#3f8a3d\"/><circle cx=\"132.2\" cy=\"53.7\" r=\"15.2\" fill=\"#3f8a3d\"/><circle cx=\"163.7\" cy=\"57.8\" r=\"12.2\" fill=\"#3f8a3d\"/><circle cx=\"165.5\" cy=\"51.5\" r=\"14.7\" fill=\"#3f8a3d\"/><circle cx=\"152.6\" cy=\"56\" r=\"12.3\" fill=\"#3f8a3d\"/><circle cx=\"137.9\" cy=\"74.6\" r=\"12\" fill=\"#3f8a3d\"/><circle cx=\"270\" cy=\"59.5\" r=\"12.7\" fill=\"#3f8a3d\"/><circle cx=\"242.9\" cy=\"57.3\" r=\"14.4\" fill=\"#3f8a3d\"/><circle cx=\"255.5\" cy=\"62.2\" r=\"17.3\" fill=\"#3f8a3d\"/><circle cx=\"252.1\" cy=\"79\" r=\"11.6\" fill=\"#3f8a3d\"/><circle cx=\"257\" cy=\"58.7\" r=\"11.9\" fill=\"#3f8a3d\"/><circle cx=\"271.5\" cy=\"50.6\" r=\"11.6\" fill=\"#3f8a3d\"/><circle cx=\"260.6\" cy=\"50.6\" r=\"18.2\" fill=\"#3f8a3d\"/><circle cx=\"119.1\" cy=\"85.3\" r=\"8.2\" fill=\"#3f8a3d\"/><circle cx=\"112.9\" cy=\"97.5\" r=\"11.4\" fill=\"#3f8a3d\"/><circle cx=\"108.3\" cy=\"92\" r=\"9.4\" fill=\"#3f8a3d\"/><circle cx=\"116.1\" cy=\"86\" r=\"11.3\" fill=\"#3f8a3d\"/><circle cx=\"103.1\" cy=\"82.8\" r=\"10.4\" fill=\"#3f8a3d\"/><circle cx=\"117.2\" cy=\"87.3\" r=\"10.8\" fill=\"#3f8a3d\"/><circle cx=\"110.2\" cy=\"85.1\" r=\"9.1\" fill=\"#3f8a3d\"/><circle cx=\"293.3\" cy=\"75.5\" r=\"11.9\" fill=\"#3f8a3d\"/><circle cx=\"278.2\" cy=\"72.6\" r=\"12.1\" fill=\"#3f8a3d\"/><circle cx=\"284.9\" cy=\"76.9\" r=\"10.4\" fill=\"#3f8a3d\"/><circle cx=\"277.6\" cy=\"82.7\" r=\"9.7\" fill=\"#3f8a3d\"/><circle cx=\"287.2\" cy=\"91.9\" r=\"12.4\" fill=\"#3f8a3d\"/><circle cx=\"298.7\" cy=\"87.9\" r=\"10.3\" fill=\"#3f8a3d\"/><circle cx=\"285.9\" cy=\"82.5\" r=\"11.2\" fill=\"#3f8a3d\"/><circle cx=\"182.1\" cy=\"23.5\" r=\"10.3\" fill=\"#3f8a3d\"/><circle cx=\"181.5\" cy=\"34.9\" r=\"10.4\" fill=\"#3f8a3d\"/><circle cx=\"173.1\" cy=\"22.2\" r=\"10.5\" fill=\"#3f8a3d\"/><circle cx=\"184.4\" cy=\"22.9\" r=\"8.9\" fill=\"#3f8a3d\"/><circle cx=\"195.2\" cy=\"18.3\" r=\"12\" fill=\"#3f8a3d\"/><circle cx=\"179.8\" cy=\"28.4\" r=\"9.7\" fill=\"#3f8a3d\"/><circle cx=\"180.1\" cy=\"25.6\" r=\"12\" fill=\"#3f8a3d\"/><circle cx=\"221\" cy=\"27.7\" r=\"8.5\" fill=\"#3f8a3d\"/><circle cx=\"231.7\" cy=\"24.6\" r=\"8.6\" fill=\"#3f8a3d\"/><circle cx=\"236.7\" cy=\"19.4\" r=\"13.4\" fill=\"#3f8a3d\"/><circle cx=\"223.4\" cy=\"42.4\" r=\"10\" fill=\"#3f8a3d\"/><circle cx=\"226.1\" cy=\"34.8\" r=\"10.2\" fill=\"#3f8a3d\"/><circle cx=\"227.7\" cy=\"23.1\" r=\"8.4\" fill=\"#3f8a3d\"/><circle cx=\"219\" cy=\"17.4\" r=\"9.5\" fill=\"#3f8a3d\"/><circle cx=\"199.1\" cy=\"19.3\" r=\"18.9\" fill=\"#58a84c\"/><circle cx=\"181.9\" cy=\"20.7\" r=\"19.3\" fill=\"#58a84c\"/><circle cx=\"188.8\" cy=\"56.9\" r=\"16.2\" fill=\"#58a84c\"/><circle cx=\"194.5\" cy=\"57.3\" r=\"21.1\" fill=\"#58a84c\"/><circle cx=\"194.7\" cy=\"33.7\" r=\"18.9\" fill=\"#58a84c\"/><circle cx=\"200.9\" cy=\"43.7\" r=\"22.3\" fill=\"#58a84c\"/><circle cx=\"182\" cy=\"37.9\" r=\"21\" fill=\"#58a84c\"/><circle cx=\"207.8\" cy=\"53.9\" r=\"24.9\" fill=\"#58a84c\"/><circle cx=\"155.6\" cy=\"71.4\" r=\"17.4\" fill=\"#58a84c\"/><circle cx=\"138\" cy=\"54.9\" r=\"16.9\" fill=\"#58a84c\"/><circle cx=\"145.6\" cy=\"61.5\" r=\"11.5\" fill=\"#58a84c\"/><circle cx=\"157.9\" cy=\"50.9\" r=\"14\" fill=\"#58a84c\"/><circle cx=\"153.4\" cy=\"68.1\" r=\"16.2\" fill=\"#58a84c\"/><circle cx=\"151.3\" cy=\"58.3\" r=\"13.6\" fill=\"#58a84c\"/><circle cx=\"145.4\" cy=\"56.6\" r=\"14.9\" fill=\"#58a84c\"/><circle cx=\"146.1\" cy=\"63.1\" r=\"13.3\" fill=\"#58a84c\"/><circle cx=\"253.6\" cy=\"68.1\" r=\"14.1\" fill=\"#58a84c\"/><circle cx=\"233.9\" cy=\"73.5\" r=\"13.3\" fill=\"#58a84c\"/><circle cx=\"252.2\" cy=\"39.3\" r=\"13.4\" fill=\"#58a84c\"/><circle cx=\"230.3\" cy=\"57.4\" r=\"15.4\" fill=\"#58a84c\"/><circle cx=\"261.3\" cy=\"61.4\" r=\"16.7\" fill=\"#58a84c\"/><circle cx=\"246.8\" cy=\"59.6\" r=\"11.9\" fill=\"#58a84c\"/><circle cx=\"245.6\" cy=\"39.5\" r=\"11.9\" fill=\"#58a84c\"/><circle cx=\"248.6\" cy=\"73.2\" r=\"15.9\" fill=\"#58a84c\"/><circle cx=\"120.2\" cy=\"79\" r=\"11.2\" fill=\"#58a84c\"/><circle cx=\"104.3\" cy=\"84.5\" r=\"11.1\" fill=\"#58a84c\"/><circle cx=\"104.3\" cy=\"90.4\" r=\"9.3\" fill=\"#58a84c\"/><circle cx=\"111\" cy=\"86.8\" r=\"7.8\" fill=\"#58a84c\"/><circle cx=\"114.3\" cy=\"81.9\" r=\"11.2\" fill=\"#58a84c\"/><circle cx=\"108.3\" cy=\"71.1\" r=\"11.4\" fill=\"#58a84c\"/><circle cx=\"104.2\" cy=\"83.1\" r=\"9\" fill=\"#58a84c\"/><circle cx=\"103.7\" cy=\"82.2\" r=\"9\" fill=\"#58a84c\"/><circle cx=\"283.4\" cy=\"82.6\" r=\"10.9\" fill=\"#58a84c\"/><circle cx=\"289.9\" cy=\"81.6\" r=\"10.4\" fill=\"#58a84c\"/><circle cx=\"279.6\" cy=\"80.9\" r=\"8.6\" fill=\"#58a84c\"/><circle cx=\"295.2\" cy=\"91.2\" r=\"10.2\" fill=\"#58a84c\"/><circle cx=\"294.9\" cy=\"72.5\" r=\"7.8\" fill=\"#58a84c\"/><circle cx=\"282.8\" cy=\"77.4\" r=\"9.6\" fill=\"#58a84c\"/><circle cx=\"281.4\" cy=\"82.5\" r=\"10.8\" fill=\"#58a84c\"/><circle cx=\"294.5\" cy=\"88.7\" r=\"9.2\" fill=\"#58a84c\"/><circle cx=\"189.1\" cy=\"30.1\" r=\"11.9\" fill=\"#58a84c\"/><circle cx=\"183\" cy=\"29.9\" r=\"10.8\" fill=\"#58a84c\"/><circle cx=\"189.9\" cy=\"34.2\" r=\"11.4\" fill=\"#58a84c\"/><circle cx=\"180.3\" cy=\"31.2\" r=\"12.3\" fill=\"#58a84c\"/><circle cx=\"175.7\" cy=\"26.6\" r=\"12.6\" fill=\"#58a84c\"/><circle cx=\"177.4\" cy=\"24.1\" r=\"9.4\" fill=\"#58a84c\"/><circle cx=\"180.6\" cy=\"19.8\" r=\"8.7\" fill=\"#58a84c\"/><circle cx=\"165.5\" cy=\"34\" r=\"8.6\" fill=\"#58a84c\"/><circle cx=\"226.3\" cy=\"24.8\" r=\"13.1\" fill=\"#58a84c\"/><circle cx=\"236\" cy=\"28\" r=\"10.4\" fill=\"#58a84c\"/><circle cx=\"236.2\" cy=\"17.5\" r=\"9.3\" fill=\"#58a84c\"/><circle cx=\"219.1\" cy=\"30.7\" r=\"8.9\" fill=\"#58a84c\"/><circle cx=\"226.3\" cy=\"20.9\" r=\"12.1\" fill=\"#58a84c\"/><circle cx=\"210.1\" cy=\"29.6\" r=\"10.4\" fill=\"#58a84c\"/><circle cx=\"226\" cy=\"28.7\" r=\"13.1\" fill=\"#58a84c\"/><circle cx=\"212.5\" cy=\"25\" r=\"8.6\" fill=\"#58a84c\"/><circle cx=\"214.8\" cy=\"58.1\" r=\"19.3\" fill=\"#79c267\"/><circle cx=\"227\" cy=\"53.5\" r=\"16.6\" fill=\"#79c267\"/><circle cx=\"209.4\" cy=\"28.3\" r=\"19.4\" fill=\"#79c267\"/><circle cx=\"199.6\" cy=\"40.4\" r=\"24.8\" fill=\"#79c267\"/><circle cx=\"171.6\" cy=\"40.9\" r=\"20.4\" fill=\"#79c267\"/><circle cx=\"165.8\" cy=\"52.4\" r=\"17.2\" fill=\"#79c267\"/><circle cx=\"183.9\" cy=\"37.2\" r=\"21.9\" fill=\"#79c267\"/><circle cx=\"196.8\" cy=\"44.8\" r=\"19.4\" fill=\"#79c267\"/><circle cx=\"179.6\" cy=\"40.3\" r=\"20.8\" fill=\"#79c267\"/><circle cx=\"159.8\" cy=\"55.8\" r=\"17.3\" fill=\"#79c267\"/><circle cx=\"124\" cy=\"47.5\" r=\"16.3\" fill=\"#79c267\"/><circle cx=\"149.8\" cy=\"76.8\" r=\"11\" fill=\"#79c267\"/><circle cx=\"136.5\" cy=\"42.1\" r=\"14.6\" fill=\"#79c267\"/><circle cx=\"137.5\" cy=\"65.4\" r=\"15.5\" fill=\"#79c267\"/><circle cx=\"139.8\" cy=\"70.3\" r=\"11.7\" fill=\"#79c267\"/><circle cx=\"143.1\" cy=\"49.1\" r=\"15.4\" fill=\"#79c267\"/><circle cx=\"156.9\" cy=\"54.1\" r=\"13\" fill=\"#79c267\"/><circle cx=\"152.9\" cy=\"40.4\" r=\"13.7\" fill=\"#79c267\"/><circle cx=\"255.7\" cy=\"72.9\" r=\"17.5\" fill=\"#79c267\"/><circle cx=\"240.6\" cy=\"54.8\" r=\"15.1\" fill=\"#79c267\"/><circle cx=\"238.2\" cy=\"60.8\" r=\"13.4\" fill=\"#79c267\"/><circle cx=\"249.5\" cy=\"54.4\" r=\"15.9\" fill=\"#79c267\"/><circle cx=\"257.7\" cy=\"69.7\" r=\"17.2\" fill=\"#79c267\"/><circle cx=\"247.9\" cy=\"69\" r=\"18.3\" fill=\"#79c267\"/><circle cx=\"253.2\" cy=\"54.5\" r=\"16.9\" fill=\"#79c267\"/><circle cx=\"267.3\" cy=\"58\" r=\"12.9\" fill=\"#79c267\"/><circle cx=\"240.3\" cy=\"60.5\" r=\"14.7\" fill=\"#79c267\"/><circle cx=\"111.7\" cy=\"78.2\" r=\"7.5\" fill=\"#79c267\"/><circle cx=\"115.5\" cy=\"84.6\" r=\"7.2\" fill=\"#79c267\"/><circle cx=\"100.1\" cy=\"87.9\" r=\"10.7\" fill=\"#79c267\"/><circle cx=\"107.7\" cy=\"72\" r=\"7.9\" fill=\"#79c267\"/><circle cx=\"116.1\" cy=\"85.7\" r=\"9.4\" fill=\"#79c267\"/><circle cx=\"103.5\" cy=\"82.2\" r=\"7.6\" fill=\"#79c267\"/><circle cx=\"105.9\" cy=\"74.3\" r=\"8.9\" fill=\"#79c267\"/><circle cx=\"103.7\" cy=\"79.6\" r=\"11.3\" fill=\"#79c267\"/><circle cx=\"114.1\" cy=\"88.8\" r=\"8.8\" fill=\"#79c267\"/><circle cx=\"277.6\" cy=\"81.9\" r=\"12\" fill=\"#79c267\"/><circle cx=\"271.4\" cy=\"74.7\" r=\"9.4\" fill=\"#79c267\"/><circle cx=\"296.1\" cy=\"76.8\" r=\"11.5\" fill=\"#79c267\"/><circle cx=\"280.2\" cy=\"82.9\" r=\"9.8\" fill=\"#79c267\"/><circle cx=\"277.8\" cy=\"82.5\" r=\"9.6\" fill=\"#79c267\"/><circle cx=\"282.5\" cy=\"76.7\" r=\"12.1\" fill=\"#79c267\"/><circle cx=\"283.9\" cy=\"88.6\" r=\"11.5\" fill=\"#79c267\"/><circle cx=\"287.2\" cy=\"78\" r=\"11.1\" fill=\"#79c267\"/><circle cx=\"279.2\" cy=\"88.9\" r=\"9.2\" fill=\"#79c267\"/><circle cx=\"161.4\" cy=\"28.3\" r=\"8.8\" fill=\"#79c267\"/><circle cx=\"183.5\" cy=\"8.1\" r=\"11.6\" fill=\"#79c267\"/><circle cx=\"185.6\" cy=\"12.8\" r=\"11.7\" fill=\"#79c267\"/><circle cx=\"181.2\" cy=\"8.4\" r=\"10.1\" fill=\"#79c267\"/><circle cx=\"189.6\" cy=\"18.4\" r=\"9.4\" fill=\"#79c267\"/><circle cx=\"173\" cy=\"22.2\" r=\"10.1\" fill=\"#79c267\"/><circle cx=\"178\" cy=\"18.3\" r=\"10.6\" fill=\"#79c267\"/><circle cx=\"168.9\" cy=\"19.7\" r=\"10.4\" fill=\"#79c267\"/><circle cx=\"174.9\" cy=\"21\" r=\"13.5\" fill=\"#79c267\"/><circle cx=\"232.2\" cy=\"14.4\" r=\"9.4\" fill=\"#79c267\"/><circle cx=\"236.2\" cy=\"25.6\" r=\"11.7\" fill=\"#79c267\"/><circle cx=\"234.4\" cy=\"26.2\" r=\"9.8\" fill=\"#79c267\"/><circle cx=\"227.7\" cy=\"32.8\" r=\"8.5\" fill=\"#79c267\"/><circle cx=\"232.2\" cy=\"28\" r=\"9.7\" fill=\"#79c267\"/><circle cx=\"219.5\" cy=\"36.9\" r=\"10.5\" fill=\"#79c267\"/><circle cx=\"222.6\" cy=\"29.7\" r=\"9.6\" fill=\"#79c267\"/><circle cx=\"226.9\" cy=\"35.1\" r=\"10.5\" fill=\"#79c267\"/><circle cx=\"222.1\" cy=\"17.5\" r=\"10\" fill=\"#79c267\"/><circle cx=\"173.5\" cy=\"56.3\" r=\"21.5\" fill=\"#9bd685\"/><circle cx=\"184.5\" cy=\"38\" r=\"20.1\" fill=\"#9bd685\"/><circle cx=\"170.5\" cy=\"35.2\" r=\"20.2\" fill=\"#9bd685\"/><circle cx=\"167.7\" cy=\"43.9\" r=\"17.7\" fill=\"#9bd685\"/><circle cx=\"167.5\" cy=\"42.9\" r=\"18.9\" fill=\"#9bd685\"/><circle cx=\"224.7\" cy=\"37.6\" r=\"25.4\" fill=\"#9bd685\"/><circle cx=\"193.6\" cy=\"37\" r=\"20.6\" fill=\"#9bd685\"/><circle cx=\"200.5\" cy=\"44\" r=\"25.7\" fill=\"#9bd685\"/><circle cx=\"182.3\" cy=\"48.9\" r=\"21.8\" fill=\"#9bd685\"/><circle cx=\"190.5\" cy=\"50.5\" r=\"23\" fill=\"#9bd685\"/><circle cx=\"147.6\" cy=\"50.8\" r=\"12.3\" fill=\"#9bd685\"/><circle cx=\"152.4\" cy=\"53\" r=\"17.5\" fill=\"#9bd685\"/><circle cx=\"133.6\" cy=\"62.2\" r=\"13.7\" fill=\"#9bd685\"/><circle cx=\"155.9\" cy=\"51\" r=\"13.5\" fill=\"#9bd685\"/><circle cx=\"145.8\" cy=\"50.5\" r=\"15.4\" fill=\"#9bd685\"/><circle cx=\"136.4\" cy=\"59.4\" r=\"13.6\" fill=\"#9bd685\"/><circle cx=\"146.1\" cy=\"45.7\" r=\"13.9\" fill=\"#9bd685\"/><circle cx=\"134.2\" cy=\"54.1\" r=\"16.1\" fill=\"#9bd685\"/><circle cx=\"139.3\" cy=\"55.8\" r=\"15.8\" fill=\"#9bd685\"/><circle cx=\"141.2\" cy=\"55.7\" r=\"12.8\" fill=\"#9bd685\"/><circle cx=\"252.6\" cy=\"59.2\" r=\"16.9\" fill=\"#9bd685\"/><circle cx=\"252.6\" cy=\"55.8\" r=\"12.2\" fill=\"#9bd685\"/><circle cx=\"244.3\" cy=\"71.4\" r=\"11.8\" fill=\"#9bd685\"/><circle cx=\"235.3\" cy=\"57.8\" r=\"16.8\" fill=\"#9bd685\"/><circle cx=\"231.6\" cy=\"52.2\" r=\"15.6\" fill=\"#9bd685\"/><circle cx=\"260.8\" cy=\"62.9\" r=\"13.8\" fill=\"#9bd685\"/><circle cx=\"268\" cy=\"43.9\" r=\"18\" fill=\"#9bd685\"/><circle cx=\"265.7\" cy=\"40.6\" r=\"12.2\" fill=\"#9bd685\"/><circle cx=\"236.4\" cy=\"37.5\" r=\"11.9\" fill=\"#9bd685\"/><circle cx=\"258.5\" cy=\"51.4\" r=\"12.7\" fill=\"#9bd685\"/><circle cx=\"101.5\" cy=\"85\" r=\"7.2\" fill=\"#9bd685\"/><circle cx=\"111.4\" cy=\"66.8\" r=\"8.9\" fill=\"#9bd685\"/><circle cx=\"108.7\" cy=\"80\" r=\"9.1\" fill=\"#9bd685\"/><circle cx=\"102.6\" cy=\"79.7\" r=\"8.6\" fill=\"#9bd685\"/><circle cx=\"111.5\" cy=\"82.4\" r=\"11.2\" fill=\"#9bd685\"/><circle cx=\"114.5\" cy=\"68.5\" r=\"10.8\" fill=\"#9bd685\"/><circle cx=\"111.3\" cy=\"70\" r=\"8.5\" fill=\"#9bd685\"/><circle cx=\"113.7\" cy=\"78.7\" r=\"7.5\" fill=\"#9bd685\"/><circle cx=\"117.5\" cy=\"74\" r=\"7.7\" fill=\"#9bd685\"/><circle cx=\"109.3\" cy=\"79.9\" r=\"10.1\" fill=\"#9bd685\"/><circle cx=\"280.2\" cy=\"67.9\" r=\"11.6\" fill=\"#9bd685\"/><circle cx=\"278.3\" cy=\"82\" r=\"9.2\" fill=\"#9bd685\"/><circle cx=\"279.1\" cy=\"68.5\" r=\"11.4\" fill=\"#9bd685\"/><circle cx=\"282.4\" cy=\"85.4\" r=\"12.1\" fill=\"#9bd685\"/><circle cx=\"291.4\" cy=\"77.7\" r=\"11\" fill=\"#9bd685\"/><circle cx=\"264.9\" cy=\"77.4\" r=\"10.8\" fill=\"#9bd685\"/><circle cx=\"268.2\" cy=\"83.2\" r=\"8.8\" fill=\"#9bd685\"/><circle cx=\"282.7\" cy=\"69\" r=\"11.3\" fill=\"#9bd685\"/><circle cx=\"280.8\" cy=\"74.2\" r=\"8\" fill=\"#9bd685\"/><circle cx=\"273.8\" cy=\"86.8\" r=\"12.1\" fill=\"#9bd685\"/><circle cx=\"173.7\" cy=\"16\" r=\"13\" fill=\"#9bd685\"/><circle cx=\"173.8\" cy=\"17.2\" r=\"10.4\" fill=\"#9bd685\"/><circle cx=\"170.8\" cy=\"18\" r=\"8.8\" fill=\"#9bd685\"/><circle cx=\"172.1\" cy=\"12.8\" r=\"9.9\" fill=\"#9bd685\"/><circle cx=\"172.1\" cy=\"18.5\" r=\"11\" fill=\"#9bd685\"/><circle cx=\"176.4\" cy=\"7\" r=\"9\" fill=\"#9bd685\"/><circle cx=\"176.1\" cy=\"20.6\" r=\"12.1\" fill=\"#9bd685\"/><circle cx=\"183.3\" cy=\"27.7\" r=\"11.8\" fill=\"#9bd685\"/><circle cx=\"167.6\" cy=\"17.4\" r=\"8.6\" fill=\"#9bd685\"/><circle cx=\"161.9\" cy=\"17.2\" r=\"10.4\" fill=\"#9bd685\"/><circle cx=\"220.2\" cy=\"14.3\" r=\"13.5\" fill=\"#9bd685\"/><circle cx=\"219.6\" cy=\"7.5\" r=\"11.8\" fill=\"#9bd685\"/><circle cx=\"229.4\" cy=\"27.2\" r=\"10.9\" fill=\"#9bd685\"/><circle cx=\"222.6\" cy=\"16.5\" r=\"12.3\" fill=\"#9bd685\"/><circle cx=\"225.1\" cy=\"19.9\" r=\"13.3\" fill=\"#9bd685\"/><circle cx=\"219.9\" cy=\"32.7\" r=\"10\" fill=\"#9bd685\"/><circle cx=\"215.2\" cy=\"21.3\" r=\"12.8\" fill=\"#9bd685\"/><circle cx=\"221.7\" cy=\"19.4\" r=\"13.3\" fill=\"#9bd685\"/><circle cx=\"219.7\" cy=\"28.5\" r=\"11.7\" fill=\"#9bd685\"/><circle cx=\"220.2\" cy=\"20.5\" r=\"10.2\" fill=\"#9bd685\"/></g><path transform=\"translate(247.3 69.3) rotate(270.5)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(214.2 32.3) rotate(142.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(190.8 53.8) rotate(87.2)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(197.1 52.5) rotate(248.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(181.5 86.6) rotate(18.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(127.1 70.2) rotate(36)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(149 28.7) rotate(43)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(168.3 61) rotate(140.9)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(231.5 4.5) rotate(37.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(272.3 66.1) rotate(266.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(154.2 27.5) rotate(208.2)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(223.4 82.9) rotate(162.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(213.2 39.4) rotate(174.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(126.5 39.6) rotate(227.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(154.9 70) rotate(115.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(159.3 23.9) rotate(234.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(259.1 54.7) rotate(264.5)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(241 100) rotate(355.6)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(211 104.2) rotate(301.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(177.3 97.9) rotate(255.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(132.3 52) rotate(113.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(105.3 50.2) rotate(206.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(253.9 91.5) rotate(351.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(242.6 7.3) rotate(94.2)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(178.9 49.1) rotate(267.9)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(148.9 9.3) rotate(264.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(161.3 78.2) rotate(347.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(141.2 59.5) rotate(48.3)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(285.1 48.3) rotate(168)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(132.6 73.4) rotate(197.3)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(111.1 46.8) rotate(2.2)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(228.5 54) rotate(237.2)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(225.7 78.7) rotate(58.5)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(150.1 97.7) rotate(67.6)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(178.2 18.2) rotate(354.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(212.3 41.2) rotate(335.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(186.7 77.5) rotate(138.6)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(286.6 72.9) rotate(71)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(166.4 84.3) rotate(188.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(153.4 40.5) rotate(51.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(178.5 4) rotate(22.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(124.9 66.1) rotate(278.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(204 75) rotate(151.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(259.2 31.7) rotate(265.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(209.7 59.3) rotate(179.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(132.8 48.7) rotate(67.3)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(115.8 37.9) rotate(291.9)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(227.9 102.9) rotate(249.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(267 57.8) rotate(359)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(233.6 82.6) rotate(226.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(220.1 54.9) rotate(231.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(206.1 68.2) rotate(336.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(165 53) rotate(231)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(147.5 79.8) rotate(288.6)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(284.7 50.6) rotate(36)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(243.9 8.3) rotate(332)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(182.6 84.3) rotate(343.6)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(181 70.4) rotate(114.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><path transform=\"translate(138.3 45.1) rotate(314.3)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(251.7 26.7) rotate(65.8)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(241.5 94.7) rotate(9.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(191.7 74.8) rotate(263.4)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(287.1 70.7) rotate(40.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(289.1 33.3) rotate(57.6)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(265.4 70.3) rotate(205.1)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(232.3 41.4) rotate(32.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(197.6 75.5) rotate(261.3)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(275.5 50.7) rotate(158.3)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(220 4.8) rotate(61.5)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#4f9d44\"/><path transform=\"translate(150 48.3) rotate(228.7)\" d=\"M0 0Q4.6 -3.1 0 -7Q-4.5 -3.1 0 0Z\" fill=\"#a9de93\"/><circle cx=\"160\" cy=\"70\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"158\" cy=\"68\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M160 63q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"200\" cy=\"42\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"198\" cy=\"40\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M200 35q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"240\" cy=\"64\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"238\" cy=\"62\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M240 57q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"126\" cy=\"86\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"124\" cy=\"84\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M126 79q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"276\" cy=\"84\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"274\" cy=\"82\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M276 77q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"182\" cy=\"86\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"180\" cy=\"84\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M182 79q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"222\" cy=\"92\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"220\" cy=\"90\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M222 85q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"150\" cy=\"50\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"148\" cy=\"48\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M150 43q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"250\" cy=\"40\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"248\" cy=\"38\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M250 33q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><circle cx=\"204\" cy=\"70\" r=\"7\" fill=\"#f4a73a\"/><circle cx=\"202\" cy=\"68\" r=\"2.4\" fill=\"#ffe3a3\"/><path d=\"M204 63q2-5 5-5\" stroke=\"#4a8a3a\" stroke-width=\"1.5\" fill=\"none\"/><g transform=\"translate(128 98)\"><ellipse rx=\"12\" ry=\"5\" fill=\"#8a6a3a\"/><ellipse cx=\"-3\" cy=\"-4\" rx=\"4\" ry=\"5\" fill=\"#9bd0ee\"/><ellipse cx=\"4\" cy=\"-4\" rx=\"4\" ry=\"5\" fill=\"#9bd0ee\"/></g><path transform=\"translate(300 110) scale(0.9)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#46566e\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(330 96) scale(0.7)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#46566e\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><g transform=\"translate(262 146)\"><ellipse rx=\"9\" ry=\"6\" fill=\"#b86a2e\"/><circle cx=\"-9\" cy=\"-4\" r=\"5\" fill=\"#b86a2e\"/><path d=\"M8 0q16-8 8-24-6 12-12 12z\" fill=\"#c87a3a\"/><circle cx=\"-11\" cy=\"-5\" r=\"1.2\" fill=\"#222\"/></g><g transform=\"translate(46 48)\"><circle r=\"24\" fill=\"#fffaf0\" stroke=\"#d6a32a\" stroke-width=\"3\"/><circle r=\"19\" fill=\"none\" stroke=\"#e8d7a8\" stroke-width=\"1\"/><path d=\"M0-17L5 0 0 17-5 0z\" fill=\"#c4553f\"/><path d=\"M-17 0L0-5 17 0 0 5z\" fill=\"#2a5f9f\"/><circle r=\"3\" fill=\"#d6a32a\"/><text x=\"0\" y=\"-20\" font-size=\"6.5\" text-anchor=\"middle\" fill=\"#8a6a2a\" font-family=\"Georgia,serif\">N</text><text x=\"20\" y=\"3\" font-size=\"6.5\" text-anchor=\"middle\" fill=\"#8a6a2a\" font-family=\"Georgia,serif\">L</text><text x=\"0\" y=\"26\" font-size=\"6.5\" text-anchor=\"middle\" fill=\"#8a6a2a\" font-family=\"Georgia,serif\">S</text><text x=\"-20\" y=\"3\" font-size=\"6.5\" text-anchor=\"middle\" fill=\"#8a6a2a\" font-family=\"Georgia,serif\">O</text></g><g transform=\"translate(36 176)\"><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"2.1\" fill=\"#ffd966\"/></g><g transform=\"translate(70 182)\"><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#f6a6c1\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#f6a6c1\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#f6a6c1\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#f6a6c1\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#f6a6c1\" transform=\"rotate(288)\"/><circle r=\"2.1\" fill=\"#ffd966\"/></g><path d=\"M167.1 152q0 -4.9 1.1 -8.1\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M332.6 152q-0.5 -4.2 -1.8 -7.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M142.7 152q1 -7.6 0.8 -12.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M52.1 152q1.1 -4.1 -2.1 -6.9\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M292.8 152q-1.7 -5.4 -1.3 -9\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M199.1 152q-0.1 -6.2 -1.4 -10.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M84.2 152q-0.4 -6.4 2.4 -10.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M193.4 152q0.9 -5.1 -1.3 -8.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M389 152q-1.8 -7.5 0.1 -12.4\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M57.6 152q-2 -5.1 -2.7 -8.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M5.7 152q-0.4 -6.9 -1.8 -11.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M248.6 152q-1.4 -7.1 -0.1 -11.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M394.5 152q1.2 -7.8 -1 -13.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M93.6 152q1.1 -7.8 -2.7 -13\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M157 152q-1 -3.8 -1.4 -6.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M353.4 152q0.9 -8.3 -1.4 -13.8\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M362.9 152q-1.1 -6.4 -0.3 -10.6\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M293.1 152q0.2 -4.5 -2.8 -7.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M311.5 152q-1.1 -5.2 1.5 -8.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M245.6 152q-0.4 -4.6 1 -7.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M19.9 152q-1.1 -7.8 -2.2 -13\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M80.9 152q0.6 -6.9 -1.3 -11.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M294.2 152q-0.1 -5.1 -0.2 -8.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M271.1 152q-1.2 -6 1.2 -10\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M74.9 152q-1.5 -6.7 -1.5 -11.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M171.9 152q0.9 -7.8 -1.5 -12.9\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M236.9 152q0 -6.6 -2.3 -10.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M355.9 152q2 -6.8 3 -11.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M269.8 152q1.2 -4.4 -0.6 -7.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M354.2 152q-1.3 -7.5 0.7 -12.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M291.7 152q-1.3 -8 3 -13.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M128 152q-1.1 -7 -2.1 -11.7\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M3.7 152q0.4 -6.6 2.3 -11\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M395.5 152q1.8 -6.9 0.8 -11.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M106.1 152q0.1 -5.7 -1.1 -9.6\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M210.1 152q0.3 -5.3 -2.5 -8.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M87 152q1.3 -6 -2.3 -10\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M229.3 152q-0.5 -5 1.7 -8.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M99.2 152q1.7 -8.4 -2 -14\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M30.3 152q1.1 -7.4 0.3 -12.3\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M111.2 152q1.8 -8.1 -1.3 -13.4\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M58.1 152q-2 -6.2 -1.4 -10.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M382.2 152q1.8 -8.3 -2.3 -13.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M246.8 152q1.6 -8.3 1.6 -13.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M47.4 152q0.2 -4.8 1.5 -8\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M152.6 152q-0.7 -6.3 0.3 -10.5\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M80 152q1.5 -4.3 1.8 -7.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M315.1 152q-0.7 -7.6 -2.7 -12.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M197.7 152q0.1 -7.6 -1.8 -12.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M115.4 152q0.3 -3.8 0.6 -6.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M313 152q0.6 -3.9 2.5 -6.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M81.1 152q1.3 -7.6 -3 -12.7\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M132 152q1.8 -5.9 2.7 -9.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M334.1 152q0 -4.3 2.9 -7.2\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M100.3 152q-1.2 -6.8 -1.7 -11.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M108.1 152q-1.1 -8.3 2.6 -13.8\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M221.3 152q-0.3 -5.2 -1.5 -8.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M376.1 152q2 -7.3 0.3 -12.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M246.7 152q0.8 -5.8 -2.7 -9.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M285 152q0.4 -3.7 -1.5 -6.1\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M242.1 152q-0.5 -7.5 0.9 -12.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M294.7 152q0.5 -7.6 -2.8 -12.6\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M153.2 152q1.2 -6.8 0.5 -11.3\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M323.2 152q0.6 -5.5 -2.4 -9.1\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M319.4 152q0.7 -5.2 -1.3 -8.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M202.2 152q-1 -7.8 -3 -13\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M312.8 152q1.6 -5.8 -0.5 -9.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M309 152q-1.9 -5.2 1.2 -8.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M358.5 152q-0.9 -6.4 2.7 -10.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M371 152q1 -3.7 2.4 -6.1\" stroke=\"#3f8a3d\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><g transform=\"translate(30 150)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"1.9\" fill=\"#ffd966\"/></g><g transform=\"translate(366 150)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#f6a6c1\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#f6a6c1\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#f6a6c1\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#f6a6c1\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.3\" ry=\"3.4\" fill=\"#f6a6c1\" transform=\"rotate(288)\"/><circle r=\"1.9\" fill=\"#ffd966\"/></g><g transform=\"translate(330 152)\"><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.6\" rx=\"2\" ry=\"3\" fill=\"#ffb347\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#fff\"/></g><rect width=\"400\" height=\"260\" filter=\"url(#a4p)\" opacity=\".22\" style=\"mix-blend-mode:multiply\"/><rect width=\"400\" height=\"260\" fill=\"url(#a4v)\"/></g></svg>", "<svg viewBox=\"0 0 400 260\" role=\"img\" aria-label=\"Uma família caminha de costas por uma estrada florida rumo a uma igreja na colina, sob uma cruz de luz\"><defs><filter id=\"a5w\" x=\"-4%\" y=\"-4%\" width=\"108%\" height=\"108%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".03\" numOctaves=\"2\" seed=\"4\" result=\"n\"/><feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"3\"/></filter><filter id=\"a5p\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"3\" seed=\"9\"/><feColorMatrix values=\"0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .55 0\"/></filter><filter id=\"a5b\"><feGaussianBlur stdDeviation=\"5\"/></filter><radialGradient id=\"a5v\" cx=\".5\" cy=\".5\" r=\".75\"><stop offset=\".6\" stop-color=\"#3a2410\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#3a2410\" stop-opacity=\".28\"/></radialGradient><linearGradient id=\"a5s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5f93d4\"/><stop offset=\".4\" stop-color=\"#a8cdf0\"/><stop offset=\".75\" stop-color=\"#ffe2a2\"/><stop offset=\"1\" stop-color=\"#ffc479\"/></linearGradient><radialGradient id=\"a5g\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#fffbe0\"/><stop offset=\".35\" stop-color=\"#ffeaa0\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#ffd27a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"a5p\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f7e2ae\"/><stop offset=\"1\" stop-color=\"#d9b06c\"/></linearGradient><linearGradient id=\"a5h\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9ed08b\"/><stop offset=\"1\" stop-color=\"#5ea05a\"/></linearGradient><clipPath id=\"a5c\"><rect width=\"400\" height=\"260\" rx=\"22\"/></clipPath></defs><g clip-path=\"url(#a5c)\"><rect width=\"400\" height=\"260\" fill=\"url(#a5s)\"/><circle cx=\"200\" cy=\"112\" r=\"150\" fill=\"url(#a5g)\"/><path d=\"M200 112L-113.5 10.5L-93.5 10.5Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L-88.5 -45.6L-68.5 -45.6Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L-53.3 -95.8L-33.3 -95.8Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L-9.2 -138.4L10.8 -138.4Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L42.2 -171.8L62.2 -171.8Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L99.1 -194.8L119.1 -194.8Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L159.3 -206.5L179.3 -206.5Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L220.7 -206.5L240.7 -206.5Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L280.9 -194.8L300.9 -194.8Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L337.8 -171.8L357.8 -171.8Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L389.2 -138.4L409.2 -138.4Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L433.3 -95.8L453.3 -95.8Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L468.5 -45.6L488.5 -45.6Z\" fill=\"#fffbe0\" opacity=\".17\"/><path d=\"M200 112L493.5 10.5L513.5 10.5Z\" fill=\"#fffbe0\" opacity=\".17\"/><g opacity=\".95\"><rect x=\"196\" y=\"48\" width=\"8\" height=\"64\" rx=\"3\" fill=\"#fffef0\"/><rect x=\"178\" y=\"66\" width=\"44\" height=\"8\" rx=\"3\" fill=\"#fffef0\"/><rect x=\"196\" y=\"48\" width=\"8\" height=\"64\" rx=\"3\" fill=\"none\" stroke=\"#ffe08a\" stroke-width=\"2\" opacity=\".8\"/></g><circle cx=\"200\" cy=\"70\" r=\"42\" fill=\"url(#a5g)\" opacity=\".8\"/><g transform=\"translate(70 60) scale(0.9)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f3bf93\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#ffe9cf\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#ffe9cf\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#ffe9cf\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#ffe9cf\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#ffe9cf\"/></g><g transform=\"translate(334 76) scale(0.8)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f3bf93\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#ffe9cf\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#ffe9cf\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#ffe9cf\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#ffe9cf\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#ffe9cf\"/></g><g transform=\"translate(330 30) scale(0.5)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f6d9b8\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g transform=\"translate(48 22) scale(0.5)\"><ellipse cx=\"0\" cy=\"9\" rx=\"48\" ry=\"9\" fill=\"#f6d9b8\" opacity=\".85\"/><circle cx=\"-24\" cy=\"2\" r=\"14\" fill=\"#fff\"/><circle cx=\"-6\" cy=\"-7\" r=\"19\" fill=\"#fff\"/><circle cx=\"16\" cy=\"-3\" r=\"16\" fill=\"#fff\"/><circle cx=\"34\" cy=\"4\" r=\"11\" fill=\"#fff\"/><ellipse cx=\"0\" cy=\"7\" rx=\"46\" ry=\"8\" fill=\"#fff\"/></g><g fill=\"#fff\" opacity=\".9\"><circle cx=\"40\" cy=\"90\" r=\"1.6\"/><circle cx=\"360\" cy=\"44\" r=\"1.6\"/><circle cx=\"90\" cy=\"28\" r=\"1.6\"/><circle cx=\"310\" cy=\"100\" r=\"1.6\"/><circle cx=\"150\" cy=\"18\" r=\"1.6\"/><circle cx=\"250\" cy=\"22\" r=\"1.6\"/></g><g filter=\"url(#a5w)\"><path d=\"M0 142 Q25 136.4 50 143.6 Q75 129.2 100 147.5 Q125 135.5 150 144.6 Q175 135.1 200 144.1 Q225 131.4 250 147.2 Q275 125.7 300 142.2 Q325 127.1 350 142.4 Q375 134.9 400 142.4 Q425 131.6 450 142.1 V260 H0Z\" fill=\"#a8c47e\"/><path d=\"M0 147 Q25 136.4 50 143.6 Q75 129.2 100 147.5 Q125 135.5 150 144.6 Q175 135.1 200 144.1 Q225 131.4 250 147.2 Q275 125.7 300 142.2 Q325 127.1 350 142.4 Q375 134.9 400 142.4 Q425 131.6 450 142.1 V260 H0Z\" fill=\"#c7bb7a\" opacity=\".5\"/></g><path d=\"M120 150Q200 112 280 150Z\" fill=\"#8db87a\"/><g transform=\"translate(200 120)\"><rect x=\"-22\" y=\"0\" width=\"44\" height=\"26\" fill=\"#f6e7c8\"/><rect x=\"-26\" y=\"-2\" width=\"52\" height=\"4\" fill=\"#e0c88e\"/><path d=\"M-24 0L0-16 24 0Z\" fill=\"#b9553d\"/><rect x=\"-6\" y=\"-34\" width=\"12\" height=\"34\" fill=\"#f6e7c8\"/><path d=\"M-8-34L0-48 8-34Z\" fill=\"#b9553d\"/><rect x=\"-1.2\" y=\"-60\" width=\"2.4\" height=\"14\" fill=\"#d6a32a\"/><rect x=\"-4.5\" y=\"-56\" width=\"9\" height=\"2.4\" fill=\"#d6a32a\"/><path d=\"M-3-10a3 4 0 016 0v10h-6z\" fill=\"#7a4a26\"/><rect x=\"-16\" y=\"8\" width=\"6\" height=\"10\" rx=\"3\" fill=\"#ffd966\"/><rect x=\"10\" y=\"8\" width=\"6\" height=\"10\" rx=\"3\" fill=\"#ffd966\"/></g><path d=\"M0 156Q200 132 400 156V260H0Z\" fill=\"url(#a5h)\"/><path d=\"M196 142Q190 150 188 158Q150 178 120 196Q60 226 0 238L0 260H330Q300 236 248 212Q216 192 212 158Q208 150 204 142Z\" fill=\"url(#a5p)\"/><path d=\"M200 144Q196 156 194 164Q160 184 128 202Q80 228 30 244\" stroke=\"#fff4cf\" stroke-width=\"2\" fill=\"none\" opacity=\".6\" stroke-dasharray=\"6 7\"/><path d=\"M204 146Q210 160 212 168Q236 190 262 208Q300 232 340 246\" stroke=\"#c89a58\" stroke-width=\"2\" fill=\"none\" opacity=\".5\"/><ellipse cx=\"183.4\" cy=\"233\" rx=\"3.8\" ry=\"1.9\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"198.2\" cy=\"239.1\" rx=\"4\" ry=\"2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"210.4\" cy=\"180\" rx=\"2\" ry=\"1\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"180.2\" cy=\"226.3\" rx=\"3.6\" ry=\"1.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"197.9\" cy=\"180.6\" rx=\"2.1\" ry=\"1.1\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"200.2\" cy=\"238.9\" rx=\"4\" ry=\"2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"208.2\" cy=\"237.9\" rx=\"4\" ry=\"1.9\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"186\" cy=\"211.2\" rx=\"3.1\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"210.9\" cy=\"206.5\" rx=\"2.9\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"203.2\" cy=\"187.9\" rx=\"2.3\" ry=\"1.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"225.4\" cy=\"252.4\" rx=\"4.4\" ry=\"2.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"224.8\" cy=\"208.5\" rx=\"3\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"204.3\" cy=\"204.1\" rx=\"2.8\" ry=\"1.4\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"192.1\" cy=\"191.3\" rx=\"2.4\" ry=\"1.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"210.4\" cy=\"187.7\" rx=\"2.3\" ry=\"1.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"222.4\" cy=\"213.1\" rx=\"3.1\" ry=\"1.6\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"225.8\" cy=\"212\" rx=\"3.1\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"206.4\" cy=\"206.8\" rx=\"2.9\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"196\" cy=\"228.7\" rx=\"3.7\" ry=\"1.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"230.1\" cy=\"251.6\" rx=\"4.4\" ry=\"2.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"181.7\" cy=\"237.7\" rx=\"4\" ry=\"1.9\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"174.5\" cy=\"236.8\" rx=\"3.9\" ry=\"1.9\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"203\" cy=\"166.9\" rx=\"1.6\" ry=\"0.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"244.8\" cy=\"251.6\" rx=\"4.4\" ry=\"2.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"189.9\" cy=\"211.9\" rx=\"3.1\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"182.1\" cy=\"244.6\" rx=\"4.2\" ry=\"2.1\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"203.9\" cy=\"164.1\" rx=\"1.5\" ry=\"0.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"220.5\" cy=\"213.9\" rx=\"3.2\" ry=\"1.6\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"207.7\" cy=\"169.4\" rx=\"1.7\" ry=\"0.9\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"179\" cy=\"243.4\" rx=\"4.1\" ry=\"2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"206.4\" cy=\"211.1\" rx=\"3.1\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"191.8\" cy=\"223\" rx=\"3.5\" ry=\"1.7\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"199.7\" cy=\"166.9\" rx=\"1.6\" ry=\"0.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"191.5\" cy=\"230.3\" rx=\"3.7\" ry=\"1.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"202.2\" cy=\"206.5\" rx=\"2.9\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"229.4\" cy=\"253.9\" rx=\"4.5\" ry=\"2.2\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"208.9\" cy=\"206\" rx=\"2.9\" ry=\"1.5\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"178.4\" cy=\"227.2\" rx=\"3.6\" ry=\"1.8\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"206.7\" cy=\"180.4\" rx=\"2\" ry=\"1.1\" fill=\"#b78d54\" opacity=\".5\"/><ellipse cx=\"218.7\" cy=\"238.2\" rx=\"4\" ry=\"2\" fill=\"#b78d54\" opacity=\".5\"/><path d=\"M215.5 170q1.7 -4.4 0.4 -7.3\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M142.7 170q0.4 -4.7 -2.6 -7.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M27.6 170q0 -8.8 -2.3 -14.6\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M312.6 170q-0.7 -7.6 -0.4 -12.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M171.8 170q0.2 -4.9 -3 -8.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M331.4 170q1.5 -6.2 -0.1 -10.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M144.7 170q-0.8 -8 -1.2 -13.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M145.1 170q2 -8.1 -1.2 -13.4\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M69.7 170q1.6 -4.9 -2.3 -8.2\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M118.5 170q-0.9 -8.3 -2.2 -13.8\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M201.7 170q1.7 -8.9 -1.5 -14.8\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M159.8 170q-1 -5.3 -1.2 -8.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M97.3 170q1.8 -6.6 1.7 -11\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M162.6 170q1.4 -8.2 -1.3 -13.7\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M358 170q1.1 -5.3 -1.9 -8.9\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M129.8 170q0 -7.8 -1.4 -13\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M226.5 170q1.6 -7.7 0.7 -12.8\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M345.3 170q-0.6 -6.2 1.9 -10.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M200.1 170q-2 -8.9 -1.8 -14.9\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M254 170q1.6 -8.8 -1.4 -14.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M351.5 170q-0.4 -6 2.8 -9.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M363.5 170q-1.7 -7 -2.8 -11.7\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M82.7 170q1 -4.8 2.3 -8\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M183.8 170q0.4 -6.2 -0.5 -10.4\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M193.4 170q-1.8 -8 2.6 -13.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M52.2 170q-0.7 -9.1 -0.8 -15.2\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M159.6 170q1.1 -7.8 -2.5 -13\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M111.4 170q-0.3 -9.1 2.4 -15.2\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M252.6 170q1.5 -8 2.6 -13.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M245.3 170q2 -6.2 -1.2 -10.3\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M104.4 170q-2 -4 0.3 -6.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M181.9 170q-0.5 -8.4 -0.8 -14\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M164.2 170q0.6 -6.2 -1.9 -10.3\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M65.4 170q-0.3 -5.3 -0.4 -8.9\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M64.8 170q1.6 -8.7 1.7 -14.6\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M215.4 170q0.2 -7 0.4 -11.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M338 170q-1.9 -6 -0.7 -10\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M386.6 170q-0.9 -7.3 1.8 -12.2\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M80.8 170q-0.7 -7.4 2.9 -12.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M205.7 170q-0.2 -5 -1.4 -8.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M156.8 170q0 -6 -1 -10.1\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M106.7 170q-0.2 -5 0.8 -8.3\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M159.9 170q-1.8 -6.7 -2.4 -11.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M70.4 170q-0.9 -6.1 -1.1 -10.2\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M388.3 170q-1.5 -7.3 -0.1 -12.1\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M252.8 170q0.5 -4.3 -1.9 -7.1\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M14.5 170q1 -6.7 1.7 -11.2\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M357.5 170q0.2 -8.1 -2.1 -13.4\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M295.8 170q-0.6 -5.8 -2.8 -9.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M182.9 170q1.7 -8.7 2.3 -14.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M257.2 170q-0.7 -4.1 1.8 -6.9\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M84.5 170q-0.6 -5.5 1.1 -9.2\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M33.4 170q-1.9 -7.4 0.3 -12.4\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M114.4 170q0.1 -8.4 2.6 -14\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M197.4 170q1.6 -6 0.8 -10\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M17.7 170q-0.3 -6.1 2.2 -10.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M65.9 170q-0.4 -9.2 0.4 -15.3\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M203.1 170q2 -4 -2 -6.7\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M130.5 170q0 -6.9 2.2 -11.6\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M5.1 170q-1.5 -4.2 -2.5 -6.9\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M311.8 170q-1 -8 -1.1 -13.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M167.5 170q0.5 -6.9 1.5 -11.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M148.9 170q-1.2 -4.1 -2.7 -6.8\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M220.7 170q-1.4 -4.5 -1.1 -7.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M179 170q1.8 -4.5 2.5 -7.5\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M16 170q0.3 -5.5 1 -9.2\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M156.5 170q0.6 -5.9 -2.3 -9.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M389.5 170q0.8 -4 -2.6 -6.6\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M302 170q-0.1 -4.8 -0.8 -7.9\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M29 170q1.8 -5.3 -0.7 -8.8\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M281.1 170q-1 -5.1 -2.4 -8.5\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M363.2 170q1.8 -7.5 0.1 -12.6\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M201.2 170q1.2 -7.3 -0.1 -12.1\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M208.5 170q0.1 -8.7 -1 -14.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M93.3 170q-1.6 -5.2 -2.9 -8.6\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M140.8 170q-1.3 -8.5 -0.8 -14.2\" stroke=\"#4e9a47\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M300.2 170q1.8 -5.3 -2.6 -8.8\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M64.3 170q1.5 -6.8 0 -11.3\" stroke=\"#97cf74\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M287.7 170q0 -9.2 -0.9 -15.4\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M145.3 170q-0.2 -4.3 -0.3 -7.2\" stroke=\"#78bf63\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><g transform=\"translate(154 198.6)\"><ellipse cx=\"0\" cy=\"-3.3\" rx=\"1.8\" ry=\"2.8\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.3\" rx=\"1.8\" ry=\"2.8\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.3\" rx=\"1.8\" ry=\"2.8\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.3\" rx=\"1.8\" ry=\"2.8\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.3\" rx=\"1.8\" ry=\"2.8\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.6\" fill=\"#ffd966\"/></g><path d=\"M154 198.6v8.9\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(267.1 209.3)\"><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.2\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.2\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.2\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.2\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.2\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M267.1 209.3v10.1\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(141.6 200.6)\"><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.8\" fill=\"#ffd966\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.8\" fill=\"#ffd966\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.8\" fill=\"#ffd966\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.8\" fill=\"#ffd966\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.8\" fill=\"#ffd966\" transform=\"rotate(288)\"/><circle r=\"1.6\" fill=\"#ffd966\"/></g><path d=\"M141.6 200.6v9.1\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(165.4 183.1)\"><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.5\" ry=\"2.2\" fill=\"#a98be0\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.5\" ry=\"2.2\" fill=\"#a98be0\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.5\" ry=\"2.2\" fill=\"#a98be0\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.5\" ry=\"2.2\" fill=\"#a98be0\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.5\" ry=\"2.2\" fill=\"#a98be0\" transform=\"rotate(288)\"/><circle r=\"1.2\" fill=\"#ffd966\"/></g><path d=\"M165.4 183.1v7.1\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(54.8 242.5)\"><ellipse cx=\"0\" cy=\"-5.3\" rx=\"2.9\" ry=\"4.4\" fill=\"#ff9a56\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5.3\" rx=\"2.9\" ry=\"4.4\" fill=\"#ff9a56\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5.3\" rx=\"2.9\" ry=\"4.4\" fill=\"#ff9a56\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5.3\" rx=\"2.9\" ry=\"4.4\" fill=\"#ff9a56\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5.3\" rx=\"2.9\" ry=\"4.4\" fill=\"#ff9a56\" transform=\"rotate(288)\"/><circle r=\"2.5\" fill=\"#ffd966\"/></g><path d=\"M54.8 242.5v14\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(135.5 237.3)\"><ellipse cx=\"0\" cy=\"-5\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"2.3\" fill=\"#ffd966\"/></g><path d=\"M135.5 237.3v13.4\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(107.1 208.8)\"><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.1\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.1\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.1\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.1\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.8\" rx=\"2.1\" ry=\"3.1\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M107.1 208.8v10.1\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(132.5 241.4)\"><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#ffd966\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#ffd966\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#ffd966\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#ffd966\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#ffd966\" transform=\"rotate(288)\"/><circle r=\"2.4\" fill=\"#ffd966\"/></g><path d=\"M132.5 241.4v13.9\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(252.5 185.7)\"><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.5\" ry=\"2.3\" fill=\"#a98be0\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.5\" ry=\"2.3\" fill=\"#a98be0\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.5\" ry=\"2.3\" fill=\"#a98be0\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.5\" ry=\"2.3\" fill=\"#a98be0\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.5\" ry=\"2.3\" fill=\"#a98be0\" transform=\"rotate(288)\"/><circle r=\"1.3\" fill=\"#ffd966\"/></g><path d=\"M252.5 185.7v7.4\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(323.1 245.2)\"><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#ff9a56\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#ff9a56\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#ff9a56\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#ff9a56\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#ff9a56\" transform=\"rotate(288)\"/><circle r=\"2.5\" fill=\"#ffd966\"/></g><path d=\"M323.1 245.2v14.3\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(267.1 212)\"><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.3\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M267.1 212v10.4\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(79.2 231.1)\"><ellipse cx=\"0\" cy=\"-4.8\" rx=\"2.6\" ry=\"4\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4.8\" rx=\"2.6\" ry=\"4\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4.8\" rx=\"2.6\" ry=\"4\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4.8\" rx=\"2.6\" ry=\"4\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4.8\" rx=\"2.6\" ry=\"4\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"2.2\" fill=\"#ffd966\"/></g><path d=\"M79.2 231.1v12.7\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(254.2 213.7)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4\" rx=\"2.2\" ry=\"3.3\" fill=\"#ffd966\" transform=\"rotate(288)\"/><circle r=\"1.9\" fill=\"#ffd966\"/></g><path d=\"M254.2 213.7v10.6\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(168.5 179.9)\"><ellipse cx=\"0\" cy=\"-2.5\" rx=\"1.4\" ry=\"2.1\" fill=\"#a98be0\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-2.5\" rx=\"1.4\" ry=\"2.1\" fill=\"#a98be0\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-2.5\" rx=\"1.4\" ry=\"2.1\" fill=\"#a98be0\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-2.5\" rx=\"1.4\" ry=\"2.1\" fill=\"#a98be0\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-2.5\" rx=\"1.4\" ry=\"2.1\" fill=\"#a98be0\" transform=\"rotate(288)\"/><circle r=\"1.2\" fill=\"#ffd966\"/></g><path d=\"M168.5 179.9v6.7\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(145.3 191.6)\"><ellipse cx=\"0\" cy=\"-3\" rx=\"1.7\" ry=\"2.5\" fill=\"#ff9a56\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3\" rx=\"1.7\" ry=\"2.5\" fill=\"#ff9a56\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3\" rx=\"1.7\" ry=\"2.5\" fill=\"#ff9a56\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3\" rx=\"1.7\" ry=\"2.5\" fill=\"#ff9a56\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3\" rx=\"1.7\" ry=\"2.5\" fill=\"#ff9a56\" transform=\"rotate(288)\"/><circle r=\"1.4\" fill=\"#ffd966\"/></g><path d=\"M145.3 191.6v8.1\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(314.4 238.7)\"><ellipse cx=\"0\" cy=\"-5.1\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5.1\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5.1\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5.1\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5.1\" rx=\"2.8\" ry=\"4.2\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"2.4\" fill=\"#ffd966\"/></g><path d=\"M314.4 238.7v13.6\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(149 187.4)\"><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.6\" ry=\"2.4\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.6\" ry=\"2.4\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.6\" ry=\"2.4\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.6\" ry=\"2.4\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-2.8\" rx=\"1.6\" ry=\"2.4\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"1.3\" fill=\"#ffd966\"/></g><path d=\"M149 187.4v7.6\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(280.9 225.8)\"><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#ffd966\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#ffd966\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#ffd966\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#ffd966\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-4.5\" rx=\"2.5\" ry=\"3.8\" fill=\"#ffd966\" transform=\"rotate(288)\"/><circle r=\"2.1\" fill=\"#ffd966\"/></g><path d=\"M280.9 225.8v12.1\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(280.8 240.4)\"><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#a98be0\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#a98be0\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#a98be0\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#a98be0\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5.2\" rx=\"2.9\" ry=\"4.3\" fill=\"#a98be0\" transform=\"rotate(288)\"/><circle r=\"2.4\" fill=\"#ffd966\"/></g><path d=\"M280.8 240.4v13.8\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(247.4 181.8)\"><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.4\" ry=\"2.2\" fill=\"#ff9a56\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.4\" ry=\"2.2\" fill=\"#ff9a56\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.4\" ry=\"2.2\" fill=\"#ff9a56\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.4\" ry=\"2.2\" fill=\"#ff9a56\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-2.6\" rx=\"1.4\" ry=\"2.2\" fill=\"#ff9a56\" transform=\"rotate(288)\"/><circle r=\"1.2\" fill=\"#ffd966\"/></g><path d=\"M247.4 181.8v6.9\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(253.8 211.6)\"><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.2\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.2\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.2\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.2\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.9\" rx=\"2.2\" ry=\"3.2\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.8\" fill=\"#ffd966\"/></g><path d=\"M253.8 211.6v10.4\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(317.2 245.9)\"><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#fff\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#fff\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#fff\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#fff\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-5.4\" rx=\"3\" ry=\"4.5\" fill=\"#fff\" transform=\"rotate(288)\"/><circle r=\"2.5\" fill=\"#ffd966\"/></g><path d=\"M317.2 245.9v14.4\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(127.5 208)\"><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ffd966\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ffd966\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ffd966\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ffd966\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ffd966\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#ffd966\"/></g><path d=\"M127.5 208v10\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(131 201)\"><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.9\" fill=\"#a98be0\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.9\" fill=\"#a98be0\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.9\" fill=\"#a98be0\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.9\" fill=\"#a98be0\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.4\" rx=\"1.9\" ry=\"2.9\" fill=\"#a98be0\" transform=\"rotate(288)\"/><circle r=\"1.6\" fill=\"#ffd966\"/></g><path d=\"M131 201v9.2\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(132.1 207.3)\"><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ff9a56\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ff9a56\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ff9a56\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ff9a56\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-3.7\" rx=\"2.1\" ry=\"3.1\" fill=\"#ff9a56\" transform=\"rotate(288)\"/><circle r=\"1.7\" fill=\"#ffd966\"/></g><path d=\"M132.1 207.3v9.9\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g transform=\"translate(257.1 188)\"><ellipse cx=\"0\" cy=\"-2.9\" rx=\"1.6\" ry=\"2.4\" fill=\"#f06a8a\" transform=\"rotate(0)\"/><ellipse cx=\"0\" cy=\"-2.9\" rx=\"1.6\" ry=\"2.4\" fill=\"#f06a8a\" transform=\"rotate(72)\"/><ellipse cx=\"0\" cy=\"-2.9\" rx=\"1.6\" ry=\"2.4\" fill=\"#f06a8a\" transform=\"rotate(144)\"/><ellipse cx=\"0\" cy=\"-2.9\" rx=\"1.6\" ry=\"2.4\" fill=\"#f06a8a\" transform=\"rotate(216)\"/><ellipse cx=\"0\" cy=\"-2.9\" rx=\"1.6\" ry=\"2.4\" fill=\"#f06a8a\" transform=\"rotate(288)\"/><circle r=\"1.3\" fill=\"#ffd966\"/></g><path d=\"M257.1 188v7.6\" stroke=\"#4e9a47\" stroke-width=\"1.4\"/><g filter=\"url(#a5w)\"><g transform=\"translate(158 246) scale(1.1)\"><path d=\"M-14 0Q-13-38 0-42 13-38 14 0Z\" fill=\"#3d6ea8\"/><rect x=\"-3\" y=\"-50\" width=\"6\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-58\" r=\"11\" fill=\"#f1c9a2\"/><path d=\"M-12-58Q-13-72 0-72 13-72 12-58 8-62 0-62-8-62-12-58Z\" fill=\"#4a2f1f\"/></g><g transform=\"translate(238 246) scale(1.06)\"><path d=\"M-15 0Q-13-40 0-44 13-40 15 0Z\" fill=\"#c8587a\"/><rect x=\"-3\" y=\"-50\" width=\"6\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-58\" r=\"11\" fill=\"#f1c9a2\"/><path d=\"M-12-58Q-13-72 0-72 13-72 12-58 8-62 0-62-8-62-12-58Z\" fill=\"#7a4a2b\"/><path d=\"M-12-58Q-14-44-8-40M12-58Q14-44 8-40\" stroke=\"#7a4a2b\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(198 248) scale(0.7)\"><path d=\"M-14 0Q-13-38 0-42 13-38 14 0Z\" fill=\"#e9a23c\"/><rect x=\"-3\" y=\"-50\" width=\"6\" height=\"8\" rx=\"3\" fill=\"#f1c9a2\"/><circle cx=\"0\" cy=\"-58\" r=\"11\" fill=\"#f1c9a2\"/><path d=\"M-12-58Q-13-72 0-72 13-72 12-58 8-62 0-62-8-62-12-58Z\" fill=\"#8a5a2a\"/></g><path d=\"M172 222L188 232M224 224L210 232\" stroke=\"#f1c9a2\" stroke-width=\"4.5\" stroke-linecap=\"round\"/></g><ellipse cx=\"198\" cy=\"252\" rx=\"64\" ry=\"5\" fill=\"#5a3a1a\" opacity=\".2\"/><path transform=\"translate(70 120) scale(0.9)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#5b4f6a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(96 132) scale(0.7)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#5b4f6a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path transform=\"translate(310 122) scale(0.8)\" d=\"M0 0q5-6 10 0 5-6 10 0\" fill=\"none\" stroke=\"#5b4f6a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><rect width=\"400\" height=\"260\" filter=\"url(#a5p)\" opacity=\".22\" style=\"mix-blend-mode:multiply\"/><rect width=\"400\" height=\"260\" fill=\"url(#a5v)\"/></g></svg>"];
const INTRO_SLIDES = [
  { t: 'Bem-vindo(a) a bordo', x: 'O Compasso é uma barca dentro da barca de Pedro: a Igreja, movida pelo Espírito Santo, rumo à santidade.' },
  { t: 'Cada filho é único', x: 'Educação personalizada é educar cada criança do jeito dela: o temperamento, a idade e os desafios de agora.' },
  { t: 'Vocês são os primeiros educadores', x: 'Pai e mãe educam juntos, pelo exemplo e pelo hábito. A casa é uma pequena Igreja, e a graça completa o que a natureza começa.' },
  { t: 'Raízes na fé, frutos na vida', x: 'A Fé é a raiz, o Vínculo é o tronco, e Corpo e ritmo e Caráter são os galhos. Cada passo pequeno, repetido com amor, dá fruto.' },
  { t: 'O destino é a santidade', x: 'Formar santos: ajudar cada filho a caminhar com a Igreja até Jesus, que é o Caminho. E vocês caminham junto.' }
];
function introHtml() {
  const i = welcomeIntro;
  if (i === 'pergunta') return `<div class="card intro"><div class="intro-art">${ILUS[0]}</div><h2>Você já conhece a educação personalizada?</h2>
    <div class="intro-btns"><button class="big" data-act="wintro" data-v="sim">Já conheço</button><button class="ghost" data-act="wintro" data-v="nao">Quero conhecer</button></div><p style="text-align:center;margin:12px 0 0"><button class="link" data-act="wmode" data-m="jauso">Já tenho uma família para entrar</button></p></div>`;
  const n = INTRO_SLIDES.length;
  return `<div class="card intro ini"><div class="intro-wrap"><button class="intro-arrow l" data-act="wgo" data-d="-1" aria-label="Anterior">‹</button><button class="intro-arrow r" data-act="wgo" data-d="1" aria-label="Próximo">›</button>
    <div class="intro-track" tabindex="0" aria-label="Apresentação">${INTRO_SLIDES.map((k, j) => `<section class="intro-slide"><div class="intro-art">${ILUS[j]}</div><h2>${esc(k.t)}</h2><p>${esc(k.x)}</p></section>`).join('')}</div></div>
    <div class="intro-dots" role="group" aria-label="Slides">${INTRO_SLIDES.map((_, j) => `<button class="${j === 0 ? 'on' : ''}" data-act="wgo" data-i="${j}" aria-label="Slide ${j + 1}"></button>`).join('')}</div>
    <div class="intro-cta"><button class="big" data-act="wintro" data-v="sim">Começar meu cadastro</button></div>
    <p class="intro-skip" style="text-align:center;margin:10px 0 0"><button class="link" data-act="wintro" data-v="sim">Pular</button></p></div>`;
}
routes.boasvindas = () => emConvite() ? convitePagina() : (welcomeMode === 'novo' && welcomeIntro !== 'form') ? `<main><div class="intro-top">${LOGO(34)}<b>Compasso</b></div>${introHtml()}</main>` : `<main>
  <div class="hero"><div><h1>Compasso</h1><p>Um caminho de educação personalizada para cada filho e para você, do nascimento à primeira infância, sempre rumo ao que importa.</p></div>${LOGO(92, 'logo')}</div>
  <div class="seg" role="group" aria-label="Como você quer começar">
    <button type="button" class="${welcomeMode === 'novo' ? 'on' : ''}" data-act="wmode" data-m="novo" aria-pressed="${welcomeMode === 'novo'}">Estou começando</button>
    <button type="button" class="${welcomeMode === 'jauso' ? 'on' : ''}" data-act="wmode" data-m="jauso" aria-pressed="${welcomeMode === 'jauso'}">Entrar numa família</button></div>
  ${welcomeMode === 'novo' && welcomeIntro !== 'form' ? introHtml() : welcomeMode === 'novo' ? `<div class="card"><h2>Prazer em conhecer você</h2>
  
  <form data-form="me">
    <label for="nome">Como podemos chamar você?</label><input id="nome" name="nome" required autocomplete="given-name" placeholder="Seu nome" value="${esc(welcomeSrv.nome || '')}">
    <label>Você é</label>
    <div class="chips">${['Mãe', 'Pai', 'Avó ou avô', 'Outro responsável'].map((p, i) => `<label class="chip"><input type="radio" name="papel" value="${p}" ${i === 0 ? 'checked' : ''}><span>${p}</span></label>`).join('')}</div>
    ${S.sync?.token ? '<div class="note ok">Você vai entrar na família que o convidou.</div>' : `<label>Onde guardar a família?</label>
    <div class="chips"><label class="chip"><input type="radio" name="onde" value="local" checked><span>Só neste aparelho</span></label><label class="chip"><input type="radio" name="onde" value="servidor"><span>No servidor Compasso (sincroniza com o outro responsável)</span></label></div>
    <details class="fold" style="margin-top:8px"><summary>Modo avançado</summary><div class="in"><label for="wsrv">Endereço de outro servidor <small class="mute">(deixe em branco para usar o servidor do Compasso)</small></label><input id="wsrv" name="srv" inputmode="url" placeholder="https://meu-servidor.exemplo"></div></details>`}
    <p></p><button type="submit" class="big">Começar</button>
  </form></div>
  <ol class="steps" style="margin:24px 4px"><li><b>Cadastre seu filho</b> ou filha, até na gestação.</li><li><b>Receba um plano</b> pequeno e feito para a idade e o jeito de vocês.</li><li><b>Pratique e avalie</b> a cada semana; o plano cresce com vocês.</li></ol>`
  : `${entradaCard()}
  <details class="fold" open><summary>📁 Tenho uma cópia de segurança</summary><div class="in">
    
    <label for="bk">Escolher o arquivo</label><input id="bk" type="file" accept=".json,application/json,text/plain">
    <label for="bkt">Ou colar o conteúdo da cópia</label><textarea id="bkt" placeholder='{"v":1,"me":{...}}'></textarea>
    <p></p><button class="ghost" data-act="restorepaste">Restaurar cópia colada</button></div></details>
  <details class="fold" ${welcomeSrv.url || welcomeSrv.tutores || welcomeSrv.detected ? 'open' : ''}><summary>🏠 Entrar pelo servidor da família</summary><div class="in">
    ${welcomeSrv.convite ? '<div class="note ok"><b>Entrada permitida.</b> O endereço e a palavra da família já estão preenchidos. Toque em “Buscar no servidor”.</div>' : ''}
    <p class="mute">Se vocês rodam o servidor do Compasso em casa, traga tudo de lá.</p>
    <label for="wu">Endereço do servidor <small class="mute">(deixe em branco para usar o servidor do Compasso)</small></label><input id="wu" inputmode="url" placeholder="http://192.168.0.10:1112" value="${esc(welcomeSrv.url || (/^https?:/.test(location.protocol) && welcomeSrv.detected ? location.origin : ''))}">
    <label for="wt">Palavra da família que você já tem <small class="mute">(criada pelo app quando a família foi criada)</small></label><input id="wt" autocomplete="off" autocapitalize="none" value="${esc(welcomeSrv.token || '')}">
    <p></p><button class="ghost" data-act="welcomesrv">Buscar no servidor</button>
    ${welcomeSrv.tutores ? (welcomeSrv.tutores.length ? `<p style="margin-top:16px"><b>Quem é você?</b></p><div class="row">${welcomeSrv.tutores.map(t => `<button data-act="welcomeas" data-id="${esc(t.id)}">${esc(t.nome)} <small style="color:inherit;opacity:.8">(${esc(t.papel || '')})</small></button>`).join('')}<button class="ghost" data-act="welcomenew">Sou um novo responsável</button></div>` : '<div class="note">O servidor respondeu, mas ainda não há caminhos com essa palavra da família.</div>') : ''}</div></details>
  <div class="note">Recebeu um arquivo <b>.compasso</b> do outro responsável? Primeiro crie seu perfil em “Estou começando”; depois, em Família › Enviar ou receber por arquivo, abra o arquivo.</div>`}
</main>`;
let srvInfo = null;
let welcomeSrv = { url: '', token: '', tutores: null, rows: null, detected: false };

/* --- Início --- */
routes.inicio = () => {
  const c = child();
  if (!c) return layout(`<p class="greet">${greeting()}, ${esc(S.me.nome)}</p>
    <div class="hero"><div><h1>Vamos montar o caminho de vocês</h1><p>Cadastre seu filho ou filha, mesmo que ainda esteja na gestação. Leva um minuto.</p></div>${LOGO(92, 'logo')}</div>
    <a class="btn big" href="#crianca">Cadastrar meu filho ou filha</a>
    <p style="text-align:center"><a href="#familia">Ou entrar numa família que já existe</a></p>
    ${!S.me.temp ? `<div class="card"><h3>Enquanto isso, conheça seu temperamento</h3><p class="mute">Leva 2 minutos e deixa as orientações mais pessoais.</p><a class="btn ghost" href="#temp-eu">Fazer o questionário</a></div>` : ''}`, 'inicio');
  const st = stageOf(c), ct = childTemp(c), pl = currentPlan(c);
  const total = pl.metas.reduce((a, m) => a + m.acoes.length, 0);
  const today = localDate();
  const feitosHoje = pl.metas.reduce((a, m) => a + m.acoes.filter(x => x.feito.includes(today)).length, 0);
  const pct = total ? Math.round(feitosHoje / total * 100) : 0;
  const dias = weekDays(pl), nDias = dias.filter(d => d.on).length;
  const pend = [];
  if (!S.me.temp) pend.push(['#temp-eu', 'Descubra seu temperamento', 'Leva 2 minutos e deixa as metas para você mais pessoais.']);
  if (!ct && st.id !== 'gest') pend.push(['#temp-crianca', `Observe o jeito de ${esc(c.nome)}`, 'Questionário rápido para dicas feitas sob medida.']);
  else if (ct && monthsSince(ct.data) >= 6) pend.push(['#temp-crianca', 'Reavalie o temperamento', 'Já se passaram 6 meses; a criança muda e se revela.']);
  if (!c.desafios?.length) pend.push(['#caminho', 'Escolham os projetos desta fase', 'Veja o que é sugerido para ' + esc(c.nome) + ' nos quatro pilares.']);
  if (c.sono && !c.sono.ativo && !c.sono.planejado) pend.push(['#sono', `Escolham quando começar: ${SONO_METODOS[c.sono.metodo].nome.toLowerCase()}`, 'Marcar a data no calendário dá tempo de preparar a base antes.']);
  { const m4 = c.nascimento ? ageMonths(c.nascimento) : -1; if (!c.sono && m4 >= 0 && m4 < 48) pend.push(['#sono', `Escolha como ajudar ${esc(c.nome)} a dormir`, 'Responda algumas perguntas e o Compasso indica o método de sono que combina com vocês.']); }
  if (!S.familia.missao || !(S.familia.virtudes || []).length) pend.push(['#projeto', 'Montem o projeto educativo da família', 'Missão e virtudes que vocês escolhem. O plano semanal passa a seguir isso.']);
  else if (S.familia.atualizado && monthsSince(S.familia.atualizado.slice(0, 10)) >= 6) pend.push(['#projeto', 'Revisem o projeto educativo', 'Já faz 6 meses. Conversem: o que mudou?']);
  const others = Object.entries(c.tutores || {}).filter(([id]) => id !== S.me.id);
  if (!others.length) pend.push(['#equipe', 'Convide quem educa com você', 'Traga o outro responsável para o caminho de ' + esc(c.nome) + '.']);
  else if (!Object.keys(c.divisao || {}).length && !cuidadosDe(c, 'combinado').length) pend.push(['#equipe', 'Combinem a educação em equipe', 'Quem faz o quê e os combinados do casal.']);
  const msg = pct >= 100 ? ['Dia cumprido. Que alegria!', 'Descanse: vocês estão no caminho.'] : pct > 0 ? ['Ótimo começo!', 'Falta pouco para fechar o dia.'] : nDias ? ['Um novo dia, um novo passo.', 'Comece por uma ação pequena.'] : ['Vamos começar com um passo pequeno?', 'Uma ação já faz diferença.'];
  const today2 = localDate();
  const ORD_META = { desafio: 0, sono: 1, preparo: 1, virtude: 2, encargo: 3, eu: 4 };
  const ordenadas = [...pl.metas].sort((a, b) => (ORD_META[a.tipo] ?? 9) - (ORD_META[b.tipo] ?? 9));
  const prim = ordenadas.slice(0, 3), resto = ordenadas.slice(3), firstOpen = prim.findIndex(m => m.acoes.some(a => !a.feito.includes(today2)));
  const nResto = resto.reduce((a, m) => a + m.acoes.length, 0);
  const ativoSono = c.sono?.ativo, prepSono = sonoPreparo(c), logHoje = (c.sonoLog || []).some(x => x.data === today2);
  const proximos = Object.entries(c.projetos || {}).filter(([, r]) => r.estado === 'planejado' && r.inicio && diasAte(r.inicio) > 0).map(([id, r]) => ({ id, r, d: diasAte(r.inicio) }));
  if (prepSono) proximos.push({ id: 'sono', d: diasAte(c.sono.planejado) });
  proximos.sort((a, b) => a.d - b.d);
  let projCard = '';
  if (ativoSono) projCard = sonoTrilhaHtml(c, true) + `<p class="more"><a href="#sono">Abrir o método de sono ›</a></p>`;
  else if (proximos[0]?.id === 'sono') projCard = sonoTrilhaHtml(c, true) + `<p class="more"><a href="#sono">Ver a preparação ›</a></p>`;
  else if (proximos[0]) {
    const P = PROJETOS.find(x => x.id === proximos[0].id), r = c.projetos[P.id], tot = Math.max(1, diasEntre(r.agendadoEm || today2, r.inicio)), fe = Math.min(100, Math.max(0, Math.round(diasEntre(r.agendadoEm || today2, today2) / tot * 100)));
    projCard = `<a class="card projc" href="#proj-${P.id}"><div class="row sb"><b>${P.e} ${esc(P.nome)}</b><span class="mute">Faltam ${proximos[0].d} ${proximos[0].d === 1 ? 'dia' : 'dias'} ›</span></div><div class="pbar" aria-label="${fe}% do caminho até o início"><i style="width:${fe}%"></i></div><small class="mute">Preparação até ${esc(dcurto(r.inicio))}</small></a>`;
  } else {
    const foco = projetosDe(c).filter(x => x.estado === 'ativo' && !x.p.habito).sort((a, b) => b.score - a.score)[0];
    if (foco) projCard = `<a class="card projc" href="${projHref(foco.p)}"><div class="row sb"><b>${foco.p.e} ${esc(foco.p.nome)}</b><span class="mute">Em andamento ›</span></div><small class="mute">Virtude: ${esc(foco.p.virtude)}</small></a>`;
  }
  const quick = (ativoSono || prepSono) && !logHoje ? noiteCard(c) : '';
  const slim = pend.length ? `<div class="list-rows slim">${rowLink(pend[0][0], '✨', pend[0][1], pend[0][2])}</div>` : '';
  const maisN = Math.max(0, pend.length - 1) + (resto.length ? 1 : 0);
  return layout(`
    <p class="greet">${greeting()}, ${esc(S.me.nome)}</p>
        <div class="card hoje"><div class="row" style="gap:14px"><span class="avatar big" style="background:${corDe(c)}">${esc(inicial(c.nome))}</span><div style="flex:1;min-width:0"><b style="font-size:20px;font-family:Literata,Georgia,serif">${esc(c.nome)}</b><br><small class="mute">${esc(ageLabel(c))} · ${esc(st.curto)}${ct ? ' · ' + esc(tempName(ct)) : ''}</small></div>
      <div class="ring" style="--p:${pct}" role="img" aria-label="${feitosHoje} de ${total} ações de hoje"><b>${feitosHoje}/${total}</b></div></div>
      <div class="days" aria-label="${nDias} dia${nDias === 1 ? '' : 's'} com ação nesta semana">${dias.map(d => `<i class="${d.on ? 'on' : ''} ${d.today ? 'today' : ''}">${d.l}</i>`).join('')}</div>
      ${cuidadosDe(c, 'cuidado').length ? `<p class="mute" style="margin:8px 0 0;font-size:15px"><a href="#equipe" style="color:inherit">⚠️ ${cuidadosDe(c, 'cuidado').length} ${cuidadosDe(c, 'cuidado').length === 1 ? 'cuidado especial' : 'cuidados especiais'}</a></p>` : ''}</div>
    ${gospelCard()}
    <h2 class="sec">Para hoje</h2>
    ${prim.map((m, i) => metaFold(pl, m, i === firstOpen)).join('')}
    ${projCard}${quick}${slim}
    ${maisN ? `<details class="fold" data-k="inicio-mais" ${openState['inicio-mais'] ? 'open' : ''}><summary>Mais <span class="pill">${maisN}</span></summary><div class="in">
      ${resto.length ? `<p class="mute" style="margin:0 0 8px;font-size:15px">Mais da semana · ${nResto} ${nResto === 1 ? 'ação' : 'ações'}</p>${resto.map(m => metaFold(pl, m, false)).join('')}` : ''}
      ${pend.length > 1 ? `<div class="list-rows" style="margin-top:10px">${pend.slice(1).map(([h, t, d]) => rowLink(h, '✨', t, d)).join('')}</div>` : ''}
    </div></details>` : ''}
    <p style="text-align:center;margin-top:16px"><a href="#plano">Plano da semana</a> · <a href="#caminho">O caminho de ${esc(c.nome)}</a> · <a href="#trilhas">Trilhas</a></p>`, 'inicio');
};
const openState = {};
function guiaDe(m) {
  if (m.tipo === 'sono' && m.titulo.startsWith('Preparação')) { const c = child(), pr = c && sonoPreparo(c); if (pr) return { pr: 'unidade', passos: [SONO_METODOS[c.sono.metodo].resumo, ...pr.a], porque: 'chegar à data escolhida com a base pronta torna o método bem mais leve para todos.' }; }
  if (m.tipo === 'sono') { const c = child(), M = SONO_METODOS[c?.sono?.metodo], sp = c && sonoPassoAtual(c); if (M && sp) return { pr: 'unidade', passos: [M.resumo, ...sp.a, 'Se a noite for difícil: ' + M.ajustar], porque: 'o sono, a alimentação e a rotina educam a pessoa inteira.' }; }
  if (m.tipo === 'desafio') return GUIAS.desafio[m.desafio];
  if (m.tipo === 'virtude') return GUIAS.virtude[m.titulo.replace('Virtude da semana: ', '')] || GUIAS.virtude._;
  return GUIAS[m.tipo];
}
function howTo(m) {
  const g = guiaDe(m); if (!g) return m.dica ? `<div class="note">${esc(m.dica)}</div>` : '';
  const p = PRINCIPIOS.find(x => x.id === g.pr), k = 'how-' + m.id;
  return `<details class="how" data-k="${k}" ${openState[k] ? 'open' : ''}><summary>Como fazer</summary><ol class="steps">${g.passos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="mute" style="font-size:15px"><b>${esc(p?.nome || '')}:</b> ${esc(g.porque)}</p>${m.dica ? `<div class="note">${esc(m.dica)}</div>` : ''}<a href="#trilha-${m.modulo}" style="font-size:15px">Ler a trilha ›</a></details>`;
}
function metaFold(pl, m, defOpen) {
  const k = 'meta-' + m.id, today = localDate(), n = m.acoes.filter(a => a.feito.includes(today)).length, tot = m.acoes.length, done = n === tot;
  const open = openState[k] ?? defOpen;
  return `<details class="fold meta" data-k="${k}" ${open ? 'open' : ''}><summary><span>${esc(m.titulo)}</span><span class="pill ${done ? 'ok' : ''}">${done ? '✓ ' : ''}${n}/${tot}</span></summary><div class="in">${m.acoes.map(a => checkItem(pl, m, a)).join('')}${howTo(m)}</div></details>`;
}
const monthsSince = d => (new Date() - parseLocal(d)) / (30.44 * 864e5);
function weekDays(pl) {
  const L = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'], start = parseLocal(pl.semana), today = localDate();
  return L.map((l, i) => { const d = new Date(start); d.setDate(d.getDate() + i); const k = localDate(d); return { l, today: k === today, on: pl.metas.some(m => m.acoes.some(a => a.feito.includes(k))) || !!S.evangelho?.[k]?.lido }; });
}
function checkItem(pl, m, a) {
  const today = localDate(), on = a.feito.includes(today);
  return `<label class="check ${on ? 'done' : ''}"><input type="checkbox" data-act="toggle" data-plan="${esc(pl.key)}" data-meta="${m.id}" data-acao="${a.id}" ${on ? 'checked' : ''}><span><span class="t">${esc(a.t)}</span> <small>${a.feito.length}/7 dias</small></span></label>`;
}

/* --- Criança (cadastro/edição) --- */
const PALETAS = {
  azul: { nome: 'Azul', l: '#1d4f91', d: '#86ade3', sl: '#eef3fa', sd: '#1c2840' },
  rosa: { nome: 'Rosa', l: '#b03a6b', d: '#f09ac0', sl: '#fbeef4', sd: '#33202b' },
  verde: { nome: 'Verde', l: '#2f7a55', d: '#7fd0a5', sl: '#e9f5ee', sd: '#17302a' },
  laranja: { nome: 'Laranja', l: '#b4561a', d: '#f2a26b', sl: '#fcf0e6', sd: '#33261a' },
  roxo: { nome: 'Roxo', l: '#6a45a8', d: '#b8a0ea', sl: '#f1ecfa', sd: '#251f3a' },
  turquesa: { nome: 'Turquesa', l: '#12787f', d: '#69cdd3', sl: '#e5f4f5', sd: '#14302f' },
  vermelho: { nome: 'Vermelho', l: '#a5322a', d: '#f0958b', sl: '#fbeceb', sd: '#34201e' }
};
function applyPalette() {
  const c = child(), p = PALETAS[c?.cor] || PALETAS.azul, st = document.documentElement.style;
  st.setProperty('--blue', `light-dark(${p.l},${p.d})`);
  st.setProperty('--soft', `light-dark(${p.sl},${p.sd})`);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', p.l);
}
routes.crianca = (arg) => {
  const novo = arg === 'nova' || !child();
  const c = novo ? { nome: '', nascimento: '', sexo: '', notas: '', desafios: [], perfil: {}, cor: 'azul' } : child();
  const temRetrato = c.perfil?.singularidade || c.perfil?.autonomia || c.perfil?.abertura || c.notas;
  return layout(`<h1>${novo ? 'Vamos conhecer seu filho ou filha' : 'Sobre ' + esc(c.nome)}</h1>
  
  <form data-form="child" data-id="${novo ? '' : esc(c.id)}">
    <div class="card"><h3>1. Quem é</h3>
      <label for="cn">Nome</label><input id="cn" name="nome" required value="${esc(c.nome)}">
      <label for="cb">Data de nascimento <small class="mute">(ou data prevista do parto)</small></label><input id="cb" name="nascimento" type="date" required value="${esc(c.nascimento)}">
      <label for="cs">Sexo</label><select id="cs" name="sexo"><option value="">Prefiro não informar</option><option value="m" ${c.sexo === 'm' ? 'selected' : ''}>Menino</option><option value="f" ${c.sexo === 'f' ? 'selected' : ''}>Menina</option></select>
      <label>Cor de ${novo ? 'identificação' : esc(c.nome)}</label><p class="hint">O Compasso usa esta cor em todas as telas, para você ver de relance com quem está trabalhando.</p>
      <div class="chips">${Object.entries(PALETAS).map(([k, p]) => `<label class="chip"><input type="radio" name="cor" value="${k}" ${(c.cor || 'azul') === k ? 'checked' : ''}><span><i style="width:14px;height:14px;border-radius:50%;background:${p.l};display:inline-block"></i>${p.nome}</span></label>`).join('')}</div></div>
    <div class="card"><h3>2. O que está pesando agora?</h3>
      <p class="hint">Marque até onde quiser. O plano semanal começa pelo primeiro marcado.</p>
      <div class="chips">${DESAFIOS.map(d => `<label class="chip"><input type="checkbox" name="desafios" value="${d.id}" ${c.desafios?.includes(d.id) ? 'checked' : ''}><span>${esc(d.nome)}</span></label>`).join('')}</div></div>
    <details class="fold" ${temRetrato && !novo ? 'open' : ''}><summary>3. Retrato do seu filho <small class="mute">· opcional</small></summary><div class="in">
      
      <label for="p1">O que o(a) torna único(a)?</label><p class="hint">Gostos, talentos, jeito de ser</p><textarea id="p1" name="singularidade">${esc(c.perfil?.singularidade)}</textarea>
      <label for="p2">O que já faz sozinho(a)?</label><textarea id="p2" name="autonomia">${esc(c.perfil?.autonomia)}</textarea>
      <label for="p3">Como se relaciona com os outros e com Deus?</label><textarea id="p3" name="abertura">${esc(c.perfil?.abertura)}</textarea>
      <label for="p4">Saúde, sono, alimentação: algo importante a lembrar</label><textarea id="p4" name="notas">${esc(c.notas)}</textarea></div></details>
    <p></p><div class="row"><button type="submit" class="big">${novo ? 'Criar o caminho' : 'Salvar'}</button>${novo ? '' : `<a class="btn ghost" href="#temp-crianca">Temperamento</a>`}</div>
  </form>
  ${novo ? '' : `<details class="fold" style="margin-top:28px"><summary>Remover ${esc(c.nome)}</summary><div class="in"><p class="mute">Apaga a criança, os planos, o diário e os marcos dela só neste aparelho.</p><button class="danger" data-act="delchild" data-id="${esc(c.id)}">Remover</button></div></details>`}`, 'mais');
};

/* --- Trilhas --- */
routes.trilhas = () => {
  const c = child(), st = c ? stageOf(c) : STAGES[1];
  const dest = ['sono', 'frustracao', 'rotina', 'virtudes'].map(id => MODULOS.find(m => m.id === id)).filter(Boolean);
  const outros = MODULOS.filter(m => !dest.includes(m));
  return layout(`<h1>Trilhas</h1>
  <h2 class="sec" style="margin-top:6px">Comece por aqui</h2>
  <div class="grid">${dest.map(m => tile(`#trilha-${m.id}`, emo(m.id), esc(m.nome), esc(m.desc))).join('')}</div>
  <h2 class="sec">Conhecer melhor</h2>
  <div class="list-rows">${rowLink('#marcos', '📏', 'Marcos do desenvolvimento', 'O que observar em cada idade')}${rowLink('#temp-crianca', '🧒', 'Temperamento da criança', 'Observar, entender e educar o jeito de ser')}${rowLink('#temp-eu', '🪞', 'Seu temperamento', 'Forças, riscos e a virtude a cultivar')}${rowLink('#fundamentos', '📖', 'Fundamentos', 'Os princípios da educação personalizada e católica')}</div>
  <h2 class="sec">Mais trilhas</h2>
  <div class="list-rows">${outros.map(m => rowLink(`#trilha-${m.id}`, emo(m.id), esc(m.nome), esc(m.desc))).join('')}</div>`, 'trilhas');
};
let viewStage = null;
routes.trilha = (id) => {
  const m = MODULOS.find(x => x.id === id); if (!m) return routes.trilhas();
  const c = child(), real = c ? stageOf(c) : STAGES[1];
  const st = STAGES.find(s => s.id === viewStage) || real;
  const k = contentFor(m, st.id), ct = childTemp(c), mt = S.me.temp;
  const sonoTopo = m.id === 'sono' && c && c.nascimento && ageMonths(c.nascimento) >= 0 ? (c.sono ? `<a class="next" href="#sono"><span class="kick">${c.sono.ativo ? 'Método em andamento' : 'Método escolhido'}</span><b>${esc(SONO_METODOS[c.sono.metodo].nome)}</b><span class="d">${c.sono.ativo ? 'Veja o passo desta semana e anote as noites.' : 'Toque para começar ou trocar de método.'}</span><span class="go">Abrir ›</span></a>` : `<a class="next" href="#sono"><span class="kick">Novo</span><b>Qual método de sono combina com vocês?</b><span class="d">Perguntas rápidas e uma indicação feita para ${esc(c.nome)}.</span><span class="go">Descobrir ›</span></a>`) : '';
  return layout(`<p><a href="#trilhas">‹ Trilhas</a></p><h1>${esc(m.nome)}</h1>${sonoTopo}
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
  const body = M.area.map(([area, items]) => `<h3>${esc(area)}</h3>${items.map((it, i) => { const k = ['rn', 'b1'].includes(st.id) ? `${st.id}|${area}|${i}` : `${st.id}|${area}|${it}`; const on = mk[k]?.v; n++; if (on) ok++; return `<label class="check ${on ? 'done' : ''}"><input type="checkbox" data-act="marco" data-k="${esc(k)}" ${on ? 'checked' : ''}><span>${esc(it)}${on && mk[k].data ? ` <small>· ${fmtDate(mk[k].data)}</small>` : ''}</span></label>`; }).join('')}`).join('');
  return layout(`<p><a href="#trilhas">‹ Trilhas</a></p><h1>Marcos do desenvolvimento</h1>
  <div class="tabs">${STAGES.filter(s => MARCOS[s.id]).map(s => `<button class="${s.id === st.id ? 'on' : ''}" data-act="stage" data-stage="${s.id}" data-mod="marcos">${esc(s.curto)}${s.id === real.id ? ' ●' : ''}</button>`).join('')}</div>
  <div class="card"><div class="row" style="justify-content:space-between"><b>${esc(M.ate)}</b><span class="pill">${ok} de ${n}</span></div><div class="bar"><i style="width:${n ? ok / n * 100 : 0}%;background:var(--gold)"></i></div>
  ${body}</div>
  <div class="card"><h3>Converse com o pediatra se notar</h3><ul class="list">${ALERTAS.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <p class="mute"><small>Baseado nos marcos do CDC (2022) e na Caderneta da Criança do Ministério da Saúde. Não é diagnóstico.</small></p></div>`, 'trilhas');
};

/* --- Temperamento --- */
let quizAns = [], quizI = 0;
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
    out += `<div class="note">O temperamento é o ponto de partida, não um rótulo. Ninguém é "puro"; a graça e a educação constroem o caráter sobre ele.</div><div class="row"><button data-act="tempimg" data-who="${who}">📷 Compartilhar como imagem</button><button class="ghost" data-act="quizstart" data-who="${who}">Refazer o questionário</button></div>`;
  } else {
    if (!quizAns.length) quizAns = new Array(quiz.length).fill(null);
    const n = quiz.length, answered = quizAns.filter(x => x !== null).length; if (quizI >= n) quizI = n - 1;
    const q = quiz[quizI];
    out += (answered === 0 ? intro : '') + `<div class="card"><div class="qprog"><span>Pergunta ${quizI + 1} de ${n}</span><span>${answered} respondida${answered === 1 ? '' : 's'}</span></div>
      <div class="stepdots">${quiz.map((_, i) => `<i class="${quizAns[i] !== null ? 'on' : ''}"></i>`).join('')}</div>
      <p class="q">${esc(q.t)}</p><div class="opts" role="group">${ESCALA.map((e, v) => `<button type="button" class="${quizAns[quizI] === v ? 'on' : ''}" data-act="ans" data-i="${quizI}" data-v="${v}" aria-pressed="${quizAns[quizI] === v}">${e}</button>`).join('')}</div>
      <div class="row sb" style="margin-top:20px">${quizI > 0 ? '<button class="ghost" data-act="quizprev">‹ Voltar</button>' : '<span></span>'}${quizI === n - 1 && quizAns[quizI] !== null ? `<button data-act="quizdone" data-who="${who}">Ver resultado</button>` : quizAns[quizI] !== null ? '<button class="ghost" data-act="quiznext">Próxima ›</button>' : ''}</div></div>`;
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
  const dias = weekDays(pl), nDias = dias.filter(d => d.on).length;
  const fimSemana = [0, 6].includes(new Date().getDay());
  const avaliada = av && Object.keys(av.notas || {}).length;
  return layout(`<h1>Plano da semana</h1>
  <div class="card" style="margin-top:0"><p class="msg">${nDias ? `${nDias} dia${nDias === 1 ? '' : 's'} com ação nesta semana` : 'A semana está só começando'}</p>
    <div class="days">${dias.map(d => `<i class="${d.on ? 'on' : ''} ${d.today ? 'today' : ''}">${d.l}</i>`).join('')}</div></div>
  ${pl.metas.map(m => `<div class="card"><h3>${esc(m.titulo)}</h3>
    ${m.ajuste ? `<div class="note">${esc(m.ajuste)}</div>` : ''}
    ${m.acoes.map(a => checkItem(pl, m, a)).join('')}
    ${howTo(m)}</div>`).join('')}
  <details class="fold"><summary>📜 Evangelho de cada dia <small class="mute">· virtude do dia</small></summary><div class="in">${gospelWeek(pl)}</div></details>
  <details class="fold" ${(fimSemana || avaliada) ? 'open' : ''}><summary>${avaliada ? '✅' : '📝'} Avaliar a semana ${avaliada ? '<small class="mute">· feita</small>' : fimSemana ? '' : '<small class="mute">· no fim da semana</small>'}</summary><div class="in">
  
  <form data-form="aval" data-plan="${esc(pl.key)}">
    ${pl.metas.map(m => `<label>${esc(m.titulo)}</label><div class="scale">${['Não deu', 'Difícil', 'Razoável', 'Bem', 'Muito bem'].map((e, v) => `<button type="button" class="${av?.notas?.[m.id] === v + 1 ? 'on' : ''}" data-act="nota" data-meta="${m.id}" data-v="${v + 1}">${e}</button>`).join('')}</div>`).join('')}
    <label for="af">O que funcionou?</label><textarea id="af" name="funcionou">${esc(av?.funcionou)}</textarea>
    <label for="aa">O que ajustar? O que aprendi sobre meu filho ou sobre mim?</label><textarea id="aa" name="ajustar">${esc(av?.ajustar)}</textarea>
    <p></p><button type="submit">Salvar avaliação</button></form></div></details>
  ${outros.map(o => `<details class="fold"><summary>Plano de ${esc(o.tutorNome)} nesta semana</summary><div class="in">${o.metas.map(m => `<p><b>${esc(m.titulo)}</b><br><small class="mute">${m.acoes.map(a => esc(a.t) + ` (${a.feito.length}/7)`).join(' · ')}</small></p>`).join('')}</div></details>`).join('')}
  ${hist.length ? `<details class="fold"><summary>Semanas anteriores <span class="pill">${hist.length}</span></summary><div class="in">${hist.map(h => { const ns = Object.values(h.avaliacao?.notas || {}); const md = ns.length ? (ns.reduce((a, b) => a + b, 0) / ns.length) : 0; return `<div class="entry"><b>${fmtDate(h.semana)}</b> · ${esc(h.metas[0]?.titulo || '')}<div class="bar"><i style="width:${md / 5 * 100}%;background:var(--gold)"></i></div><small class="mute">${ns.length ? 'Média ' + md.toFixed(1) + ' de 5' : 'Sem avaliação'}${h.avaliacao?.funcionou ? ' · ' + esc(h.avaliacao.funcionou) : ''}</small></div>`; }).join('')}</div></details>` : ''}
  <p style="text-align:center"><button class="link" data-act="regen">Refazer o plano desta semana</button><br><small class="mute">Use se mudou os desafios.</small></p>`, 'plano');
};

/* --- Diário --- */
const sem = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const TIPO_PALAVRAS = [
  ['marco', /pela primeira vez|primeir[oa]s? (passo|palavra|dente|vez)|conquist|aprendeu|engatinh|andou|sentou|sozinh[oa]|falou|disse|dente|rolou|segurou/],
  ['fe', /\b(reza|rezou|rezamos|oracao|deus|jesus|maria|missa|terco|igreja|santo|santa|evangelho|bencao|batiz|sinal da cruz|anjo)/],
  ['saude', /febre|remedio|medic|pediatra|vacina|tosse|gripe|resfri|vomit|diarreia|alergia|consulta|hospital|dor de|colica|assadura|exame/],
  ['sono', /dorm|sono\b|soneca|acordou|despert|berco|ninar|embal|cama\b|pesadelo|ronc/],
  ['emocao', /birra|chorou|choro|raiva|brav[oa]|medo|ciume|frustr|gritou|grito|bateu|mordeu|feliz|triste|irritad|nervos|abraco|beijo|sorriu|riu\b|gargalh/]
];
function tipoAuto(texto) {
  const t = sem(texto || ''); let best = 'obs', n = 0;
  for (const [k, re] of TIPO_PALAVRAS) { const m = t.match(new RegExp(re.source, 'g')); if (m && m.length > n) { n = m.length; best = k; } }
  return best;
}
const TIPOS = { obs: 'Observação', sono: 'Sono', emocao: 'Emoções', marco: 'Conquista', fe: 'Fé', saude: 'Saúde' };
let diarioFiltro = '';
routes.diario = () => {
  const c = child(); if (!c) return routes.inicio();
  const items = S.journal.filter(j => j.childId === c.id && (!diarioFiltro || j.tipo === diarioFiltro)).sort((a, b) => (b.data + b.ts).localeCompare(a.data + a.ts));
  return layout(`<h1>Diário de ${esc(c.nome)}</h1>
  <form data-form="journal" class="card">
    <div class="row"><select name="tipo" aria-label="Tipo" style="flex:1"><option value="auto">Tipo automático</option>${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><input type="date" name="data" value="${localDate()}" aria-label="Data" style="flex:1"></div>
    <label for="jt">O que você observou?</label><textarea id="jt" name="texto" required placeholder="Ex.: Dormiu às 19h40 sem chorar. Pela primeira vez guardou os sapatos sozinho."></textarea>
    <p></p><button type="submit">Registrar</button></form>
  ${padroesBloco(c)}
  <div class="tabs"><button class="${!diarioFiltro ? 'on' : ''}" data-act="filtro" data-v="">Tudo</button>${Object.entries(TIPOS).map(([k, v]) => `<button class="${diarioFiltro === k ? 'on' : ''}" data-act="filtro" data-v="${k}">${v}</button>`).join('')}</div>
  <div class="card">${items.length ? items.map(j => `<div class="entry"><small class="mute">${fmtDate(j.data)} · ${esc(TIPOS[j.tipo] || j.tipo)} · ${esc(j.autor || '')}</small><p style="margin:4px 0;white-space:pre-wrap">${esc(j.texto)}</p>${j.por === S.me.id ? `<button class="ghost" style="min-height:32px;padding:2px 10px;font-size:13px" data-act="deljournal" data-id="${esc(j.id)}">Apagar</button>` : ''}</div>`).join('') : ''}</div>`, 'diario');
};

/* --- Conversa semanal do casal --- */
function reuniaoBloco(c) {
  const hist = S.reunioes.filter(r => r.childId === c.id).sort((a, b) => b.data.localeCompare(a.data));
  return `<ol class="steps"><li>Comecem com uma breve oração, pedindo luz ao Espírito Santo.</li><li>Agradeçam algo bom que cada um viu na semana.</li><li>Respondam juntos às perguntas abaixo.</li><li>Combinem uma meta comum e quem faz o quê.</li></ol>
  <form data-form="reuniao" class="card">
    ${PRINCIPIOS.map(p => `<label for="r-${p.id}">${esc(p.nome)}: ${esc(p.pergunta)}</label><textarea id="r-${p.id}" name="${p.id}"></textarea>`).join('')}
    <label for="r-meta">Nossa meta comum para a próxima semana</label><input id="r-meta" name="meta">
    <label for="r-quem">Quem faz o quê</label><input id="r-quem" name="quem">
    <p></p><button type="submit">Guardar conversa</button></form>
  ${hist.length ? `<div class="card"><h2>Conversas anteriores</h2>${hist.map(r => `<div class="entry"><b>${fmtDate(r.data)}</b> <small class="mute">${esc(r.autor || '')}</small>${r.meta ? `<p style="margin:4px 0">Meta: ${esc(r.meta)}${r.quem ? ' · ' + esc(r.quem) : ''}</p>` : ''}${PRINCIPIOS.filter(p => r[p.id]).map(p => `<p style="margin:2px 0"><small><b>${esc(p.nome)}:</b> ${esc(r[p.id])}</small></p>`).join('')}</div>`).join('')}</div>` : ''}`;
}
routes.reuniao = () => routes.equipe();

/* --- Sono: indicação de método, passo da semana e anotação das noites --- */
const SONO_Q = [
  { id: 'como', t: c => `Como ${c.nome} adormece hoje?`, o: [['colo', 'No colo, mamando ou embalado'], ['cama', 'Na cama, mas precisa de alguém por perto'], ['sozinho', 'Adormece só, mas acorda e chama durante a noite'], ['protesta', 'Demora muito e protesta para dormir'], ['sai', 'Levanta e sai da cama', c => ageMonths(c.nascimento) >= 24]] },
  { id: 'choro', t: () => 'Quanto choro vocês conseguem acompanhar?', o: [['nenhum', 'Nenhum: prefiro ficar junto o tempo todo'], ['pouco', 'Pouco, desde que eu esteja por perto'], ['algum', 'Algum, se eu voltar para acalmar de tempos em tempos'], ['rapido', 'Mais, se isso resolver em poucos dias']] },
  { id: 'tempo', t: () => 'Quanto tempo vocês querem levar?', o: [['rapido', 'Resolver em 1 ou 2 semanas'], ['calmo', 'Sem pressa: 3 semanas ou mais']] },
  { id: 'quarto', t: c => `Onde ${c.nome} dorme?`, o: [['proprio', 'Em quarto próprio'], ['junto', 'No mesmo quarto que os pais']] },
  { id: 'mama', t: c => `${c.nome} mama à noite?`, o: [['sim', 'Sim'], ['nao', 'Não']], se: c => ageMonths(c.nascimento) < 18 },
  { id: 'saude', t: () => 'Algo atrapalha agora? Refluxo, alergia, doença, dentição, viagem ou mudança recente.', o: [['nao', 'Não, está tudo estável'], ['sim', 'Sim, algo está acontecendo']] },
  { id: 'casal', t: () => 'Os responsáveis estão de acordo em fazer juntos?', o: [['sim', 'Sim, vamos fazer juntos'], ['nao', 'Ainda não conversamos, ou só eu']] }
];
function sonoIndica(c, a) {
  const m = ageMonths(c.nascimento), tp = childTemp(c)?.primario, r = {}, why = {}, alertas = [];
  for (const id in SONO_METODOS) if (m >= SONO_METODOS[id].idade[0] && m <= SONO_METODOS[id].idade[1]) { r[id] = id === 'ritmo' ? 1 : 0; why[id] = []; }
  const add = (id, n, t) => { if (!(id in r)) return; r[id] += n; if (t && n > 0) why[id].push(t); };
  const col = { colo: [['retirada', 3, `${c.nome} adormece no colo ou mamando`], ['pegar', 2, `${c.nome} adormece no colo ou mamando`], ['cadeira', 1]], cama: [['cadeira', 3, `${c.nome} precisa de alguém por perto`], ['retirada', 1], ['volta', 1]], sozinho: [['intervalos', 2, `${c.nome} adormece só e acorda à noite`], ['cadeira', 1]], protesta: [['hora', 3, `${c.nome} demora e protesta para dormir`], ['intervalos', 1]], sai: [['volta', 4, `${c.nome} sai da cama`]] };
  (col[a.como] || []).forEach(x => add(x[0], x[1], x[2]));
  const ch = { nenhum: [['ritmo', 3, 'vocês preferem nenhum choro'], ['retirada', 2, 'vocês preferem nenhum choro'], ['cadeira', 2, 'vocês preferem nenhum choro'], ['pegar', 1], ['volta', 1], ['hora', 1], ['intervalos', -3]], pouco: [['retirada', 1], ['cadeira', 2, 'vocês aceitam pouco choro, com presença'], ['pegar', 1], ['intervalos', -1]], algum: [['intervalos', 2, 'vocês aceitam algum choro'], ['cadeira', 1]], rapido: [['intervalos', 3, 'vocês querem resolver em poucos dias']] };
  (ch[a.choro] || []).forEach(x => add(x[0], x[1], x[2]));
  if (a.tempo === 'rapido') { add('intervalos', 1, 'vocês querem resultado mais rápido'); add('hora', 1); } else { add('ritmo', 1); add('retirada', 1, 'vocês preferem sem pressa'); add('cadeira', 1); }
  if (a.quarto === 'junto') { add('cadeira', 1, 'vocês dividem o quarto'); add('retirada', 1); add('intervalos', -2); }
  if (a.mama === 'sim') { add('retirada', 2, `${c.nome} mama à noite`); add('pegar', 1); }
  const tm = { melancolico: [['cadeira', 1, `${c.nome} tem um jeito sensível, que costuma reagir bem à presença`], ['retirada', 1], ['intervalos', -1]], colerico: [['intervalos', 1, `${c.nome} tem vontade forte e responde à clareza e à constância`], ['hora', 1]], sanguineo: [['ritmo', 1, `com a energia de ${c.nome}, o ritual calmo ajuda muito`], ['hora', 1]], fleumatico: [['retirada', 1]] };
  (tm[tp] || []).forEach(x => add(x[0], x[1], x[2]));
  if (m < 4) { for (const id in r) if (id !== 'ritmo') delete r[id]; alertas.push('Antes dos 4 meses, o Compasso não indica nenhum treino de sono. O bebê ainda precisa de mamadas e de colo à noite. Trabalhem o ritmo e o ritual.'); }
  if (a.saude === 'sim') { add('ritmo', 4, 'algo está atrapalhando agora'); alertas.push('Com saúde ou mudança em curso, o melhor é esperar. Comece só pelo ritmo e converse com o pediatra antes de qualquer método.'); }
  if (a.casal === 'nao') alertas.push('Qualquer método só funciona se os dois fizerem do mesmo jeito. Conversem antes de começar e escolham juntos.');
  const ranking = Object.keys(r).sort((x, y) => r[y] - r[x]);
  return { ranking, score: r, why, alertas };
}
function sonoSemana(c) { if (!c.sono?.inicio) return 0; return Math.max(0, Math.floor((parseLocal(localDate()) - parseLocal(c.sono.inicio)) / (7 * 864e5))); }
function sonoPassoAtual(c) { const M = SONO_METODOS[c.sono?.metodo]; if (!M) return null; return M.passos[Math.min(sonoSemana(c), M.passos.length - 1)]; }

/* --- Calendário próprio: datas católicas, feriados brasileiros e janela de preparação --- */
const _datasCache = {};
function datasEspeciais(y) {
  if (_datasCache[y]) return _datasCache[y];
  const M = {}, k = d => localDate(d);
  const add = (d, nome, f, c, g) => { const key = typeof d === 'string' ? `${y}-${d}` : k(d); const o = M[key] = M[key] || { n: [], f: false, c: false, g: false }; o.n.push(nome); o.f = o.f || f; o.c = o.c || c; o.g = o.g || !!g; };
  const E = easterOf(y), A = advent1Of(y);
  add('01-01', 'Confraternização Universal', true, false); add('01-01', 'Santa Maria, Mãe de Deus', false, true, true);
  add(epifaniaOf(y), 'Epifania do Senhor', false, true); add(batismoOf(y), 'Batismo do Senhor', false, true);
  add('02-02', 'Apresentação do Senhor', false, true); add('03-19', 'São José', false, true); add('03-25', 'Anunciação do Senhor', false, true);
  add('04-21', 'Tiradentes', true, false); add('05-01', 'Dia do Trabalho', true, false); add('09-07', 'Independência do Brasil', true, false);
  add('10-12', 'Nossa Senhora Aparecida', true, true); add('11-02', 'Finados', true, true); add('11-15', 'Proclamação da República', true, false); add('11-20', 'Consciência Negra', true, false);
  add('06-24', 'Natividade de São João Batista', false, true); add('06-29', 'São Pedro e São Paulo', false, true); add('08-15', 'Assunção de Nossa Senhora', false, true, true);
  add('09-14', 'Exaltação da Santa Cruz', false, true); add('11-01', 'Todos os Santos', false, true, true); add('12-08', 'Imaculada Conceição', false, true, true); add('12-25', 'Natal do Senhor', true, true, true);
  add(dAdd(E, -48), 'Carnaval (ponto facultativo)', true, false); add(dAdd(E, -47), 'Carnaval (ponto facultativo)', true, false);
  add(dAdd(E, -46), 'Quarta-feira de Cinzas', false, true); add(dAdd(E, -7), 'Domingo de Ramos', false, true); add(dAdd(E, -3), 'Quinta-feira Santa', false, true, true);
  add(dAdd(E, -2), 'Sexta-feira Santa', true, true, true); add(E, 'Páscoa', false, true, true); add(dAdd(E, 42), 'Ascensão do Senhor', false, true); add(dAdd(E, 49), 'Pentecostes', false, true, true);
  add(dAdd(E, 56), 'Santíssima Trindade', false, true); add(dAdd(E, 60), 'Corpus Christi (ponto facultativo)', true, true, true); add(dAdd(E, 68), 'Sagrado Coração de Jesus', false, true);
  add(dAdd(A, -7), 'Cristo Rei', false, true); [0, 7, 14, 21].forEach((n, i) => add(dAdd(A, n), (i + 1) + 'º Domingo do Advento', false, true));
  const nat = new Date(y, 11, 25), sf = nat.getDay() === 0 ? new Date(y, 11, 30) : dAdd(nat, 7 - nat.getDay()); add(sf, 'Sagrada Família', false, true);
  return _datasCache[y] = M;
}
const dataEsp = s => datasEspeciais(+s.slice(0, 4))[s];
const MESES_CAL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS_SEM_CAL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
let calMes = null, calSel = null, calAlvo = 'sono';
const dcurto = d => fmtDate(d).replace(/ de \d{4}$/, '');
const MOON = '<svg viewBox="0 0 48 48" width="16" height="16" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="var(--blue)"/><path d="M28 13.5a11.5 11.5 0 1 0 6.5 21A9.5 9.5 0 0 1 28 13.5z" fill="#fff"/></svg>';
function calAviso(sel) {
  const h = dataEsp(sel);
  if (h && (h.f || h.g)) return { t: 'alerta', x: `${h.n.join(' · ')} é um dia especial. A rotina costuma mudar, com visitas e passeios. Se puder, comece em um dia comum.` };
  for (let i = 1; i <= 7; i++) { const d = addD(sel, i), e = dataEsp(d); if (e && (e.f || e.g)) return { t: 'alerta', x: `Na primeira semana tem ${e.n[0]} (${fmtDate(d).replace(/ de \d{4}$/, '')}). Visitas e viagens podem atrapalhar o começo. Se puder, escolha outro dia.` }; }
  const wd = parseLocal(sel).getDay();
  if (wd === 5 || wd === 6) return { t: 'ok', x: 'Boa escolha: nas primeiras noites, se os dois estiverem em casa no fim de semana, fica mais fácil se revezar.' };
  return null;
}
let calAberto = null;
const calShow = (alvo, ativo) => !ativo || calAberto === alvo;
const calBtn = (alvo, ini) => `<p style="margin:0" class="mute">${ini ? 'Em andamento desde ' + esc(fmtDate(ini)) + '.' : ''} <button type="button" class="link" data-act="calabrir" data-id="${alvo}">Mudar a data ou recomeçar</button></p>`;
function calHtml(c) {
  const hoje = localDate(), s = c.sono, sel = calSel, mes = calMes || new Date(+hoje.slice(0, 4), +hoje.slice(5, 7) - 1, 1);
  const y = mes.getFullYear(), m = mes.getMonth(), nDias = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const cx = calCtx(c), sem = cx.sem, noAtual = y === +hoje.slice(0, 4) && m === +hoje.slice(5, 7) - 1;
  const ini0 = sel ? (cx.agendadoEm && cx.planejado === sel && cx.agendadoEm < sel ? cx.agendadoEm : (sel > hoje ? hoje : sel)) : null, fimP = sel ? addD(sel, sem * 7) : null, tot = sel ? Math.max(1, diasEntre(ini0, fimP)) : 1, pct = k => Math.max(0, Math.min(100, Math.round(diasEntre(ini0, k) / tot * 100)));
  let cel = '<i></i>'.repeat(lead);
  const lista = [];
  for (let d = 1; d <= nDias; d++) {
    const k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, e = dataEsp(k), passado = k < hoje;
    const emM = sel && k >= sel && k < fimP, emH = sel && k >= ini0 && k <= fimP;
    const cls = ['cd', k === hoje ? 'hoje' : '', k === sel ? 'sel' : '', sel && k >= hoje && k < sel ? 'prep' : '', emM ? 'mt mt' + Math.min(3, 1 + Math.floor(diasEntre(sel, k) / 7)) : '', sel && k === fimP ? 'goal' : ''].join(' ');
    cel += `<button type="button" class="${cls}" data-act="calpick" data-d="${k}" ${passado ? 'disabled' : ''} aria-pressed="${k === sel}" aria-label="${d} de ${MESES_CAL[m]}${e ? ', ' + esc(e.n.join(', ')) : ''}${emH ? ', progresso esperado ' + pct(k) + '%' : ''}">${d}${sel && k === fimP ? '<span class="gm">' + MOON + '</span>' : ''}${e ? `<span class="dt">${e.f ? '<u class="f"></u>' : ''}${e.c ? '<u class="c"></u>' : ''}</span>` : ''}</button>`;
    if (e) lista.push({ d, e });
  }
  const av = sel ? calAviso(sel) : null, pr = sel && sel > hoje ? (() => { const dias = diasEntre(hoje, sel); return dias >= 14 ? 'Preparo completo antes do início.' : dias >= 7 ? 'Cerca de 1 semana de preparo.' : dias >= 3 ? 'Preparo curto.' : 'Prazo curto: só o essencial.'; })() : '';
  const wd = sel ? DIAS_SEM_CAL[parseLocal(sel).getDay()] : '';
  return `<div class="calh"><button type="button" class="calb" data-act="calnav" data-n="-1" ${noAtual ? 'disabled' : ''} aria-label="Mês anterior">‹</button><b>${MESES_CAL[m]} ${y}</b><button type="button" class="calb" data-act="calnav" data-n="1" aria-label="Próximo mês">›</button></div>
  <div class="calw" aria-hidden="true">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="calg">${cel}</div>
  <p class="calleg"><span><u class="f"></u>Feriado</span><span><u class="c"></u>Data católica</span><span><i class="lp"></i>Preparação</span><span><i class="lm"></i>Método</span><span>${MOON}&nbsp;Meta</span></p>
  ${lista.length ? `<ul class="calm">${lista.map(({ d, e }) => `<li><b>${d}</b> ${esc(e.n.join(' · '))}${e.f && !e.n.some(n => /ponto facultativo/.test(n)) ? ' <small>feriado</small>' : ''}</li>`).join('')}</ul>` : ''}
  ${sel ? `<div class="calsel"><b>${esc(wd.charAt(0).toUpperCase() + wd.slice(1))}, ${esc(fmtDate(sel))}</b>${pr ? `<br><small class="mute">${pr}</small>` : ''}</div>` : '<p class="mute" style="margin:10px 0 0"><small>Toque em um dia para escolher.</small></p>'}
  ${sel ? (() => { const mc = [['Início do método', sel], ...Array.from({ length: sem }, (_, i) => [i === sem - 1 ? 'Meta: fim do cronograma' : `Fim da semana ${i + 1}`, addD(sel, (i + 1) * 7)])]; return `<div class="calproj"><b>Projeção de evolução</b>${mc.map(([t, d]) => `<div class="cpr"><span>${esc(t)}<small>${esc(dcurto(d))}</small></span><span class="cpb"><i style="width:${pct(d)}%"></i></span><b>${pct(d)}%</b></div>`).join('')}</div>`; })() : ''}
  ${av ? `<div class="note ${av.t === 'ok' ? 'ok' : ''}">${esc(av.x)}</div>` : ''}
  <p style="margin:12px 0 0"><input type="hidden" name="data" value="${esc(sel || '')}"><button type="submit" ${sel ? '' : 'disabled'}>${cx.planejado ? 'Mudar a data' : 'Marcar esta data'}</button></p>`;
}
function sonoAgenda(c) {
  calAlvo = 'sono';
  if (!calSel && c.sono.planejado) calSel = c.sono.planejado; if (!calMes) { const b = calSel || localDate(); calMes = new Date(+b.slice(0, 4), +b.slice(5, 7) - 1, 1); }
  const s = c.sono, pr = sonoPreparo(c), hoje = localDate(), q = (n, t) => `<button type="button" class="ghost" data-act="sonoem" data-d="${n}">${t}</button>`;
  return `<h2 class="sec">${s.ativo ? 'Data de início' : 'Quando vocês querem começar?'}</h2><div class="card" style="margin-top:0">
  ${pr ? `<p style="margin-top:0;font-size:19px"><b>${esc(fmtDate(s.planejado))}</b> · faltam ${pr.dias} ${pr.dias === 1 ? 'dia' : 'dias'}</p><p>${esc(pr.prazo)} Até lá o plano da semana traz a preparação, e a data entra no calendário do celular se vocês quiserem.</p>
  <div class="note"><b>${esc(pr.t)}</b><ol class="steps">${pr.a.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
  ` : ``}
  ${pr ? `<p style="margin:0 0 6px"><b>No calendário</b></p><ul class="calph">${sonoFases(c).map(f => `<li><b>${esc(f.t)}</b><span>${f.de === f.ate ? esc(dcurto(f.de)) : esc(dcurto(f.de)) + ' a ' + esc(dcurto(f.ate))}</span></li>`).join('')}<li><b>Começa o método</b><span>${esc(dcurto(s.planejado))}</span></li></ul>` : ''}
  ${calShow('sono', s.ativo) ? `<p style="margin:0 0 8px"><b>Escolha o dia de início</b></p><form data-form="sonodata"><div id="cal-box" class="cal">${calHtml(c)}</div></form>
  <p class="mute" style="margin:14px 0 8px"><small>Ou escolha rápido</small></p><div class="chips">${q(7, 'Em 1 semana')}${q(14, 'Em 2 semanas')}${q(30, 'Em 1 mês')}</div>
  <p style="margin:14px 0 0"><button class="big" data-act="sonostart">Começar hoje</button></p>` : calBtn('sono', s.inicio)}
  ${s.planejado ? '<p style="text-align:center;margin:12px 0 0"><button class="link" data-act="sonoics">Adicionar ao calendário do celular</button> · <button class="link" data-act="sonolimpa">Tirar a data</button></p>' : ''}</div>`;
}
let sq = null;
const sonoQs = c => SONO_Q.filter(q => !q.se || q.se(c)).map(q => ({ ...q, o: q.o.filter(x => !x[2] || x[2](c)) }));
const addD = (s, n) => { const d = parseLocal(s); d.setDate(d.getDate() + n); return localDate(d); };
const diasAte = s => Math.round((parseLocal(s) - parseLocal(localDate())) / 864e5);
function sonoSync(c) {
  const s = c.sono; if (!s || s.ativo || !s.planejado || s.planejado > localDate()) return false;
  s.ativo = true; s.inicio = localDate(); s.planejado = null; s.atualizado = now(); c.atualizado = now(); save(); return true;
}
const PREP_EXTRA = { cadeira: 'Deixar a cadeira pronta ao lado da cama e a luz de presença no lugar', intervalos: 'Combinar por escrito os intervalos e usar um relógio ou temporizador', volta: 'Montar com a criança o quadro de estrelas e escolher a luz de presença', hora: 'Anotar por 3 dias a hora em que a criança realmente adormece', retirada: 'Anotar por 3 dias como a criança adormece, para saber de onde partir', pegar: 'Anotar por 3 dias como a criança adormece, para saber de onde partir', ritmo: 'Escolher o horário de deitar e o ritual, e escrever para os dois' };
function sonoPreparo(c) {
  const s = c.sono; if (!s || s.ativo || !s.planejado) return null;
  const dias = diasAte(s.planejado); if (dias <= 0) return null;
  const tier = dias >= 14 ? 0 : dias >= 7 ? 1 : 2;
  const B = [
    { t: 'Base: o ritmo do dia', a: ['Acordar sempre no mesmo horário e começar o dia com luz natural', 'Observar os sinais de sono e respeitar as janelas acordado da idade', 'Anotar as noites no Compasso: serve de comparação depois'] },
    { t: 'Ritual e ambiente', a: ['Ritual de 20 minutos, sempre na mesma ordem (banho, pijama, canção, oração)', 'Quarto escuro e tranquilo, sempre do mesmo jeito', 'Acima de 12 meses, apresentar um objeto de apego; antes disso, nada solto no berço'] },
    { t: 'Os últimos dias', a: [`Ler juntos o guia: ${SONO_METODOS[s.metodo].nome}`, 'Combinar quem faz o quê nas primeiras noites e como se revezam', PREP_EXTRA[s.metodo]] }][tier];
  const prazo = dias < 3 ? 'O prazo é curto, então vamos ao essencial. Se der, adiem alguns dias.' : dias < 7 ? 'Preparo curto: o essencial antes da data.' : dias < 14 ? 'Cerca de 1 semana de preparo.' : 'Preparo completo: a base fica pronta antes de começar.';
  const a = dias < 3 ? B.a.slice(1) : B.a;
  return { dias, tier, t: B.t, a, prazo };
}
function sonoFases(c) { return fasesDe(c.sono?.planejado); }
function fasesDe(planejado, gen) {
  if (!planejado) return [];
  const h = localDate(), d = planejado, mx = (a, b) => a > b ? a : b, out = [];
  const defs = [[gen ? 'Base: conhecer e observar' : 'Base: o ritmo do dia', null, addD(d, -14)], [gen ? 'Combinados e ambiente' : 'Ritual e ambiente', addD(d, -13), addD(d, -7)], ['Os últimos dias', addD(d, -6), addD(d, -1)]];
  for (const [t, de, ate] of defs) { const ini = de ? mx(de, h) : h; if (ini <= ate) out.push({ t, de: ini, ate }); }
  return out;
}
const diasEntre = (a, b) => Math.round((parseLocal(b) - parseLocal(a)) / 864e5);
function sonoHorizonte(c) {
  const s = c.sono; if (!s) return null;
  const M = SONO_METODOS[s.metodo], start = s.ativo ? s.inicio : s.planejado; if (!start) return null;
  const ini0 = s.agendadoEm && s.agendadoEm < start ? s.agendadoEm : start, fim = addD(start, M.passos.length * 7), hoje = localDate();
  const tot = Math.max(1, diasEntre(ini0, fim)), dec = Math.min(tot, Math.max(0, diasEntre(ini0, hoje))), esp = Math.round(dec / tot * 100), pIni = Math.round(diasEntre(ini0, start) / tot * 100);
  let exp = 0, feito = 0;
  for (const p of Object.values(S.plans)) {
    if (p.childId !== c.id || p.tutorId !== S.me.id || p.semana < addD(ini0, -6) || p.semana > hoje) continue;
    const de = p.semana > ini0 ? p.semana : ini0, ate = addD(p.semana, 6) < hoje ? addD(p.semana, 6) : hoje, n = diasEntre(de, ate) + 1; if (n <= 0) continue;
    for (const m of p.metas) if (m.tipo === 'sono' || (m.tipo === 'desafio' && m.desafio === 'sono')) for (const a of m.acoes) { exp += n; feito += a.feito.filter(d => d >= de && d <= ate).length; }
  }
  const ratio = exp ? Math.min(1, feito / exp) : 0;
  return { ini0, start, fim, esp, pIni, fe: Math.round(esp * ratio), ratio, chegou: hoje >= fim, falta: Math.max(0, diasEntre(hoje, fim)), pIniAntes: ini0 < start };
}
function sonoTrilhaHtml(c, compacto) {
  const h = sonoHorizonte(c); if (!h) return '';
  const msg = h.chegou ? 'Chegamos! Hora de celebrar a conquista de vocês.' : h.esp < 3 ? 'O caminho começa agora. Um passo por dia.' : h.ratio >= 0.8 ? 'Vocês estão no ritmo. Continuem assim.' : 'Um passo pequeno hoje já reaproxima vocês do ritmo.';
  const icon = '<svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="var(--blue)"/><circle cx="24" cy="24" r="22" fill="none" stroke="var(--gold)" stroke-width="2.5"/><path d="M28 13.5a11.5 11.5 0 1 0 6.5 21A9.5 9.5 0 0 1 28 13.5z" fill="#fff"/><path d="M34 12l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="var(--gold)"/></svg>';
  return `<div class="card hzc"><p style="margin:0 0 2px"><b>${h.chegou ? 'Meta alcançada' : 'Seu caminho até as noites tranquilas'}</b></p><p class="mute" style="margin:0"><small>${h.chegou ? 'Terminou o cronograma do método.' : 'Faltam ' + h.falta + (h.falta === 1 ? ' dia' : ' dias') + ' para o fim do cronograma.'}</small></p>
  <div class="hz"><div class="hzm"><div class="hzt" role="img" aria-label="Esperado hoje ${h.esp}%, feito ${h.fe}%"><i class="hze" style="width:${h.esp}%"></i><i class="hzf" style="width:${h.fe}%"></i>${h.pIniAntes ? `<i class="hzs" style="left:${h.pIni}%"><b>Início</b></i>` : ''}<i class="hzp" style="left:${h.esp}%"><b>Hoje</b></i></div>
  <div class="hzd"><span>${esc(fmtDate(h.ini0).replace(/ de \d{4}$/, ''))}</span><span>${esc(fmtDate(h.fim).replace(/ de \d{4}$/, ''))}</span></div></div><div class="hzg ${h.chegou ? 'on' : ''}">${icon}</div></div>
  <p class="hzl"><span><i class="k1"></i>Esperado hoje: <b>${h.esp}%</b></span><span><i class="k2"></i>Feito: <b>${h.fe}%</b></span></p>
  ${compacto ? '' : `<p style="margin:8px 0 0">${msg}</p>`}</div>`;
}
function sonoCardInicio(c) {
  const s = c.sono, pr = sonoPreparo(c);
  return pr ? `<a class="next" href="#sono"><span class="kick">Método de sono em preparação</span><b>Faltam ${pr.dias} ${pr.dias === 1 ? 'dia' : 'dias'} para ${esc(SONO_METODOS[s.metodo].nome.toLowerCase())}</b><span class="d">${esc(pr.t)}. ${esc(pr.prazo)}</span><span class="go">Ver a preparação ›</span></a>${sonoTrilhaHtml(c, true)}${noiteCard(c)}` : sonoTrilhaHtml(c, true) + noiteCard(c, true);
}
function sonoTend(c) {
  const marco = c.sono?.inicio || c.sono?.planejado, L = (c.sonoLog || []).filter(x => !marco || x.data >= addD(marco, -14)).sort((a, b) => a.data.localeCompare(b.data));
  if (L.length < 4) return { tipo: 'poucos', n: L.length };
  const k = Math.min(3, Math.floor(L.length / 2)), avg = a => a.reduce((s, x) => s + x.desp, 0) / a.length, ini = avg(L.slice(0, k)), fim = avg(L.slice(-k));
  if (ini - fim >= 0.7 || fim === 0) return { tipo: 'melhora', ini, fim, n: L.length };
  if (L.length >= 10 && fim >= ini) return { tipo: 'sem', ini, fim, n: L.length };
  return { tipo: 'andamento', ini, fim, n: L.length };
}
const fx = n => n.toFixed(1).replace('.', ',');
function noiteCard(c, compacto) {
  const hoje = localDate(), l = (c.sonoLog || []).find(x => x.data === hoje), lab = n => n === 0 ? 'Nenhuma' : n === 3 ? '3 ou mais' : String(n);
  return `<div class="card"><p style="margin:0"><b>Como foi a noite de ${esc(c.nome)}?</b></p><p class="mute" style="margin:4px 0 10px">${l ? `Anotado: ${l.desp === 0 ? 'nenhum despertar' : lab(l.desp) + (l.desp === 1 ? ' despertar' : ' despertares')}. Toque para mudar.` : 'Quantas vezes acordou e chamou?'}</p>
  <div class="seg" style="grid-template-columns:repeat(4,1fr);margin:0" role="group">${[0, 1, 2, 3].map(n => `<button type="button" class="${l?.desp === n ? 'on' : ''}" data-act="noite" data-n="${n}">${lab(n)}</button>`).join('')}</div>${compacto && c.sono ? '<p style="margin:10px 0 0;font-size:15px"><a href="#sono">Ver o método e a evolução ›</a></p>' : ''}</div>`;
}
function agendaSono(c, d) {
  if (d < localDate()) { toast('Escolha uma data a partir de hoje.'); return; }
  if (d === localDate()) { actions.sonostart(); return; }
  calSel = null; calMes = null;
  if (!c.sono.agendadoEm || !c.sono.planejado) c.sono.agendadoEm = localDate();
  c.sono.planejado = d; c.sono.atualizado = now(); c.atualizado = now(); save(); refazPlano(c); render(); toast('Data marcada: ' + fmtDate(d) + '.');
}
function refazPlano(c) {
  const pl = currentPlan(c);
  if (!pl.metas.some(m => m.acoes.some(a => a.feito.length))) { delete S.plans[pl.key]; currentPlan(c); }
}
routes.sono = () => {
  const c = child(); if (!c) return routes.inicio();
  const back = '<p><a href="#trilha-sono">‹ Sono e descanso</a></p>';
  const mo = c.nascimento ? ageMonths(c.nascimento) : 0;
  if (mo < 0) return layout(`${back}<h1>Sono</h1><div class="note">O método de sono entra em cena depois do nascimento. Por enquanto, preparem o ambiente seguro e combinem como dividir as noites.</div>`, 'trilhas');
  if (sq) {
    const Q = sonoQs(c), q = Q[sq.i];
    return layout(`${back}<h1>Qual método combina com vocês?</h1><div class="card"><p class="mute" style="margin:0 0 6px"><small>Pergunta ${sq.i + 1} de ${Q.length}</small></p><p class="q">${esc(q.t(c))}</p>
    <div class="opts" role="group">${q.o.map(([v, t]) => `<button type="button" class="${sq.a[q.id] === v ? 'on' : ''}" data-act="sqans" data-q="${q.id}" data-v="${v}">${esc(t)}</button>`).join('')}</div>
    <p style="margin:12px 0 0">${sq.i ? '<button class="link" data-act="sqback">‹ Voltar</button> · ' : ''}<button class="link" data-act="sqcancel">Cancelar</button></p></div>`, 'trilhas');
  }
  if (!c.sono) return layout(`${back}<h1>Qual método de sono combina com vocês?</h1>
    
    ${mo < 4 ? `<div class="note">${esc(c.nome)} ainda tem menos de 4 meses. O Compasso não indica treino de sono nessa idade. Vamos cuidar do ritmo e do ritual.</div><button class="big" data-act="sqstart">Seguir com rotina e ritmo</button>` : `<button class="big" data-act="sqstart">Começar (1 minuto)</button>`}
    <p class="mute"><small>Orientação educativa, não substitui o pediatra. O Compasso não recomenda deixar a criança chorar sem acolhimento.</small></p>`, 'trilhas');
  const s = c.sono, M = SONO_METODOS[s.metodo], res = sonoIndica(c, s.resp || {}), indicado = res.ranking[0] === s.metodo, sp = sonoPassoAtual(c), tend = sonoTend(c);
  const log = (c.sonoLog || []), ult = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = localDate(d), l = log.find(x => x.data === k); ult.push({ n: l ? l.desp : null, k }); }
  const msg = { poucos: 'Anotem pelo menos 4 noites para ver a evolução.', melhora: `Melhorando: de ${tend.ini !== undefined ? fx(tend.ini) : ''} para ${tend.fim !== undefined ? fx(tend.fim) : ''} despertares por noite.`, sem: 'Depois de 10 noites não houve melhora. Isso é informação, não fracasso: vale tentar um método mais suave ou conversar com o pediatra.', andamento: 'Em andamento. As mudanças levam de 1 a 3 semanas. Mantenham o plano igual todas as noites.' }[tend.tipo];
  return layout(`${back}<div class="hero" style="margin-top:4px"><div><span class="pill">${s.ativo ? 'Método em andamento' : indicado ? 'Método indicado' : 'Método escolhido'}</span><h1 style="margin-top:8px">${esc(M.nome)}</h1><p>${esc(M.curto)} · ${esc(M.duracao)}</p></div>${LOGO(92, 'logo')}</div>
  ${sonoTrilhaHtml(c)}
  ${res.alertas.map(a => `<div class="note">${esc(a)}</div>`).join('')}
  <div class="card"><p style="margin-top:0">${esc(M.resumo)}</p>${indicado && res.why[s.metodo]?.length ? `<p><b>Por que indicamos</b></p><ul class="list">${res.why[s.metodo].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p class="mute" style="margin-bottom:0"><small>Ideal para: ${esc(M.paraQuem)}</small></p></div>
  ${!s.ativo ? sonoAgenda(c) + (s.planejado ? noiteCard(c) : '') : ''}
  ${s.ativo && sp ? `<h2 class="sec">${esc(sp.t)}</h2><div class="card" style="margin-top:0"><ol class="steps">${sp.a.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="mute" style="margin:0"><small>Estes passos já estão no "Para hoje".</small></p></div>` : ''}
  ${s.ativo ? `<h2 class="sec">As noites</h2>${noiteCard(c)}<div class="card"><div class="days" aria-label="Despertares nas últimas 7 noites">${ult.map(x => `<i class="${x.n === 0 ? 'on' : ''}">${x.n === null ? '·' : x.n}</i>`).join('')}</div><p style="margin:10px 0 0">${msg}</p>${tend.tipo === 'sem' ? '<p></p><button class="ghost" data-act="sqstart">Rever o método</button>' : ''}</div>` : ''}
  <details class="how" data-k="sono-aj" ${openState['sono-aj'] ? 'open' : ''}><summary>Como ajustar e o que evitar</summary><p>${esc(M.ajustar)}</p><ul class="list">${M.evitar.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
  <details class="fold" data-k="sono-out" ${openState['sono-out'] ? 'open' : ''}><summary>Outros métodos</summary><div class="in">${res.ranking.filter(id => id !== s.metodo).map(id => `<div class="entry"><b>${esc(SONO_METODOS[id].nome)}</b><br><small class="mute">${esc(SONO_METODOS[id].curto)} · ${esc(SONO_METODOS[id].duracao)}</small><p style="margin:6px 0">${esc(SONO_METODOS[id].resumo)}</p><button class="ghost" data-act="sonopick" data-id="${id}">Usar este</button></div>`).join('') || '<p class="mute">Nenhum outro método combina com a idade e as respostas de vocês agora.</p>'}</div></details>
  <p style="text-align:center"><button class="link" data-act="sqstart">Refazer o questionário</button>${s.ativo ? ' · <button class="link" data-act="sonostop">Pausar o método</button> · <button class="link" data-act="projdone" data-id="sono">Já conquistamos</button>' : ''}</p>
  <p class="mute"><small>Orientação educativa, não substitui o pediatra. Se houver choro inconsolável, febre, vômito ou algo que preocupe, procure o médico.</small></p>`, 'trilhas');
};

/* --- Projeto educativo familiar --- */
/* --- Frases prontas e arrumar o texto (projeto da família) --- */
const FRASES = {
  fm: ['Ser uma família que ama a Deus, se serve com alegria e acolhe quem chega.', 'Educar nossos filhos para a santidade, com amor firme, verdade e muita alegria em casa.', 'Ser uma Igreja doméstica: rezar juntos, perdoar sempre e viver a caridade dentro de casa.', 'Formar filhos livres, generosos e confiantes, que conheçam o amor de Deus pelo nosso exemplo.'],
  'ap-fe': ['Terço em família aos domingos.', 'Missa todo domingo e nas festas de guarda, juntos.', 'Oração antes das refeições e antes de dormir.', 'Ler o Evangelho do dia e conversar sobre uma virtude.'],
  'ap-escola': ['Ler com a criança todos os dias, mesmo que por poucos minutos.', 'Escolher uma escola que respeite a nossa fé e o ritmo de cada filho.', 'Incentivar a curiosidade e aceitar o erro como parte do aprender.', 'Acompanhar a escola de perto, com conversa semanal do casal sobre cada filho.'],
  'ap-telas': ['Sem telas até os 2 anos.', 'Nada de telas nas refeições nem antes de dormir.', 'Telas só em horário combinado e sempre com a família por perto.', 'Pais também guardam o celular quando estão com as crianças.'],
  'ap-tempo': ['Jantar juntos todos os dias que for possível.', 'Um passeio em família por semana.', 'Cada filho tem 15 minutos só com o pai e com a mãe, todos os dias.', 'Um dia da semana sem compromissos, para descansar e brincar.'],
  'ap-saude': ['Comer o que a família come, sem pratos separados e sem prêmios com comida.', 'Pouco açúcar, e doces só em ocasiões especiais.', 'Sono em primeiro lugar: horários fixos e ritual para dormir.', 'Consultas e vacinas em dia, e brincar ao ar livre todo dia.'],
  fv: ['Hospitalidade, simplicidade e gratidão.', 'Verdade sempre, mesmo quando custa.', 'Servir uns aos outros e aos mais necessitados.', 'Alegria e leveza, sem perder a seriedade com o que importa.'],
  fg: ['Missa todo domingo e confissão regular.', 'Jantar juntos sem telas, ao menos cinco vezes por semana.', 'Rezar o terço em família uma vez por semana.', 'Uma conversa semanal do casal sobre cada filho.'],
  sn: ['Que seja confiante, aprenda a esperar e goste de rezar conosco.', 'Que durma bem, coma com alegria à mesa e se sinta seguro(a) em casa.', 'Que aprenda a obedecer com confiança e a pedir perdão.', 'Que seja generoso(a) com os irmãos e com quem precisa.']
};
const frasesBar = id => FRASES[id] ? `<details class="how frases"><summary>💡 Frases prontas</summary><div class="chips">${FRASES[id].map((t, i) => `<button type="button" class="chipb" data-act="frase" data-for="${id}" data-i="${i}">${esc(t)}</button>`).join('')}</div></details><p style="margin:2px 0 0"><button type="button" class="link" data-act="frasearrumar" data-for="${id}">✨ Arrumar o texto</button></p>` : '';
function arrumaTexto(t) {
  t = (t || '').replace(/[ \t]+/g, ' ').replace(/ +([,.;:!?])/g, '$1').replace(/([,.;:!?])(?=[^\s\d"')\]])/g, '$1 ').replace(/ *\n */g, '\n').trim();
  t = t.replace(/(^|[.!?]\s+|\n)([a-zà-ú])/g, (m, a, b) => a + b.toUpperCase());
  return t && !/[.!?…]$/.test(t) ? t + '.' : t;
}
routes.projeto = () => {
  const f = S.familia, c = child(), sel = f.virtudes || [], ar = f.areas || {}, atual = c ? currentPlan(c).metas.find(m => m.tipo === 'virtude') : null;
  const perg = ['Como queremos que nosso filho se lembre da nossa casa quando for adulto?', 'Quais são as 3 coisas que não negociamos na educação?', 'Em que cada um de nós quer melhorar como pai ou mãe?', 'O que vamos fazer quando discordarmos na frente da criança?', 'Como a fé vai estar presente no dia a dia, e não só no domingo?'];
  return layout(`<p><a href="#mais">‹ Mais</a></p><h1>Projeto educativo da família</h1>
  
  <details class="how" data-k="proj-perg" ${openState['proj-perg'] ? 'open' : ''}><summary>Perguntas para conversar a dois</summary><ul class="list">${perg.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
  <form data-form="familia" class="card">
    <label for="fm">Nossa missão como família</label><textarea id="fm" name="missao" placeholder="Ex.: Ser uma família que ama a Deus, se serve com alegria e acolhe quem chega.">${esc(f.missao)}</textarea>${frasesBar('fm')}
    <label>Virtudes que queremos cultivar <small class="mute">(até 5)</small></label>
    <div class="chips">${VIRTUDES_FAMILIA.map(([id, nome]) => `<label class="chip"><input type="checkbox" name="virt" value="${id}" ${sel.includes(id) ? 'checked' : ''}><span>${esc(nome)}</span></label>`).join('')}</div>
    ${AREAS_PROJETO.map(([id, nome, ph]) => `<label for="ap-${id}">${esc(nome)}</label><textarea id="ap-${id}" name="area_${id}" style="min-height:70px" placeholder="${esc(ph)}">${esc(ar[id])}</textarea>${frasesBar('ap-' + id)}`).join('')}
    <label for="fv">Outros valores</label><textarea id="fv" name="valores" style="min-height:70px" placeholder="Ex.: Hospitalidade, simplicidade.">${esc(f.valores)}</textarea>${frasesBar('fv')}
    <label for="fg">Metas deste ano</label><textarea id="fg" name="metas" style="min-height:70px" placeholder="Ex.: Missa todo domingo; jantar juntos sem telas.">${esc(f.metas)}</textarea>${frasesBar('fg')}
    <p></p><button type="submit">Salvar projeto</button></form>
  ${atual ? `<div class="note"><b>Como o plano usa o projeto:</b> ${sel.length ? 'as virtudes que vocês marcaram se revezam, uma por semana. Esta semana: <b>' + esc(atual.titulo.replace('Virtude da semana: ', '')) + '</b>.' : 'marquem as virtudes acima e o plano da semana passa a seguir elas. Por enquanto, o Compasso escolhe uma virtude própria para a idade.'}</div>` : ''}
  ${c ? `<h2 class="sec">O que queremos para ${esc(c.nome)}</h2><form data-form="sonho" class="card" style="margin-top:0"><label for="sn">Neste ano, o que mais desejamos para ${esc(c.nome)}?</label><textarea id="sn" name="texto" placeholder="Ex.: Que seja confiante, aprenda a esperar e goste de rezar conosco.">${esc(c.sonho?.texto)}</textarea>${frasesBar('sn')}<p></p><button class="ghost" type="submit">Salvar</button></form>` : ''}
  ${f.atualizado ? `<p class="mute"><small>Atualizado em ${fmtDate(f.atualizado)}. Revisem a cada 6 meses ou quando chegar um novo filho.</small></p>` : ''}`, 'mais');
};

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

/* --- Família: pessoas, convites, onde os dados ficam guardados --- */
function familiaPessoas() {
  const me = S.me, outros = {};
  for (const k of S.children) for (const [id, t] of Object.entries(k.tutores || {})) if (id !== me.id) outros[id] = { ...t, id };
  return { me, outros: Object.values(outros) };
}
routes.familia = () => {
  const c = child(), cfg = syncCfg(), srv = !!(cfg.url && cfg.token), { me, outros } = familiaPessoas();
  const canShareFiles = !!(navigator.canShare && window.File);
  const pessoa = (t, eu) => `<div class="entry row"><span class="avatar" style="background:${eu ? 'var(--gold)' : 'var(--mute)'}">${esc(inicial(t.nome))}</span><div style="flex:1"><b>${esc(t.nome)}${eu ? ' (eu)' : ''}</b><br><small class="mute">${esc(t.papel || '')}</small></div></div>`;
  const pedidos = pedidosPend.length ? `<div class="card"><h2>Pedidos de entrada</h2>${pedidosPend.map(p => `<div class="note warn"><b>${esc(p.nome)}</b> quer entrar na família.<br>Código de verificação: <b style="font-size:20px">${esc(p.cod)}</b><br><small>Só permita se o código for o mesmo que aparece na tela dessa pessoa e se você a conhece.</small>
      <div class="row" style="margin-top:10px"><button data-act="permitir" data-id="${esc(p.id)}">Permitir</button><button class="ghost" data-act="recusar" data-id="${esc(p.id)}">Recusar</button></div></div>`).join('')}</div>` : '';
  const convite = srv ? `<div class="card"><h2>Convidar outro responsável</h2>
    <p>Mande o link para o pai, a mãe, avós… A pessoa abre o link, escolhe quem é (ou entra como novo responsável) e você só precisa permitir a entrada aqui.</p>
    ${conviteCriado ? `<code class="big" style="font-size:13px;letter-spacing:0">${esc(conviteCriado.link)}</code>
      <div class="row" style="margin-top:10px">${navigator.share ? '<button data-act="convidar">Enviar o link</button>' : ''}<button class="${navigator.share ? 'ghost' : ''}" data-act="convitecopiar">Copiar link</button><button class="ghost" data-act="criarconvite">Novo convite</button></div>
      <p class="mute"><small>Vale por 24 horas e só pode ser usado uma vez. O link não leva a palavra da família.</small></p>`
      : '<button data-act="criarconvite">Criar convite</button>'}</div>`
    : `<div class="card"><h2>Convidar outro responsável</h2><p>Para o outro responsável acompanhar com você, a família precisa estar guardada no servidor. Hoje ela está só neste aparelho.</p><button data-act="criarfamilia">Guardar a família no servidor Compasso</button>
      <details class="fold" style="margin-top:14px"><summary>Já tenho uma família ou outro servidor</summary><div class="in">
      <form data-form="sync">
        <label for="su">Endereço de outro servidor <small class="mute">(deixe em branco para usar o servidor do Compasso)</small></label><input id="su" name="url" inputmode="url" placeholder="https://meu-servidor.exemplo" value="${esc(servidorPadrao(cfg.url) ? '' : cfg.url)}">
        <div class="row" style="margin:10px 0"><button type="button" class="ghost" data-act="criarfamilia">Criar família neste servidor</button></div>
        <label for="st">Palavra de uma família que já existe <small class="mute">(mínimo 8 letras, 12 se o servidor estiver na internet)</small></label><input id="st" name="token" minlength="8" autocomplete="off" autocapitalize="none">
        <input type="hidden" name="auto" value="on">
        <div class="row"><button type="submit">Entrar na família</button></div>
      </form></div></details></div>`;
  const guarda = `<div class="card"><h2>Onde os dados ficam</h2>
    ${srv ? `<p>A família está <b>${servidorPadrao(cfg.url) ? 'no servidor Compasso' : 'no servidor ' + esc(cfg.url)}</b>. Os aparelhos sincronizam sozinhos e o conteúdo vai cifrado: só quem tem a palavra da família consegue ler.</p>
      <div class="row"><button class="ghost" data-act="syncnow">Sincronizar agora</button></div>
      ${cfg.ultimo ? `<p class="mute"><small>Última sincronização: ${new Date(cfg.ultimo).toLocaleString('pt-BR')}</small></p>` : ''}
      ${cfg.erro ? `<div class="note warn">Última tentativa falhou: ${esc(cfg.erro)}</div>` : ''}
      <div class="note ok"><b>Palavra da família</b> (anote num lugar seguro; sem ela ninguém recupera os dados):
        <code class="big" style="margin-top:8px">${esc(cfg.token)}</code>
        <div class="row" style="margin-top:10px"><button class="ghost" data-act="palavracopiar">Copiar palavra</button></div></div>`
      : '<p>Agora os dados estão <b>só neste aparelho</b>: nada sai daqui. Use uma cópia de segurança de vez em quando.</p>'}
    <details class="fold"><summary>💾 Cópia de segurança</summary><div class="in"><p class="mute">Guarde uma cópia de vez em quando.</p>
      <div class="row"><button class="ghost" data-act="backup">Baixar cópia</button><button class="ghost" data-act="backupcopy">Copiar cópia</button></div>
      <label for="bk">Restaurar uma cópia <small class="mute">(substitui tudo neste aparelho)</small></label><input id="bk" type="file" accept=".json,application/json"></div></details>
    ${srv ? `<details class="fold"><summary>Parar de sincronizar neste aparelho</summary><div class="in"><p class="mute">Este aparelho deixa de sincronizar e esquece a palavra da família. Os dados continuam aqui. Anote a palavra antes, se quiser voltar depois.</p>
      <button class="ghost" data-act="sairfamilia">${sairArm ? 'Toque de novo para confirmar' : 'Voltar a usar só neste aparelho'}</button></div></details>` : ''}
    <details class="fold"><summary>Apagar tudo</summary><div class="in"><button class="danger" data-act="wipe">${wipeArm ? 'Toque de novo para apagar tudo' : 'Apagar todos os dados deste aparelho'}</button></div></details></div>`;
  const arquivo = `<details class="fold"><summary>📁 Enviar ou receber por arquivo (sem servidor)</summary><div class="in">
    
    ${c ? `<h3>Enviar ${esc(c.nome)}</h3>${shareCache && shareCache.childId === c.id ? `<p>Palavra-passe (diga pessoalmente ou por telefone, não junto com o arquivo):</p><code class="big">${esc(shareCache.pass)}</code>
      <div class="row" style="margin-top:12px">${canShareFiles ? '<button data-act="sharenative">Enviar por aproximação</button>' : ''}<button class="${canShareFiles ? 'ghost' : ''}" data-act="sharefile">Baixar arquivo</button><button class="ghost" data-act="sharecopy">Copiar código</button></div>`
      : `<button class="ghost" data-act="sharemake">Preparar envio</button>`}` : ''}
    <h3 style="margin-top:18px">Receber</h3>
    <label for="sf">Arquivo recebido (.compasso)</label><input id="sf" type="file" accept=".compasso,.json,application/json,text/plain">
    <label for="sc">Ou cole o código</label><textarea id="sc" placeholder='{"app":"compasso",...}'></textarea>
    <label for="sp">Palavra-passe</label><input id="sp" autocomplete="off" autocapitalize="none" placeholder="ex.: luz-trigo-farol-42">
    <p></p><button class="ghost" data-act="receive">Receber caminho</button></div></details>`;
  return layout(`<h1>Família</h1>
  ${entradaCard()}${pedidos}
  <div class="card"><h2>Quem está aqui</h2>
    ${pessoa(me, true)}${outros.map(t => pessoa(t, false)).join('')}
    ${S.children.length ? `<p class="mute" style="margin:12px 0 4px"><small>Filhos</small></p><div class="row">${S.children.map(k => `<span class="pill"><span style="color:${corDe(k)}">●</span> ${esc(k.nome)}</span>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:12px"><a class="btn ghost" href="#perfil">Meu perfil</a><a class="btn ghost" href="#crianca-nova">Cadastrar criança</a></div></div>
  ${convite}${guarda}${serverCard()}${arquivo}`, 'familia');
};
routes.compartilhar = () => routes.familia();

/* --- Acesso pelo servidor --- */
function serverCard() {
  if (!srvInfo) return '';
  const urls = srvInfo.enderecos?.length ? srvInfo.enderecos : [location.origin];
  const sameOrigin = (S.sync?.url || '').replace(/\/+$/, '') === location.origin;
  return `<div class="card"><h2>Abrir em outros aparelhos</h2>
    <p>Você está usando o Compasso pelo servidor da família. Em qualquer celular, tablet ou computador conectado ao mesmo Wi-Fi, abra no navegador:</p>
    ${urls.map(u => `<code class="big">${esc(u)}</code>`).join('<p></p>')}
    ${srvInfo.enderecosHttps?.length && !srvInfo.https ? `<p style="margin-top:14px"><b>Endereço seguro (https)</b>, para o ditado por voz e o envio de arquivo no celular:</p>${srvInfo.enderecosHttps.map(u => `<code class="big">${esc(u)}</code>`).join('<p></p>')}<p class="mute"><small>Na primeira vez o navegador avisa que o certificado é da própria casa: toque em “Avançado” e continue. Cada endereço guarda os dados separadamente; use a palavra da família para trazer tudo do servidor.</small></p>` : ''}
    <p class="mute"><small>No celular, use "Adicionar à tela inicial" para ter o ícone do Compasso. ${sameOrigin && S.sync?.token ? 'A sincronização com este servidor está ativa.' : 'Para os aparelhos compartilharem os dados, guarde a família no servidor em Família.'}</small></p>
    ${srvInfo.https ? '' : '<p class="mute"><small>Pela rede, sem HTTPS, o envio por arquivo com palavra-passe pode não funcionar no celular; a sincronização pelo servidor funciona normalmente.</small></p>'}</div>`;
}

/* --- Mais --- */
let wipeArm = false;
routes.mais = () => layout(`<h1>Mais</h1>
  <div class="list-rows">${rowLink('#familia', '👨‍👩‍👧', 'Família', pedidosPend.length ? `<b>${pedidosPend.length} pedido${pedidosPend.length > 1 ? 's' : ''} de entrada</b> · convidar, servidor e dados` : 'Quem está aqui, convidar, servidor e cópia de segurança')}</div>
  <h2 class="sec">Acompanhar</h2>
  <div class="list-rows">${rowLink('#evolucao', '📈', 'Evolução e relatório', 'O mês da criança e de cada responsável')}${rowLink('#equipe', '🤝', 'Educar em equipe', 'Pai e mãe juntos: papéis, combinados e cuidados')}${rowLink('#projeto', '🏡', 'Projeto educativo da família', 'Missão, valores e metas do ano')}</div>
  ${temaCard()}
  <h2 class="sec">Para mim</h2>
  <div class="list-rows">${rowLink('#formacao', '🕊️', 'Minha formação', 'Regra de vida dos pais, virtude e exame semanal')}${rowLink('#perfil', '🙂', 'Meu perfil', `${esc(S.me.nome)} · ${esc(tempName(S.me.temp))}`)}</div>
  <h2 class="sec">Crianças</h2>
  <div class="list-rows">${rowLink('#crianca', '🧒', 'Dados e cor da criança', 'Nome, data, desafios, retrato e paleta')}${rowLink('#crianca-nova', '➕', 'Cadastrar outra criança', 'Cada filho tem seu próprio caminho')}</div>
  <h2 class="sec">Aprender e ajustar</h2>
  <div class="list-rows">${rowLink('#fundamentos', '📖', 'Fundamentos', 'Por que o Compasso propõe o que propõe')}<a href="#mais" data-act="retour"><div class="ico" aria-hidden="true">🎈</div><div><b>Rever o tour</b><small>Um passeio rápido pelas telas do Compasso</small></div><span class="chev" aria-hidden="true">›</span></a></div>
  <details class="fold"><summary>📜 Leitura do evangelho e voz</summary><div class="in">
    
    <form data-form="leitura"><label for="lu">Endereço para ler o evangelho</label><input id="lu" name="url" inputmode="url" placeholder="${LEITURA_PADRAO}" value="${esc(S.leitura?.url || '')}"><p></p><button type="submit" class="ghost">Salvar</button></form>
    <p class="mute" style="margin-top:16px"><small>🎤 O ditado por voz usa o serviço do navegador e exige HTTPS ou localhost. Em http pela rede de casa, use o microfone do teclado do celular.</small></p></div></details>
  <p class="mute" style="text-align:center"><small>Compasso · versão 0.2 · Ad maiorem Dei gloriam</small></p>`, 'mais');

/* --- Em equipe: pai e mãe educando juntos --- */
const ORDEM_TEMP = ['colerico', 'sanguineo', 'melancolico', 'fleumatico'];
const PAR = {
  'colerico|colerico': ['Decisão rápida e firmeza: a casa tem direção clara.', 'Dois líderes disputam o comando. As discussões esquentam depressa e ninguém quer ceder.', 'Combinem quem decide em cada área e conversem a sós, nunca diante da criança.'],
  'colerico|sanguineo': ['Energia e iniciativa: muita ação e entusiasmo.', 'Podem agir sem pensar e deixar de lado os detalhes e a constância.', 'Escrevam os combinados e revisem toda semana. Um dos dois vigia a constância.'],
  'colerico|melancolico': ['Ação e profundidade: um decide, o outro enxerga os detalhes.', 'O colérico pode atropelar a sensibilidade do melancólico, que guarda a mágoa.', 'O colérico escuta antes de decidir; o melancólico diz o que sente logo, sem remoer.'],
  'colerico|fleumatico': ['Firmeza e calma: um impulsiona, o outro equilibra.', 'O fleumático pode parecer omisso, e o colérico, controlador.', 'Dividam tarefas com prazos claros e combinem como o fleumático avisa quando precisa de tempo.'],
  'sanguineo|sanguineo': ['Alegria e calor humano: a casa é animada e afetuosa.', 'Falta de ordem, esquecimentos e dificuldade de manter limites firmes.', 'Criem uma rotina visual e poucos limites que os dois cumpram. Ajudem-se a terminar o que começam.'],
  'sanguineo|melancolico': ['Afeto e profundidade: alegria que também sabe escutar.', 'O sanguíneo pode parecer superficial, e o melancólico, pesado.', 'Reservem um tempo calmo para conversar de verdade. O sanguíneo ouve sem brincar para fugir do assunto.'],
  'sanguineo|fleumatico': ['Leveza e paz: pouco conflito e muita convivência.', 'Podem evitar conflitos e adiar decisões e correções necessárias.', 'Escolham um dia fixo na semana para decidir o que está pendente e nomeiem juntos as correções difíceis.'],
  'melancolico|melancolico': ['Cuidado e fidelidade: planejam e cumprem.', 'Perfeccionismo, pessimismo e mágoas guardadas deixam a casa tensa.', 'Celebrem pequenas vitórias e falem das mágoas no mesmo dia, com calma.'],
  'melancolico|fleumatico': ['Estabilidade e reflexão: a casa é calma e previsível.', 'Pouca iniciativa e dificuldade de mudar o que não funciona.', 'Combinem uma mudança pequena por mês e quem a puxa.'],
  'fleumatico|fleumatico': ['Paciência e constância: ambiente tranquilo.', 'Falta de iniciativa. Os limites podem ficar frouxos e as decisões, para depois.', 'Definam quem dá o primeiro passo em cada área e usem lembretes.']
};
const parDe = (a, b) => { const [x, y] = [a, b].sort((p, q) => ORDEM_TEMP.indexOf(p) - ORDEM_TEMP.indexOf(q)); return PAR[x + '|' + y]; };
const AREAS_EQUIPE = ['Sono e ritual da noite', 'Refeições', 'Banho e higiene', 'Manhã e saída de casa', 'Saúde e pediatra', 'Oração e fé', 'Brincar e passeios', 'Disciplina e limites'];
const TIPOS_CUIDADO = ['Saúde', 'Alimentação', 'Sono', 'Comportamento', 'Rotina', 'Outro'];
const cuidadosDe = (c, k) => (c.cuidados || []).filter(x => !x.del && x.k === k).sort((a, b) => (a.ts || '').localeCompare(b.ts || ''));

routes.equipe = () => {
  const c = child(); if (!c) return routes.inicio();
  const tut = Object.entries(c.tutores || {}); tut.sort((a, b) => (a[0] === S.me.id ? -1 : b[0] === S.me.id ? 1 : 0));
  const outros = tut.filter(([id]) => id !== S.me.id), ct = childTemp(c), mt = S.me.temp;
  const eq = c.equipe || {}, minha = eq[S.me.id] || {};
  const pl = currentPlan(c), planos = Object.values(S.plans).filter(p => p.childId === c.id && p.semana === pl.semana);
  const quem = id => id === 'juntos' ? 'Juntos' : id === S.me.id ? 'Eu' : (c.tutores?.[id]?.nome || 'Outro responsável');
  const cartao = ([id, t]) => {
    const eu = id === S.me.id, T = t.temp ? TEMPS[t.temp.primario] : null, e = eq[id] || {}, p = planos.find(x => x.tutorId === id), foco = p?.metas.find(m => m.tipo === 'desafio');
    const dias = p ? weekDays(p).filter(d => d.on).length : 0;
    return `<div class="card"><div class="row"><span class="avatar" style="background:${eu ? 'var(--gold)' : 'var(--mute)'}">${esc(inicial(t.nome))}</span><div style="flex:1"><b style="font-size:18px">${esc(t.nome)}${eu ? ' (eu)' : ''}</b><br><small class="mute">${esc(t.papel || '')}</small></div>${T ? `<span class="tag" style="background:${T.cor}">${esc(tempName(t.temp))}</span>` : ''}</div>
    ${T && ct ? `<p style="margin-top:12px"><b>Com ${esc(c.nome)}:</b> ${esc(TEMP_COMBO[t.temp.primario][ct.primario])}</p>` : !T ? `<p class="mute" style="margin-top:12px">${eu ? '' : esc(t.nome) + ' '}${eu ? 'Faça o questionário de temperamento para ver como você se relaciona com ' + esc(c.nome) + '.' : 'ainda não fez o questionário de temperamento neste aparelho ou não sincronizou.'}</p>${eu ? '<a class="btn ghost" href="#temp-eu">Fazer agora</a>' : ''}` : `<p class="mute" style="margin-top:12px">Faça o questionário de temperamento de ${esc(c.nome)} para ver como cada um se relaciona com ${esc(c.nome)}.</p>${!ct ? '<a class="btn ghost" href="#temp-crianca">Fazer agora</a>' : ''}`}
    ${T ? `<details class="how" data-k="eq-${esc(id)}" ${openState['eq-' + id] ? 'open' : ''}><summary>Como colaborar e no que melhorar</summary>
      <p><b>Pode contribuir com</b></p><ul class="list">${T.forcas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p><b>Pontos de atenção</b></p><ul class="list">${T.riscos.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p><b>Virtude a cultivar:</b> ${esc(T.virtude)}</p><p><b>Na forma de educar</b></p><ul class="list">${T.tutor.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
    ${(e.funciona || e.desafia) ? `<div class="note">${e.funciona ? `<b>O que funciona:</b> ${esc(e.funciona)}<br>` : ''}${e.desafia ? `<b>O que desafia:</b> ${esc(e.desafia)}` : ''}</div>` : ''}
    ${foco ? `<p class="mute" style="margin:8px 0 0;font-size:15px">Foco desta semana: <b>${esc(foco.titulo)}</b> · ${dias} ${dias === 1 ? 'dia' : 'dias'} com ação</p>` : ''}</div>`;
  };
  const par = outros.length && mt && outros[0][1].temp ? parDe(mt.primario, outros[0][1].temp.primario) : null;
  const cuid = cuidadosDe(c, 'cuidado'), comb = cuidadosDe(c, 'combinado');
  const item = x => `<div class="entry"><div class="row sb"><span><span class="pill">${esc(x.tipo || '')}</span></span><button class="link" data-act="delcuidado" data-id="${esc(x.id)}" aria-label="Remover">Remover</button></div><p style="margin:6px 0 0;white-space:pre-wrap">${esc(x.texto)}</p><small class="mute">${esc(x.autor || '')}</small></div>`;
  const div = c.divisao || {};
  return layout(`<p><a href="#eu">‹ Eu</a></p><h1>Educar ${esc(c.nome)} em equipe</h1>
  
  ${tut.map(cartao).join('')}
  ${par ? `<h2 class="sec">Nossa combinação</h2><div class="card" style="margin-top:0"><p><b>O que vocês têm de bom juntos</b><br>${esc(par[0])}</p><p><b>Ponto de atenção</b><br>${esc(par[1])}</p><div class="note"><b>Como colaborar:</b> ${esc(par[2])}</div></div>` : outros.length ? '<div class="note">Quando os dois fizerem o questionário de temperamento, aqui aparece como vocês se completam e no que prestar atenção.</div>' : ''}
  <h2 class="sec">Minha relação com ${esc(c.nome)}</h2>
  <form data-form="equipe" class="card" style="margin-top:0">
    <label for="ef">O que mais funciona entre nós?</label><textarea id="ef" name="funciona" style="min-height:76px">${esc(minha.funciona)}</textarea>
    <label for="ed">O que mais me desafia com ${esc(c.nome)}?</label><textarea id="ed" name="desafia" style="min-height:76px">${esc(minha.desafia)}</textarea>
    <p></p><button class="ghost" type="submit">Salvar</button></form>
  <h2 class="sec">Quem faz o quê</h2>
  <div class="card" style="margin-top:0">
    ${AREAS_EQUIPE.map(a => `<div class="entry"><label style="margin:0 0 6px" for="dv-${esc(a)}">${esc(a)}</label><select id="dv-${esc(a)}" data-div="${esc(a)}"><option value="">Ainda não combinamos</option><option value="juntos" ${div[a]?.quem === 'juntos' ? 'selected' : ''}>Juntos</option>${tut.map(([id, t]) => `<option value="${esc(id)}" ${div[a]?.quem === id ? 'selected' : ''}>${esc(quem(id))}</option>`).join('')}</select></div>`).join('')}</div>
  <h2 class="sec">Combinados do casal</h2>
  <div class="card" style="margin-top:0">
    ${comb.length ? comb.map(item).join('') : '<p class="mute">Ainda sem combinados.</p>'}
    <form data-form="cuidado" data-k="combinado"><input type="hidden" name="tipo" value="Combinado"><label for="cb1">Novo combinado</label><textarea id="cb1" name="texto" required style="min-height:64px" placeholder="Ex.: Nada de telas durante as refeições, nem para nós."></textarea><p></p><button class="ghost" type="submit">Adicionar combinado</button></form></div>
  <h2 class="sec">Cuidados especiais</h2>
  <div class="card" style="margin-top:0">
    ${cuid.length ? cuid.map(item).join('') : '<p class="mute">Ainda sem registros.</p>'}
    <form data-form="cuidado" data-k="cuidado"><label for="cc1">Tipo</label><select id="cc1" name="tipo">${TIPOS_CUIDADO.map(t => `<option>${t}</option>`).join('')}</select><label for="cc2">O que o outro precisa saber</label><textarea id="cc2" name="texto" required style="min-height:64px" placeholder="Ex.: Alergia a ovo. Acalma com a música baixinha."></textarea><p></p><button class="ghost" type="submit">Adicionar</button></form></div>
  <details class="fold" data-k="reuniao" ${openState.reuniao ? 'open' : ''}><summary>Conversa semanal do casal</summary><div class="in">${reuniaoBloco(c)}</div></details>`, 'eu');
};

/* --- Nós dois e a criança: como os perfis se relacionam --- */
routes.responsavel = id => {
  let c = child(); if (!c?.tutores?.[id]) c = S.children.find(k => k.tutores?.[id]) || c;
  const t = c?.tutores?.[id];
  if (!t || id === S.me.id) return routes.eu();
  const me = S.me, mt = me.temp, ot = t.temp, ct = childTemp(c);
  const TM = mt ? TEMPS[mt.primario] : null, TO = ot ? TEMPS[ot.primario] : null, TC = ct ? TEMPS[ct.primario] : null;
  const par = mt && ot ? parDe(mt.primario, ot.primario) : null;
  const div = c.divisao || {}, nome = n => n;
  const dele = AREAS_EQUIPE.filter(a => div[a]?.quem === id), meu = AREAS_EQUIPE.filter(a => div[a]?.quem === me.id), juntos = AREAS_EQUIPE.filter(a => div[a]?.quem === 'juntos');
  const comb = cuidadosDe(c, 'combinado'), cuid = cuidadosDe(c, 'cuidado');
  const chip = (T, p, n) => T ? '<span class="tag" style="background:' + T.cor + '">' + esc(n) + ': ' + esc(tempName(p)) + '</span>' : '<span class="pill">' + esc(n) + ': sem temperamento</span>';
  const falta = [];
  if (!mt) falta.push('<a href="#temp-eu">Faça o seu questionário</a>');
  if (!ot) falta.push(esc(t.nome) + ' ainda não fez o questionário (ou não sincronizou)');
  if (!ct) falta.push('<a href="#temp-crianca">Faça o questionário de ' + esc(c.nome) + '</a>');
  const trio = TM && TO && TC ? (() => {
    const mesmo = mt.primario === ot.primario;
    const forte = [...new Set([TM, TO].map(x => x.nome.toLowerCase()))].join(' e ');
    return '<p>' + esc(c.nome) + ' (' + esc(TC.nome.toLowerCase()) + ') convive com dois jeitos de educar: ' + (mesmo ? 'os dois são ' + esc(forte) + ', então a criança recebe uma mensagem muito parecida dos dois. Falta o contraste: um dos dois pode ajudar com o que ' + esc(TC.nome.toLowerCase()) + ' precisa e vocês não têm de natural.' : 'um mais ' + esc(TM.nome.toLowerCase()) + ' e outro mais ' + esc(TO.nome.toLowerCase()) + '. Isso dá variedade, mas só funciona se os limites forem os mesmos.') + '</p>'
      + '<p><b>Cuidado com ' + esc(c.nome) + ':</b> ' + esc(TC.riscos[0]) + '. Vocês dois precisam responder a isso do mesmo jeito.</p>'
      + '<p><b>Virtude a cultivar em ' + esc(c.nome) + ':</b> ' + esc(TC.virtude) + '.</p>';
  })() : '';
  return layout('<p><a href="#equipe">‹ Educar em equipe</a></p>'
  + '<div class="hero" style="margin-top:4px"><div><span class="pill">Nós dois e ' + esc(c.nome) + '</span><h1 style="margin-top:8px">' + esc(me.nome) + ' e ' + esc(t.nome) + '</h1><p>Como seus perfis se completam e como educam ' + esc(c.nome) + ' juntos.</p></div>' + LOGO(92, 'logo') + '</div>'
  + '<div class="chips" style="margin:0 4px 8px">' + chip(TM, mt, me.nome) + chip(TO, ot, t.nome) + chip(TC, ct, c.nome) + '</div>'
  + (falta.length ? '<div class="note">Para ver tudo aqui: ' + falta.join('; ') + '.</div>' : '')
  + '<h2 class="sec">Entre vocês dois</h2>'
  + (par ? '<div class="card" style="margin-top:0"><p><b>O que têm de bom juntos</b><br>' + esc(par[0]) + '</p><p><b>Ponto de atenção</b><br>' + esc(par[1]) + '</p><div class="note"><b>Como colaborar:</b> ' + esc(par[2]) + '</div></div>'
    + '<div class="card"><p style="margin-top:0"><b>' + esc(me.nome) + ' pode ajudar ' + esc(t.nome) + ' com</b></p><ul class="list">' + TM.forcas.slice(0, 3).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><p><b>' + esc(t.nome) + ' pode ajudar ' + esc(me.nome) + ' com</b></p><ul class="list">' + TO.forcas.slice(0, 3).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>'
    : '')
  + '<h2 class="sec">Vocês dois com ' + esc(c.nome) + '</h2>'
  + '<div class="card" style="margin-top:0">'
  + (TM && TC ? '<p style="margin-top:0"><b>' + esc(me.nome) + ' e ' + esc(c.nome) + '</b><br>' + esc(TEMP_COMBO[mt.primario][ct.primario]) + '</p>' : '<p class="mute" style="margin-top:0">' + esc(me.nome) + ' e ' + esc(c.nome) + ': falta um questionário.</p>')
  + (TO && TC ? '<p><b>' + esc(t.nome) + ' e ' + esc(c.nome) + '</b><br>' + esc(TEMP_COMBO[ot.primario][ct.primario]) + '</p>' : '<p class="mute">' + esc(t.nome) + ' e ' + esc(c.nome) + ': falta um questionário.</p>')
  + '</div>' + (trio ? '<div class="card"><p style="margin-top:0"><b>Os três juntos</b></p>' + trio + '</div>' : '')
  + '<h2 class="sec">Na prática</h2><div class="card" style="margin-top:0">'
  + '<p style="margin-top:0"><b>' + esc(me.nome) + ' cuida de</b></p>' + (meu.length ? '<div class="chips">' + meu.map(a => '<span class="pill">' + esc(a) + '</span>').join('') + '</div>' : '<p class="mute" style="margin:0">Nada combinado ainda.</p>')
  + '<p style="margin-top:14px"><b>' + esc(t.nome) + ' cuida de</b></p>' + (dele.length ? '<div class="chips">' + dele.map(a => '<span class="pill">' + esc(a) + '</span>').join('') + '</div>' : '<p class="mute" style="margin:0">Nada combinado ainda.</p>')
  + (juntos.length ? '<p style="margin-top:14px"><b>Fazem juntos</b></p><div class="chips">' + juntos.map(a => '<span class="pill">' + esc(a) + '</span>').join('') + '</div>' : '')
  + '</div>'
  + (comb.length ? '<div class="card"><p style="margin-top:0"><b>Combinados do casal</b></p><ul class="list">' + comb.map(x => '<li>' + esc(x.texto) + '</li>').join('') + '</ul></div>' : '')
  + (cuid.length ? '<div class="card"><p style="margin-top:0"><b>Cuidados especiais com ' + esc(c.nome) + '</b></p><ul class="list">' + cuid.map(x => '<li><b>' + esc(x.tipo || '') + ':</b> ' + esc(x.texto) + '</li>').join('') + '</ul></div>' : '')
  + '<p style="text-align:center"><a class="btn" href="#equipe">Combinar e editar em equipe ›</a></p>', '');
};

/* --- Caminho: pilares, projetos e árvore --- */
const idadeTxt = m => m >= 999 ? 'sempre' : m < 12 ? m + (m === 1 ? ' mês' : ' meses') : m % 12 === 0 ? (m / 12) + (m === 12 ? ' ano' : ' anos') : Math.floor(m / 12) + ' ano' + (m >= 24 ? 's' : '') + ' e ' + (m % 12) + ' m';
function projEstado(c, p) {
  const reg = c.projetos?.[p.id];
  if (reg?.estado === 'concluido') return 'concluido';
  if (p.especial === 'sono') return c.sono?.ativo ? 'ativo' : c.sono?.planejado ? 'planejado' : c.sono ? 'escolhido' : 'sugerido';
  if (p.id === 'equipe') return Object.keys(c.divisao || {}).length || cuidadosDe(c, 'combinado').length ? 'ativo' : 'sugerido';
  if (p.id === 'evangelho') return gospelStreak() > 0 ? 'ativo' : 'sugerido';
  if (p.id === 'fefam') return S.familia.areas?.fe ? 'ativo' : 'sugerido';
  if (reg?.estado === 'planejado' && reg.inicio) return 'planejado';
  if (c.desafios?.includes(p.desafio)) return 'ativo';
  if (reg?.estado === 'dispensado') return 'dispensado';
  return 'sugerido';
}
function projScore(c, p) {
  const m = c.nascimento ? Math.max(0, ageMonths(c.nascimento)) : 0, st = stageOf(c), t = childTemp(c)?.primario;
  let s = 0;
  if (p.desafio && c.desafios?.includes(p.desafio)) s += 5;
  if (p.desafio && DEFAULT_DESAFIO[st.id] === p.desafio) s += 2;
  if (({ colerico: ['obediencia', 'birras'], melancolico: ['separacao', 'tempo'], sanguineo: ['rotina', 'obediencia'], fleumatico: ['fala', 'alimentacao'] }[t] || []).includes(p.id)) s += 1.5;
  if (p.idade[1] < 900) { const c0 = (p.idade[0] + p.idade[1]) / 2, span = Math.max(6, (p.idade[1] - p.idade[0]) / 2); s += Math.max(0, 1 - Math.abs(m - c0) / span); }
  if (p.especial === 'sono' && m >= 4 && !c.sono) s += 1;
  return s;
}
function projetosDe(c) {
  const m = c.nascimento ? ageMonths(c.nascimento) : 0, gest = m < 0, out = [];
  for (const p of PROJETOS) {
    const estado = projEstado(c, p), noPrazo = !gest ? m >= p.idade[0] - 1 && m <= p.idade[1] : p.idade[0] === 0 && p.especial !== 'sono';
    if (estado === 'sugerido' && (!noPrazo || p.soSeEscolhido)) continue;
    if (estado === 'dispensado') continue;
    out.push({ p, estado, score: projScore(c, p) });
  }
  return out;
}
const projStatus = (c, p, e) => e === 'ativo' ? (p.habito ? 'Em prática' : 'Em andamento') : e === 'concluido' ? 'Conquistado ✓' : e === 'escolhido' ? 'Método escolhido: falta a data' : e === 'planejado' ? (() => { const d = p.especial === 'sono' ? c.sono.planejado : c.projetos?.[p.id]?.inicio, n = d ? diasAte(d) : 0; return n > 0 ? `Começa em ${n} ${n === 1 ? 'dia' : 'dias'}` : 'Começa hoje'; })() : 'Sugerido para esta fase';
const projHref = p => p.link || (p.especial === 'sono' ? '#sono' : '#proj-' + p.id);
const ORD_EST = { ativo: 0, planejado: 1, escolhido: 1, concluido: 3, sugerido: 2 };
const segCaminho = on => `<div class="seg segl" role="tablist" aria-label="Forma de ver"><a href="#caminho" class="${on === 'arvore' ? 'on' : ''}">Árvore</a><a href="#caminho-lista" class="${on === 'lista' ? 'on' : ''}">Lista</a></div>`;
function projetoFamiliaCard() {
  const f = S.familia, v = (f.virtudes || []).map(id => VIRT_ACOES[id]?.nome).filter(Boolean);
  return `<a class="next soft" href="#projeto"><span class="kick">O porquê de tudo: projeto educativo da família</span><b>${f.missao ? esc(f.missao.length > 110 ? f.missao.slice(0, 110) + '…' : f.missao) : 'Ainda não escreveram a missão da família'}</b>${v.length ? `<span class="d">Virtudes escolhidas: ${v.map(esc).join(', ')}</span>` : '<span class="d">Escolham as virtudes que querem cultivar. O plano semanal nasce delas.</span>'}<span class="go">${f.missao ? 'Ver e ajustar' : 'Escrever agora'} ›</span></a>`;
}
routes['caminho-lista'] = () => {
  const c = child(); if (!c) return routes.inicio();
  const ps = projetosDe(c), st = stageOf(c);
  const bloco = pil => {
    const lista = ps.filter(x => x.p.pilar === pil.id).sort((a, b) => (ORD_EST[a.estado] - ORD_EST[b.estado]) || b.score - a.score);
    return `<h2 class="sec">${pil.e} ${esc(pil.nome)} <span class="pill">${esc(pil.papel.toLowerCase())}</span></h2>
    <div class="list-rows">${lista.length ? lista.map(({ p, estado }) => rowLink(projHref(p), p.e, esc(p.nome), `<span class="est est-${estado}">${esc(projStatus(c, p, estado))}</span>`)).join('') : '<div style="padding:14px 16px" class="mute">Nada sugerido para esta fase.</div>'}</div>`;
  };
  return layout(`<h1>O caminho de ${esc(c.nome)}</h1>
  ${segCaminho('lista')}${projetoFamiliaCard()}
  <div class="list-rows slim">${rowLink('#evolucao', '📈', 'Evolução e relatório do mês', 'O que foi feito, o que melhorou e onde ter atenção')}</div>
  ${['fe', 'vinculo', 'corpo', 'carater'].map(id => bloco(PILARES.find(p => p.id === id))).join('')}
  <p style="text-align:center;margin-top:18px"><a href="#trilhas">Biblioteca de trilhas e marcos ›</a></p>`, 'trilhas');
};
routes.arvore = routes.caminho;
function virtudesEmFruto(c) {
  const m = new Map();
  for (const p of Object.values(S.plans)) { if (p.childId !== c.id) continue; for (const mt of p.metas) if (mt.tipo === 'virtude' && mt.acoes.some(a => a.feito.length)) { const n = mt.titulo.replace('Virtude da semana: ', ''); m.set(n, (m.get(n) || 0) + 1); } }
  for (const pr of PROJETOS) if (c.projetos?.[pr.id]?.estado === 'concluido') m.set(pr.virtude, (m.get(pr.virtude) || 0) + 3);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function arvoreSvg(c) {
  const ps = projetosDe(c), ORD = { ativo: 0, planejado: 1, escolhido: 1, concluido: 2, sugerido: 3 };
  const pick = id => ps.filter(x => x.p.pilar === id && x.estado !== 'concluido').sort((a, b) => (ORD[a.estado] - ORD[b.estado]) || b.score - a.score).slice(0, id === 'fe' ? 3 : id === 'vinculo' ? 3 : 4).sort((a, b) => ps.indexOf(a) - ps.indexOf(b));
  const bez = (P0, C, P2, t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1]];
  const nodo = ({ p, estado }, x, y, lbl) => {
    const cls = estado === 'ativo' ? 'ta' : estado === 'concluido' ? 'tc' : estado === 'planejado' || estado === 'escolhido' ? 'tp' : 'ts';
    const ly = lbl === 'up' ? y - 17 : lbl === 'down' ? y + 25 : y + 4, anc = lbl === 'left' ? 'end' : lbl === 'right' ? 'start' : 'middle', lx = lbl === 'left' ? x - 17 : lbl === 'right' ? x + 17 : x;
    return `<a href="${projHref(p)}" aria-label="${esc(p.nome)}: ${esc(projStatus(c, p, estado))}"><circle class="tn ${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12"/><text class="te" x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle">${estado === 'concluido' ? '✓' : p.e}</text><text class="tl" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anc}">${esc(p.curto)}</text></a>`;
  };
  const ramo = (lado, lista) => {
    const s = lado === 'e' ? -1 : 1, P0 = [180 + s * 6, 305], C = [180 + s * 30, 232], P2 = [180 + s * 104, 134];
    return `<path class="tg" d="M${P0} Q${C} ${P2}" />` + `<ellipse class="tf f-${lado}" cx="${180 + s * 70}" cy="206" rx="74" ry="78"/>` + lista.map((x, i) => { const t = lista.length === 1 ? .8 : .3 + i * (.68 / (lista.length - 1)), [px, py] = bez(P0, C, P2, t); return nodo(x, px, py, lado === 'e' ? 'left' : 'right'); }).join('');
  };
  const vin = pick('vinculo'), fe = pick('fe'), fr = PROJETOS.filter(p => c.projetos?.[p.id]?.estado === 'concluido'), mostra = fr.slice(0, 8);
  const fruitsSvg = mostra.length ? mostra.map((p, i) => { const row = Math.floor(i / 4), n = Math.min(4, mostra.length - row * 4), j = i % 4, x = 180 + (j - (n - 1) / 2) * 84, y = 50 + row * 48; return `<a href="${projHref(p)}" aria-label="Conquistado: ${esc(p.fruto)}"><circle class="fr" cx="${x}" cy="${y}" r="14"/><text class="te" x="${x}" y="${y + 4.5}" text-anchor="middle">${p.e}</text><text class="tl" x="${x}" y="${y + 27}" text-anchor="middle">${esc(p.fruto)}</text></a>`; }).join('') + (fr.length > 8 ? `<text class="tl" x="340" y="60" text-anchor="end">+${fr.length - 8}</text>` : '') : [0, 1, 2, 3].map(j => `<circle class="fr0" cx="${180 + (j - 1.5) * 56}" cy="62" r="13"/>`).join('') + '<text class="tl" x="180" y="96" text-anchor="middle">cada projeto conquistado vira um fruto</text>';
  const raizes = [[[180, 420], [150, 474], [70, 520]], [[180, 420], [180, 480], [180, 548]], [[180, 420], [210, 474], [290, 520]]];
  const rs = raizes.map((r, i) => `<path class="tr" d="M${r[0]} Q${r[1]} ${r[2]}"/>`).join('') + fe.map((x, i) => { const r = raizes[fe.length === 1 ? 1 : fe.length === 2 ? [0, 2][i] : i]; return nodo(x, r[2][0], r[2][1], i === 1 ? 'down' : 'down'); }).join('');
  const tr = vin.map((x, i) => nodo(x, i % 2 ? 214 : 146, 322 + i * 34, i % 2 ? 'right' : 'left')).join('');
  return `<svg class="tree" viewBox="0 0 360 620" role="img" aria-label="Árvore de ${esc(c.nome)}: fé nas raízes, vínculo no tronco, corpo e caráter nos galhos, virtudes como frutos">
  <path class="ts0" d="M0 420 Q180 408 360 420 L360 620 L0 620Z"/>
  ${ramo('e', pick('corpo'))}${ramo('d', pick('carater'))}
  <path class="tt" d="M162 420 C166 370 170 330 168 292 L192 292 C190 330 194 370 198 420Z"/>
  ${rs}${tr}
  <text class="tp0" x="180" y="22" text-anchor="middle">FRUTOS · HÁBITOS CONQUISTADOS</text>${fruitsSvg}
  <text class="tp1" x="62" y="296" text-anchor="middle">CORPO E RITMO</text><text class="tp1" x="300" y="296" text-anchor="middle">CARÁTER</text>
  <text class="tp1" x="96" y="414" text-anchor="middle">VÍNCULO · TRONCO</text><text class="tp1" x="180" y="604" text-anchor="middle">FÉ · RAÍZES</text></svg>`;
}
routes.caminho = () => {
  const c = child(); if (!c) return routes.inicio();
  const fr = PROJETOS.filter(p => c.projetos?.[p.id]?.estado === 'concluido'), mk = Object.values(S.marcos[c.id] || {}).filter(x => x.v).length, ativos = projetosDe(c).filter(x => x.estado === 'ativo' && !x.p.habito).length;
  return layout(`<h1>A árvore de ${esc(c.nome)}</h1>
  ${segCaminho('arvore')}
  <div class="card treec">${arvoreSvg(c)}
    <p class="calleg" style="justify-content:center"><span><i class="tl1 ta"></i>Em andamento</span><span><i class="tl1 tp"></i>Começa logo</span><span><i class="tl1 ts"></i>Sugerido</span><span><i class="tl1 tc"></i>Fruto: conquistado</span></p></div>
  <div class="card"><p style="margin-top:0"><b>${fr.length}</b> ${fr.length === 1 ? 'hábito conquistado' : 'hábitos conquistados'} · <b>${ativos}</b> ${ativos === 1 ? 'projeto' : 'projetos'} em andamento · <b>${mk}</b> ${mk === 1 ? 'marco' : 'marcos'} do desenvolvimento</p>
    ${fr.length ? `<ul class="list">${fr.map(p => `<li>${p.e} <b>${esc(p.fruto)}</b>: consolidou ${esc(p.virtude.toLowerCase())}</li>`).join('')}</ul>` : ''}</div>
  <h2 class="sec">Como ler a árvore</h2>
  <div class="card" style="margin-top:0"><ul class="list">
    <li><b>Raízes, a fé:</b> invisíveis e essenciais. Sem elas, nada se sustenta.</li>
    <li><b>Tronco, o vínculo:</b> o amor seguro entre os pais e entre pais e filho. Tudo passa por aqui.</li>
    <li><b>Galhos, corpo e caráter:</b> os hábitos do corpo (sono, mesa, rotina) e a vontade educada crescem juntos.</li>
    <li><b>Brotos:</b> os projetos em andamento em cada galho.</li>
    <li><b>Frutos:</b> hábitos conquistados, cada um com a virtude que consolidou. É o que o Compasso quer ver amadurecer.</li></ul>
    <p class="mute" style="margin-bottom:0"><small>Os projetos mudam com a idade e com o jeito de ${esc(c.nome)}. O que já foi conquistado vira base para os próximos.</small></p></div>
  <p style="text-align:center"><a href="#caminho">Ver em lista e escolher projetos ›</a></p>`, 'trilhas');
};
const PREP_GEN = [
  { t: 'Base', a: p => [`Ler a trilha e o "Como fazer" de ${p.curto.toLowerCase()}`, 'Observar por alguns dias como é hoje e anotar no diário', 'Conversar com o outro responsável sobre o que querem mudar'] },
  { t: 'Combinados e ambiente', a: p => ['Combinar quem faz o quê e como reagir nos dias difíceis', 'Preparar o ambiente e o que for preciso', 'Explicar a novidade à criança com palavras simples e alegres'] },
  { t: 'Últimos dias', a: p => ['Reler o passo a passo e escolher um primeiro dia sem viagens ou visitas', 'Repassar o combinado com o outro responsável', 'Descansar: começar com calma ajuda'] }
];
function projSync(c) {
  let ch = false;
  for (const [id, r] of Object.entries(c.projetos || {})) {
    if (r.estado !== 'planejado' || !r.inicio || r.inicio > localDate()) continue;
    const p = PROJETOS.find(x => x.id === id); if (p?.desafio) c.desafios = [p.desafio, ...(c.desafios || []).filter(x => x !== p.desafio)];
    r.estado = 'ativo'; r.inicio = localDate(); r.ts = now(); ch = true;
  }
  if (ch) { c.atualizado = now(); save(); }
  return ch;
}
function projReg(c, id, o) { c.projetos = c.projetos || {}; c.projetos[id] = Object.assign({}, c.projetos[id], o, { ts: now() }); c.atualizado = now(); }
function projIniciar(c, id) {
  const p = PROJETOS.find(x => x.id === id); if (!p?.desafio) return;
  c.desafios = [p.desafio, ...(c.desafios || []).filter(x => x !== p.desafio)];
  projReg(c, id, { estado: 'ativo', inicio: localDate() }); save(); refazPlano(c); render(); window.scrollTo(0, 0); toast('Projeto iniciado. O plano da semana já inclui ele.');
}
function projAgenda(c, id, d) {
  if (d < localDate()) { toast('Escolha uma data a partir de hoje.'); return; }
  if (d === localDate()) { projIniciar(c, id); return; }
  calSel = null; calMes = null;
  projReg(c, id, { estado: 'planejado', inicio: d, agendadoEm: c.projetos?.[id]?.agendadoEm || localDate() }); save(); refazPlano(c); render(); toast('Data marcada: ' + fmtDate(d) + '.');
}
function agendaAlvo(c, d) { if (calAlvo === 'sono') agendaSono(c, d); else projAgenda(c, calAlvo, d); }
function calCtx(c) {
  if (calAlvo === 'sono') return { sem: SONO_METODOS[c.sono.metodo].passos.length, planejado: c.sono.planejado, agendadoEm: c.sono.agendadoEm };
  const r = c.projetos?.[calAlvo] || {}; return { sem: 3, planejado: r.estado === 'planejado' ? r.inicio : null, agendadoEm: r.agendadoEm };
}
routes.proj = id => {
  const c = child(), p = PROJETOS.find(x => x.id === id); if (!c || !p) return routes.caminho();
  if (p.especial === 'sono') return routes.sono();
  const pil = PILARES.find(x => x.id === p.pilar), est = projEstado(c, p), reg = c.projetos?.[id] || {}, des = DESAFIOS.find(d => d.id === p.desafio), st = stageOf(c);
  const acoes = des ? (des.fase?.[st.id] || des.acoes[isSmall(st) ? 'peq' : 'gde']) : [], t = childTemp(c)?.primario;
  calAlvo = id; if (!calSel && reg.estado === 'planejado') calSel = reg.inicio; if (!calMes) { const b = calSel || localDate(); calMes = new Date(+b.slice(0, 4), +b.slice(5, 7) - 1, 1); }
  const porque = [`Costuma fazer sentido entre ${idadeTxt(p.idade[0])} e ${idadeTxt(p.idade[1])}.`, c.desafios?.includes(p.desafio) ? 'Vocês marcaram como desafio.' : '', DEFAULT_DESAFIO[st.id] === p.desafio ? `É um foco comum na fase ${st.curto}.` : '', ({ colerico: ['obediencia', 'birras'], melancolico: ['separacao', 'tempo'], sanguineo: ['rotina', 'obediencia'], fleumatico: ['fala', 'alimentacao'] }[t] || []).includes(p.id) ? `Combina com o jeito ${TEMPS[t].nome.toLowerCase()} de ${c.nome}.` : ''].filter(Boolean);
  const dias = reg.estado === 'planejado' && reg.inicio ? diasAte(reg.inicio) : 0;
  const agenda = est === 'concluido' ? '' : `<h2 class="sec">${est === 'ativo' ? 'Recomeçar com data' : 'Quando vocês querem começar?'}</h2><div class="card" style="margin-top:0">
    ${est === 'planejado' ? `<p style="margin-top:0;font-size:19px"><b>${esc(fmtDate(reg.inicio))}</b> · faltam ${dias} ${dias === 1 ? 'dia' : 'dias'}</p><p class="mute">Até lá o plano da semana traz a preparação.</p><p style="margin:0 0 6px"><b>No calendário</b></p><ul class="calph">${fasesDe(reg.inicio, true).map(f => `<li><b>${esc(f.t)}</b><span>${f.de === f.ate ? esc(dcurto(f.de)) : esc(dcurto(f.de)) + ' a ' + esc(dcurto(f.ate))}</span></li>`).join('')}<li><b>Começa o projeto</b><span>${esc(dcurto(reg.inicio))}</span></li></ul>` : ''}
    ${calShow(id, est === 'ativo') ? `<p style="margin:0 0 8px"><b>Escolha o dia de início</b></p><form data-form="sonodata"><div id="cal-box" class="cal">${calHtml(c)}</div></form>
    <p class="mute" style="margin:14px 0 8px"><small>Ou escolha rápido</small></p><div class="chips">${[[7, 'Em 1 semana'], [14, 'Em 2 semanas'], [30, 'Em 1 mês']].map(([n, tx]) => `<button type="button" class="ghost" data-act="sonoem" data-d="${n}">${tx}</button>`).join('')}</div>
    ${est !== 'ativo' ? `<p style="margin:14px 0 0"><button class="big" data-act="projstart" data-id="${id}">Começar hoje</button></p>` : ''}` : calBtn(id, reg.inicio)}
    ${est === 'planejado' ? `<p style="text-align:center;margin:12px 0 0"><button class="link" data-act="projics" data-id="${id}">Adicionar ao calendário do celular</button> · <button class="link" data-act="projlimpa" data-id="${id}">Tirar a data</button></p>` : ''}</div>`;
  return layout(`<p><a href="#caminho">‹ O caminho</a></p>
  <div class="hero" style="margin-top:4px"><div><span class="pill">${pil.e} ${esc(pil.nome)}</span><h1 style="margin-top:8px">${esc(p.nome)}</h1><p>${esc(projStatus(c, p, est))} · ${esc(p.virtude)}</p></div>${LOGO(92, 'logo')}</div>
  <div class="card"><p style="margin-top:0">${esc(p.desc)}</p>${est === 'sugerido' || est === 'dispensado' ? `<p><b>Por que sugerimos</b></p><ul class="list">${porque.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p class="mute" style="margin:0"><small>Virtude que este projeto trabalha: ${esc(p.virtude)}.</small></p></div>
  ${est === 'ativo' && acoes.length ? projFase(c, p, acoes, st) : ''}
  ${est === 'concluido' ? `<div class="note ok">Conquistado${reg.fim ? ' em ' + esc(fmtDate(reg.fim)) : ''}. O que vocês construíram aqui é base para os próximos projetos.</div><button class="ghost" data-act="projback" data-id="${id}">Reabrir este projeto</button>` : ''}
  ${agenda}
  <p style="text-align:center;margin-top:16px">${des ? `<a href="#trilha-${des.modulo}">Ler a trilha ›</a>` : ''}</p>
  <p style="text-align:center">${est === 'ativo' || est === 'planejado' ? `<button class="link" data-act="projdone" data-id="${id}">Já conquistamos</button> · <button class="link" data-act="projskip" data-id="${id}">Pausar</button>` : est === 'sugerido' ? `<button class="link" data-act="projdone" data-id="${id}">Já está resolvido</button> · <button class="link" data-act="projskip" data-id="${id}">Não é para agora</button>` : est === 'dispensado' ? `<button class="link" data-act="projback" data-id="${id}">Voltar a sugerir</button>` : ''}</p>`, 'trilhas');
};
/* --- Para esta fase: passos com marcação, dias restantes e gráfico --- */
const PASSO_DIAS = 14;
let projVista = 'lista';
function passosDe(c, p, acoes, st) {
  const reg = c.projetos?.[p.id] || {}, hoje = localDate();
  return acoes.map((t, i) => { const k = st.id + ':' + i, s = (reg.passos || {})[k] || {}, dias = s.dias || [], n = dias.length, falta = Math.max(0, PASSO_DIAS - n); return { t, i, k, dias, n, falta, ok: !!s.ok || falta === 0, manual: !!s.ok, hoje: dias.includes(hoje) }; });
}
function projFase(c, p, acoes, st) {
  const L = passosDe(c, p, acoes, st), hoje = localDate(), ativos = L.filter(x => !x.ok), todos = L.length;
  const pct = todos ? Math.round(L.reduce((s, x) => s + (x.ok ? PASSO_DIAS : Math.min(x.n, PASSO_DIAS)), 0) / (todos * PASSO_DIAS) * 100) : 0;
  const diaOk = ativos.length ? ativos.every(x => x.hoje) : true, feitosHoje = L.filter(x => x.hoje).length;
  const tg = `<div class="row" style="gap:8px;margin:0 0 12px" role="group" aria-label="Visão"><button type="button" class="chipb ${projVista === 'lista' ? 'on' : ''}" data-act="projvista" data-v="lista" aria-pressed="${projVista === 'lista'}">📝 Hoje</button><button type="button" class="chipb ${projVista === 'grafico' ? 'on' : ''}" data-act="projvista" data-v="grafico" aria-pressed="${projVista === 'grafico'}">📈 Evolução</button></div>`;
  const banner = !todos ? '' : !ativos.length ? `<div class="note ok" style="text-align:center"><span style="font-size:34px" aria-hidden="true">🏅</span><br><b>Fase concluída!</b> Todos os passos estão firmes. Que tal marcar o projeto como conquistado?</div>`
    : diaOk ? `<div class="note ok" style="text-align:center"><span style="font-size:34px" aria-hidden="true">🌟</span><br><b>Dia cumprido!</b> Pequenos passos todo dia formam o hábito. Parabéns!</div>` : '';
  let body;
  if (projVista === 'grafico') {
    const dias = [...Array(14)].map((_, i) => addD(hoje, i - 13)), cont = dias.map(d => L.filter(x => x.dias.includes(d)).length), mx = Math.max(1, todos), W = 300, H = 90, bw = W / 14;
    body = `<p style="margin:0 0 4px"><b>${pct}%</b> <span class="mute">do caminho desta fase</span></p><div class="pbar" style="margin:6px 0 14px"><i style="width:${pct}%"></i></div>
    <p class="mute" style="margin:0 0 4px"><small>Passos feitos por dia, nos últimos 14 dias</small></p>
    <svg viewBox="0 0 ${W} ${H + 18}" width="100%" role="img" aria-label="Passos feitos por dia nos últimos 14 dias" style="display:block;max-width:420px">${cont.map((n, i) => `<rect x="${i * bw + 3}" y="${H - n / mx * H}" width="${bw - 6}" height="${Math.max(n ? n / mx * H : 2, 2)}" rx="4" fill="${n ? 'var(--blue)' : 'var(--line)'}"/>`).join('')}${dias.map((d, i) => i % 3 === 0 || i === 13 ? `<text x="${i * bw + bw / 2}" y="${H + 13}" font-size="9" text-anchor="middle" fill="currentColor" opacity=".6">${d.slice(8)}</text>` : '').join('')}</svg>
    <p style="margin:14px 0 6px"><b>Cada passo</b></p>${L.map(x => `<div style="margin:0 0 10px"><div class="row sb"><span>${esc(x.t)}</span></div><div class="pbar" style="margin:4px 0"><i style="width:${x.ok ? 100 : Math.round(x.n / PASSO_DIAS * 100)}%"></i></div><small class="mute">${x.ok ? 'Concluído' : x.n + ' de ' + PASSO_DIAS + ' dias · faltam ' + x.falta}</small></div>`).join('')}`;
  } else {
    body = `<p class="mute" style="margin:0 0 6px"><small>Toque em "Fiz hoje" a cada dia. Cada passo se firma depois de ${PASSO_DIAS} dias; também dá para marcar como concluído.</small></p>` + L.map(x => `<div class="entry" style="padding:10px 0"><label class="chk" style="display:flex;gap:12px;align-items:flex-start;${x.ok ? 'opacity:.7' : ''}"><input type="checkbox" data-act="projpasso" data-id="${p.id}" data-k="${x.k}" ${x.hoje ? 'checked' : ''}><span><b>${esc(x.t)}</b><br><small class="mute">${x.ok ? '✓ Concluído' + (x.manual ? '' : ' · ' + PASSO_DIAS + ' dias feitos') : 'Faltam ' + x.falta + (x.falta === 1 ? ' dia' : ' dias')}</small></span></label><p style="margin:2px 0 0 36px"><button type="button" class="link" data-act="projconcl" data-id="${p.id}" data-k="${x.k}">${x.manual ? 'Reabrir' : 'Marcar como concluído'}</button></p></div>`).join('');
  }
  return `<h2 class="sec">Para esta fase (${esc(st.curto)})</h2><div class="card" style="margin-top:0">${tg}${banner}${body}</div>`;
}

function caminhoMini(c) {
  const at = projetosDe(c).filter(x => (x.estado === 'ativo' || x.estado === 'planejado' || x.estado === 'escolhido') && !x.p.habito);
  return `<a class="card minicam" href="#caminho"><div class="row sb"><b>O caminho de ${esc(c.nome)}</b><span class="mute">Lista · Árvore ›</span></div>${at.length ? `<div class="chips" style="margin-top:8px">${at.map(({ p, estado }) => `<span class="pill ${estado === 'ativo' ? 'ok' : ''}">${p.e} ${esc(p.curto)}</span>`).join('')}</div>` : '<p class="mute" style="margin:6px 0 0">Escolham os projetos desta fase em quatro pilares.</p>'}</a>`;
}
/* --- Início em árvore: cada galho mostra o que falta hoje --- */
const MOD_PILAR = { sono: 'corpo', rotina: 'corpo', alimentacao: 'corpo', frustracao: 'carater', virtudes: 'carater', pais: 'vinculo', expectativas: 'vinculo', fe: 'fe' };
function metaPilar(m) {
  if (m.tipo === 'eu') return 'vinculo';
  if (m.tipo === 'virtude' || m.tipo === 'encargo') return 'carater';
  if (m.tipo === 'sono') return 'corpo';
  if (m.proj) return PROJETOS.find(p => p.id === m.proj)?.pilar || 'corpo';
  if (m.tipo === 'desafio') return PROJETOS.find(p => p.desafio === m.desafio)?.pilar || MOD_PILAR[m.modulo] || 'carater';
  return MOD_PILAR[m.modulo] || 'carater';
}
/* --- Evolução e relatório mensal --- */
let evMes = null;
const mesAtual = () => localDate().slice(0, 7);
const mesLabel = ym => { const m = MESES_CAL[+ym.slice(5) - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + ' de ' + ym.slice(0, 4); };
const mesFim = ym => `${ym}-${String(new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate()).padStart(2, '0')}`;
const mesMove = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
function atividade(c, tutorId, de, ate) {
  const hoje = localDate(), lim = ate > hoje ? hoje : ate, r = { feito: 0, esperado: 0, dias: new Set(), pilar: {}, virt: {}, eu: { f: 0, e: 0 } };
  for (const p of Object.values(S.plans)) {
    if (p.childId !== c.id || (tutorId && p.tutorId !== tutorId)) continue;
    const pe = addD(p.semana, 6); if (pe < de || p.semana > lim) continue;
    const ini = p.semana > de ? p.semana : de, fim = pe < lim ? pe : lim, n = diasEntre(ini, fim) + 1; if (n <= 0) continue;
    for (const m of p.metas) {
      const pil = metaPilar(m), o = r.pilar[pil] = r.pilar[pil] || { f: 0, e: 0 };
      for (const a of m.acoes) {
        const fs = a.feito.filter(d => d >= ini && d <= fim);
        r.esperado += n; o.f += fs.length; o.e += n; r.feito += fs.length; fs.forEach(d => r.dias.add(d));
        if (m.tipo === 'eu') { r.eu.e += n; r.eu.f += fs.length; }
        if (m.tipo === 'virtude' && fs.length) { const v = m.titulo.replace('Virtude da semana: ', ''); r.virt[v] = (r.virt[v] || 0) + fs.length; }
      }
    }
  }
  return r;
}
const pctDe = (f, e) => e ? Math.round(f / e * 100) : null;
function marcoLabel(k) { const [st, area, it] = k.split('|'); if (/^\d+$/.test(it)) { const a = MARCOS[st]?.area.find(x => x[0] === area); return a?.[1][+it] || area; } return it || area; }
function linhaDoTempo(c) {
  const ev = [], add = (d, e, t) => { if (d) ev.push({ d: d.slice(0, 10), e, t }); };
  add(c.criado, '🌱', `${c.nome} entrou no Compasso`);
  for (const [id, r] of Object.entries(c.projetos || {})) { const P = PROJETOS.find(x => x.id === id); if (!P) continue;
    if (r.estado === 'concluido') add(r.fim, '🍎', `Conquistado: ${P.fruto}`);
    else if (r.estado === 'ativo' && r.inicio && !P.habito) add(r.inicio, P.e, `Começou: ${P.nome}`);
    if (r.agendadoEm && r.estado === 'planejado') add(r.agendadoEm, '🗓️', `Marcaram o início de ${P.nome} para ${dcurto(r.inicio)}`); }
  if (c.sono) { const M = SONO_METODOS[c.sono.metodo]; if (c.sono.inicio) add(c.sono.inicio, '🌙', `Começou o método de sono: ${M.nome}`); if (c.sono.agendadoEm && c.sono.planejado) add(c.sono.agendadoEm, '🗓️', `Marcaram o início do método de sono para ${dcurto(c.sono.planejado)}`); }
  for (const [k, v] of Object.entries(S.marcos[c.id] || {})) if (v.v) add(v.data, '⭐', `Conquista: ${marcoLabel(k)}`);
  for (const j of S.journal) if (j.childId === c.id && j.tipo === 'marco') add(j.data, '⭐', j.texto.length > 90 ? j.texto.slice(0, 90) + '…' : j.texto);
  for (const t of c.temps || []) add(t.data, '🧒', `Observou o temperamento: ${tempName(t)}`);
  return ev.sort((a, b) => b.d.localeCompare(a.d));
}
function evolucaoDados(c, ym) {
  const de = ym + '-01', ate = mesFim(ym), hoje = localDate(), lim = ate > hoje ? hoje : ate, decor = Math.max(0, diasEntre(de, lim) + 1);
  const meu = atividade(c, S.me.id, de, ate), todos = atividade(c, null, de, ate);
  const evs = Object.entries(S.evangelho || {}).filter(([dd]) => dd >= de && dd <= ate), ev = evs.filter(([, r]) => r.lido).length;
  if (decor > 0) for (const o of [meu, todos]) { const f = ev + evs.filter(([, r]) => r.virt).length; o.pilar.fe = { f: (o.pilar.fe?.f || 0) + f, e: (o.pilar.fe?.e || 0) + decor * 2 }; o.feito += f; o.esperado += decor * 2; evs.forEach(([dd, r]) => { if (r.lido || r.virt) o.dias.add(dd); }); }
  const noites = (c.sonoLog || []).filter(x => x.data >= de && x.data <= ate).sort((a, b) => a.data.localeCompare(b.data));
  const diario = S.journal.filter(j => j.childId === c.id && j.data >= de && j.data <= ate);
  const marcos = Object.entries(S.marcos[c.id] || {}).filter(([, v]) => v.v && v.data >= de && v.data <= ate).map(([k]) => marcoLabel(k));
  const projs = []; for (const [id, r] of Object.entries(c.projetos || {})) { const P = PROJETOS.find(x => x.id === id); if (!P) continue; if (r.estado === 'concluido' && r.fim >= de && r.fim <= ate) projs.push('Conquistado: ' + P.fruto); if (r.estado === 'ativo' && r.inicio >= de && r.inicio <= ate && !P.habito) projs.push('Começou: ' + P.nome); }
  if (c.sono?.inicio >= de && c.sono?.inicio <= ate) projs.push('Começou o método de sono');
  const ins = [];
  for (const P of PILARES) { const o = todos.pilar[P.id]; if (!o || o.e < 7) continue; const p = pctDe(o.f, o.e); if (p >= 70) ins.push({ t: 'ok', x: `${P.nome}: constância forte (${p}% das ações).` }); else if (p < 30) ins.push({ t: 'att', x: `${P.nome}: poucas ações feitas (${p}%). Reduzam para uma ou duas ações pequenas, ou revejam o projeto.` }); }
  const semAcao = decor - todos.dias.size; if (decor >= 14 && semAcao >= 10 && todos.esperado > decor * 2) ins.push({ t: 'att', x: `${semAcao} dias sem nenhuma ação. Um passo pequeno por dia vale mais do que uma semana perfeita.` });
  if (ev === 0 && decor >= 7) ins.push({ t: 'att', x: 'O Evangelho do dia ainda não entrou na rotina. Comecem com um dia por semana.' });
  if (ev >= 15) ins.push({ t: 'ok', x: `${ev} dias com o Evangelho. A fé está virando hábito.` });
  if (c.sono?.ativo) { const tn = sonoTend(c); if (tn.tipo === 'melhora') ins.push({ t: 'ok', x: `Sono melhorando: de ${fx(tn.ini)} para ${fx(tn.fim)} despertares por noite.` }); if (tn.tipo === 'sem') ins.push({ t: 'att', x: 'O sono não melhorou depois de 10 noites. Revejam o método ou falem com o pediatra.' }); }
  if (todos.feito === 0 && decor >= 7 && todos.esperado > decor * 2) ins.push({ t: 'att', x: 'Nenhuma ação marcada neste mês. Comecem pela mais simples do "Para hoje".' });
  const tutores = Object.entries(c.tutores || {}).map(([id, t]) => ({ id, nome: t.nome, eu: id === S.me.id, a: id === S.me.id ? meu : atividade(c, id, de, ate) }));
  return { de, ate, decor, meu, todos, ev, noites, diario, marcos, projs, ins, tutores };
}
function relatorioTexto(c, ym, d) {
  const L = [`Compasso · Relatório de ${mesLabel(ym)}`, `${c.nome} (${ageLabel(c)})`, ''];
  L.push(`Ações feitas: ${d.todos.feito} de ${d.todos.esperado} (${pctDe(d.todos.feito, d.todos.esperado) ?? 0}%) · dias com ação: ${d.todos.dias.size} de ${d.decor} · Evangelho: ${d.ev} dias`);
  for (const P of PILARES) { const o = d.todos.pilar[P.id]; if (o?.e) L.push(`${P.nome}: ${pctDe(o.f, o.e)}%`); }
  if (d.projs.length || d.marcos.length) { L.push('', 'Conquistas e projetos:'); [...d.projs, ...d.marcos.map(x => 'Marco: ' + x)].forEach(x => L.push('- ' + x)); }
  if (d.ins.length) { L.push('', 'Pontos de atenção e destaques:'); d.ins.forEach(i => L.push((i.t === 'ok' ? '+ ' : '! ') + i.x)); }
  return L.join('\n');
}
routes.evolucao = () => {
  const c = child(); if (!c) return routes.inicio();
  const ym = evMes || mesAtual(), d = evolucaoDados(c, ym), t = d.todos, p = pctDe(t.feito, t.esperado), lt = linhaDoTempo(c);
  const bar = (v, cor) => `<div class="pbar" style="margin:4px 0"><i style="width:${v ?? 0}%;${cor ? 'background:' + cor : ''}"></i></div>`;
  let mesAnt = ''; const tl = lt.slice(0, 40).map(x => { const m = x.d.slice(0, 7), h = m !== mesAnt ? (mesAnt = m, `<h3 class="sec2">${esc(mesLabel(m))}</h3>`) : ''; return `${h}<div class="tle"><span class="te1">${x.e}</span><div><b>${esc(x.t)}</b><br><small class="mute">${esc(fmtDate(x.d))}</small></div></div>`; }).join('');
  const ns = d.noites.length, h1 = d.noites.slice(0, Math.ceil(ns / 2)), h2 = d.noites.slice(Math.ceil(ns / 2)), av = a => a.length ? a.reduce((s, x) => s + x.desp, 0) / a.length : 0;
  return layout(`<p><a href="#caminho">‹ O caminho</a></p><h1>Evolução de ${esc(c.nome)}</h1>
  <div class="calh noprint" style="margin:0 0 10px;text-transform:none"><button type="button" class="calb" data-act="evmes" data-n="-1" aria-label="Mês anterior">‹</button><b>${esc(mesLabel(ym))}</b><button type="button" class="calb" data-act="evmes" data-n="1" ${ym >= mesAtual() ? 'disabled' : ''} aria-label="Próximo mês">›</button></div>
  <div class="card"><div class="row sb"><b style="font-size:19px">Constância do mês</b><span class="pill ${p >= 70 ? 'ok' : ''}">${p ?? 0}%</span></div>${bar(p)}
    <p class="mute" style="margin:6px 0 0">${t.feito} de ${t.esperado} ações · ${t.dias.size} de ${d.decor} dias com ação · Evangelho em ${d.ev} dias${ns ? ` · ${ns} ${ns === 1 ? 'noite anotada' : 'noites anotadas'}` : ''}${d.diario.length ? ` · ${d.diario.length} no diário` : ''}</p></div>
  <h2 class="sec">Por pilar</h2><div class="card" style="margin-top:0">${PILARES.map(P => { const o = t.pilar[P.id], v = o ? pctDe(o.f, o.e) : null; return `<div style="margin:0 0 12px"><div class="row sb"><span>${P.e} <b>${esc(P.nome)}</b></span><span class="mute">${v === null ? 'sem ações' : v + '%'}</span></div>${bar(v)}</div>`; }).join('')}</div>
  ${ns >= 4 ? `<h2 class="sec">Sono</h2><div class="card" style="margin-top:0"><p style="margin:0">Despertares por noite: <b>${fx(av(h1))}</b> no começo do mês e <b>${fx(av(h2))}</b> no fim.</p></div>` : ''}
  <div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="ghost" data-act="evcopiar">Copiar resumo do mês</button><button class="ghost" data-act="evimprimir">Imprimir ou salvar em PDF</button></div>`, 'evolucao');
};
/* --- Registros rápidos e padrões --- */
let regAberto = false, regTipo = null, regSel = {}, regTexto = '';
const REG_TIPOS = [['birra', '🌧️', 'Birra'], ['refeicao', '🍽️', 'Refeição'], ['soneca', '😴', 'Soneca'], ['noite', '🌙', 'Noite'], ['diario', '📝', 'Diário']];
const GATILHOS = { fome: 'Fome', sono: 'Sono ou cansaço', nao: 'Ouviu "não"', troca: 'Troca de atividade', frustracao: 'Frustração', ciume: 'Ciúme', outro: 'Outro' };
const AJUDAS = { colo: 'Colo', acolher: 'Acolher a emoção', distracao: 'Distração', esperar: 'Esperar', calmo: 'Ambiente calmo', nada: 'Nada ajudou' };
const REFS = { cafe: 'Café da manhã', almoco: 'Almoço', lanche: 'Lanche', jantar: 'Jantar' };
const COMO_REF = { bem: 'Comeu bem', pouco: 'Comeu pouco', recusou: 'Recusou' };
const COMO_SON = { bem: 'Dormiu bem', curta: 'Soneca curta', nao: 'Não dormiu' };
const DUR = { curta: 'Até 5 min', media: '5 a 15 min', longa: 'Mais de 15 min' };
const refPorHora = () => { const h = new Date().getHours(); return h < 10 ? 'cafe' : h < 14 ? 'almoco' : h < 18 ? 'lanche' : 'jantar'; };
const horaAgora = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const bloco = h => { const n = +h.slice(0, 2); return n >= 5 && n < 11 ? 'Manhã (5h às 11h)' : n >= 11 && n < 16 ? 'Meio do dia (11h às 16h)' : n >= 16 && n < 19 ? 'Fim de tarde (16h às 19h)' : 'Noite (19h às 5h)'; };
const BLOCOS = ['Manhã (5h às 11h)', 'Meio do dia (11h às 16h)', 'Fim de tarde (16h às 19h)', 'Noite (19h às 5h)'];
function regResumo(x) {
  if (x.tipo === 'birra') return `🌧️ Birra · ${DUR[x.dur] || ''}${x.gat?.length ? ' · ' + x.gat.map(g => GATILHOS[g]).join(', ') : ''}`;
  if (x.tipo === 'refeicao') return `🍽️ ${REFS[x.ref] || 'Refeição'} · ${COMO_REF[x.como] || ''}`;
  return `😴 ${COMO_SON[x.como] || 'Soneca'}`;
}
function regSheet(c) {
  const T = regTipo, rec = (c.registros || []).filter(x => !x.del).sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 4);
  const on = (k, v, m) => m ? (regSel[k] || []).includes(v) : regSel[k] === v;
  const chip = (k, v, t, m) => `<button type="button" class="chipb ${on(k, v, m) ? 'on' : ''}" data-act="regopt" data-k="${k}" data-v="${v}" data-m="${m ? 1 : 0}" aria-pressed="${on(k, v, m)}">${esc(t)}</button>`;
  const grp = (tit, k, obj, m) => `<p style="margin:12px 0 6px"><b>${tit}</b></p><div class="chips">${Object.entries(obj).map(([v, t]) => chip(k, v, t, m)).join('')}</div>`;
  const ok = T === 'birra' ? !!regSel.dur : T === 'refeicao' ? !!regSel.como : T === 'soneca' ? !!regSel.como : false;
  let corpo = '';
  if (!T) corpo = `<div class="rtiles">${REG_TIPOS.map(([k, e, t]) => `<button type="button" class="rt" data-act="regtipo" data-t="${k}"><span>${e}</span><b>${t}</b></button>`).join('')}</div>`;
  else if (T === 'noite') corpo = noiteCard(c);
  else if (T === 'diario') { const tp = tipoAuto(regTexto); corpo = `<form data-form="diarioauto"><div class="row"><select name="tipo" aria-label="Tipo" style="flex:1"><option value="auto">Tipo automático</option>${Object.entries(TIPOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><input type="date" name="data" value="${localDate()}" max="${localDate()}" aria-label="Data" style="flex:1"></div><label for="rdt">O que aconteceu com ${esc(c.nome)}?</label><textarea id="rdt" name="texto" required rows="4" placeholder="Ex.: Pela primeira vez guardou os sapatos sozinho.">${esc(regTexto)}</textarea>
    <p class="mute" style="margin:8px 0 0">Tipo: <b id="rdtipo">${esc(TIPOS[tp])}</b> <small>(se estiver em automático)</small></p>
    <p style="margin:12px 0 0"><button type="submit" class="big">Salvar no diário</button></p></form>`; }
  else corpo = (T === 'birra' ? grp('Quanto durou?', 'dur', DUR) + grp('O que parece ter causado?', 'gat', GATILHOS, true) + grp('O que ajudou?', 'aju', AJUDAS, true)
    : T === 'refeicao' ? grp('Qual refeição?', 'ref', REFS) + grp('Como foi?', 'como', COMO_REF) : grp('Como foi a soneca?', 'como', COMO_SON))
    + (T !== 'noite' ? `<p style="margin:16px 0 0"><button class="big" data-act="regsalvar" ${ok ? '' : 'disabled'}>Salvar registro</button></p>` : '');
  return `<div class="sheet still" id="rsheet" role="dialog" aria-modal="true" aria-label="Registro rápido"><div class="sheet-bg" data-act="regfechar"></div><div class="panel"><div class="grab" aria-hidden="true"></div>
    <div class="row sb"><h2>${T ? REG_TIPOS.find(x => x[0] === T)[1] + ' ' + REG_TIPOS.find(x => x[0] === T)[2] : 'Registro rápido'}</h2><button class="link" data-act="regfechar">Fechar</button></div>
    <p class="mute" style="margin:0 0 6px">${T ? `<button class="link" data-act="regtipo" data-t="">‹ Outro tipo</button>` : `Em poucos toques. Com o tempo, o Compasso mostra padrões de ${esc(c.nome)}.`}</p>
    ${corpo}
    ${!T && rec.length ? `<h3 class="sec2">Últimos registros</h3>${rec.map(x => `<div class="entry row sb"><span>${esc(regResumo(x))}<br><small class="mute">${esc(fmtDate(x.data))} · ${esc(x.hora)}</small></span><button class="link" data-act="regdel" data-id="${esc(x.id)}">Remover</button></div>`).join('')}` : ''}
    ${!T ? '<p style="text-align:center;margin:14px 0 0"><a href="#diario" data-act="regfechar">Ver padrões ›</a></p>' : ''}</div></div>`;
}
function padroes(c) {
  const lim = addD(localDate(), -27), R = (c.registros || []).filter(x => !x.del && x.data >= lim), por = t => R.filter(x => x.tipo === t);
  const B = por('birra'), F = por('refeicao'), S2 = por('soneca'), cards = [], noite = d => (c.sonoLog || []).find(x => x.data === d);
  const falta = {};
  if (B.length < 4) falta.birra = 4 - B.length;
  else {
    const cont = {}; B.forEach(x => cont[bloco(x.hora)] = (cont[bloco(x.hora)] || 0) + 1);
    const [bk, bn] = Object.entries(cont).sort((a, b) => b[1] - a[1])[0];
    if (bn / B.length >= 0.4) cards.push({ k: 'birra', e: '🌧️', t: `${Math.round(bn / B.length * 100)}% das birras acontecem no ${bk.toLowerCase()}`, x: bk.startsWith('Fim') ? 'É a hora clássica do cansaço e da fome. Antecipem o lanche e um tempo calmo antes, e evitem sair ou novidades nesse horário.' : bk.startsWith('Manhã') ? 'Revejam o sono da noite e o café da manhã, e deem mais tempo para a saída de casa.' : bk.startsWith('Noite') ? 'Fim do dia cansa: ritual calmo, luz baixa e menos estímulo antes de dormir.' : 'Observem o que acontece nesse horário: soneca, fome ou troca de atividade.', proj: 'birras' });
    const gc = {}; B.forEach(x => (x.gat || []).forEach(g => gc[g] = (gc[g] || 0) + 1)); const g0 = Object.entries(gc).sort((a, b) => b[1] - a[1])[0];
    if (g0 && g0[1] >= 3) cards.push({ k: 'birra', e: '🔎', t: `Gatilho mais comum: ${GATILHOS[g0[0]].toLowerCase()} (${g0[1]} de ${B.length})`, x: { fome: 'Ofereçam um lanche antes do horário crítico, sem virar prêmio.', sono: 'Revejam a soneca e a hora de dormir: cansaço vira birra.', nao: 'Limites claros, curtos e sempre os mesmos. Ofereçam duas opções aceitáveis.', troca: 'Avisem antes ("daqui a 5 minutos vamos guardar") e usem um ritual de transição.', frustracao: 'Nomeiem o sentimento e ajudem com um passo pequeno.', ciume: 'Reservem 15 minutos só com ele, no mesmo horário.', outro: 'Anotem o contexto por mais alguns dias para achar o padrão.' }[g0[0]], proj: 'birras' });
    const lg = B.filter(x => x.dur === 'longa').length; if (lg / B.length >= 0.3) cards.push({ k: 'birra', e: '⏱️', t: `${lg} birras longas em ${B.length}`, x: 'Birras longas pedem menos conversa e mais presença calma. Tirem do ambiente barulhento e esperem a emoção baixar antes de ensinar.', proj: 'birras' });
  }
  if (F.length < 6) falta.refeicao = 6 - F.length;
  else {
    const pc = {}; F.forEach(x => { const o = pc[x.ref] = pc[x.ref] || { n: 0, b: 0 }; o.n++; if (x.como === 'bem') o.b++; });
    const pior = Object.entries(pc).filter(([, o]) => o.n >= 3).sort((a, b) => a[1].b / a[1].n - b[1].b / b[1].n)[0];
    if (pior && pior[1].b / pior[1].n < 0.5) cards.push({ k: 'refeicao', e: '🍽️', t: `${REFS[pior[0]]} é a refeição mais difícil (${Math.round(pior[1].b / pior[1].n * 100)}% bem)`, x: 'Olhem o que vem antes: lanche perto demais, cansaço ou tela. Mesa calma, porção pequena e sem forçar.', proj: 'alimentacao' });
    const tb = Math.round(F.filter(x => x.como === 'bem').length / F.length * 100); cards.push({ k: 'refeicao', e: tb >= 60 ? '🥣' : '🍽️', t: `${tb}% das refeições foram bem`, x: tb >= 60 ? 'Bom sinal. Mantenham a rotina da mesa.' : 'Volte ao básico: horário fixo, sem telas e sem prêmios com comida.', proj: 'alimentacao' });
  }
  if (S2.length < 4) falta.soneca = 4 - S2.length;
  else {
    const sb = Math.round(S2.filter(x => x.como === 'bem').length / S2.length * 100);
    cards.push({ k: 'soneca', e: '😴', t: `${sb}% das sonecas foram boas`, x: sb >= 60 ? 'As sonecas estão ajudando a noite.' : 'Sonecas curtas ou perdidas costumam piorar o fim do dia. Revejam a janela acordado e o ambiente.', proj: 'sono' });
    const ruim = [], bom = []; for (const d of new Set(S2.map(x => x.data))) { const n = noite(addD(d, 1)); if (!n) continue; const dia = S2.filter(x => x.data === d), mau = dia.some(x => x.como !== 'bem'); (mau ? ruim : bom).push(n.desp); }
    if (ruim.length >= 3 && bom.length >= 3) { const a = ruim.reduce((s, v) => s + v, 0) / ruim.length, b = bom.reduce((s, v) => s + v, 0) / bom.length; if (a - b >= 0.7) cards.push({ k: 'soneca', e: '🔗', t: `Sonecas ruins e noites ruins andam juntas (${fx(a)} contra ${fx(b)} despertares)`, x: 'Proteger a soneca é proteger a noite. Comecem por ela.', proj: 'sono' }); }
  }
  { const ruim = [], bom = []; const dias = new Set(B.map(x => x.data)); for (const d of (c.sonoLog || []).map(x => x.data)) { if (d < lim) continue; const n = noite(d), nb = B.filter(x => x.data === d).length; (n.desp >= 2 ? ruim : bom).push(nb); }
    if (ruim.length >= 3 && bom.length >= 3 && B.length >= 4) { const a = ruim.reduce((s, v) => s + v, 0) / ruim.length, b = bom.reduce((s, v) => s + v, 0) / bom.length; if (a - b >= 0.7) cards.push({ k: 'birra', e: '🔗', t: `Depois de noite ruim há mais birras (${fx(a)} contra ${fx(b)} por dia)`, x: 'O sono da noite pesa no humor do dia. Cuidar da noite também é cuidar da birra.', proj: 'sono' }); } }
  const cont = {}; B.forEach(x => cont[bloco(x.hora)] = (cont[bloco(x.hora)] || 0) + 1);
  const gc = {}; B.forEach(x => (x.gat || []).forEach(g => gc[g] = (gc[g] || 0) + 1));
  const rf = {}; F.forEach(x => { const o = rf[x.ref] = rf[x.ref] || { n: 0, b: 0 }; o.n++; if (x.como === 'bem') o.b++; });
  return { B, F, S: S2, cards, falta, cont, gc, rf };
}
function dicaPadrao(c, desId) {
  const k = { birras: 'birra', alimentacao: 'refeicao', sono: 'soneca' }[desId]; if (!k) return '';
  const p = padroes(c), x = p.cards.find(y => y.k === k || (desId === 'sono' && y.proj === 'sono')); return x ? `Pelos registros: ${x.t.charAt(0).toLowerCase()}${x.t.slice(1)}. ${x.x}` : '';
}
function padroesBloco(c) {
  const p = padroes(c), total = p.B.length + p.F.length + p.S.length;
  const barra = (v, n) => `<div class="pbar" style="margin:3px 0"><i style="width:${n ? Math.round(v / n * 100) : 0}%"></i></div>`;
  return `<details class="fold" data-k="padroes" ${openState.padroes ? 'open' : ''}><summary>Padrões de ${esc(c.nome)}</summary><div class="in">
  ${p.cards.length ? `<h2 class="sec">O que chamou a atenção</h2>${p.cards.map(x => `<div class="card"><p style="margin:0"><b>${x.e} ${esc(x.t)}</b></p><p class="mute" style="margin:6px 0 8px">${esc(x.x)}</p>${x.proj ? `<a href="${x.proj === 'sono' ? '#sono' : '#proj-' + x.proj}" style="font-size:15.5px">Ver o projeto ›</a>` : ''}</div>`).join('')}` : `<div class="note">${total ? 'Ainda faltam registros para achar padrões.' : 'Nenhum registro ainda.'} ${Object.entries(p.falta).map(([k, n]) => `${{ birra: 'Birras', refeicao: 'Refeições', soneca: 'Sonecas' }[k]}: mais ${n}`).join(' · ')}</div>`}
  ${p.B.length ? `<h2 class="sec">Birras por horário (${p.B.length})</h2><div class="card" style="margin-top:0">${BLOCOS.map(b => `<div style="margin:0 0 8px"><div class="row sb"><small>${b}</small><small class="mute">${p.cont[b] || 0}</small></div>${barra(p.cont[b] || 0, p.B.length)}</div>`).join('')}${Object.keys(p.gc).length ? `<p style="margin:10px 0 6px"><b>Gatilhos</b></p><div class="chips">${Object.entries(p.gc).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<span class="pill">${esc(GATILHOS[g])} · ${n}</span>`).join('')}</div>` : ''}</div>` : ''}
  ${p.F.length ? `<h2 class="sec">Refeições (${p.F.length})</h2><div class="card" style="margin-top:0">${Object.entries(p.rf).map(([r, o]) => `<div style="margin:0 0 8px"><div class="row sb"><small>${REFS[r]}</small><small class="mute">${o.b} de ${o.n} bem</small></div>${barra(o.b, o.n)}</div>`).join('')}</div>` : ''}
  <p class="mute"><small>Padrões são pistas, não diagnóstico. Em dúvida sobre alimentação, sono ou comportamento, converse com o pediatra.</small></p></div></details>`;
}
routes.padroes = () => routes.diario();
/* --- Eu (o caminho do responsável) --- */
routes.eu = () => {
  const c = child(), mt = S.me.temp, seq = gospelStreak();
  const pl = c ? currentPlan(c) : null, meMeta = pl?.metas.find(m => m.tipo === 'eu');
  const others = Object.entries(c?.tutores || {}).filter(([id]) => id !== S.me.id);
  return layout(`<div class="hero"><div><span class="pill">${esc(S.me.papel || 'Responsável')}</span><h1 style="margin-top:8px">${esc(S.me.nome)}</h1><p>${mt ? 'Temperamento: ' + esc(tempName(mt)) : 'O seu caminho também importa.'}</p></div>${LOGO(92, 'logo')}</div>
  <h2 class="sec" style="margin-top:6px">Quem eu sou</h2>
  ${mt ? `<div class="card" style="margin-top:0"><span class="tag" style="background:${TEMPS[mt.primario].cor}">${esc(tempName(mt))}</span><p style="margin-top:10px">${esc(TEMPS[mt.primario].resumo)}</p><p><b>Virtude a cultivar:</b> ${esc(TEMPS[mt.primario].virtude)}</p><a class="btn ghost" href="#temp-eu">Ver meu temperamento completo</a></div>`
    : `<a class="next" href="#temp-eu"><span class="kick">Comece por aqui</span><b>Descubra seu temperamento</b><span class="d">Leva 2 minutos e deixa as orientações mais pessoais.</span><span class="go">Vamos lá ›</span></a>`}
  ${meMeta ? `<h2 class="sec">Minha meta desta semana</h2>${metaFold(pl, meMeta, true)}` : ''}
  <div class="card"><div class="row sb"><b>📜 Evangelho</b><span class="pill ${seq ? 'ok' : ''}">${seq ? seq + (seq === 1 ? ' dia seguido' : ' dias seguidos') : 'comece hoje'}</span></div><p class="mute" style="margin:6px 0 0">A virtude do dia está em Início.</p></div>
  ${others.length ? `<h2 class="sec">Quem educa ${esc(c.nome)} comigo</h2><div class="card" style="margin-top:0">${others.map(([, t]) => `<div class="entry"><b>${esc(t.nome)}</b> <small class="mute">${esc(t.papel || '')}${t.temp ? ' · ' + esc(tempName(t.temp)) : ''}</small></div>`).join('')}</div>` : ''}
  <h2 class="sec">Atalhos</h2>
  <div class="list-rows">${rowLink('#missa', '⛪', 'Missa de domingo', 'Preceito dos pais e da família, com dicas por idade')}${rowLink('#formacao', '🕊️', 'Minha formação', 'Regra de vida, virtude e exame da semana')}${c ? rowLink('#equipe', '🤝', 'Educar ' + esc(c.nome) + ' em equipe', 'Como cada um colabora, combinados e cuidados') : ''}${rowLink('#perfil', '🙂', 'Meu perfil', 'Nome e papel na família')}${rowLink('#temp-eu', '🪞', 'Meu temperamento', 'Forças, riscos e virtude a cultivar')}${rowLink('#familia', '👨‍👩‍👧', 'Família', 'Convidar, servidor e cópia de segurança')}${rowLink('#mais', '⚙️', 'Mais opções', 'Cópia de segurança, servidor e outros')}</div>`, 'eu');
};
/* --- Formação dos pais: regra de vida e exame semanal --- */
const REGRA_ITENS = [
  ['oracao', '🙏', 'Oração da manhã', 'Oferecer o dia a Deus, mesmo que em um minuto'],
  ['evangelho', '📜', 'Evangelho do dia', 'Ler ou ouvir e guardar uma frase'],
  ['exame', '🌙', 'Exame de consciência', 'À noite: onde amei e onde falhei com a criança e com o cônjuge'],
  ['virtude', '🎯', 'Gesto da minha virtude', 'Um ato concreto da virtude que escolhi trabalhar'],
  ['pedido', '🤝', 'Pedir desculpa ou recomeçar', 'Reparar uma falha do dia, sem drama'],
  ['terco', '📿', 'Terço ou oração em família', 'Qualquer oração em conjunto']
];
const regraDe = () => { const m = S.me; if (!m) return null; m.regra = m.regra || { itens: ['oracao', 'exame', 'virtude'], virtude: null, log: {}, refl: {} }; return m.regra; };
const regraFeitos = (r, d) => (r.log[d] || []).filter(x => r.itens.includes(x));
function regraSemana(r) { const hoje = localDate(); let f = 0, p = 0; for (let i = 0; i < 7; i++) { const d = addD(hoje, -i); p += r.itens.length; f += regraFeitos(r, d).length; } return { f, p, pct: p ? Math.round(f / p * 100) : 0 }; }
function regraSeq(r) { let n = 0, d = localDate(); if (!regraFeitos(r, d).length) d = addD(d, -1); while (regraFeitos(r, d).length) { n++; d = addD(d, -1); } return n; }
routes.formacao = () => {
  if (!S.me) return layout('<p>Cadastre-se primeiro.</p>', 'eu');
  const r = regraDe(), hoje = localDate(), mt = S.me.temp, T = mt ? TEMPS[mt.primario] : null, sem = regraSemana(r), seq = regraSeq(r), ws = weekStart();
  const vf = VIRTUDES_FAMILIA.find(v => v[0] === r.virtude), vAcoes = vf ? vf[2].gde : null;
  const dias = [...Array(7)].map((_, i) => addD(hoje, i - 6));
  const nome = d => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][parseLocal(d).getDay()];
  const rf = r.refl[ws] || {};
  return layout(`<p><a href="#eu">‹ Eu</a></p><h1>Minha formação</h1>
  <div class="card"><div class="row sb"><b>Esta semana</b><span class="pill ${sem.pct >= 60 ? 'ok' : ''}">${sem.pct}%</span></div>
    <div class="pbar" style="margin:10px 0"><i style="width:${sem.pct}%"></i></div>
    <p class="mute" style="margin:0">${seq ? seq + (seq === 1 ? ' dia seguido' : ' dias seguidos') + '. ' : ''}${sem.f} de ${sem.p} práticas nos últimos 7 dias. Falhou? Recomece hoje, sem culpa.</p></div>
  <h2 class="sec">Missa de domingo <small class="mute">(preceito)</small></h2><div class="card" style="margin-top:0">${missaCheck(r, ws)}<a href="#missa" style="font-size:15.5px">Dicas e próximas datas ›</a></div>
  <h2 class="sec">Hoje</h2>
  <div class="card" style="margin-top:0">${REGRA_ITENS.filter(i => r.itens.includes(i[0])).map(([id, e, t, d]) => { const on = (r.log[hoje] || []).includes(id); return `<label class="chk" style="display:flex;gap:12px;align-items:flex-start;padding:10px 0"><input type="checkbox" data-act="regtog" data-id="${id}" ${on ? 'checked' : ''} style="margin-top:4px"><span><b>${esc(t)}</b></span></label>`; }).join('') || '<p class="mute">Escolha abaixo as práticas da sua regra.</p>'}
    <div class="row" style="gap:6px;justify-content:space-between;margin-top:8px" aria-label="Últimos 7 dias">${dias.map(d => { const n = regraFeitos(r, d).length, t = r.itens.length; return `<div style="text-align:center;flex:1"><div style="height:26px;border-radius:8px;background:${n && n >= t ? 'var(--ok)' : n ? 'var(--gold)' : 'var(--soft)'};opacity:${n ? 1 : .6}"></div><small class="mute">${nome(d)}</small></div>`; }).join('')}</div></div>
  <h2 class="sec">A virtude que estou cultivando</h2>
  <div class="card" style="margin-top:0">${T ? `<p style="margin-top:0">Pelo seu temperamento (${esc(tempName(mt))}), a virtude a vigiar é <b>${esc(T.virtude)}</b>.</p>` : '<p class="mute" style="margin-top:0">Faça o questionário de temperamento para receber uma sugestão.</p>'}
    <div class="row" style="flex-wrap:wrap;gap:8px">${VIRTUDES_FAMILIA.map(v => `<button type="button" class="chipb ${r.virtude === v[0] ? 'on' : ''}" data-act="regvirt" data-v="${v[0]}" aria-pressed="${r.virtude === v[0]}">${esc(v[1])}</button>`).join('')}</div>
    ${vAcoes ? `<p style="margin:14px 0 4px"><b>Como viver essa virtude com a criança esta semana</b></p><ul class="list">${vAcoes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
  <h2 class="sec">Exame da semana</h2>
  <form data-form="reflexao" class="card" style="margin-top:0"><label for="r1">Onde perdi a paciência ou falhei?</label><textarea id="r1" name="falha" rows="2" placeholder="Sem se condenar: só nomear.">${esc(rf.falha || '')}</textarea>
    <label for="r2">O que recomeço na próxima semana?</label><textarea id="r2" name="reco" rows="2">${esc(rf.reco || '')}</textarea>
    <label for="r3">Pelo que agradeço?</label><textarea id="r3" name="gra" rows="2">${esc(rf.gra || '')}</textarea><p></p><button type="submit">Guardar</button></form>
  <details class="fold"><summary>Montar minha regra de vida</summary><div class="in">
    ${REGRA_ITENS.map(([id, e, t]) => `<label class="chk" style="display:flex;gap:12px;padding:8px 0"><input type="checkbox" data-act="regitem" data-id="${id}" ${r.itens.includes(id) ? 'checked' : ''}><span>${e} ${esc(t)}</span></label>`).join('')}</div></details>
  `, 'eu');
};

/* --- Missa dominical e festas de guarda --- */
function missaSemana(ws) {
  const out = [], dom = addD(ws, 6);
  for (let i = 0; i < 7; i++) { const d = addD(ws, i), e = dataEsp(d); if (d === dom) out.push({ data: d, nome: e?.g ? (e.n.find(x => !/Confraternização|Carnaval/.test(x)) || e.n[0]) : 'Domingo', dom: true }); else if (e?.g) out.push({ data: d, nome: (e.n.find(x => !/Confraternização|Carnaval/.test(x)) || e.n[0]), dom: false }); }
  return out;
}
const dmCurto = d => { const x = parseLocal(d); return String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0'); };
const MISSA_DICAS = m => m < 18 ? ['Escolham uma Missa em horário que respeite o sono, e fiquem perto da saída. Sair um instante com o bebê não é falha.', 'Cantem e rezem em voz baixa: ele aprende pelos sons, pelo colo e pelo clima de oração.']
  : m < 42 ? ['Sentem-se à frente: a criança vê o altar e se envolve mais do que no fundo.', 'Sussurrem o que acontece: "Agora o padre reza", "Agora vamos cantar".', 'Um livrinho de imagens sagradas ou um terço de madeira ajudam. Evitem telas e lanches o tempo todo.', 'Antes de sair de casa: lanche, fralda limpa e a combinação simples "na igreja falamos baixinho".']
  : m < 84 ? ['Contem antes o que vão ver, e depois conversem: "o que você mais gostou?".', 'Deixem a criança participar: sinal da cruz, resposta curta, ofertório, canto.', 'Um missal ou caderno infantil de desenhar o Evangelho ajuda a ficar atenta.', 'Cheguem cedo para ela ver o altar e acender uma vela.']
  : ['Agora a Missa de domingo e das festas de guarda é preceito para a criança também (Código de Direito Canônico, cânones 11 e 1247). Explique como filho de Deus que ama o Dia do Senhor, não como regra seca.', 'Ajudem a se preparar: ler o Evangelho do dia antes e conversar depois sobre a homilia.', 'Convidem a rezar as respostas, cantar, e quando houver vontade, servir ao altar ou ao coro.', 'Falem da Confissão: começar a se confessar é parte natural dessa fase.'];
routes.missa = () => {
  const c = child(), r = S.me ? regraDe() : null, hoje = localDate(), ws = weekStart(), m = c?.nascimento ? Math.max(0, ageMonths(c.nascimento)) : null, obr = m !== null && m >= 84;
  const prox = []; for (let k = 0; k < 6; k++) prox.push(...missaSemana(addD(ws, 7 * k)).filter(x => x.data >= hoje));
  return layout(`<p><a href="#eu">‹ Eu</a></p><h1>Missa de domingo</h1>
  <div class="card"><p style="margin-top:0"><b>Para os pais</b></p><p class="mute" style="margin:0">Participar da Missa aos domingos e nas festas de guarda é preceito da Igreja (cânon 1247). Doença, cuidado de um recém-nascido ou distância grande podem dispensar. Em caso de dúvida, fale com o padre. Se faltou sem motivo, a Confissão é o caminho de volta.</p>
  ${r ? missaCheck(r, ws) : ''}</div>
  ${c ? `<h2 class="sec">${esc(c.nome)}</h2><div class="card" style="margin-top:0"><p style="margin-top:0"><b>${obr ? 'Já é preceito: ' + esc(c.nome) + ' tem 7 anos ou mais' : 'Levar à Missa forma o hábito'}</b></p><ul class="list">${MISSA_DICAS(m).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  <h2 class="sec">Próximas Missas de preceito</h2>
  <div class="list-rows">${prox.slice(0, 4).map(x => `<a href="#missa"><div class="ico">⛪</div><div><b>${esc(x.nome)}</b><small>${esc(DIAS_SEM_CAL[parseLocal(x.data).getDay()])}, ${esc(dmCurto(x.data))}</small></div></a>`).join('')}</div>
  <p class="mute" style="text-align:center"><small>As festas de guarda variam por país e diocese. Confirme com a sua paróquia.</small></p>`, 'eu');
};
function missaCheck(r, ws) {
  r.missa = r.missa || {}; const hoje = localDate(), sem = [...missaSemana(addD(ws, -7)), ...missaSemana(ws)];
  let falhas = 0; for (let k = 1; k <= 4; k++) { const dom = addD(ws, 7 * -k + 6); if (!r.missa[dom]) falhas++; }
  return `<div style="margin-top:12px">${sem.map(x => { const on = !!r.missa[x.data], fut = x.data > hoje; return `<label class="chk" style="display:flex;gap:12px;align-items:flex-start;padding:8px 0;${fut ? 'opacity:.55' : ''}"><input type="checkbox" data-act="missatog" data-d="${x.data}" ${on ? 'checked' : ''} ${fut ? 'disabled' : ''}><span><b>⛪ ${esc(x.nome)}</b> <small class="mute">${esc(dmCurto(x.data))}${fut ? ' · ainda não chegou' : ''}</small></span></label>`; }).join('')}
  ${falhas >= 2 ? '<p class="mute" style="margin:8px 0 0">Vocês estão há algumas semanas sem marcar a Missa. Voltem neste domingo, e se precisar, passem pela Confissão antes.</p>' : ''}</div>`;
}

routes.perfil = () => layout(`<h1>Meu perfil</h1><form data-form="me" class="card">
  <label for="nome">Nome</label><input id="nome" name="nome" required value="${esc(S.me.nome)}">
  <label for="papel">Você é</label><select id="papel" name="papel">${['Mãe', 'Pai', 'Avó ou avô', 'Outro responsável'].map(p => `<option ${S.me.papel === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
  <p></p><div class="row"><button type="submit">Salvar</button><a class="btn ghost" href="#temp-eu">Meu temperamento</a></div></form>`, 'mais');

/* ================= Roteador e eventos ================= */
/* --- Aparência: claro, escuro ou automático (por aparelho) --- */
const temaSalvo = () => { try { return localStorage.getItem('compasso.tema') || 'auto'; } catch (e) { return 'auto'; } };
function aplicaTema() { const t = temaSalvo(), r = document.documentElement; if (t === 'claro') r.dataset.theme = 'light'; else if (t === 'escuro') r.dataset.theme = 'dark'; else delete r.dataset.theme; }
aplicaTema();
const temaCard = () => { const t = temaSalvo(); return `<h2 class="sec">Aparência</h2><div class="card" style="margin-top:0"><div class="seg segl s3" role="group" aria-label="Tema">${[['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([k, n]) => `<button type="button" class="${t === k ? 'on' : ''}" data-act="tema" data-v="${k}" aria-pressed="${t === k}">${n}</button>`).join('')}</div><p class="mute" style="margin:8px 0 0"><small>Automático segue o modo do seu aparelho. Vale só neste aparelho.</small></p></div>`; };
function render() {
  const h = location.hash.slice(1) || 'inicio';
  let html;
  if (!S.me) html = routes.boasvindas();
  else if (h.startsWith('trilha-')) html = routes.trilha(h.slice(7));
  else if (h.startsWith('responsavel-')) html = routes.responsavel(h.slice(12));
  else if (h.startsWith('proj-')) html = routes.proj(h.slice(5));
  else if (h === 'crianca-nova') html = routes.crianca('nova');
  else html = (routes[h] || routes.inicio)();
  if (!/^(sono|proj-)/.test(h)) { calAberto = null; projVista = 'lista'; }
  const _ps = document.querySelector('#psheet .panel')?.scrollTop;
  stopVoz(); $('#app').innerHTML = html; applyPalette(); addVoz();
  if (_ps) { const n = document.querySelector('#psheet .panel'); if (n) n.scrollTop = _ps; }
  const sel = $('#childSel');
  if (sel) sel.onchange = () => { if (sel.value === '__new') { location.hash = 'crianca-nova'; } else { S.current = sel.value; save(); render(); } };
  const bk = $('#bk'); if (bk) bk.onchange = restoreBackup;
}
document.addEventListener('toggle', e => { const k = e.target?.dataset?.k; if (k) openState[k] = e.target.open; }, true);
let lastHash = '';
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('sheet')) closeSheet(); });
window.addEventListener('hashchange', () => { document.getElementById('sheet')?.remove(); const h = location.hash; if (!h.startsWith('#trilha-') && h !== '#marcos') viewStage = null; if (!h.startsWith('#temp-')) { quizAns = []; quizI = 0; } if (h !== lastHash) window.scrollTo(0, 0); lastHash = h; wipeArm = false; render(); });

function findAcao(key, mid, aid) { const pl = S.plans[key]; const m = pl?.metas.find(x => x.id === mid); return { pl, m, a: m?.acoes.find(x => x.id === aid) }; }

const actions = {
  toggle: el => { const { pl, a } = findAcao(el.dataset.plan, el.dataset.meta, el.dataset.acao); if (!a) return; const d = localDate(); a.feito = a.feito.includes(d) ? a.feito.filter(x => x !== d) : a.feito.concat(d); pl.atualizado = now(); passoDoPlano(child(), el.dataset.meta, pl, a, d); save(); render(); },
  stage: el => { viewStage = el.dataset.stage; render(); },
  evmes: el => { evMes = mesMove(evMes || mesAtual(), +el.dataset.n); if (evMes > mesAtual()) evMes = mesAtual(); render(); window.scrollTo(0, 0); },
  evcopiar: async () => { const c = child(), ym = evMes || mesAtual(), tx = relatorioTexto(c, ym, evolucaoDados(c, ym)); try { await navigator.clipboard.writeText(tx); toast('Resumo copiado.'); } catch (e) { if (!downloadText('compasso-relatorio-' + ym + '.txt', tx)) toast('Não foi possível copiar.'); } },
  evimprimir: () => window.print(),
  fabreg: el => { document.getElementById('sheet')?.remove(); regAberto = true; regTipo = el.dataset.t; regSel = {}; regTexto = ''; render(); },
  regabrir: () => { regAberto = true; regTipo = null; regSel = {}; if ((location.hash.slice(1) || 'inicio') !== 'inicio') { location.hash = 'inicio'; return; } render(); },
  regfechar: () => { regAberto = false; regTipo = null; regSel = {}; regTexto = ''; render(); },
  regtipo: el => { regTipo = el.dataset.t || null; regSel = regTipo === 'refeicao' ? { ref: refPorHora() } : {}; render(); },
  regopt: el => { const k = el.dataset.k, v = el.dataset.v; if (el.dataset.m === '1') { const a = regSel[k] || []; regSel[k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; } else regSel[k] = regSel[k] === v ? null : v; const sc = document.querySelector('#rsheet .panel')?.scrollTop; render(); const n = document.querySelector('#rsheet .panel'); if (n && sc) n.scrollTop = sc; },
  regsalvar: () => { const c = child(); if (!regTipo) return; const o = { id: uid(), tipo: regTipo, data: localDate(), hora: horaAgora(), por: S.me.id, ts: now(), ...regSel }; (c.registros = c.registros || []).push(o); c.atualizado = now(); save(); const n = padroes(c).cards.length; regAberto = false; regTipo = null; regSel = {}; render(); toast(n ? 'Registrado. Veja os padrões em Evolução.' : 'Registrado.'); },
  regdel: el => { const c = child(), x = (c.registros || []).find(y => y.id === el.dataset.id); if (x) { x.del = true; x.ts = now(); c.atualizado = now(); save(); render(); } },
  sqstart: () => { const c = child(); if (c.nascimento && ageMonths(c.nascimento) < 4) { c.sono = { metodo: 'ritmo', resp: {}, ativo: true, inicio: localDate(), atualizado: now(), por: S.me.id }; c.atualizado = now(); save(); refazPlano(c); render(); toast('Rotina e ritmo começam hoje.'); return; } sq = { i: 0, a: {} }; render(); window.scrollTo(0, 0); },
  sqcancel: () => { sq = null; render(); },
  sqback: () => { if (sq && sq.i) sq.i--; render(); },
  sqans: el => {
    const c = child(), Q = sonoQs(c); sq.a[el.dataset.q] = el.dataset.v;
    if (sq.i < Q.length - 1) { sq.i++; render(); window.scrollTo(0, 0); return; }
    const res = sonoIndica(c, sq.a), era = c.sono;
    c.sono = { resp: sq.a, metodo: res.ranking[0], ativo: false, inicio: null, atualizado: now(), por: S.me.id };
    if (era?.ativo) { c.sono.ativo = true; c.sono.inicio = localDate(); }
    c.atualizado = now(); sq = null; save(); if (c.sono.ativo) refazPlano(c); render(); window.scrollTo(0, 0);
  },
  calnav: el => { const m = calMes || new Date(); calMes = new Date(m.getFullYear(), m.getMonth() + (+el.dataset.n), 1); document.getElementById('cal-box').innerHTML = calHtml(child()); },
  calpick: el => { calSel = el.dataset.d; const b = document.getElementById('cal-box'); b.innerHTML = calHtml(child()); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  calabrir: el => { calAberto = el.dataset.id; render(); },
  sonoem: el => { agendaAlvo(child(), addD(localDate(), +el.dataset.d)); },
  projstart: el => projIniciar(child(), el.dataset.id),
  projdone: el => { const c = child(), p = PROJETOS.find(x => x.id === el.dataset.id); if (p.especial === 'sono' && c.sono) { c.sono.ativo = false; c.sono.planejado = null; c.sono.atualizado = now(); } if (p?.desafio) c.desafios = (c.desafios || []).filter(x => x !== p.desafio); projReg(c, p.id, { estado: 'concluido', fim: localDate() }); save(); refazPlano(c); render(); window.scrollTo(0, 0); toast('Conquistado! Vira fruto na árvore.'); },
  projskip: el => { const c = child(), p = PROJETOS.find(x => x.id === el.dataset.id); if (p?.desafio) c.desafios = (c.desafios || []).filter(x => x !== p.desafio); projReg(c, p.id, { estado: 'dispensado' }); save(); refazPlano(c); location.hash = 'caminho'; render(); toast('Tudo bem: fica para outro momento.'); },
  projback: el => { const c = child(); projReg(c, el.dataset.id, { estado: 'sugerido', fim: null }); save(); render(); },
  projlimpa: el => { const c = child(); projReg(c, el.dataset.id, { estado: 'sugerido', inicio: null }); calSel = null; save(); refazPlano(c); render(); toast('Data retirada.'); },
  projics: el => {
    const c = child(), p = PROJETOS.find(x => x.id === el.dataset.id), d = c.projetos?.[p.id]?.inicio; if (!d) return; const x = d.replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const ev = (u, ini, fim, res, al) => ['BEGIN:VEVENT', 'UID:' + u + '@compasso', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + ini.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addD(fim, 1).replace(/-/g, ''), 'SUMMARY:' + res, 'DESCRIPTION:Abra o Compasso para ver a preparação e o passo a passo.', ...(al ? ['BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + res, 'END:VALARM'] : []), 'END:VEVENT'];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Compasso//PT', ...fasesDe(d, true).flatMap((f, i) => ev('compasso-' + p.id + '-' + c.id + '-' + x + '-' + i, f.de, f.ate, 'Preparação (' + c.nome + '): ' + p.nome + ' — ' + f.t, false)), ...ev('compasso-' + p.id + '-' + c.id + '-' + x, d, d, 'Começa: ' + p.nome + ' (' + c.nome + ')', true), 'END:VCALENDAR'].join('\r\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'compasso-' + p.id + '.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); } catch (e) { toast('Não foi possível gerar o arquivo.'); }
  },
  sonolimpa: () => { const c = child(); c.sono.planejado = null; c.sono.atualizado = now(); c.atualizado = now(); save(); refazPlano(c); render(); toast('Data retirada.'); },
  sonoics: () => {
    const c = child(), d = c.sono?.planejado; if (!d) return; const x = d.replace(/-/g, ''), nome = SONO_METODOS[c.sono.metodo].nome;
    const ev = (uid2, ini, fim, resumo, desc, alarme) => ['BEGIN:VEVENT', 'UID:' + uid2 + '@compasso', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + ini.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addD(fim, 1).replace(/-/g, ''), 'SUMMARY:' + resumo, 'DESCRIPTION:' + desc, ...(alarme ? ['BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + resumo, 'END:VALARM'] : []), 'END:VEVENT'];
    const prep = sonoFases(c).flatMap((f, i) => ev('compasso-prep-' + c.id + '-' + x + '-' + i, f.de, f.ate, 'Preparação do sono (' + c.nome + '): ' + f.t, 'Abra o Compasso para ver as ações desta fase.', false));
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Compasso//PT', ...prep, 'BEGIN:VEVENT', 'UID:compasso-sono-' + c.id + '-' + x + '@compasso', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + x, 'DTEND;VALUE=DATE:' + addD(d, 1).replace(/-/g, ''), 'SUMMARY:Começar o método de sono: ' + nome + ' (' + c.nome + ')', 'DESCRIPTION:Abra o Compasso para ver a preparação e o passo a passo.', 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Amanhã começa o método de sono', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'compasso-sono.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); } catch (e) { toast('Não foi possível gerar o arquivo.'); }
  },
  sonostart: () => { const c = child(); c.sono.ativo = true; c.sono.inicio = localDate(); c.sono.planejado = null; c.sono.atualizado = now(); c.atualizado = now(); save(); refazPlano(c); render(); toast('Método iniciado. O plano da semana já segue ele.'); },
  sonostop: () => { const c = child(); c.sono.ativo = false; c.sono.atualizado = now(); c.atualizado = now(); save(); refazPlano(c); render(); toast('Método pausado.'); },
  sonopick: el => { const c = child(); c.sono.metodo = el.dataset.id; c.sono.atualizado = now(); c.atualizado = now(); if (c.sono.ativo) c.sono.inicio = localDate(); save(); if (c.sono.ativo) refazPlano(c); render(); window.scrollTo(0, 0); toast('Método trocado.'); },
  noite: el => { const c = child(), d = localDate(); c.sonoLog = (c.sonoLog || []).filter(x => x.data !== d); c.sonoLog.push({ id: 'n' + d, data: d, desp: +el.dataset.n, por: S.me.id, ts: now() }); c.atualizado = now(); save(); render(); toast('Noite anotada.'); },
  ans: el => { const i = +el.dataset.i; quizAns[i] = +el.dataset.v; render(); if (i < quizAns.length - 1) setTimeout(() => { if (quizI === i) { quizI = i + 1; render(); } }, 220); },
  quizprev: () => { quizI = Math.max(0, quizI - 1); render(); },
  quiznext: () => { quizI = Math.min(quizAns.length - 1, quizI + 1); render(); },
  wgo: el => { const t = document.querySelector('.intro-track'); if (!t) return; const w = t.clientWidth; t.scrollTo({ left: el.dataset.i != null ? w * +el.dataset.i : t.scrollLeft + w * +el.dataset.d, behavior: 'smooth' }); },
  wintro: el => { const v = el.dataset.v, n = INTRO_SLIDES.length; welcomeIntro = v === 'sim' ? 'form' : v === 'nao' ? 0 : 'pergunta'; render(); window.scrollTo(0, 0); },
  wmode: el => { welcomeMode = el.dataset.m; render(); window.scrollTo(0, 0); },
  quizstart: () => { quizAns = []; quizI = 0; forceQuiz = true; render(); },
  quizdone: el => {
    const who = el.dataset.who, quiz = who === 'eu' ? QUIZ_ADULTO : QUIZ_CRIANCA;
    const faltam = quizAns.filter(x => x === null || x === undefined).length;
    if (faltam) { quizI = quizAns.findIndex(x => x === null || x === undefined); toast(`Faltam ${faltam} respostas.`); render(); return; }
    const r = scoreQuiz(quiz, quizAns);
    if (who === 'eu') { S.me.temp = r; for (const c of S.children) { c.tutores = c.tutores || {}; c.tutores[S.me.id] = { nome: S.me.nome, papel: S.me.papel, temp: r }; } }
    else { const c = child(); r.por = S.me.id; c.temps = (c.temps || []).concat(r); c.atualizado = now(); }
    quizAns = []; quizI = 0; forceQuiz = false; save(); window.scrollTo(0, 0); render();
  },
  nota: el => { const f = el.closest('form'); const pl = S.plans[f.dataset.plan]; pl.avaliacao = pl.avaliacao || { notas: {} }; pl.avaliacao.notas[el.dataset.meta] = +el.dataset.v; pl.atualizado = now(); save(); el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); },
  regen: () => { const c = child(); const k = planKey(c, weekStart()); delete S.plans[k]; save(); render(); toast('Plano refeito.'); },
  marco: el => { const c = child(); const mk = S.marcos[c.id] = S.marcos[c.id] || {}; const on = !mk[el.dataset.k]?.v; mk[el.dataset.k] = { v: on, ts: now(), data: localDate(), por: S.me.id }; save(); render(); },
  filtro: el => { diarioFiltro = el.dataset.v; render(); },
  deljournal: el => { S.journal = S.journal.filter(j => j.id !== el.dataset.id); save(); render(); },
  delchild: el => { const id = el.dataset.id; if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'Toque de novo para confirmar'; return; } S.children = S.children.filter(c => c.id !== id); S.journal = S.journal.filter(j => j.childId !== id); for (const k in S.plans) if (S.plans[k].childId === id) delete S.plans[k]; delete S.marcos[id]; S.reunioes = S.reunioes.filter(r => r.childId !== id); S.current = S.children[0]?.id || null; save(); location.hash = 'inicio'; },
  sharemake: async el => { if (!window.crypto?.getRandomValues) { toast('Este navegador não oferece criptografia. Abra o Compasso em um navegador atualizado.'); return; } el.disabled = true; el.textContent = 'Protegendo…'; const c = child(); const pass = newPass(); const text = await encrypt(buildShare(c), pass); shareCache = { childId: c.id, pass, text, name: `compasso-${c.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}-${localDate()}.compasso` }; render(); },
  sharenative: async () => { try { const f = new File([shareCache.text], shareCache.name, { type: 'application/octet-stream' }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Compasso', text: 'Caminho do Compasso. A palavra-passe vai em separado.' }); else toast('Este aparelho não envia arquivos assim. Use "Baixar arquivo".'); } catch (e) { if (e.name !== 'AbortError') toast('Não foi possível abrir o compartilhamento. Use "Baixar arquivo".'); } },
  sharefile: () => { if (!downloadText(shareCache.name, shareCache.text)) toast('Download bloqueado. Use "Copiar código".'); },
  sharecopy: () => copyText(shareCache.text),
  criarfamilia: () => criarFamilia(),
  sairfamilia: () => { if (!sairArm) { sairArm = true; render(); return; } sairArm = false; Object.assign(syncCfg(), { url: '', token: '', ultimo: null, erro: '' }); saveRaw(); toast('Pronto: este aparelho voltou a usar só os dados locais.'); render(); },
  palavracopiar: () => copyText(syncCfg().token),
  criarconvite: () => criarConvite(),
  convitecopiar: () => copyText(conviteCriado?.link || ''),
  convidar: async () => {
    const link = conviteCriado?.link; if (!link) return;
    try { await navigator.share({ title: 'Convite para a família no Compasso', text: 'Convite para a nossa família no Compasso (um responsável precisa permitir a sua entrada):', url: link }); }
    catch (e) { if (e.name !== 'AbortError') copyText(link); }
  },
  permitir: el => decidirPedido(el.dataset.id, 'aprovar'),
  recusar: el => decidirPedido(el.dataset.id, 'recusar'),
  pedirentrada: () => pedirEntrada(document.getElementById('pn')?.value),
  cancelarpedido: () => cancelarPedido(),
  convitesair: () => { conviteRecebido = null; salvarConvite(); pedido = null; salvarPedido(); clearInterval(pedidoTimer); welcomeSrv = { url: '', token: '', tutores: null, rows: null, detected: welcomeSrv.detected }; welcomeMode = 'novo'; render(); },
  receive: async el => {
    const f = $('#sf').files[0]; let text = $('#sc').value.trim(); const pass = $('#sp').value;
    if (f) text = await f.text();
    if (!text || !pass) { toast('Escolha o arquivo (ou cole o código) e digite a palavra-passe.'); return; }
    el.disabled = true; el.textContent = 'Abrindo…';
    try { const p = await decrypt(text, pass); const r = mergeShare(p); shareCache = null; toast(`${r.novo ? 'Recebido' : 'Atualizado'}: ${r.c.nome}, enviado por ${r.de}.`); location.hash = 'inicio'; render(); }
    catch (e) { el.disabled = false; el.textContent = 'Receber caminho'; toast(e.name === 'OperationError' ? 'Palavra-passe incorreta.' : 'Não foi possível abrir: ' + (e.message || 'arquivo inválido')); }
  },
  tempimg: async el => {
    const who = el.dataset.who; el.disabled = true;
    try {
      const blob = await tempImage(who); if (!blob) { toast('Faça o questionário primeiro.'); return; }
      const nome = who === 'eu' ? S.me.nome : child().nome, slug = nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const file = new File([blob], `compasso-temperamento-${slug}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Temperamento no Compasso' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      toast('Imagem salva no aparelho.');
    } catch (e) { toast('Não foi possível gerar a imagem.'); }
    finally { el.disabled = false; }
  },
  gosp: el => { const d = localDate(); S.evangelho = S.evangelho || {}; const r = S.evangelho[d] = S.evangelho[d] || {}; r[el.dataset.k] = !r[el.dataset.k]; save(); render(); },
  perfis: () => { if (document.getElementById('sheet')) return; document.body.insertAdjacentHTML('beforeend', sheetHtml()); document.querySelector('#sheet .pf.on, #sheet .pf')?.focus(); },
  sheetclose: () => closeSheet(),
  pickchild: el => { S.current = el.dataset.id; save(); document.getElementById('sheet')?.remove(); if (location.hash !== '#inicio') location.hash = 'inicio'; render(); window.scrollTo(0, 0); },
  pickadd: () => { document.getElementById('sheet')?.remove(); location.hash = 'crianca-nova'; },
  pickother: el => { document.getElementById('sheet')?.remove(); location.hash = 'responsavel-' + el.dataset.id; },
  pickme: () => { document.getElementById('sheet')?.remove(); location.hash = 'eu'; },
  delcuidado: el => { const c = child(), x = (c.cuidados || []).find(y => y.id === el.dataset.id); if (x) { x.del = true; x.ts = now(); } save(); render(); },
  syncnow: () => syncNow(true),
  tojauso: () => { welcomeMode = 'jauso'; render(); },
  restorepaste: () => { const t = $('#bkt').value; if (!t.trim()) { toast('Cole o conteúdo da cópia.'); return; } restoreFromText(t); },
  welcomeretry: () => { welcomeSrv.buscando = true; render(); buscarFamilia(welcomeSrv.url, welcomeSrv.token); },
  welcomesrv: async el => {
    const url = urlEfetiva($('#wu').value), token = $('#wt').value.trim();
    { const er = palavraErro(token, await servidorNaInternet(url)); if (er) { toast(er); return; } }
    el.disabled = true; el.textContent = 'Buscando…';
    await buscarFamilia(url, token);
  },
  welcomeas: el => {
    const d = welcomeSrv.tutores.find(t => t.id === el.dataset.id); if (!d) return;
    S = blank(); S.me = { id: d.id, nome: d.nome, papel: d.papel, temp: d.temp || null, criado: now() };
    S.sync = { url: welcomeSrv.url, token: welcomeSrv.token, ultimo: null, auto: true };
    syncing = true; try { for (const row of welcomeSrv.rows) mergeShare(row.payload); } finally { syncing = false; }
    S.current = S.children[0]?.id || null; S.sync.ultimo = now(); saveRaw();
    toast(`Tudo carregado. Bem-vindo(a) de volta, ${d.nome}.`); location.hash = 'inicio'; render(); iniciarTour();
  },
  welcomenew: () => { S.sync = { url: welcomeSrv.url, token: welcomeSrv.token, ultimo: null, auto: true }; saveRaw(); welcomeMode = 'novo'; render(); $('#nome')?.focus(); },
  backup: () => { if (!downloadText(`compasso-copia-${localDate()}.json`, JSON.stringify(S))) toast('Download bloqueado. Use "Copiar cópia".'); },
  backupcopy: () => copyText(JSON.stringify(S)),
  wipe: () => { if (!wipeArm) { wipeArm = true; render(); return; } try { localStorage.removeItem(KEY); } catch (e) { } S = blank(); wipeArm = false; location.hash = ''; render(); }
};
let forceQuiz = false;
function restoreFromText(text) {
  try {
    const o = JSON.parse(text.trim());
    if (o?.app === 'compasso') { toast('Este é um arquivo de compartilhamento (.compasso). Crie seu perfil e use Família › Enviar ou receber por arquivo.'); return; }
    if (!o || o.v !== 1 || !('children' in o)) throw 0;
    S = Object.assign(blank(), o); save();
    toast(S.me ? `Cópia restaurada. Bem-vindo(a) de volta, ${S.me.nome}.` : 'Cópia restaurada.');
    location.hash = 'inicio'; render();
  } catch (_) { toast('Cópia inválida. Confira se é o arquivo compasso-copia-….json.'); }
}
async function restoreBackup(e) { const f = e.target.files[0]; if (f) restoreFromText(await f.text()); }

document.addEventListener('input', e => { if (e.target.id !== 'rdt') return; regTexto = e.target.value; const n = document.getElementById('rdtipo'); if (n) n.textContent = TIPOS[tipoAuto(regTexto)]; });
document.addEventListener('click', e => {
  const fb = e.target.closest('[data-act=frase],[data-act=frasearrumar]');
  if (fb) { e.preventDefault(); const ta = document.getElementById(fb.dataset.for); if (!ta) return;
    if (fb.dataset.act === 'frase') { const t = FRASES[fb.dataset.for][+fb.dataset.i], v = ta.value.trim(); ta.value = v ? (/[.!?]$/.test(v) ? v + ' ' : v + '. ') + t : t; toast('Frase adicionada. Você pode editar.'); }
    else { const n = arrumaTexto(ta.value); toast(n === ta.value ? 'O texto já está arrumado.' : 'Texto arrumado.'); ta.value = n; }
    ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.tagName === 'INPUT' && el.type === 'checkbox') { e.preventDefault(); setTimeout(() => actions[el.dataset.act]?.(el), 0); return; }
  e.preventDefault(); actions[el.dataset.act]?.(el);
});

const forms = {
  me: fd => {
    const nome = fd.get('nome').trim(), papel = fd.get('papel');
    if (!S.me) S.me = { id: uid(), nome, papel, temp: null, criado: now() }; else Object.assign(S.me, { nome, papel });
    for (const c of S.children) { c.tutores = c.tutores || {}; c.tutores[S.me.id] = { nome, papel, temp: S.me.temp }; }
    save(); const entrando = !!(S.sync?.url && S.sync?.token && !S.sync.ultimo);
    if (entrando) { location.hash = 'inicio'; render(); syncNow(true).then(() => { if (!S.children.length) location.hash = 'crianca-nova'; render(); }); }
    else { location.hash = S.children.length ? 'inicio' : 'crianca-nova'; render(); }
    iniciarTour();
    if (fd.get('onde') === 'servidor' && !S.sync?.token) criarFamilia(fd.get('srv') || '');
  },
  child: (fd, f) => {
    const id = f.dataset.id; let c = id ? S.children.find(x => x.id === id) : null; const novo = !c;
    if (!c) { c = { id: uid(), temps: [], tutores: {}, criado: now() }; S.children.push(c); }
    Object.assign(c, { nome: fd.get('nome').trim(), nascimento: fd.get('nascimento'), sexo: fd.get('sexo'), cor: fd.get('cor') || 'azul', notas: fd.get('notas'), desafios: fd.getAll('desafios'), perfil: { singularidade: fd.get('singularidade'), autonomia: fd.get('autonomia'), abertura: fd.get('abertura') }, atualizado: now() });
    c.tutores[S.me.id] = { nome: S.me.nome, papel: S.me.papel, temp: S.me.temp };
    S.current = c.id; save(); toast(novo ? 'Criança cadastrada. O plano da semana está pronto.' : 'Salvo.'); location.hash = 'inicio'; render();
  },
  diarioauto: fd => { const c = child(), t = (fd.get('texto') || '').trim(); if (!c || !t) return; const sel = fd.get('tipo'), tp = sel && sel !== 'auto' && TIPOS[sel] ? sel : tipoAuto(t); S.journal.push({ id: uid(), childId: c.id, tipo: tp, data: fd.get('data') || localDate(), texto: t, por: S.me.id, autor: S.me.nome, ts: now() }); save(); regAberto = false; regTipo = null; regTexto = ''; render(); toast('Salvo no diário como ' + TIPOS[tp].toLowerCase() + '.'); },
  journal: (fd, f) => { const c = child(); S.journal.push({ id: uid(), childId: c.id, tipo: fd.get('tipo') === 'auto' ? tipoAuto(fd.get('texto')) : fd.get('tipo'), data: fd.get('data') || localDate(), texto: fd.get('texto').trim(), por: S.me.id, autor: S.me.nome, ts: now() }); save(); f.reset(); render(); toast('Registrado.'); },
  reuniao: (fd, f) => { const c = child(); const r = { id: uid(), childId: c.id, data: localDate(), por: S.me.id, autor: S.me.nome, meta: fd.get('meta'), quem: fd.get('quem') }; PRINCIPIOS.forEach(p => r[p.id] = fd.get(p.id)); S.reunioes.push(r); save(); render(); toast('Conversa guardada.'); },
  gospnota: (fd, f) => { const c = child(), x = evangelhoDoDia().ev, t = (fd.get('texto') || '').trim(); if (!c || !t) { toast('Escreva ou dite uma frase primeiro.'); return; } S.journal.push({ id: uid(), childId: c.id, tipo: 'fe', data: localDate(), texto: `${x.r}${x.t ? ' · ' + x.t : ''}\n${t}`, por: S.me.id, autor: S.me.nome, ts: now() }); save(); render(); toast('Guardado no diário.'); },
  leitura: fd => { S.leitura = { url: (fd.get('url') || '').trim() }; save(); toast('Endereço salvo.'); },
  equipe: fd => { const c = child(); c.equipe = c.equipe || {}; c.equipe[S.me.id] = { funciona: fd.get('funciona'), desafia: fd.get('desafia'), atualizado: now() }; save(); render(); toast('Salvo.'); },
  cuidado: (fd, f) => { const c = child(), t = (fd.get('texto') || '').trim(); if (!c || !t) return; (c.cuidados = c.cuidados || []).push({ id: uid(), k: f.dataset.k, tipo: fd.get('tipo'), texto: t, por: S.me.id, autor: S.me.nome, ts: now() }); save(); render(); toast('Adicionado.'); },
  familia: fd => {
    const todas = fd.getAll('virt').filter(id => VIRT_ACOES[id]), v = todas.slice(0, 5), areas = {}; AREAS_PROJETO.forEach(([id]) => areas[id] = (fd.get('area_' + id) || '').trim());
    Object.assign(S.familia, { missao: fd.get('missao'), valores: fd.get('valores'), metas: fd.get('metas'), virtudes: v, areas, atualizado: now() }); save();
    const c = child(); if (c) refazPlano(c);
    render(); toast(todas.length > 5 ? 'Projeto salvo. Ficaram as 5 primeiras virtudes.' : 'Projeto salvo. O plano segue as virtudes de vocês.');
  },
  sonodata: fd => { const d = fd.get('data'); if (!d) return; agendaAlvo(child(), d); },
  sonho: fd => { const c = child(); c.sonho = { texto: (fd.get('texto') || '').trim(), ts: now(), por: S.me.id }; c.atualizado = now(); save(); render(); toast('Salvo.'); },
  sync: async fd => { const t = (fd.get('token') || '').trim(), url = urlEfetiva(fd.get('url')); if (t) { const er = palavraErro(t, await servidorNaInternet(url)); if (er) { toast(er); return; } } Object.assign(syncCfg(), { url, token: t, auto: !!fd.get('auto') }); saveRaw(); render(); syncNow(true); },
  aval: (fd, f) => { const pl = S.plans[f.dataset.plan]; pl.avaliacao = Object.assign(pl.avaliacao || { notas: {} }, { funcionou: fd.get('funcionou'), ajustar: fd.get('ajustar'), data: localDate() }); pl.atualizado = now(); save(); render(); toast('Avaliação salva. O próximo plano vai se ajustar.'); }
};
Object.assign(actions, {
  regtog: el => { const r = regraDe(), d = localDate(), a = r.log[d] || []; r.log[d] = a.includes(el.dataset.id) ? a.filter(x => x !== el.dataset.id) : [...a, el.dataset.id]; save(); const y = scrollY; render(); scrollTo(0, y); },
  regitem: el => { const r = regraDe(); r.itens = r.itens.includes(el.dataset.id) ? r.itens.filter(x => x !== el.dataset.id) : [...r.itens, el.dataset.id]; save(); const y = scrollY; render(); scrollTo(0, y); },
  regvirt: el => { const r = regraDe(); r.virtude = r.virtude === el.dataset.v ? null : el.dataset.v; save(); const y = scrollY; render(); scrollTo(0, y); }
});
forms.reflexao = fd => { const r = regraDe(); r.refl[weekStart()] = { falha: (fd.get('falha') || '').trim(), reco: (fd.get('reco') || '').trim(), gra: (fd.get('gra') || '').trim() }; save(); toast('Guardado.'); };
Object.assign(actions, {
  projvista: el => { projVista = el.dataset.v; const y = scrollY; render(); scrollTo(0, y); },
  projpasso: el => { const c = child(), r = projPassoReg(c, el.dataset.id, el.dataset.k), h = localDate(); r.dias = r.dias.includes(h) ? r.dias.filter(x => x !== h) : [...r.dias, h]; passoParaPlano(c, PROJETOS.find(x => x.id === el.dataset.id), el.dataset.k, r.dias.includes(h), h); projPassoSalva(c, el.dataset.id); },
  projconcl: el => { const c = child(), r = projPassoReg(c, el.dataset.id, el.dataset.k); r.ok = !r.ok; projPassoSalva(c, el.dataset.id); }
});
function listaPassos(c, p) { const des = DESAFIOS.find(d => d.id === p.desafio), st = stageOf(c); return des ? (des.fase?.[st.id] || des.acoes[isSmall(st) ? 'peq' : 'gde']) : []; }
/* Liga o plano (Para hoje) aos passos da fase do projeto */
function passoDoPlano(c, metaId, pl, a, d) {
  const m = pl.metas.find(x => x.id === metaId); if (!c || !m || m.tipo !== 'desafio') return;
  const p = PROJETOS.find(x => x.desafio === m.desafio); if (!p) return;
  const i = listaPassos(c, p).indexOf(a.t); if (i < 0) return;
  const r = projPassoReg(c, p.id, stageOf(c).id + ':' + i), on = a.feito.includes(d);
  r.dias = on ? [...new Set([...r.dias, d])] : r.dias.filter(x => x !== d); c.projetos[p.id].ts = now(); c.atualizado = now();
}
function passoParaPlano(c, p, k, on, d) {
  const t = listaPassos(c, p)[+k.split(':')[1]], pl = S.plans[planKey(c, weekStart())]; if (!pl || t === undefined) return;
  for (const m of pl.metas) if (m.tipo === 'desafio' && m.desafio === p.desafio) for (const a of m.acoes) if (a.t === t) { a.feito = on ? [...new Set([...a.feito, d])] : a.feito.filter(x => x !== d); pl.atualizado = now(); }
}
function projPassoReg(c, id, k) { c.projetos = c.projetos || {}; const r = c.projetos[id] = c.projetos[id] || {}; r.passos = r.passos || {}; const s = r.passos[k] = r.passos[k] || { dias: [] }; s.dias = s.dias || []; return s; }
function projPassoSalva(c, id) { c.projetos[id].ts = now(); c.atualizado = now(); save(); const y = scrollY; render(); scrollTo(0, y); }
Object.assign(actions, { missatog: el => { const r = regraDe(); r.missa = r.missa || {}; const d = el.dataset.d; if (r.missa[d]) delete r.missa[d]; else r.missa[d] = true; save(); const y = scrollY; render(); scrollTo(0, y); } });
document.addEventListener('change', e => { const el = e.target.closest?.('select[data-div]'); if (!el) return; const c = child(); c.divisao = c.divisao || {}; c.divisao[el.dataset.div] = { quem: el.value, ts: now(), por: S.me.id }; save(); toast('Combinado salvo.'); });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); forms[f.dataset.form]?.(new FormData(f), f); });

/* Refazer o questionário: mostra o formulário mesmo havendo resultado */
const _tempScreen = tempScreen;
routes['temp-eu'] = () => { if (forceQuiz && !quizAns.length) quizAns = new Array(QUIZ_ADULTO.length).fill(null); return _tempScreen('eu'); };
routes['temp-crianca'] = () => { if (forceQuiz && !quizAns.length) quizAns = new Array(QUIZ_CRIANCA.length).fill(null); return _tempScreen('crianca'); };

/* ================= Tour guiado (balões) ================= */
const TOUR_PASSOS = [
  { t: 'Bem-vindo(a) ao Compasso', x: 'Vamos fazer um passeio rápido de 1 minuto para você saber onde está cada coisa. Dá para pular quando quiser.' },
  { el: 'nav.bottom a[href="#inicio"]', t: 'Início', x: 'O dia de hoje: o que fazer e o evangelho do dia.' },
  { el: 'nav.bottom a[href="#caminho"]', t: 'Caminho', x: 'A árvore da educação: sono, rotina, alimentação, virtudes… cada trilha no ritmo da idade.' },
  { el: 'nav.bottom .fab', t: 'Registrar e trocar de pessoa', x: 'O botão do meio abre os registros rápidos (birra, refeição, soneca, noite, diário) e também troca de criança, mostra o outro responsável e cadastra um novo filho.' },
  { el: 'nav.bottom a[href="#diario"]', t: 'Diário', x: 'Anote o que observou, e veja os padrões de birras, refeições e sonecas. Os dois responsáveis veem o que o outro registra.' },
  { el: 'nav.bottom a[href="#evolucao"]', t: 'Evolução', x: 'O mês da criança: constância, pilares e sono. Dá para copiar o resumo ou imprimir.' },
  { el: 'header.top .hbtn.fam', t: 'Família', x: 'Aqui você convida o outro responsável, permite pedidos de entrada e vê onde os dados ficam guardados.' },
  { el: 'header.top .hbtn[href="#mais"]', t: 'Mais', x: 'Educar em equipe, projeto da família, seu perfil, aparência e o resto. O ícone ? de cada tela mostra um passeio daquela tela; para rever este, procure “Rever o tour” aqui.' }
];
let tourI = 0, tourOn = false, tourTela = false, tourPassos = TOUR_PASSOS;
const TOURS = {
  inicio: [{ t: 'Início: o dia de hoje', x: 'Aqui fica só o que importa hoje. Comece pelo que está no topo e vá descendo, sem pressa.' }, { el: '.card.hoje', t: 'Hoje', x: 'O anel mostra quanto do dia já foi feito. Toque em cada ação para marcar.' }, { el: 'nav.bottom .fab', t: 'Registrar', x: 'O botão do meio abre os registros rápidos: birra, refeição, soneca, noite e diário. Funciona em qualquer tela.' }, { el: 'nav.bottom a[href="#caminho"]', t: 'Caminho', x: 'Para ver o todo: a árvore da educação e os projetos desta fase.' }],
  caminho: [{ t: 'O caminho em árvore', x: 'A Fé é a raiz, o Vínculo é o tronco, e Corpo e ritmo e Caráter são os galhos. Os frutos são o que já foi conquistado.' }, { el: '.seg', t: 'Árvore ou lista', x: 'Troque aqui entre a árvore e a lista dos projetos, como preferir.' }, { el: '.treec', t: 'Toque num projeto', x: 'Cada ponto é um projeto desta fase. Toque para abrir, escolher a data de início e acompanhar os passos.' }],
  'caminho-lista': [{ t: 'O caminho em lista', x: 'Os projetos de cada pilar, com o estado de cada um: sugerido, planejado, em andamento ou conquistado.' }, { el: '.seg', t: 'Árvore ou lista', x: 'Volte à árvore quando quiser ver o todo.' }, { el: '.list-rows.slim', t: 'Evolução', x: 'O relatório do mês: o que foi feito, o que melhorou e onde ter atenção.' }],
  plano: [{ t: 'Plano da semana', x: 'Poucas ações por semana, feitas para o temperamento de vocês e o da criança.' }, { el: 'main .card', t: 'Metas', x: 'Cada meta tem ações pequenas. Marque o dia em que fez cada uma.' }, { el: 'main details.fold', t: 'No fim da semana', x: 'Avalie como foi. O plano da próxima semana se ajusta ao que funcionou.' }],
  diario: [{ t: 'Diário', x: 'Anote o que observou. Os dois responsáveis veem o que o outro registra.' }, { el: 'form[data-form=journal]', t: 'Nova entrada', x: 'Escolha o tipo ou deixe em "Tipo automático" e o app decide pelo texto. Use o microfone para ditar.' }, { el: 'details[data-k=padroes]', t: 'Padrões', x: 'Com os registros rápidos, o app mostra horários das birras, gatilhos e a relação com o sono. São pistas, não diagnóstico.' }, { el: 'main .tabs', t: 'Filtrar', x: 'Veja só as conquistas, a fé, o sono e assim por diante.' }],
  mais: [{ t: 'Mais', x: 'Tudo o que não cabe nas abas: educar em equipe, projeto da família, perfil e cópia de segurança.' }, { el: 'main .list-rows', t: 'Família', x: 'Convide o outro responsável e veja onde os dados ficam guardados.' }, { el: '[data-act=tema]', t: 'Aparência', x: 'Escolha tema claro, escuro ou automático.' }],
  evolucao: [{ t: 'Evolução', x: 'O mês da criança: constância, pilares e sono, para conversar a dois com calma.' }, { el: '.calh', t: 'Mês', x: 'Navegue entre os meses. A constância mostra a regularidade, não a perfeição.' }, { el: 'main .card', t: 'Relatório', x: 'Dá para copiar o resumo ou imprimir em PDF, por exemplo para levar ao pediatra.' }],
  formacao: [{ t: 'Minha formação', x: 'Quem educa precisa ser educado. Uma regra de vida pequena e fiel vale mais que grandes planos.' }, { el: 'main .card', t: 'Esta semana', x: 'A constância das suas práticas nos últimos 7 dias. Falhou? Recomece hoje, sem culpa.' }, { el: 'main details.fold', t: 'Sua regra de vida', x: 'Escolha poucas práticas. É melhor três cumpridas do que seis abandonadas.' }],
  missa: [{ t: 'Missa de domingo', x: 'Para os pais e para crianças a partir dos 7 anos, a Missa de domingo e das festas de guarda é preceito.' }, { el: 'main .card', t: 'Marque o que foi', x: 'Marque cada domingo e festa. Se faltar, o caminho de volta é a Confissão.' }, { el: 'main .list-rows', t: 'Próximas datas', x: 'As próximas Missas de preceito. Confirme as festas de guarda com a sua paróquia.' }],
  projeto: [{ t: 'Projeto da família', x: 'Para onde vocês querem ir. As virtudes que escolherem entram nas metas semanais.' }, { el: 'details.how', t: 'Conversem a dois', x: 'Perguntas para conversar sem pressa e sem as crianças por perto.' }, { el: 'form[data-form=familia]', t: 'Frases prontas', x: 'Em cada campo, toque em "Frases prontas" para usar um exemplo, ou dite e use "Arrumar o texto".' }],
  equipe: [{ t: 'Educar em equipe', x: 'Pai e mãe educando juntos: quem faz o quê, combinados e cuidados.' }, { el: 'main .card', t: 'Combinados', x: 'O que vocês decidiram juntos, para a criança ouvir a mesma coisa dos dois.' }, { el: 'details[data-k=reuniao]', t: 'Conversa semanal do casal', x: 'Quinze minutos por semana, sem telas, para olhar juntos para cada filho. Siga o roteiro e guarde o que combinaram.' }],
  sono: [{ t: 'Sono', x: 'Escolha o método de independência do sono que combina com a família, com um questionário curto.' }, { el: 'main .big', t: 'Comece aqui', x: 'Responda o questionário, escolha a data de início e o app prepara a base até lá.' }],
  trilhas: [{ t: 'Biblioteca', x: 'Trilhas por fase da vida e marcos do desenvolvimento, para consultar quando quiser.' }, { el: 'main .grid', t: 'Fases', x: 'Cada fase explica o que é normal, o que praticar e o que evitar.' }],
  marcos: [{ t: 'Marcos', x: 'O que a criança costuma fazer em cada fase. Marque o que já aconteceu; cada criança tem o seu ritmo.' }, { el: 'main .tabs', t: 'Áreas', x: 'Troque de área para ver os marcos de cada uma.' }],
  proj: [{ t: 'Projeto', x: 'Cada projeto tem uma data de início, os passos da fase e a evolução.' }, { el: '.hero', t: 'Estado', x: 'Mostra em que pé está: sugerido, planejado, em andamento ou conquistado.' }, { el: 'main .card', t: 'Passos', x: 'Marque "Fiz hoje" em cada passo. Depois de 14 dias, o passo se firma.' }]
};
const tourChave = () => { const h = location.hash.slice(1) || 'inicio'; return h.startsWith('proj-') ? 'proj' : h; };
function iniciarTourTela() { const k = tourChave(); if (!TOURS[k]) return; tourTela = true; tourPassos = TOURS[k]; setTimeout(() => mostrarTour(0), 100); }
const tourFeito = () => { try { return localStorage.getItem('compasso.tour') === 'feito'; } catch (e) { return true; } };
function iniciarTour(forcar) { tourTela = false; tourPassos = TOUR_PASSOS; try { localStorage.setItem('compasso.tour', 'pendente'); } catch (e) { } if (forcar) location.hash = 'inicio'; setTimeout(() => mostrarTour(0), 700); }
function fecharTour(feito = true) { tourOn = false; document.getElementById('tour')?.remove(); if (feito && !tourTela) try { localStorage.setItem('compasso.tour', 'feito'); } catch (e) { } }
function mostrarTour(i) {
  if (!S.me || !document.querySelector('header.top')) { if (S.me) setTimeout(() => mostrarTour(i), 500); return; }
  tourOn = true; tourI = i;
  while (i < tourPassos.length && tourPassos[i].el && !document.querySelector(tourPassos[i].el)) i++;
  if (i >= tourPassos.length) { fecharTour(); return; }
  tourI = i; const p = tourPassos[i], alvo = p.el ? document.querySelector(p.el) : null, ult = i === tourPassos.length - 1;
  document.getElementById('tour')?.remove();
  const d = document.createElement('div'); d.id = 'tour'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Tour do Compasso');
  d.innerHTML = `<div class="tour-bg"></div>${alvo ? '<div class="tour-ring"></div>' : ''}<div class="tour-bal ${alvo ? '' : 'centro'}"><span class="tour-seta"></span><b>${esc(p.t)}</b><p>${esc(p.x)}</p>
    <div class="tour-rod"><small>${i + 1} de ${tourPassos.length}</small><span><button class="link" data-tour="pular">${ult ? '' : 'Pular'}</button><button data-tour="${ult ? 'fim' : 'prox'}">${ult ? 'Concluir' : i === 0 ? 'Começar' : 'Próximo'}</button></span></div></div>`;
  document.body.appendChild(d);
  if (alvo && !alvo.closest('header.top,nav.bottom')) alvo.scrollIntoView({ block: 'center', behavior: 'instant' });
  posicionarTour();
}
function posicionarTour() {
  const d = document.getElementById('tour'); if (!d) return; const p = tourPassos[tourI], alvo = p.el ? document.querySelector(p.el) : null;
  const bal = d.querySelector('.tour-bal'), ring = d.querySelector('.tour-ring'), seta = d.querySelector('.tour-seta');
  if (!alvo) return;
  const r = alvo.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, pad = 6;
  Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  const w = Math.min(320, vw - 24); bal.style.width = w + 'px';
  let left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), vw - w - 12);
  const abaixo = r.top + r.height / 2 < vh / 2, h = bal.offsetHeight;
  bal.style.left = left + 'px'; bal.style.top = (abaixo ? Math.min(r.bottom + 14, vh - h - 12) : Math.max(12, r.top - h - 14)) + 'px';
  seta.style.left = Math.min(Math.max(16, r.left + r.width / 2 - left - 8), w - 32) + 'px';
  seta.className = 'tour-seta ' + (abaixo ? 'cima' : 'baixo');
}
addEventListener('resize', posicionarTour);
document.addEventListener('click', e => { const b = e.target.closest?.('[data-tour]'); if (!b) return; e.preventDefault(); const a = b.dataset.tour; if (a === 'prox') mostrarTour(tourI + 1); else fecharTour(); });
document.addEventListener('keydown', e => { if (tourOn && e.key === 'Escape') fecharTour(); });
Object.assign(actions, { retour: () => iniciarTour(true), ajuda: () => iniciarTourTela(), tema: el => { try { localStorage.setItem('compasso.tema', el.dataset.v); } catch (e) { } aplicaTema(); render(); } });
window.addEventListener('hashchange', () => { if (tourOn && tourTela) fecharTour(false); });
try { if (localStorage.getItem('compasso.tour') === 'pendente') setTimeout(() => S.me && mostrarTour(0), 900); } catch (e) { }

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
if (conviteRecebido) { if (!S.me) welcomeMode = 'jauso'; else location.hash = 'familia'; }
if (pedido && !S.me) welcomeMode = 'jauso';
if (pedido && pedido.estado === 'pendente') { if (!S.me) welcomeMode = 'jauso'; iniciarEspera(); }
setInterval(carregarPedidos, 8000); setTimeout(carregarPedidos, 2500);
if (S.sync?.url && S.sync?.token) setTimeout(() => syncNow(false), 800);
document.addEventListener('keydown', e => {
  const el = e.target?.closest?.('g[role=button][data-act]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); actions[el.dataset.act]?.(el); }
});
setTimeout(buscarEvangelhos, 600);
if (S.current && !S.children.find(c => c.id === S.current)) S.current = S.children[0]?.id || null;
render();
}

/* carrossel da apresentação: atualiza pontos e botão final conforme o arraste */
document.addEventListener('scroll', e => {
  const t = e.target; if (!t || !t.classList || !t.classList.contains('intro-track')) return;
  const i = Math.round(t.scrollLeft / t.clientWidth), n = t.children.length, c = t.closest('.intro');
  c.querySelectorAll('.intro-dots button').forEach((d, j) => d.classList.toggle('on', j === i));
  c.classList.toggle('fim', i === n - 1); c.classList.toggle('ini', i === 0);
}, true);
document.addEventListener('keydown', e => {
  const t = document.querySelector('.intro-track'); if (!t || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') t.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * t.clientWidth, behavior: 'smooth' });
});
