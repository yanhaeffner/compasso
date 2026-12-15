# Compasso — Roadmap

Finalidade: ajudar os pais, primeiros educadores, a formar filhos santos, respeitando a singularidade de cada
criança e de cada responsável (educação personalizada: singularidade, autonomia, abertura, unidade).

## v0.1 — entregue
- Perfil do responsável e cadastro de várias crianças (inclusive na gestação); a fase se ajusta pela data.
- Temperamento do responsável (12 perguntas) e da criança (10 observações), com histórico e reavaliação a cada 6 meses.
- Dicas para cada combinação responsável × criança (16 combinações).
- Trilhas por fase (gestação até 6 anos): sono, frustração da criança, autodomínio dos pais, expectativas,
  rotina e ordem, alimentação, vida de fé, virtudes e encargos. Cada trilha com nota pelo temperamento da criança.
- Marcos do desenvolvimento (CDC 2022 / Caderneta da Criança) e sinais de alerta.
- Plano semanal por responsável × criança: desafio atual, virtude da idade, encargo e meta para o próprio responsável.
  Avaliação semanal (1 a 5) que ajusta o plano seguinte (difícil → menos ações; bem → próximo desafio).
- Retrato do filho, diário de observações, conversa semanal do casal (guiada pelos 4 princípios),
  projeto educativo familiar (missão, valores, metas do ano).
- Compartilhamento por arquivo cifrado (AES-GCM + PBKDF2) com palavra-passe e envio por aproximação.
- Servidor local opcional em container: sincronização automática e banco SQLite com histórico.

## v0.2 — aprofundar o valor diário
- Lembretes (notificações) do ritual da noite, da avaliação semanal e da conversa do casal.
- Registro rápido de sono com gráfico semanal e sugestão de horários pela janela de vigília.
- Questionário do temperamento da criança adaptado por faixa etária (bebê, 1–3, 3–6) e com mais itens.
- Avaliação dos dois responsáveis lado a lado ("como cada um vê a semana").
- Conteúdo: irmãos e ciúmes, desfralde, adaptação escolar, pudor e educação afetiva inicial, telas.
- Calendário litúrgico em família (Advento, Quaresma, festas e santos do dia, com atividades por idade).

## v0.3 — app instalável e sincronização mais robusta
- PWA instalável (ícone na tela, funciona offline) servida pelo servidor da família com HTTPS local.
- Criptografia ponta a ponta também na sincronização pelo servidor.
- Resolução de conflitos campo a campo e lixeira (desfazer exclusões entre aparelhos).
- Exportar relatório em PDF para levar ao pediatra ou ao preceptor.

## v0.4 — novos caminhos
- Caminho do preceptor/tutor escolar: acesso limitado, por convite, ao que os pais escolherem compartilhar,
  com registro das entrevistas de tutoria.
- Caminho do sacerdote/diretor espiritual da família: plano de vida dos pais, preparação para sacramentos.
- Faixas de idade seguintes (6 a 12 anos), com virtudes próprias de cada idade (David Isaacs).

## Ideias para avaliar
- Biblioteca de leituras para os pais (Alvira, García Hoz, Isaacs, documentos da Igreja) ligada às trilhas.
- Revisão do conteúdo por um pediatra e por um orientador familiar antes de distribuir a outras famílias.
