# Publicar o Compasso no Fly.io

Custo aproximado: poucos dólares por mês (uma máquina pequena + 1 GB de disco). A máquina dorme quando ninguém usa.
Os dados são de criança, então o servidor hospedado já vem com: palavra da família de no mínimo 12 caracteres,
limite de tentativas, HTTPS obrigatório, hash lento (scrypt) com segredo do servidor e backup automático.

## Uma vez só

1. Crie a conta em https://fly.io (pede um cartão). Você mesmo faz isso; nunca envie senha ou cartão a ninguém.
2. Instale o `flyctl`: https://fly.io/docs/flyctl/install/ e entre: `fly auth login`
3. Na pasta do projeto, escolha um nome único e crie o app (sem publicar ainda):
   ```bash
   fly apps create compasso-SEUNOME
   ```
   Edite a linha `app = ...` do `fly.toml` com esse nome.
4. Crie o disco persistente (guarda o banco) em São Paulo:
   ```bash
   fly volumes create compasso_dados --region gru --size 1
   ```
5. Defina o segredo do servidor. **Anote em lugar seguro**: se for perdido, as famílias não conseguem mais entrar.
   ```bash
   fly secrets set FAMILY_PEPPER="$(openssl rand -hex 32)" --stage
   ```
   (para ver o valor depois, gere-o antes: `openssl rand -hex 32`, copie, e use `fly secrets set FAMILY_PEPPER=...`)
6. Publique:
   ```bash
   fly deploy
   ```
7. Abra `https://compasso-SEUNOME.fly.dev`. No app, em *Mais › Compartilhar › Servidor da família*, use esse endereço e uma
   palavra da família longa (uma frase de 12+ caracteres que só vocês conhecem).

## Depois

- Atualizar o app: `fly deploy`
- Ver logs: `fly logs`
- **Backups:** o servidor guarda as últimas 14 cópias em `/data/backups` (a cada 6 h), e o Fly faz snapshots diários do disco.
  Para baixar uma cópia: `fly ssh sftp get /data/backups/ARQUIVO.db`
- Ficar com uma só máquina: o banco é SQLite em disco, então não aumente o número de máquinas.
