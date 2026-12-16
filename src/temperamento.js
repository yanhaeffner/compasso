{
/* Compasso · Temperamento — versão independente (só o questionário). Tudo roda neste aparelho; nada é enviado para a internet. */
const KEY = 'compasso.temperamento.v1';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); };
const PALETAS = { azul: ['Azul', '#1d4f91', '#eef3fa'], rosa: ['Rosa', '#b03a6b', '#fbeef4'], verde: ['Verde', '#2f7a55', '#e9f5ee'], laranja: ['Laranja', '#b4561a', '#fcf0e6'], roxo: ['Roxo', '#6a45a8', '#f1ecfa'], turquesa: ['Turquesa', '#12787f', '#e5f4f5'], vermelho: ['Vermelho', '#a5322a', '#fbeceb'] };
const LOGO = (size = 32, cls = '') => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><rect x="30.2" y="1" width="3.6" height="13" rx="1" fill="currentColor"/><rect x="25.5" y="4.6" width="13" height="3.6" rx="1" fill="currentColor"/><circle cx="32" cy="38" r="22" fill="none" stroke="currentColor" stroke-width="2.6"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M32 57v-3M54 38h-3M10 38h3"/></g><g class="compass-needle" style="transform-origin:32px 38px"><path d="M32 19 L36.5 38 L27.5 38 Z" fill="#d9a92b"/><path d="M32 57 L36.5 38 L27.5 38 Z" fill="currentColor" opacity=".55"/></g><circle cx="32" cy="38" r="2.6" fill="currentColor"/></svg>`;

let S = { eu: null, crianca: null, cor: 'azul' };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
let tela = 'inicio', who = null, nome = '', ans = [], qi = 0;

function scoreQuiz(quiz, a) {
  let R = 0, P = 0, nR = 0, nP = 0;
  quiz.forEach((q, i) => { const v = q.s * ((a[i] ?? 2) - 2) / 2; if (q.e === 'R') { R += v; nR++; } else { P += v; nP++; } });
  R /= nR; P /= nP;
  const raw = { colerico: (1 + R) * (1 + P), sanguineo: (1 + R) * (1 - P), melancolico: (1 - R) * (1 + P), fleumatico: (1 - R) * (1 - P) };
  const tot = Object.values(raw).reduce((x, y) => x + y, 0) || 1, pct = {};
  for (const k in raw) pct[k] = Math.round(raw[k] / tot * 100);
  const ord = Object.keys(pct).sort((x, y) => pct[y] - pct[x]);
  return { pct, primario: ord[0], secundario: ord[1], data: hoje() };
}
const tempName = t => `${TEMPS[t.primario].nome}${t.pct[t.secundario] >= 22 ? '-' + TEMPS[t.secundario].nome.toLowerCase() : ''}`;
const bars = t => Object.keys(TEMPS).map(k => `<div class="trow"><span>${TEMPS[k].nome}</span><div class="bar"><i style="width:${t.pct[k]}%;background:${TEMPS[k].cor}"></i></div><span>${t.pct[k]}%</span></div>`).join('');
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.style.bottom = '24px'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
function aplicaCor() { const p = PALETAS[S.cor] || PALETAS.azul, st = document.documentElement.style; st.setProperty('--blue', p[1]); st.setProperty('--soft', p[2]); document.querySelector('meta[name=theme-color]')?.setAttribute('content', p[1]); }

const top = `<header class="top"><span class="brand">${LOGO(28)}Temperamento</span></header>`;
const wrap = body => `${top}<main style="padding-bottom:40px">${body}</main>`;

function viewInicio() {
  const card = (k, titulo, sub) => { const r = S[k]; return `<div class="card"><h3 style="margin-top:0">${titulo}</h3>${r ? `<p><span class="tag" style="background:${TEMPS[r.res.primario].cor}">${esc(tempName(r.res))}</span> <small class="mute">${esc(r.nome || '')} · ${fmtDate(r.res.data)}</small></p><div class="row"><button data-act="ver" data-k="${k}">Ver resultado</button><button class="ghost" data-act="comecar" data-k="${k}">Refazer</button></div>` : `<p class="mute">${sub}</p><button class="big" data-act="comecar" data-k="${k}">Começar</button>`}</div>`; };
  const combo = S.eu && S.crianca ? `<div class="card"><h3 style="margin-top:0">Você e ${esc(S.crianca.nome || 'seu filho')}</h3><p>${esc(TEMP_COMBO[S.eu.res.primario][S.crianca.res.primario])}</p></div>` : '';
  return wrap(`<div class="hero"><div><h1>Descubra o temperamento</h1><p>Um questionário rápido, de 2 minutos, para conhecer o seu jeito de ser e o do seu filho, e educar com mais clareza.</p></div>${LOGO(92, 'logo')}</div>
  ${card('eu', 'Meu temperamento', 'Responda pensando em como você normalmente é, não em como gostaria de ser.')}
  ${card('crianca', 'Temperamento do meu filho ou filha', 'Responda pelo que você observa no dia a dia da criança.')}
  ${combo}
  <p class="mute" style="text-align:center"><small>Tudo fica só neste aparelho. Nada é enviado para a internet.</small></p>`);
}
function viewNome() {
  return wrap(`<p><a href="#" data-act="inicio">‹ Voltar</a></p><h1>${who === 'eu' ? 'Seu temperamento' : 'Temperamento da criança'}</h1>
  <div class="card"><form data-form="nome"><label for="nm">${who === 'eu' ? 'Seu nome' : 'Nome da criança'}</label><input id="nm" value="${esc(nome)}" ${who === 'crianca' ? 'required' : ''} autocomplete="off">
  ${who === 'crianca' ? '<div class="note">Em bebês tão pequenos, o temperamento ainda está se revelando. Trate o resultado como uma primeira impressão e refaça aos 6 e aos 12 meses.</div>' : ''}
  <p></p><button class="big" type="submit">Começar as perguntas</button></form></div>`);
}
function viewQuiz() {
  const quiz = who === 'eu' ? QUIZ_ADULTO : QUIZ_CRIANCA, n = quiz.length, resp = ans.filter(x => x !== null).length, q = quiz[qi];
  return wrap(`<p><a href="#" data-act="inicio">‹ Sair</a></p>
  <div class="card"><div class="qprog"><span>Pergunta ${qi + 1} de ${n}</span><span>${resp} respondida${resp === 1 ? '' : 's'}</span></div>
  <div class="stepdots">${quiz.map((_, i) => `<i class="${ans[i] !== null ? 'on' : ''}"></i>`).join('')}</div>
  <p class="q">${esc(q.t)}</p><div class="opts" role="group">${ESCALA.map((e, v) => `<button type="button" class="${ans[qi] === v ? 'on' : ''}" data-act="ans" data-v="${v}" aria-pressed="${ans[qi] === v}">${e}</button>`).join('')}</div>
  <div class="row sb" style="margin-top:20px">${qi > 0 ? '<button class="ghost" data-act="prev">‹ Voltar</button>' : '<span></span>'}${qi === n - 1 && ans[qi] !== null ? '<button data-act="fim">Ver resultado</button>' : ans[qi] !== null ? '<button class="ghost" data-act="next">Próxima ›</button>' : ''}</div></div>`);
}
function viewResultado(k) {
  const r = S[k], res = r.res, T = TEMPS[res.primario], eu = k === 'eu';
  const outro = S[eu ? 'crianca' : 'eu'];
  return wrap(`<p><a href="#" data-act="inicio">‹ Início</a></p><h1>${eu ? 'Seu temperamento' : 'Temperamento de ' + esc(r.nome)}</h1>
  <div class="card"><span class="tag" style="background:${T.cor}">${esc(tempName(res))}</span> <small class="mute">em ${fmtDate(res.data)}</small>
    <p style="margin-top:10px">${esc(T.resumo)}</p>${bars(res)}
    <h3>Forças</h3><ul class="list">${T.forcas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Pontos de atenção</h3><ul class="list">${T.riscos.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Virtude a cultivar</h3><p>${esc(T.virtude)}</p>
    <h3>${eu ? 'Na sua forma de educar' : 'Como educar este temperamento'}</h3><ul class="list">${(eu ? T.tutor : T.crianca).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${res.pct[res.secundario] >= 22 ? `<div class="note">Traço secundário <b>${esc(TEMPS[res.secundario].nome.toLowerCase())}</b>: ${esc(TEMPS[res.secundario].resumo)}</div>` : ''}</div>
  ${outro ? `<div class="card"><h3 style="margin-top:0">Você (${esc(TEMPS[(eu ? res : S.eu.res).primario].nome.toLowerCase())}) e ${esc((eu ? outro : r).nome || 'a criança')} (${esc(TEMPS[(eu ? outro.res : res).primario].nome.toLowerCase())})</h3><p>${esc(TEMP_COMBO[(eu ? res : S.eu.res).primario][(eu ? outro.res : res).primario])}</p></div>` : ''}
  <div class="note">O temperamento é o ponto de partida, não um rótulo. Ninguém é "puro"; a graça e a educação constroem o caráter sobre ele.</div>
  <h3>Cor da imagem</h3><div class="chips">${Object.entries(PALETAS).map(([id, p]) => `<label class="chip"><input type="radio" name="cor" value="${id}" data-act="cor" ${S.cor === id ? 'checked' : ''}><span><i style="width:14px;height:14px;border-radius:50%;background:${p[1]};display:inline-block"></i>${p[0]}</span></label>`).join('')}</div>
  <p></p><div class="row"><button data-act="img" data-k="${k}">📷 Compartilhar como imagem</button><button class="ghost" data-act="comecar" data-k="${k}">Refazer</button></div>`);
}

async function tempImage(k) {
  const r = S[k], res = r.res, T = TEMPS[res.primario], nm = r.nome || (k === 'eu' ? 'Meu temperamento' : 'Criança'), pal = PALETAS[S.cor] || PALETAS.azul;
  try { await document.fonts.ready; } catch (e) { }
  const W = 1080, P = 72, serif = 'Literata, Georgia, "Times New Roman", serif', sans = '"Source Sans 3", system-ui, -apple-system, "Segoe UI", sans-serif';
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  const wrapT = (t, x, y, mw, lh, draw) => { let line = '', yy = y; for (const w of String(t).split(' ')) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > mw && line) { if (draw) ctx.fillText(line, x, yy); yy += lh; line = w; } else line = test; } if (draw) ctx.fillText(line, x, yy); return yy + lh; };
  const rr = (x, y, w, h, rad, fill) => { ctx.fillStyle = fill; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad); else ctx.rect(x, y, w, h); ctx.fill(); };
  const paint = (H, draw) => {
    ctx.textBaseline = 'alphabetic';
    if (draw) { ctx.fillStyle = '#faf6ee'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = pal[1]; ctx.fillRect(0, 0, W, 340); }
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .85; ctx.font = `600 30px ${sans}`; if (draw) ctx.fillText(k === 'eu' ? 'MEU TEMPERAMENTO' : 'TEMPERAMENTO DE', P, 100); ctx.globalAlpha = 1;
    ctx.font = `600 76px ${serif}`; let y = wrapT(nm, P, 190, W - 2 * P, 84, draw);
    ctx.font = `600 44px ${sans}`; if (draw) { ctx.globalAlpha = .95; ctx.fillText(tempName(res), P, 292); ctx.globalAlpha = 1; }
    y = 410; ctx.fillStyle = '#1a2333'; ctx.font = `400 36px ${sans}`; y = wrapT(T.resumo, P, y, W - 2 * P, 54, draw) + 26;
    for (const key of Object.keys(TEMPS)) {
      ctx.fillStyle = '#1a2333'; ctx.font = `600 32px ${sans}`; if (draw) ctx.fillText(TEMPS[key].nome, P, y);
      const bx = P + 260, bw = W - 2 * P - 260 - 110;
      if (draw) { rr(bx, y - 26, bw, 30, 15, '#e7e1d3'); if (res.pct[key] > 0) rr(bx, y - 26, Math.max(30, bw * res.pct[key] / 100), 30, 15, TEMPS[key].cor); ctx.fillStyle = '#1a2333'; ctx.textAlign = 'right'; ctx.fillText(res.pct[key] + '%', W - P, y); ctx.textAlign = 'left'; }
      y += 62;
    }
    y += 30;
    const sec = (titulo, itens) => { ctx.fillStyle = pal[1]; ctx.font = `600 42px ${serif}`; if (draw) ctx.fillText(titulo, P, y); y += 28; ctx.fillStyle = '#1a2333'; ctx.font = `400 34px ${sans}`; for (const it of itens) { y += 22; if (draw) ctx.fillText('•', P, y + 26); y = wrapT(it, P + 40, y + 26, W - 2 * P - 40, 46, draw) - 26 + 4; } y += 44; };
    sec('Forças', T.forcas.slice(0, 3)); sec('Virtude a cultivar', [T.virtude]);
    if (draw) { ctx.fillStyle = '#ddd5c3'; ctx.fillRect(P, y, W - 2 * P, 2); ctx.fillStyle = '#5f6b7c'; ctx.font = `400 28px ${sans}`; ctx.fillText('Compasso · educação personalizada · ' + fmtDate(res.data), P, y + 56); }
    return y + 56 + 70;
  };
  const H = paint(0, false); cv.width = W; cv.height = H; paint(H, true);
  return new Promise(res2 => cv.toBlob(res2, 'image/png'));
}

function render() { aplicaCor(); $('#app').innerHTML = tela === 'nome' ? viewNome() : tela === 'quiz' ? viewQuiz() : tela === 'res' ? viewResultado(who) : viewInicio(); window.scrollTo(0, 0); }
const quizDe = () => who === 'eu' ? QUIZ_ADULTO : QUIZ_CRIANCA;
const actions = {
  inicio: () => { tela = 'inicio'; render(); },
  comecar: el => { who = el.dataset.k; nome = S[who]?.nome || (who === 'eu' ? '' : ''); tela = 'nome'; render(); setTimeout(() => $('#nm')?.focus(), 50); },
  ver: el => { who = el.dataset.k; tela = 'res'; render(); },
  ans: el => { ans[qi] = +el.dataset.v; const keep = qi; render0(); if (keep < quizDe().length - 1) setTimeout(() => { if (tela === 'quiz' && qi === keep) { qi = keep + 1; render0(); } }, 220); },
  prev: () => { qi = Math.max(0, qi - 1); render0(); },
  next: () => { qi = Math.min(quizDe().length - 1, qi + 1); render0(); },
  fim: () => { const falta = ans.findIndex(x => x === null); if (falta >= 0) { qi = falta; render0(); toast('Falta responder esta pergunta.'); return; } S[who] = { nome, res: scoreQuiz(quizDe(), ans) }; save(); tela = 'res'; render(); },
  cor: el => { S.cor = el.value; save(); aplicaCor(); },
  img: async el => {
    el.disabled = true;
    try {
      const blob = await tempImage(el.dataset.k), nm = (S[el.dataset.k].nome || 'temperamento').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const file = new File([blob], `compasso-temperamento-${nm}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Temperamento' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Imagem salva no aparelho.');
    } catch (e) { toast('Não foi possível gerar a imagem.'); } finally { el.disabled = false; }
  }
};
function render0() { const y = window.scrollY; $('#app').innerHTML = tela === 'quiz' ? viewQuiz() : ''; window.scrollTo(0, y); }
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; if (el.tagName === 'INPUT' && el.type === 'radio') { actions[el.dataset.act]?.(el); return; } e.preventDefault(); actions[el.dataset.act]?.(el); });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form=nome]'); if (!f) return; e.preventDefault(); nome = $('#nm').value.trim(); ans = new Array(quizDe().length).fill(null); qi = 0; tela = 'quiz'; render(); });
render();
}
