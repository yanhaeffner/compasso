# Compasso — v0.1

Aplicativo de educação personalizada e católica para pais, do nascimento à primeira infância.
Tudo funciona localmente, sem conta e sem internet.

## Duas formas de usar

**1. Arquivo único (mais simples).** Abra `Compasso.html` no navegador do computador ou do celular.
Os dados ficam guardados naquele navegador. Para levar ao outro responsável, use *Mais › Compartilhar*
(arquivo protegido por palavra-passe, enviado por aproximação, AirDrop, Bluetooth ou como preferir).

**2. Pelo servidor da família (recomendado para a casa toda).** O servidor entrega o próprio app pela rede
de casa, sincroniza os aparelhos e guarda tudo num banco SQLite. Num computador da casa com Docker:

```bash
cd compasso
PUBLIC_URL=http://IP-DO-COMPUTADOR:1112 docker compose -f servidor/docker-compose.yml up -d --build
```

Sem Docker (Node 22.13 ou mais novo): `node servidor/server.js`. Ele mostra ao iniciar os endereços da rede de casa.

Depois, em qualquer celular, tablet ou computador no mesmo Wi-Fi, abra `http://IP-DO-COMPUTADOR:1112`.
No celular, use "Adicionar à tela inicial" para ter o ícone do Compasso. Em *Mais › Compartilhar › Servidor da família*,
digite a mesma **palavra da família** em todos os aparelhos: os caminhos passam a sincronizar sozinhos.
O app aberto pelo servidor já reconhece o endereço e mostra em *Mais* o link para abrir em outros aparelhos.

Os dados ficam no volume Docker `compasso-dados` (arquivo `compasso.db`), com histórico de até uma versão por hora.
O servidor monta o app a partir de `src/` a cada acesso, então ele sempre serve a versão mais recente.

HTTPS (opcional): gere certificados (por exemplo com `mkcert`) e defina `TLS_CERT` e `TLS_KEY`
(veja os comentários no `docker-compose.yml`). Sem HTTPS, pela rede, o navegador do celular não libera a criptografia
do envio por arquivo; a sincronização pelo servidor funciona normalmente.

## Estrutura do código

- `src/content.js` — todo o conteúdo (fases, trilhas, temperamentos, marcos, desafios, encargos). É aqui que o conteúdo evolui.
- `src/app.js` — telas, plano semanal adaptativo, temperamentos, compartilhamento e sincronização.
- `src/style.css`, `src/index.html` — visual.
- `build.js` — junta tudo em `Compasso.html` e em `servidor/Compasso.html` (`node build.js`).
- `servidor/` — servidor Node sem dependências externas (`node:http` + `node:sqlite`): serve o app, o manifesto de instalação e a API de sincronização; Dockerfile e compose.
