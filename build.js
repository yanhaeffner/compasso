// Junta src/ num único Compasso.html (para abrir direto no navegador) e o copia para servidor/.
// Uso: node build.js
const fs = require('node:fs');
const path = require('node:path');

function buildHtml(srcDir = path.join(__dirname, 'src')) {
  const r = f => fs.readFileSync(path.join(srcDir, f), 'utf8');
  return r('index.html')
    .replace('/*CSS*/', () => r('style.css'))
    .replace('/*VENDOR*/', () => r('vendor-crypto.js'))
    .replace('/*CONTENT*/', () => r('content.js'))
    .replace('/*APP*/', () => r('app.js'));
}
// Versão independente só com o questionário de temperamento (Temperamento.html).
function buildTemperamento(srcDir = path.join(__dirname, 'src')) {
  const r = f => fs.readFileSync(path.join(srcDir, f), 'utf8');
  const c = r('content.js'), a = c.indexOf('/* ---------------- Temperamentos'), z = c.indexOf('/* ---------------- Trilhas');
  if (a < 0 || z < 0) throw new Error('content.js: marcadores de Temperamentos/Trilhas não encontrados');
  return r('temperamento.html').replace('/*CSS*/', () => r('style.css')).replace('/*CONTENT*/', () => c.slice(a, z)).replace('/*APP*/', () => r('temperamento.js'));
}
module.exports = { buildHtml, buildTemperamento };

if (require.main === module) {
  const html = buildHtml();
  const t = buildTemperamento(); fs.writeFileSync(path.join(__dirname, 'Temperamento.html'), t); console.log('Temperamento.html', t.length);
  for (const out of [path.join(__dirname, 'Compasso.html'), path.join(__dirname, 'servidor', 'Compasso.html')]) {
    fs.writeFileSync(out, html);
    console.log(out, html.length);
  }
}
