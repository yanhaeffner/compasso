// Junta src/ num único Compasso.html (para abrir direto no navegador) e o copia para servidor/.
// Uso: node build.js
const fs = require('node:fs');
const path = require('node:path');

function buildHtml(srcDir = path.join(__dirname, 'src')) {
  const r = f => fs.readFileSync(path.join(srcDir, f), 'utf8');
  return r('index.html')
    .replace('/*CSS*/', () => r('style.css'))
    .replace('/*CONTENT*/', () => r('content.js'))
    .replace('/*APP*/', () => r('app.js'));
}
module.exports = { buildHtml };

if (require.main === module) {
  const html = buildHtml();
  for (const out of [path.join(__dirname, 'Compasso.html'), path.join(__dirname, 'servidor', 'Compasso.html')]) {
    fs.writeFileSync(out, html);
    console.log(out, html.length);
  }
}
