/* Compasso — conteúdo. Separado da lógica para evoluir com facilidade. */

const STAGES = [
  { id: 'gest', nome: 'Gestação', curto: 'Gestação', min: -10, max: 0 },
  { id: 'rn', nome: 'Recém-nascido (0 a 3 meses)', curto: '0–3 meses', min: 0, max: 3 },
  { id: 'b1', nome: 'Bebê (3 a 6 meses)', curto: '3–6 meses', min: 3, max: 6 },
  { id: 'b2', nome: 'Bebê (6 a 12 meses)', curto: '6–12 meses', min: 6, max: 12 },
  { id: 't1', nome: 'Primeiros passos (1 a 2 anos)', curto: '1–2 anos', min: 12, max: 24 },
  { id: 't2', nome: 'Dois anos (2 a 3 anos)', curto: '2–3 anos', min: 24, max: 36 },
  { id: 'p1', nome: 'Pré-escolar (3 a 4 anos)', curto: '3–4 anos', min: 36, max: 48 },
  { id: 'p2', nome: 'Pré-escolar (4 a 6 anos)', curto: '4–6 anos', min: 48, max: 84 }
];

/* Princípios da educação personalizada que guiam o app. */
const PRINCIPIOS = [
  { id: 'singularidade', nome: 'Singularidade', texto: 'Cada filho é único e irrepetível. Educar é ajudá-lo a ser plenamente quem Deus o chamou a ser, não uma cópia dos pais nem de outra criança.', pergunta: 'O que eu percebi de único neste filho nesta semana (um gosto, um talento, um jeito de reagir)?' },
  { id: 'autonomia', nome: 'Autonomia', texto: 'A liberdade cresce com a responsabilidade. Desde cedo, a criança pode fazer por si o que já consegue, com pequenas escolhas e encargos à sua medida.', pergunta: 'O que ele(a) já consegue fazer sozinho(a) e eu ainda faço por ele(a)?' },
  { id: 'abertura', nome: 'Abertura', texto: 'A pessoa se realiza no encontro com os outros e com Deus. Educar é abrir a criança à família, aos irmãos, aos amigos e à oração.', pergunta: 'Como ele(a) se relacionou com os outros e com Deus nesta semana?' },
  { id: 'unidade', nome: 'Unidade', texto: 'Inteligência, vontade, afetos e corpo formam uma só pessoa. Sono, alimentação e rotina também educam o caráter e a vida interior.', pergunta: 'Corpo, emoções e vontade estão em harmonia? (sono, apetite, humor)' }
];

const FUNDAMENTOS = [
  'Os pais são os primeiros e principais educadores dos filhos (Concílio Vaticano II, Gravissimum Educationis, 3; Catecismo, 2221–2223).',
  'A finalidade da educação é a formação da pessoa inteira, para que chegue à plenitude da vida em Cristo: educar é ajudar a formar santos.',
  'A educação personalizada (Víctor García Hoz, Tomás Alvira, Pierre Faure) se apoia na singularidade, na autonomia e na abertura de cada pessoa.',
  'As virtudes humanas se aprendem por hábito, exemplo e amor, e cada idade tem virtudes mais propícias (David Isaacs, A educação das virtudes humanas).',
  'O temperamento é o ponto de partida natural; o caráter é o que se constrói sobre ele com a graça e o esforço. Não se troca o temperamento, educa-se.',
  'Os pais educam primeiro pelo exemplo. Por isso o Compasso propõe metas para a criança e também para o próprio responsável.'
];

/* ---------------- Temperamentos ---------------- */
const TEMPS = {
  colerico: {
    nome: 'Colérico', cor: '#b5472f',
    resumo: 'Reação rápida e intensa, impressão duradoura. Energia, decisão e vontade forte.',
    forcas: ['Liderança e iniciativa', 'Persistência diante de obstáculos', 'Senso de justiça', 'Coragem para decidir'],
    riscos: ['Impaciência e ira', 'Querer controlar tudo', 'Orgulho e dificuldade de pedir perdão', 'Passar por cima dos sentimentos alheios'],
    virtude: 'Mansidão e humildade',
    crianca: ['Dê responsabilidades reais à medida da idade: ele(a) floresce quando se sente útil.', 'Ofereça escolhas limitadas ("a azul ou a verde?") em vez de ordens secas; evite quedas de braço.', 'Explique o porquê em uma frase, com firmeza e sem discutir indefinidamente.', 'Ensine a esperar a vez e a perder em jogos, com calma e sem humilhar.', 'Elogie quando ceder, ajudar o mais fraco ou pedir desculpas.'],
    tutor: ['Antes de corrigir, espere a sua própria raiva baixar: decida a consequência depois, não no calor.', 'Ouça até o fim antes de responder; pergunte "como você se sentiu?".', 'Reserve tempo de brincar sem objetivo, sem corrigir nada.', 'Peça perdão ao filho quando exagerar: é a lição de humildade mais forte que existe.']
  },
  sanguineo: {
    nome: 'Sanguíneo', cor: '#d99a2b',
    resumo: 'Reação rápida, impressão breve. Alegria, sociabilidade e entusiasmo.',
    forcas: ['Alegria contagiante', 'Facilidade de se relacionar', 'Perdoa e esquece rápido', 'Otimismo e criatividade'],
    riscos: ['Inconstância: começa e não termina', 'Desordem e esquecimento', 'Superficialidade', 'Busca de aprovação'],
    virtude: 'Constância e ordem',
    crianca: ['Atividades curtas, com começo e fim claros; ajude a terminar o que começou.', 'Rotina visível (desenhos, quadro) para compensar a distração.', 'Elogie o esforço concreto e a tarefa concluída, não só o charme.', 'Ajude a guardar uma coisa antes de pegar a próxima.', 'Canalize a sociabilidade para servir: receber visitas, ajudar o irmão.'],
    tutor: ['Cuidado com a inconstância nas regras: combinados precisam valer todos os dias.', 'Use listas simples e lembretes para a rotina da casa.', 'Faça das promessas aos filhos compromissos sérios.', 'Reserve momentos de silêncio e oração para aprofundar, não só animar.']
  },
  melancolico: {
    nome: 'Melancólico', cor: '#3f5d8a',
    resumo: 'Reação lenta, impressão duradoura e profunda. Sensibilidade, reflexão e fidelidade.',
    forcas: ['Profundidade e sensibilidade', 'Fidelidade e lealdade', 'Ordem e cuidado com detalhes', 'Vida interior e senso do belo'],
    riscos: ['Pessimismo e desânimo', 'Perfeccionismo e escrúpulo', 'Remoer mágoas', 'Isolamento e indecisão'],
    virtude: 'Confiança e magnanimidade',
    crianca: ['Antecipe mudanças ("depois do banho vamos dormir"); surpresas custam caro a ele(a).', 'Corrija em particular, com voz baixa; nunca ridicularize.', 'Ajude a nomear o que sente e a soltar a mágoa ("já passou, vamos recomeçar").', 'Encoraje depois dos erros: mostre que errar faz parte de aprender.', 'Valorize o que ele(a) faz com cuidado e beleza.'],
    tutor: ['Não espere a perfeição dos filhos nem de si: busque o progresso.', 'Diga em voz alta o que vai bem; o desânimo contamina o lar.', 'Não guarde mágoas do cônjuge ou da criança: perdoe no mesmo dia.', 'Decida com informações suficientes, sem adiar indefinidamente.']
  },
  fleumatico: {
    nome: 'Fleumático', cor: '#4f7a5e',
    resumo: 'Reação lenta, impressão breve. Calma, constância e equilíbrio.',
    forcas: ['Serenidade em crises', 'Paciência e constância', 'Objetividade e bom senso', 'Pacificador nas relações'],
    riscos: ['Passividade e comodismo', 'Adiar decisões', 'Indiferença aparente', 'Fazer o mínimo necessário'],
    virtude: 'Diligência e iniciativa',
    crianca: ['Combine prazos curtos e claros ("até a música acabar").', 'Não faça por ele(a) o que pode fazer sozinho(a), mesmo que demore.', 'Desperte interesses: proponha novidades com entusiasmo, sem pressionar.', 'Reconheça a iniciativa sempre que ela aparecer.', 'Dê tempo para responder; a lentidão não é desobediência.'],
    tutor: ['Tome a iniciativa nas correções: não deixe tudo para o cônjuge.', 'Expresse afeto em palavras e gestos; a calma pode parecer distância.', 'Defina com o cônjuge prazos para decisões educativas.', 'Proponha programas novos em família, mesmo que dê trabalho.']
  }
};

/* Dicas por combinação: TEMP_COMBO[tutor][criança] */
const TEMP_COMBO = {
  colerico: {
    colerico: 'Duas vontades fortes: há risco de queda de braço. Escolha poucas batalhas, seja firme nelas e ceda no que é secundário. Deixe-o liderar pequenas tarefas.',
    sanguineo: 'Sua exigência pode apagar a alegria dele(a). Seja breve nas correções, celebre o que foi concluído e tenha paciência com a distração.',
    melancolico: 'Seu tom forte fere fundo e por muito tempo. Corrija em voz baixa, explique, e reconcilie-se logo depois. Dê tempo para ele(a) se adaptar.',
    fleumatico: 'A lentidão dele(a) pode irritar você. Não faça no lugar dele(a): dê prazos claros e reconheça cada iniciativa.'
  },
  sanguineo: {
    colerico: 'Ele(a) testará se suas regras valem de verdade. Seja constante: o mesmo "não" todos os dias. Sua alegria ajuda a desarmar tensões.',
    sanguineo: 'Muita diversão, pouca ordem. Criem juntos rotinas visuais e terminem o que começam. Cuidado com promessas esquecidas.',
    melancolico: 'Ele(a) precisa de mais profundidade e previsibilidade do que você naturalmente oferece. Desacelere, escute e cumpra o combinado.',
    fleumatico: 'Sua energia anima, mas não atropele o ritmo dele(a). Proponha, espere, e celebre pequenas iniciativas.'
  },
  melancolico: {
    colerico: 'Ele(a) é intenso(a) e direto(a); não leve as explosões para o lado pessoal. Mantenha limites claros e não remoa os conflitos.',
    sanguineo: 'A bagunça e a distração dele(a) podem frustrar você. Baixe a exigência de perfeição, ria junto e ensine a ordem com leveza.',
    melancolico: 'Vocês se entendem por dentro, mas podem se fechar juntos. Traga alegria deliberada para a rotina e ensine a confiar.',
    fleumatico: 'Ambos calmos: o risco é a passividade. Planeje pequenos desafios e programas ao ar livre. Encoraje sem cobrar perfeição.'
  },
  fleumatico: {
    colerico: 'Ele(a) precisa de limites firmes e de você presente. Não se omita nem delegue a correção: sua calma é um trunfo, use-a para manter o "não".',
    sanguineo: 'Sua serenidade equilibra a agitação dele(a), mas cuidado para não deixar passar a desordem. Rotina e acompanhamento diário.',
    melancolico: 'Você é um porto seguro para ele(a). Mostre afeto de forma explícita e ajude a soltar as preocupações.',
    fleumatico: 'Tudo tranquilo, talvez demais. Estabeleçam metas pequenas, horários e novidades; incentive a iniciativa de ambos.'
  }
};

/* Questionários: eixo R = rapidez/intensidade da reação; P = permanência da impressão. s = +1 ou -1 */
const QUIZ_ADULTO = [
  { t: 'Reajo rápido ao que acontece: decido e ajo sem muita demora.', e: 'R', s: 1 },
  { t: 'Minhas emoções sobem depressa (alegria, irritação, entusiasmo).', e: 'R', s: 1 },
  { t: 'Prefiro pensar bastante antes de agir ou responder.', e: 'R', s: -1 },
  { t: 'Em situações novas, observo antes de me envolver.', e: 'R', s: -1 },
  { t: 'Me animo fácil com ideias e projetos novos.', e: 'R', s: 1 },
  { t: 'Costumo manter a calma quando os outros se agitam.', e: 'R', s: -1 },
  { t: 'Quando algo me fere, demoro a esquecer.', e: 'P', s: 1 },
  { t: 'Depois de uma discussão, em pouco tempo já estou bem de novo.', e: 'P', s: -1 },
  { t: 'Quando me proponho algo, vou até o fim.', e: 'P', s: 1 },
  { t: 'Mudo de interesse com facilidade.', e: 'P', s: -1 },
  { t: 'Fico remoendo erros, meus ou dos outros.', e: 'P', s: 1 },
  { t: 'Esqueço rápido as preocupações e vivo o momento.', e: 'P', s: -1 }
];

const QUIZ_CRIANCA = [
  { t: 'Reage com intensidade ao que gosta ou não gosta (choro forte, gritos de alegria).', e: 'R', s: 1 },
  { t: 'Reage depressa a mudanças: barulhos, pessoas novas, interrupções.', e: 'R', s: 1 },
  { t: 'Diante de algo ou alguém novo, observa um tempo antes de se aproximar.', e: 'R', s: -1 },
  { t: 'É tranquilo(a): é preciso bastante para tirá-lo(a) do sério.', e: 'R', s: -1 },
  { t: 'É muito ativo(a): se mexe, explora, quer fazer por conta própria.', e: 'R', s: 1 },
  { t: 'Quando se frustra, demora a se acalmar.', e: 'P', s: 1 },
  { t: 'Depois de chorar, em pouco tempo já está sorrindo de novo.', e: 'P', s: -1 },
  { t: 'Insiste muito no que quer, não desiste fácil.', e: 'P', s: 1 },
  { t: 'Se distrai facilmente e troca de atividade logo.', e: 'P', s: -1 },
  { t: 'Parece se lembrar do que o(a) chateou e reage de novo à mesma situação.', e: 'P', s: 1 }
];

const ESCALA = ['Quase nunca', 'Pouco', 'Às vezes', 'Muitas vezes', 'Quase sempre'];

/* ---------------- Trilhas (módulos) ----------------
   conteudo: chave = estágio ou lista "rn,b1"; cada item { resumo, praticas[], evitar[], fe? }
   tempo: dica específica por temperamento da criança */
const MODULOS = [
  {
    id: 'sono', nome: 'Sono e descanso', desc: 'Rotina de sono, ritual da noite e sono seguro.',
    conteudo: {
      gest: { resumo: 'Antes do bebê chegar, preparem o ambiente e combinem como vão dividir as noites.', praticas: ['Prepare um berço seguro: colchão firme, lençol ajustado, sem travesseiros, protetores ou bichinhos.', 'Planeje deixar o berço no quarto dos pais nos primeiros meses.', 'Combinem como o casal vai se revezar nas noites e quem cuida do descanso da mãe.', 'Comece desde já um pequeno ritual de oração à noite, que continuará com o bebê.'], evitar: ['Montar expectativas de que o bebê "dormirá a noite toda" cedo.'] },
      rn: { resumo: 'O recém-nascido dorme de 14 a 17 horas por dia, em blocos curtos, ainda sem distinguir dia e noite. A prioridade é o sono seguro e o descanso dos pais.', praticas: ['Sempre de barriga para cima, no berço, sem objetos soltos; o berço no quarto dos pais, idealmente até os 6 meses.', 'Janela acordado curta: de 45 a 90 minutos. Observe sinais de sono (bocejo, olhar perdido, esfregar os olhos).', 'Dia claro e com barulhos normais; noite na penumbra e em silêncio, mamadas sem conversa.', 'Um ritual curto e sempre igual: troca, canção ou oração, sinal da cruz na testa, berço.', 'Às vezes coloque-o sonolento, mas acordado, para que aprenda aos poucos a adormecer.'], evitar: ['Dormir com o bebê no sofá ou na poltrona.', 'Comparar o sono do seu bebê com o de outros.', 'Cobrar-se por um horário rígido nesta fase.'] },
      b1: { resumo: 'Entre 4 e 12 meses, o recomendado são 12 a 16 horas em 24h, somando sonecas. O ritmo dia e noite começa a se firmar.', praticas: ['Janelas acordado de 1h30 a 2h30; 3 a 4 sonecas por dia.', 'Hora de dormir regular, geralmente entre 18h30 e 20h, com ritual de 20 a 30 minutos.', 'Sequência fixa: banho, pijama, mamada, oração, canção, berço.', 'Por volta dos 4 meses é comum o sono piorar por algumas semanas: mantenha a rotina, vai passar.'], evitar: ['Telas e brincadeiras agitadas antes de dormir.', 'Mudar a estratégia a cada noite: a constância é o que ensina.'] },
      b2: { resumo: 'Ainda 12 a 16 horas em 24h. As sonecas passam de 3 para 2, e a ansiedade de separação (por volta de 8 a 10 meses) pode trazer despertares.', praticas: ['Janelas acordado de 2h a 3h30; 2 sonecas a partir de 8 a 9 meses.', 'Despedida curta e confiante na hora de dormir; volte para acalmar sem tirar do berço quando possível.', 'Converse com o pediatra sobre as mamadas noturnas e o desmame noturno.', 'Objeto de apego (naninha) no berço apenas depois de 1 ano, por segurança.'], evitar: ['Sair escondido: a confiança cresce quando a criança sabe que você volta.'] },
      t1: { resumo: 'De 1 a 2 anos: 11 a 14 horas em 24h. A transição para uma soneca costuma acontecer entre 12 e 18 meses.', praticas: ['Uma ou duas sonecas; janela de 3 a 5 horas antes da noite.', 'Ritual previsível e visível, com cartões de desenho (banho, pijama, dentes, história, oração).', 'Deixe-o escolher dentro do ritual: qual pijama, qual livro.', 'Limite carinhoso e firme: "agora é hora de dormir; eu fico aqui um pouquinho".'], evitar: ['Telas: a OMS recomenda nenhuma tela antes dos 2 anos.', 'Ceder a cada pedido após o ritual: isso alonga a noite.'] },
      t2: { resumo: 'De 2 a 3 anos: 11 a 14 horas em 24h, com uma soneca. Aparecem medos, pesadelos e a negociação na hora de deitar.', praticas: ['Ofereça um "último pedido" combinado (água, abraço) e depois encerre.', 'Acolha os medos sem zombar: luz fraca, oração ao Anjo da Guarda.', 'Mudança para a cama com calma, e não junto com outras grandes mudanças (irmão, escola).', 'Desligue telas pelo menos 1 hora antes de dormir.'], evitar: ['Ameaças sobre o escuro ou "monstros".', 'Usar a cama como castigo.'] },
      p1: { resumo: 'De 3 a 5 anos: 10 a 13 horas em 24h. A soneca pode desaparecer; mantenha um tempo de descanso tranquilo.', praticas: ['Descanso de 30 a 60 minutos no início da tarde, mesmo sem dormir.', 'Na hora de deitar, uma conversa breve: "o que foi bom hoje?" e um agradecimento a Deus.', 'Pesadelo: acorde, conforte e fique por perto. Terror noturno: não acorde, só proteja.', 'Horário de acordar também regular, inclusive no fim de semana.'], evitar: ['Programas e telas estimulantes à noite.'] },
      p2: { resumo: 'De 4 a 6 anos: 10 a 13 horas. A criança já pode assumir parte do ritual com autonomia.', praticas: ['Ela prepara a roupa do dia seguinte e guarda os brinquedos antes do banho.', 'Pequeno exame à noite: "Obrigado, Jesus, por...; desculpa por...; amanhã quero...".', 'Mantenha a hora de dormir mesmo com a vida mais cheia (escola, atividades).'], evitar: ['Sobrecarregar a agenda a ponto de encurtar o sono.'] }
    },
    tempo: {
      colerico: 'Dê a ele(a) um papel no ritual ("você apaga a luz"); evite ordens secas na hora de dormir.',
      sanguineo: 'Reduza estímulos e visitas à noite; ele(a) se agita fácil. Ritual curto e muito previsível.',
      melancolico: 'Antecipe cada passo do ritual e mantenha a mesma ordem; mudanças tiram o sono.',
      fleumatico: 'Pode enrolar no ritual: use marcos de tempo ("até a música acabar") e não faça por ele(a).'
    }
  },
  {
    id: 'frustracao', nome: 'Frustração e emoções da criança', desc: 'Choro, birras, limites e autodomínio, à medida da idade.',
    conteudo: {
      gest: { resumo: 'Desde já, pensem como foram educados e o que querem repetir ou mudar com o filho.', praticas: ['Conversem sobre como cada um reage ao choro e à raiva.', 'Combinem desde já: não haverá gritos nem palavras humilhantes entre vocês, nem com o filho.'], evitar: [] },
      'rn,b1': { resumo: 'O choro é a linguagem do bebê, não manha. Responder com presença constrói a confiança básica, base de toda virtude futura.', praticas: ['Para acalmar: colo, envolver o corpo, balanço suave, ruído contínuo ("shhh"), sucção.', 'O choro intenso costuma atingir o pico por volta de 6 a 8 semanas e depois diminui.', 'Se você chegar ao limite: coloque o bebê em local seguro, saia por alguns minutos e respire. Peça ajuda.', 'Fale com o bebê o que está acontecendo, com voz calma.'], evitar: ['Nunca sacuda um bebê.', 'Achar que acolher o choro "mima": nesta fase, não mima.'] },
      'b2,t1': { resumo: 'As primeiras frustrações aparecem: querer algo e não poder. Distração, ambiente preparado e um "não" curto funcionam melhor que explicações longas.', praticas: ['Prepare a casa para dizer menos "não": tire do alcance o que é perigoso ou frágil.', 'Nomeie o sentimento em palavras simples: "você ficou bravo porque queria o celular".', 'Troque o objeto proibido por outro permitido.', 'Diga "não" com voz firme e calma, olhando nos olhos, e mantenha.'], evitar: ['Rir da birra ou ceder para ela parar: a criança aprende que funciona.', 'Gritar: o susto ensina medo, não autodomínio.'] },
      't2,p1': { resumo: 'As birras são esperadas: o cérebro ainda não consegue frear emoções fortes. O papel dos pais é ser a calma que a criança ainda não tem, sem ceder ao motivo da birra.', praticas: ['Antes: previna fome e sono, avise as transições ("mais 5 minutos"), ofereça escolhas limitadas.', 'Durante: garanta a segurança, fale pouco, fique por perto, mantenha o limite.', 'Depois: reconecte com abraço, nomeie o que aconteceu, ensine o que fazer da próxima vez.', 'Ensine a pedir perdão e a perdoar, com gestos simples.'], evitar: ['Discursos longos no meio da birra.', 'Recompensar para parar a birra.', 'Ironias e comparações com irmãos.'] },
      p2: { resumo: 'A criança já entende regras e pode aprender ferramentas para lidar com emoções. É o tempo de fortalecer a vontade com pequenos esforços.', praticas: ['Ensine ferramentas: respirar fundo ("cheirar a flor, soprar a vela"), contar até 10, um cantinho calmo (junto com você).', 'Proponha pequenas renúncias oferecidas a Jesus: esperar a vez, deixar o melhor pedaço para o irmão.', 'Combine as consequências antes e cumpra com calma.', 'Conte histórias de santos e personagens que venceram a raiva ou o medo.'], evitar: ['Castigos desproporcionais ou decididos com raiva.', 'Envergonhar em público.'] }
    },
    tempo: {
      colerico: 'Birras intensas e duradouras: não entre em disputa de força. Fique firme, calmo e breve; depois, dê-lhe a chance de reparar.',
      sanguineo: 'A birra passa rápido: não a prolongue com sermões. Reconecte logo e siga em frente.',
      melancolico: 'Chora "por dentro" e guarda a mágoa. Ajude a nomear e a encerrar ("já passou, eu te amo").',
      fleumatico: 'Raramente explode, mas pode se fechar ou resistir parado. Não confunda calma com ausência de sentimento: pergunte.'
    }
  },
  {
    id: 'pais', nome: 'Os pais: frustração e autodomínio', desc: 'Educar-se para educar: paciência, unidade do casal e cuidado com quem cuida.',
    conteudo: {
      'gest,rn': { resumo: 'O começo é exaustivo. Cuidar de si e do casamento é cuidar do filho. Atenção à saúde emocional da mãe.', praticas: ['Tristeza e choro nos primeiros dias (baby blues) são comuns. Se durarem mais de 2 semanas ou houver desesperança, procure o médico: depressão pós-parto tem tratamento.', 'Aceite ajuda concreta: refeições, visitas curtas, alguém para segurar o bebê enquanto você dorme.', 'O pai protege o descanso da mãe e assume tarefas da casa.', 'Uma oração curta juntos, mesmo cansados, sustenta o casal.'], evitar: ['Visitas longas e muitas opiniões.', 'Isolar-se: peça ajuda cedo.'] },
      'b1,b2,t1,t2,p1,p2': { resumo: 'A criança aprende autodomínio vendo pais que se dominam. Não se trata de nunca errar, mas de recomeçar e reparar.', praticas: ['Use o PARE: Parar, Respirar, Avaliar o que a criança precisa, Responder (não reagir).', 'Decida consequências depois que a raiva passar, nunca no calor.', 'Peça perdão ao filho quando exagerar: isso ensina humildade e reconciliação.', 'Combine com o cônjuge as regras principais e apoiem-se um ao outro diante da criança.', 'Cuide do básico: sono, alimentação, oração diária, confissão frequente.', 'Faça um exame de consciência breve à noite: "onde perdi a paciência e por quê?".'], evitar: ['Discordar da correção do cônjuge na frente da criança.', 'Comparar seu filho, ou a si mesmo, com outras famílias.', 'Expectativas acima da idade, que geram frustração de ambos os lados.'] }
    },
    tempo: {}
  },
  {
    id: 'expectativas', nome: 'Expectativas realistas', desc: 'O que é normal em cada fase e o que ainda não esperar.',
    conteudo: {
      gest: { resumo: 'O filho real será diferente do filho imaginado. Prepare o coração para acolher quem ele é.', praticas: ['Rezem pelo filho que virá, tal como Deus o quer.', 'Conversem sobre as expectativas de cada um quanto à rotina, divisão de tarefas e visitas.'], evitar: ['Planejar a vida da criança antes de conhecê-la.'] },
      rn: { resumo: 'É normal: mamar com muita frequência (8 a 12 vezes por dia), acordar à noite, chorar no fim da tarde, sustos e espirros.', praticas: ['Espere noites interrompidas por meses.', 'Espere que a casa fique menos organizada por um tempo.'], evitar: ['Não espere ainda: rotina fixa, noites inteiras, que ele "aprenda" a não chorar.'] },
      b1: { resumo: 'É normal: sorrir, balbuciar, levar tudo à boca, preferir os pais, piora temporária do sono.', praticas: ['Espere que tudo vá à boca: é como ele conhece o mundo.'], evitar: ['Não espere ainda: obediência a "não", dormir sem ajuda sempre.'] },
      b2: { resumo: 'É normal: estranhar desconhecidos, chorar quando você sai, jogar coisas no chão repetidas vezes, explorar tudo.', praticas: ['Jogar no chão é experimento, não provocação.'], evitar: ['Não espere ainda: que entenda regras, que divida brinquedos.'] },
      t1: { resumo: 'É normal: "não!" o tempo todo, querer fazer sozinho, morder ou bater quando frustrado, pouca paciência para esperar.', praticas: ['Espere repetir o mesmo limite muitas vezes: é assim que se aprende.'], evitar: ['Não espere ainda: dividir de boa vontade, controlar a raiva, ficar parado na Missa toda.'] },
      t2: { resumo: 'É normal: birras, rituais rígidos ("tem que ser o copo azul"), medos novos, perguntas, regressões quando nasce um irmão.', praticas: ['Espere testes de limite: firmeza tranquila funciona.'], evitar: ['Não espere ainda: que peça desculpas por conta própria, que entenda o ponto de vista do outro.'] },
      p1: { resumo: 'É normal: muitas perguntas ("por quê?"), fantasia misturada com realidade, amigos imaginários, mentiras de fantasia.', praticas: ['Responda com simplicidade; a mentira de fantasia não é ainda falta moral.'], evitar: ['Não espere ainda: compreensão moral de adulto, sentar quieto por muito tempo.'] },
      p2: { resumo: 'É normal: querer ganhar sempre, inventar regras, começar a entender o certo e o errado, perguntas sobre Deus e a morte.', praticas: ['Aproveite as perguntas para falar de Deus com naturalidade.', 'Já pode assumir pequenos encargos diários.'], evitar: ['Não espere ainda: perder sem chorar, constância sem ajuda.'] }
    },
    tempo: {
      colerico: 'Espere mais confrontos e mais iniciativa que a média. Isso é força, não defeito.',
      sanguineo: 'Espere mais distração e esquecimento; ajude com rotinas visuais.',
      melancolico: 'Espere mais sensibilidade a mudanças e críticas; antecipe e encoraje.',
      fleumatico: 'Espere mais lentidão e menos iniciativa; não confunda com desinteresse.'
    }
  },
  {
    id: 'rotina', nome: 'Rotina e ordem', desc: 'Um dia previsível dá segurança e é a primeira escola de virtudes.',
    conteudo: {
      gest: { resumo: 'Pensem como será o dia da família quando o bebê chegar.', praticas: ['Defina horários fixos para refeições e oração em família.', 'Organize o espaço do bebê de forma simples.'], evitar: [] },
      rn: { resumo: 'Ainda não há horários, mas há uma sequência: comer, ficar acordado um pouco, dormir.', praticas: ['Ciclo: mamar, trocar, um pouco de interação, dormir.', 'Pela manhã, abra as janelas e deixe a luz entrar, sempre no mesmo horário.'], evitar: ['Tentar impor horários rígidos.'] },
      b1: { resumo: 'Os horários começam a se firmar.', praticas: ['Acordar e deitar em horários parecidos todos os dias.', 'Tempo no chão, de bruços, várias vezes ao dia.', 'Passeio ao ar livre diário.'], evitar: [] },
      b2: { resumo: 'Rotina com 2 a 3 sonecas, refeições e brincadeira no chão.', praticas: ['Exemplo: 7h acordar e mamar; 9h soneca; 11h almoço; 12h30 soneca; 15h lanche; 16h passeio; 18h banho; 19h jantar leve, mamada, oração, dormir.', 'Brinquedos em poucas quantidades, trocados de tempos em tempos.'], evitar: ['Excesso de brinquedos e estímulos.'] },
      t1: { resumo: 'A ordem exterior ajuda a ordem interior. A criança adora rotinas e "cada coisa no seu lugar".', praticas: ['Uma prateleira baixa com poucos brinquedos, cada um com seu lugar.', 'Guardar juntos antes de passar para a próxima atividade.', 'Exemplo: 7h acordar; 8h café; 10h lanche e parque; 11h30 almoço; 12h30 soneca; 15h lanche; 16h brincar; 18h banho; 18h30 jantar; 19h ritual e oração; 19h30 dormir.'], evitar: ['Fazer sozinho o que ele pode fazer junto, como guardar os brinquedos.'] },
      t2: { resumo: 'Rotina visual e pequenos encargos.', praticas: ['Quadro com desenhos da rotina do dia.', 'Encargos: guardar sapatos, levar a fralda para o lixo, pôr o guardanapo na mesa.', 'Avise antes de cada transição.'], evitar: ['Mudar a rotina sem avisar.'] },
      'p1,p2': { resumo: 'Rotina com encargos fixos e tempo de brincar livre.', praticas: ['Encargo diário fixo (pôr a mesa, regar a planta, alimentar o animal).', 'Tempo diário de brincar livre, sem tela.', 'Oração da manhã, da refeição e da noite em horários fixos.', 'Um dia da semana diferente (domingo): Missa, almoço em família, passeio.'], evitar: ['Agenda lotada de atividades extras.'] }
    },
    tempo: {
      colerico: 'Dê a ele(a) encargos de "chefe" (escolher o livro da noite, conferir se todos estão à mesa).',
      sanguineo: 'Rotina visual e alegre; ajude a terminar cada etapa antes da próxima.',
      melancolico: 'Ele(a) ama a previsibilidade: mantenha-a e avise as mudanças.',
      fleumatico: 'Use prazos curtos e reconheça a iniciativa; não pule etapas por ele(a).'
    }
  },
  {
    id: 'alimentacao', nome: 'Alimentação', desc: 'Amamentação, introdução alimentar e a mesa em família.',
    conteudo: {
      gest: { resumo: 'Preparem-se para a amamentação: informação e apoio fazem diferença.', praticas: ['Procure um grupo de apoio à amamentação ou banco de leite próximo.', 'Combine com o cônjuge o apoio nas mamadas noturnas (trazer o bebê, água, descanso).'], evitar: [] },
      'rn,b1': { resumo: 'Leite materno exclusivo até os 6 meses, em livre demanda, é a recomendação do Ministério da Saúde e da OMS. Não é preciso água, chá ou outros leites.', praticas: ['Observe sinais de fome: levar a mão à boca, procurar o seio, agitação. O choro é sinal tardio.', 'Dificuldade com pega ou dor? Procure ajuda cedo (banco de leite, pediatra, consultora).', 'Quando a fórmula for necessária, siga a orientação do pediatra. Alimentar com amor é o que importa.'], evitar: ['Água, chás, sucos ou mel antes dos 6 meses (mel: nunca antes de 1 ano).'] },
      b2: { resumo: 'A introdução alimentar começa aos 6 meses com comida de verdade, mantendo o leite materno. O bebê aprende a comer com a família.', praticas: ['Alimentos amassados com garfo (não liquidificados), evoluindo para pedaços.', 'Ofereça água nas refeições.', 'Ofereça um alimento novo muitas vezes: podem ser necessárias 8 a 15 tentativas até ele aceitar.', 'Respeite os sinais de saciedade: virar o rosto, fechar a boca.', 'Engasgo e reflexo de náusea são diferentes; aprenda os primeiros socorros para engasgo.'], evitar: ['Açúcar antes dos 2 anos.', 'Mel antes de 1 ano.', 'Ultraprocessados e embutidos.', 'Telas durante a refeição.'] },
      't1,t2': { resumo: 'A mesa em família educa: horários, boas maneiras, conversa. Recusar alimentos (neofobia) é comum por volta dos 2 anos.', praticas: ['Divisão de responsabilidades: os pais decidem o quê, quando e onde; a criança decide o quanto.', 'Refeições à mesa, todos juntos, sem telas.', 'Deixe comer sozinho, mesmo que suje.', 'Reze antes das refeições, com um gesto simples.'], evitar: ['Forçar, chantagear ou usar sobremesa como prêmio.', 'Preparar um prato especial a cada recusa.'] },
      'p1,p2': { resumo: 'A criança pode participar do preparo e da mesa. A temperança se aprende comendo.', praticas: ['Peça ajuda para lavar verduras, pôr a mesa, servir água.', 'Ensine boas maneiras com exemplos: esperar todos, agradecer, pedir "por favor".', 'Pequenas renúncias: esperar para comer o doce, servir primeiro o outro.', 'Bênção da mesa sempre; agradecer a quem cozinhou.'], evitar: ['Comida como prêmio ou castigo.', 'Beliscar o dia inteiro entre refeições.'] }
    },
    tempo: {
      colerico: 'Deixe-o escolher entre duas opções saudáveis; evite brigas na mesa.',
      sanguineo: 'Distrai-se fácil: mesa sem brinquedos, refeição com início e fim.',
      melancolico: 'Pode rejeitar texturas novas: introduza aos poucos, sem pressão.',
      fleumatico: 'Pode comer devagar: dê tempo, mas combine um limite claro.'
    }
  },
  {
    id: 'fe', nome: 'Vida de fé em família', desc: 'Oração, sacramentos e o amor de Deus no dia a dia.',
    conteudo: {
      gest: { resumo: 'Este filho já é amado por Deus. Rezar por ele é o primeiro ato de educação.', praticas: ['Rezem juntos pelo bebê todos os dias.', 'Peçam a bênção para a gestante a um sacerdote.', 'Escolham padrinhos que vivam a fé e preparem o Batismo.'], evitar: [] },
      'rn,b1': { resumo: 'O Batismo é a porta da vida em Cristo. A Igreja pede que seja nas primeiras semanas (Código de Direito Canônico, cân. 867).', praticas: ['Marque o Batismo com a paróquia.', 'Consagre o filho a Nossa Senhora.', 'Faça o sinal da cruz na testa dele ao deitar.', 'Reze em voz alta perto do bebê: ele aprende a música da oração.'], evitar: [] },
      'b2,t1': { resumo: 'A criança aprende a fé com os sentidos: gestos, imagens, cantos.', praticas: ['Imagens sagradas e um crucifixo na altura dos olhos dela.', 'Ensine a mandar um beijo para Jesus e Maria.', 'Faça o sinal da cruz junto, guiando a mãozinha.', 'Levem-na à Missa; se precisar, saiam um pouco e voltem com calma.'], evitar: ['Desistir da Missa porque "ela atrapalha".'] },
      't2,p1': { resumo: 'Orações curtas, histórias da Bíblia e o ano litúrgico em casa.', praticas: ['Ensine o Anjo da Guarda e a Ave-Maria, aos poucos.', 'Leia histórias da Bíblia para crianças.', 'Monte o presépio e a coroa do Advento juntos; viva as festas da Igreja em casa.', 'Fale de Deus com naturalidade: "obrigado, Jesus, pelo sol".'], evitar: ['Usar Deus como ameaça ("Papai do Céu castiga").'] },
      p2: { resumo: 'A criança começa a entender o bem e o mal. É tempo de formar a consciência com delicadeza.', praticas: ['Pequeno exame à noite (obrigado, desculpa, ajuda-me).', 'Pequenas obras de caridade: separar brinquedos para doar, rezar por um doente.', 'Vida dos santos contada em histórias.', 'Mostre que você também pede perdão e se confessa.'], evitar: ['Escrúpulos ou medo: Deus é Pai.'] }
    },
    tempo: {
      colerico: 'Mostre Jesus como Rei e amigo que precisa da ajuda dele(a); proponha pequenas missões.',
      sanguineo: 'Cantos, gestos, festas: ele(a) ama a fé celebrada. Ajude a perseverar na oração curta diária.',
      melancolico: 'Sensível ao sagrado e ao belo: silêncio, imagens bonitas, histórias profundas. Cuidado com escrúpulos.',
      fleumatico: 'Constância natural na oração: aproveite. Desperte o entusiasmo com histórias de santos missionários.'
    }
  },
  {
    id: 'virtudes', nome: 'Virtudes e hábitos', desc: 'As virtudes próprias de cada idade e os encargos que as ensinam.',
    conteudo: {
      gest: { resumo: 'As virtudes dos pais serão o primeiro livro que o filho vai ler.', praticas: ['Escolham juntos uma virtude para crescer como casal até o nascimento.'], evitar: [] },
      'rn,b1,b2': { resumo: 'Antes de 1 ano, a base é a confiança: um amor previsível e constante. Os primeiros hábitos (sono, alimentação) já são as raízes da ordem.', praticas: ['Responda com constância às necessidades do bebê.', 'Mantenha horários estáveis: a ordem começa no corpo.', 'Olhe nos olhos, converse e sorria: a abertura ao outro nasce aqui.'], evitar: [] },
      't1,t2': { resumo: 'A ordem é a virtude-raiz desta fase: cada coisa no seu lugar, cada coisa no seu tempo. A obediência começa como confiança nos pais.', praticas: ['Ordem: guardar um brinquedo antes de pegar outro.', 'Obediência: poucas ordens, claras, uma de cada vez, e acompanhe até ser cumprida.', 'Generosidade inicial: oferecer um pedaço da fruta ao outro.', 'Agradecer: "obrigado" em casa, de todos para todos.'], evitar: ['Muitas ordens ao mesmo tempo.'] },
      'p1,p2': { resumo: 'Até os 7 anos, a educação das virtudes se apoia sobretudo na obediência, na sinceridade e na ordem (David Isaacs).', praticas: ['Obediência: ordem clara, com motivo breve, e reconhecimento quando cumprir.', 'Sinceridade: valorize quando ela conta a verdade, mesmo que tenha errado; a correção vem mais leve.', 'Ordem: encargo fixo diário e quarto com lugar para cada coisa.', 'Generosidade e serviço: ajudar sem ser pedido.', 'Fortaleza: terminar o que começou, esperar a vez.'], evitar: ['Castigar duramente quem confessou a verdade: ensina a mentir.'] }
    },
    tempo: {
      colerico: 'Virtudes a cultivar: mansidão, paciência, humildade. Use a força de vontade dele(a) a favor delas.',
      sanguineo: 'Virtudes a cultivar: ordem, constância, sinceridade.',
      melancolico: 'Virtudes a cultivar: alegria, confiança, generosidade com os outros.',
      fleumatico: 'Virtudes a cultivar: diligência, iniciativa, serviço.'
    }
  }
];

/* Encargos (pequenas responsabilidades) por idade, à maneira de Tomás Alvira */
const ENCARGOS = {
  t1: ['Jogar a fralda no lixo', 'Guardar os sapatos no lugar', 'Levar o próprio prato à pia (com ajuda)', 'Guardar os brinquedos na caixa'],
  t2: ['Pôr os guardanapos na mesa', 'Colocar a roupa suja no cesto', 'Regar uma planta', 'Ajudar a guardar as compras leves', 'Escolher entre duas roupas e vestir-se com ajuda'],
  p1: ['Pôr a mesa (talheres e copos de plástico)', 'Arrumar a cama com ajuda', 'Alimentar o animal de estimação', 'Separar meias na roupa lavada', 'Guardar os brinquedos sozinho'],
  p2: ['Pôr e tirar a mesa', 'Arrumar a cama', 'Preparar a roupa do dia seguinte', 'Ajudar no preparo de uma receita simples', 'Cuidar de uma planta ou do cantinho de oração', 'Ajudar o irmão menor']
};

/* Marcos do desenvolvimento (inspirados nos marcos do CDC 2022 e na Caderneta da Criança do Ministério da Saúde).
   Um marco listado é o que a maioria das crianças (cerca de 75%) já faz ao fim da fase. */
const MARCOS = {
  rn: { ate: 'Até 2 meses', area: [
    ['Social', ['Acalma-se quando falam com ele ou o pegam no colo', 'Olha para o seu rosto', 'Parece feliz quando você se aproxima', 'Sorri quando você fala ou sorri para ele']],
    ['Linguagem', ['Faz sons além do choro', 'Reage a sons altos']],
    ['Cognição', ['Acompanha você com o olhar', 'Olha para um brinquedo por alguns segundos']],
    ['Movimento', ['Levanta a cabeça quando está de bruços', 'Movimenta os dois braços e as duas pernas', 'Abre as mãos brevemente']]
  ]},
  b1: { ate: 'Até 4 a 6 meses', area: [
    ['Social', ['Sorri espontaneamente para chamar sua atenção', 'Ri', 'Reconhece pessoas conhecidas']],
    ['Linguagem', ['Faz sons como "oooo" e "aaah"', 'Vira a cabeça em direção à sua voz', 'Faz sons alternando com você, como numa conversa']],
    ['Cognição', ['Leva as mãos e objetos à boca', 'Estende a mão para pegar um brinquedo que quer']],
    ['Movimento', ['Segura a cabeça firme sem apoio', 'Segura um brinquedo', 'Rola de barriga para cima para barriga para baixo', 'Apoia-se nos braços estendidos quando de bruços']]
  ]},
  b2: { ate: 'Até 9 a 12 meses', area: [
    ['Social', ['Estranha pessoas desconhecidas', 'Reage quando você sai', 'Brinca de esconde-achou']],
    ['Linguagem', ['Faz sons repetidos como "mamama", "babababa"', 'Dá tchau com a mão', 'Chama os pais de "mamã" ou "papá" ou nome parecido', 'Entende o "não"']],
    ['Cognição', ['Procura objetos que caíram ou foram escondidos', 'Bate duas coisas uma na outra', 'Coloca algo dentro de um recipiente']],
    ['Movimento', ['Senta sem apoio', 'Passa objetos de uma mão para a outra', 'Puxa-se para ficar de pé', 'Anda apoiado nos móveis', 'Pega pequenos objetos com a ponta dos dedos (pinça)']]
  ]},
  t1: { ate: 'Até 15 a 18 meses', area: [
    ['Social', ['Mostra a você um objeto de que gosta', 'Afasta-se de você, mas olha para ver se você está por perto', 'Ajuda a se vestir estendendo o braço ou a perna']],
    ['Linguagem', ['Diz 3 ou mais palavras além de "mamã" e "papá"', 'Aponta para pedir algo ou mostrar algo', 'Segue uma instrução simples sem gestos ("me dá o brinquedo")']],
    ['Cognição', ['Imita tarefas da casa (varrer)', 'Brinca com brinquedos de modo simples (empurra o carrinho)', 'Tenta usar objetos do jeito certo (telefone, copo)']],
    ['Movimento', ['Anda sem apoio', 'Rabisca', 'Bebe em copo sem tampa (pode derramar um pouco)', 'Come com os dedos', 'Tenta usar a colher', 'Sobe e desce do sofá sem ajuda']]
  ]},
  t2: { ate: 'Até 2 anos a 2 anos e meio', area: [
    ['Social', ['Percebe quando alguém está triste ou machucado', 'Brinca ao lado de outras crianças e às vezes com elas', 'Mostra o que consegue fazer ("olha!")']],
    ['Linguagem', ['Junta duas palavras ("mais água")', 'Diz cerca de 50 palavras', 'Aponta figuras de um livro quando você pergunta', 'Nomeia coisas num livro']],
    ['Cognição', ['Brinca de faz de conta simples (dar comida à boneca)', 'Segue instruções de dois passos ("pegue o sapato e traga aqui")', 'Sabe para que servem objetos do dia a dia']],
    ['Movimento', ['Chuta uma bola', 'Corre', 'Sobe alguns degraus com ou sem ajuda', 'Pula com os dois pés', 'Vira páginas de um livro, uma de cada vez']]
  ]},
  p1: { ate: 'Até 3 a 4 anos', area: [
    ['Social', ['Acalma-se em até 10 minutos depois que você sai (escola, creche)', 'Brinca junto com outras crianças', 'Consola quem está triste', 'Pede para brincar com outras crianças']],
    ['Linguagem', ['Conversa com você trocando pelo menos 2 falas', 'Pergunta "o quê", "onde", "quem", "por quê"', 'Diz o próprio nome quando perguntado', 'Fala de modo que os outros o entendem na maior parte do tempo', 'Conta algo que aconteceu no dia', 'Diz frases com 4 ou mais palavras']],
    ['Cognição', ['Desenha um círculo depois de ver você desenhar', 'Evita encostar em coisas quentes quando avisado', 'Nomeia algumas cores', 'Diz o que vem depois numa história conhecida']],
    ['Movimento', ['Enfia contas grandes num cordão', 'Veste algumas peças sozinho', 'Usa o garfo', 'Pega uma bola grande na maioria das vezes', 'Serve-se de água com supervisão']]
  ]},
  p2: { ate: 'Até 5 a 6 anos', area: [
    ['Social', ['Segue regras e espera a vez em jogos', 'Canta, dança ou representa para você', 'Faz pequenas tarefas da casa']],
    ['Linguagem', ['Conta uma história com pelo menos 2 acontecimentos', 'Responde a perguntas simples sobre uma história', 'Mantém uma conversa com mais de 3 trocas', 'Usa ou reconhece rimas simples']],
    ['Cognição', ['Conta até 10', 'Nomeia alguns números de 1 a 5 quando você aponta', 'Usa palavras sobre o tempo ("ontem", "amanhã", "manhã", "noite")', 'Presta atenção de 5 a 10 minutos numa atividade', 'Escreve algumas letras do próprio nome']],
    ['Movimento', ['Abotoa alguns botões', 'Pula num pé só']]
  ]}
};

const ALERTAS = [
  'Perda de habilidades que a criança já tinha, em qualquer idade.',
  'Não reage a sons ou não acompanha objetos com o olhar.',
  'Não sorri para as pessoas até os 3 meses.',
  'Não balbucia ou não aponta até os 12 meses.',
  'Não fala nenhuma palavra até os 16 a 18 meses, ou não junta duas palavras até os 2 anos.',
  'Pouco contato visual ou pouco interesse em pessoas.',
  'Qualquer preocupação persistente sua: o instinto dos pais conta. Converse com o pediatra.'
];

/* ---------------- Desafios: alimentam o plano semanal ---------------- */
const DESAFIOS = [
  { id: 'sono', nome: 'Dificuldade para dormir ou muitos despertares', modulo: 'sono', acoes: {
    peq: ['Fazer o mesmo ritual de sono todas as noites, na mesma ordem', 'Registrar no diário horários de sono e despertares por 7 dias', 'Observar os sinais de sono e respeitar a janela acordado da idade'],
    gde: ['Montar com a criança um quadro do ritual da noite', 'Manter a mesma hora de deitar todos os dias, inclusive no fim de semana', 'Desligar telas 1 hora antes de dormir', 'Combinar um "último pedido" e encerrar com carinho'] } },
  { id: 'birras', nome: 'Birras e choros de frustração', modulo: 'frustracao', acoes: {
    peq: ['Preparar a casa para precisar dizer menos "não"', 'Nomear o sentimento da criança em voz alta ao menos uma vez por dia', 'Trocar o objeto proibido por um permitido, em vez de só tirar'],
    gde: ['Avisar todas as transições ("mais 5 minutos")', 'Oferecer duas escolhas em vez de uma ordem', 'Depois de cada birra, reconectar com abraço e conversar em uma frase', 'Não ceder ao motivo da birra, com calma'] } },
  { id: 'paciencia', nome: 'Minha paciência como pai ou mãe', modulo: 'pais', acoes: {
    peq: ['Usar o PARE antes de reagir', 'Fazer um exame de consciência de 2 minutos antes de dormir', 'Pedir ajuda concreta a alguém nesta semana'],
    gde: ['Usar o PARE antes de reagir', 'Pedir perdão ao filho quando exagerar', 'Decidir consequências só depois que a raiva passar', 'Exame de consciência de 2 minutos antes de dormir'] } },
  { id: 'alimentacao', nome: 'Alimentação difícil ou seletiva', modulo: 'alimentacao', acoes: {
    peq: ['Refeições sem telas, com a família', 'Oferecer de novo um alimento recusado, sem pressão', 'Deixar a criança explorar a comida com as mãos'],
    gde: ['Refeições à mesa, todos juntos, sem telas', 'Pais decidem o quê e quando; a criança decide o quanto', 'Pedir ajuda da criança no preparo de uma refeição', 'Não usar sobremesa como prêmio'] } },
  { id: 'rotina', nome: 'Rotina desorganizada', modulo: 'rotina', acoes: {
    peq: ['Acordar e deitar no mesmo horário todos os dias', 'Passeio ao ar livre diário', 'Escrever a rotina ideal do dia e deixar à vista'],
    gde: ['Montar um quadro de rotina com desenhos', 'Escolher um encargo diário para a criança', 'Guardar os brinquedos juntos antes do jantar'] } },
  { id: 'obediencia', nome: 'Desobediência e limites', modulo: 'virtudes', acoes: {
    peq: ['Dizer "não" com calma, olhando nos olhos, e manter', 'Combinar com o cônjuge os 3 limites mais importantes'],
    gde: ['Dar uma ordem de cada vez, clara e curta', 'Acompanhar a ordem até ser cumprida, sem repetir dez vezes', 'Reconhecer quando obedecer de primeira', 'Combinar com o cônjuge os 3 limites mais importantes'] } },
  { id: 'telas', nome: 'Uso de telas', modulo: 'rotina', acoes: {
    peq: ['Nenhuma tela para a criança antes dos 2 anos (OMS)', 'Celular dos pais longe durante as refeições e o ritual da noite'],
    gde: ['Definir um horário fixo e curto para telas, com conteúdo escolhido', 'Nenhuma tela nas refeições e 1 hora antes de dormir', 'Propor uma alternativa: brincar livre, livro, ajudar em casa'] } },
  { id: 'ciumes', nome: 'Chegada de irmão ou ciúmes', modulo: 'frustracao', acoes: {
    peq: ['Reservar um tempo só com o filho mais velho todos os dias'],
    gde: ['15 minutos por dia só com o filho mais velho, sem irmão e sem tela', 'Dar ao mais velho um papel de ajuda com o bebê', 'Acolher a regressão (voltar a pedir colo) sem críticas'] } },
  { id: 'separacao', nome: 'Separação e adaptação (escola, babá)', modulo: 'expectativas', acoes: {
    peq: ['Despedida curta, confiante e sempre igual', 'Nunca sair escondido'],
    gde: ['Despedida curta, confiante e sempre igual', 'Contar antes como será o dia', 'No reencontro, ouvir com atenção como foi'] } },
  { id: 'fe', nome: 'Oração em família', modulo: 'fe', acoes: {
    peq: ['Sinal da cruz na testa do filho todas as noites', 'Rezar em voz alta perto da criança uma vez por dia'],
    gde: ['Oração antes das refeições, todos os dias', 'Oração curta da noite com a criança', 'Ler uma história da Bíblia infantil nesta semana', 'Levar a criança à Missa no domingo'] } }
];

const PALAVRAS_SENHA = ['luz', 'paz', 'cruz', 'graça', 'fé', 'pão', 'sal', 'vinha', 'estrela', 'ponte', 'norte', 'trilha', 'farol', 'oliva', 'cedro', 'monte', 'rosa', 'lírio', 'âncora', 'casa', 'sino', 'vela', 'trigo', 'mar', 'rio', 'céu', 'aurora', 'harpa', 'chave', 'arco'];
