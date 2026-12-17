# Publicar o Compasso no Fly.io

Custo aproximado: poucos dólares por mês (uma máquina pequena + 1 GB de disco). A máquina dorme quando ninguém usa.
Os dados são de criança. O app cifra tudo no aparelho antes de enviar (o servidor só guarda texto embaralhado) e nunca manda a palavra da família ao servidor, só um código derivado dela. O servidor hospedado ainda traz: palavra da família de no mínimo 12 caracteres,
limite de tentativas, HTTPS obrigatório, hash lento (scrypt) com segredo do servidor e backup automático.

## Uma vez só

1. Crie a conta em https://fly.io (pede um cartão). Você mesmo faz isso; nunca envie senha ou cartão a ninguém.
2. Instale o `flyctl`: https://fly.io/docs/flyctl/install/ e entre: `fly auth login`
3. Na pasta do projeto, escolha um nome único e crie o app (sem publicar ainda):
   ```bash
   fly apps create compasso-edu
   ```
4. Crie o disco persistente (guarda o banco) em Ashburn (iad):
   ```bash
   fly volumes create compasso_dados --region iad --size 1
   ```
5. Defina o segredo do servidor. **Anote o valor em lugar seguro** (gerenciador de senhas): se for perdido, as famílias não conseguem mais entrar.
   ```bash
   openssl rand -hex 32          # copie o resultado
   fly secrets set FAMILY_PEPPER=COLE_AQUI --stage
   ```
6. Publique:
   ```bash
   fly deploy
   ```
7. Abra `https://compasso-edu.fly.dev`. No app, em *Mais › Compartilhar › Servidor da família*, digite esse endereço e toque em
   **Criar família neste servidor**. O app gera sozinho a palavra da família (única no servidor): anote-a num lugar seguro.
   O outro responsável entra pelo botão **Criar convite**, e você precisa permitir o pedido dele.

## Depois

- Atualizar o app: `fly deploy`
- Ver logs: `fly logs`
- **Backups:** o servidor guarda as últimas 14 cópias em `/data/backups` (a cada 6 h), e o Fly faz snapshots diários do disco.
  Para baixar uma cópia: `fly ssh sftp get /data/backups/ARQUIVO.db`
- Ficar com uma só máquina: o banco é SQLite em disco, então não aumente o número de máquinas.
