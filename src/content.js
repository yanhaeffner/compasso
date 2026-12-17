/* Compasso — conteúdo. Separado da lógica para evoluir com facilidade. */

/* Fases por idade em meses. "base" indica de qual fase herdar o conteúdo que ainda não foi escrito à parte. */
const STAGES = [
  { id: 'gest', nome: 'Gestação', curto: 'Gestação', min: -10, max: 0 },
  { id: 'rn', nome: 'Recém-nascido (0 a 3 meses)', curto: '0–3 meses', min: 0, max: 3 },
  { id: 'b1', nome: 'Bebê (3 a 6 meses)', curto: '3–6 meses', min: 3, max: 6 },
  { id: 'b2', nome: 'Bebê (6 a 9 meses)', curto: '6–9 meses', min: 6, max: 9 },
  { id: 'b3', nome: 'Bebê (9 a 12 meses)', curto: '9–12 meses', min: 9, max: 12, base: 'b2' },
  { id: 't1', nome: 'Primeiros passos (12 a 15 meses)', curto: '12–15 meses', min: 12, max: 15 },
  { id: 't1b', nome: 'Andando e explorando (15 a 18 meses)', curto: '15–18 meses', min: 15, max: 18, base: 't1' },
  { id: 't1c', nome: 'Pequeno explorador (18 a 24 meses)', curto: '18–24 meses', min: 18, max: 24, base: 't1' },
  { id: 't2', nome: 'Dois anos (24 a 30 meses)', curto: '24–30 meses', min: 24, max: 30 },
  { id: 't2b', nome: 'Quase três anos (30 a 36 meses)', curto: '30–36 meses', min: 30, max: 36, base: 't2' },
  { id: 'p1', nome: 'Pré-escolar (3 a 4 anos)', curto: '3–4 anos', min: 36, max: 48 },
  { id: 'p2', nome: 'Pré-escolar (4 a 5 anos)', curto: '4–5 anos', min: 48, max: 60 },
  { id: 'p3', nome: 'Pré-escolar (5 a 6 anos)', curto: '5–6 anos', min: 60, max: 84, base: 'p2' }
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
  t1c: ['Jogar o lixinho no cesto', 'Levar o próprio copo até a pia (com ajuda)', 'Guardar os sapatos no lugar', 'Ajudar a guardar os brinquedos antes do jantar'],
  t2b: ['Colocar os talheres na mesa (de plástico)', 'Levar a roupa suja ao cesto', 'Ajudar a regar uma planta', 'Guardar os brinquedos em uma caixa com figura'],
  p3: ['Pôr e tirar a mesa', 'Arrumar a cama sozinho(a)', 'Preparar a roupa do dia seguinte', 'Ajudar em uma receita simples', 'Cuidar do cantinho de oração', 'Ajudar o irmão menor', 'Regar as plantas e alimentar o animal'],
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

/* Ações extras por desafio e faixa (peq = até 3 anos, gde = 3 anos em diante). O Compasso sorteia entre elas, por família e por semana,
   além das ações base, das dicas do temperamento e dos padrões registrados. */
const EXTRAS_DESAFIO = {
  sono: {
    peq: ['Escurecer e silenciar o quarto 20 minutos antes da hora de dormir', 'Rezar uma oração curta e cantar a mesma canção de ninar toda noite', 'Deixar o bebê na cama ainda acordado, com a sua mão por perto, para aprender a pegar no sono', 'Evitar luz forte e brincadeira agitada na última hora do dia', 'Combinar com o cônjuge quem faz o ritual em cada noite, para a criança ter sempre o mesmo roteiro'],
    gde: ['Escolher junto um livro curto para o ritual da noite', 'Fazer uma oração de gratidão a dois, ao lado da cama', 'Deixar a roupa do dia seguinte separada antes de deitar', 'Ter um objeto de conforto escolhido por ele(a) para a noite', 'Conversar 2 minutos sobre o que foi bom no dia, com a luz baixa']
  },
  birras: {
    peq: ['Brincar de esconde-esconde ou cócegas no horário em que a birra costuma vir, para antecipar o cansaço', 'Falar baixo e devagar quando começar o choro, ajoelhando na altura do olhar', 'Dar uma tarefa pequena de ajuda ("leva a colher") ao sair de um momento difícil', 'Oferecer o lanche antes de sair de casa ou de ir às compras', 'Dizer "eu estou aqui" e esperar a emoção baixar antes de qualquer lição'],
    gde: ['Combinar um "cantinho da calma" e usá-lo junto, sem castigo', 'Ensinar uma respiração de "soprar a vela" antes de reagir', 'Ler um livro sobre sentimentos e perguntar "qual você sentiu hoje?"', 'Avisar antes de sair do parque ou de desligar algo, e cumprir o aviso', 'Elogiar em voz alta quando ele(a) se acalmar sozinho(a)']
  },
  paciencia: {
    peq: ['Fazer três respirações lentas antes de trocar ou dar de mamar quando estiver no limite', 'Revezar com o cônjuge uma noite de descanso por semana', 'Rezar uma Ave-Maria antes de começar o momento mais difícil do dia', 'Anotar à noite uma coisa em que você foi paciente hoje', 'Baixar o ritmo: escolher uma tarefa da casa para deixar de fazer esta semana'],
    gde: ['Contar até dez e só então responder quando a vontade for gritar', 'Pedir ao cônjuge um sinal combinado para avisar que você está se alterando', 'Escrever uma frase de perdão pronta ("desculpa, eu errei na forma") e usá-la', 'Oferecer o dia difícil a Deus no fim da tarde, em voz baixa', 'Marcar meia hora sozinho(a) esta semana para rezar ou descansar']
  },
  alimentacao: {
    peq: ['Servir o alimento novo junto com um que ele(a) já aceita', 'Deixar a criança mexer, cheirar e tocar na comida sem exigir que coma', 'Comer a mesma comida ao lado dela, com prazer, sem comentários', 'Manter o intervalo de duas horas e meia a três entre as refeições, sem beliscos', 'Dar graças antes da refeição, sempre com a mesma frase curta'],
    gde: ['Montar o prato junto, escolhendo uma cor de cada vez', 'Plantar ou lavar uma erva ou verdura para usar na refeição', 'Sentar à mesa sem pressa: pelo menos 20 minutos, sem tela', 'Servir porções pequenas e deixar repetir se quiser', 'Elogiar o gesto à mesa (esperar, agradecer), não só o quanto comeu']
  },
  rotina: {
    peq: ['Fazer a mesma sequência do banho e da troca, na mesma ordem, todos os dias', 'Dizer em voz alta e com a mesma frase o que vem a seguir ("agora é hora do banho")', 'Fixar o horário da primeira refeição do dia e da última soneca', 'Reservar um momento fixo do dia para o colo tranquilo, sem celular', 'Preparar na véspera tudo o que será preciso de manhã'],
    gde: ['Fazer com ele(a) o quadro da manhã (acordar, vestir, comer) e marcar cada etapa', 'Treinar a saída de casa com uma lista curta de três itens', 'Combinar quem faz o quê na rotina da noite, entre os pais', 'Reservar 10 minutos de arrumação juntos antes do jantar', 'Ter um dia da semana de "revisão" da rotina, com a família sentada']
  },
  obediencia: {
    peq: ['Dizer "venha" com o gesto das mãos abertas e esperar o primeiro passo', 'Trocar "não toque" por mostrar o que pode tocar', 'Cumprir sempre o que disse, mesmo que seja pequeno', 'Antecipar o que vai acontecer com uma frase curta antes de pedir algo', 'Dar a ordem de perto, olhando nos olhos, sem gritar de outro cômodo'],
    gde: ['Pedir uma coisa de cada vez e esperar até a criança começar', 'Dar escolha entre duas opções que ambas servem a você', 'Reconhecer em voz alta a primeira obediência do dia', 'Combinar com o cônjuge uma consequência calma e igual para o mesmo erro', 'Reparar: quando errar, deixar que ele(a) conserte o que fez']
  },
  telas: {
    peq: ['Guardar o celular em uma gaveta durante o banho e a hora de dormir', 'Cantar, ler ou fazer sons com o bebê em vez de ligar a televisão', 'Ligar o rádio ou uma música calma, em vez de vídeo, na hora de cozinhar'],
    gde: ['Montar uma caixa de brincadeiras "de tédio" para trocar a tela', 'Combinar com a criança o que vai assistir antes de ligar, e o horário de desligar', 'Ver juntos o que ela assiste e conversar sobre o que viu', 'Escolher um dia da semana livre de telas para a família', 'Mostrar o exemplo: pais sem celular nas conversas à mesa']
  },
  ciumes: {
    peq: ['Falar com o mais velho enquanto cuida do bebê, incluindo-o na cena', 'Chamar o mais velho para ajudar com uma tarefa simples do bebê', 'Dar um abraço ao mais velho primeiro, quando chegar em casa', 'Guardar um brinquedo só dele, longe do alcance do bebê'],
    gde: ['Contar ao mais velho a história de quando ele era bebê, com fotos', 'Escolher um dia da semana para um passeio só dele com um dos pais', 'Elogiar uma atitude de irmão mais velho, sem comparar', 'Oferecer ao mais velho um papel de ajuda e agradecer quando cumprir', 'Perguntar "como você está se sentindo com o bebê?" e ouvir sem corrigir']
  },
  separacao: {
    peq: ['Levar um objeto de casa (paninho) na bolsa, para dar segurança', 'Apresentar a pessoa nova brincando junto, antes da primeira despedida', 'Fazer a despedida com uma frase fixa, um beijo e um aceno', 'Chegar na hora combinada de buscar, sem atraso'],
    gde: ['Visitar o lugar novo antes, conhecer a professora e o espaço', 'Ler um livro sobre a escola ou a babá', 'Combinar um sinal de despedida (um beijo na mão)', 'Perguntar no fim do dia: "do que você mais gostou hoje?"', 'Rezar juntos uma oração curta antes de sair de casa']
  }
};


const PALAVRAS_SENHA = ['luz', 'paz', 'cruz', 'graça', 'fé', 'pão', 'sal', 'vinha', 'estrela', 'ponte', 'norte', 'trilha', 'farol', 'oliva', 'cedro', 'monte', 'rosa', 'lírio', 'âncora', 'casa', 'sino', 'vela', 'trigo', 'mar', 'rio', 'céu', 'aurora', 'harpa', 'chave', 'arco'];

/* Como fazer: passos práticos por meta, ligados aos princípios da educação personalizada (PRINCIPIOS). */
const GUIAS = {
  desafio: {
    sono: { pr: 'unidade', passos: ['Escolha 3 ou 4 gestos, sempre na mesma ordem: banho, pijama, luz baixa, oração e canção.', 'Comece no mesmo horário e termine no quarto, com a criança ainda acordada, mas calma.', 'Diga a mesma frase de despedida e saia com confiança. Se ela chamar, volte com poucas palavras e luz fraca.', 'Anote a hora de dormir e os despertares; no fim da semana olhem o padrão juntos.'], porque: 'Sono e rotina educam o corpo e preparam o caráter: a criança descansada tem mais liberdade para crescer.' },
    birras: { pr: 'singularidade', passos: ['Antes: evite os "nãos" que dá para evitar (guarde o que não pode mexer) e avise as mudanças.', 'Durante: fique perto, na altura dela, e diga o que ela sente: "Você está com raiva porque acabou."', 'Mantenha o limite com poucas palavras e sem negociar no meio da crise.', 'Depois: abraço e uma frase sobre o que fazer da próxima vez.'], porque: 'Cada criança vive a frustração do seu jeito. Observe o que dispara a crise nela e ajuste a medida.' },
    paciencia: { pr: 'unidade', passos: ['PARE: Pare, Respire, espere 10 segundos antes de falar e responda baixo.', 'Se exagerou, abaixe-se e peça perdão em uma frase simples.', 'Decida consequências só depois que a raiva passar, na medida do erro.', 'À noite, 2 minutos de exame: quando perdi a paciência? O que veio antes? O que farei diferente amanhã?'], porque: 'A educação personalizada começa pelo educador: o exemplo dos pais educa mais do que as palavras.' },
    alimentacao: { pr: 'autonomia', passos: ['Fixe horários e sentem juntos à mesa, sem telas.', 'Sirva porções pequenas e inclua um alimento que ela já aceita.', 'Ofereça o recusado de novo, de outra forma, sem insistir nem fazer drama. Pode levar de 10 a 15 ofertas.', 'Deixe que ela decida quanto comer e convide-a a ajudar: lavar, mexer, pôr a mesa.'], porque: 'Quem participa escolhe melhor. Ajudar no preparo e decidir a quantidade ensina responsabilidade pelo próprio corpo.' },
    rotina: { pr: 'unidade', passos: ['Liste as 4 ou 5 âncoras do dia: acordar, refeições, passeio, banho, dormir.', 'Mantenha o horário das âncoras e deixe o resto flexível.', 'Deixe a rotina à vista, com desenhos, ou narre o dia em voz alta com os bebês.', 'Na próxima semana, revise: o que ficou pesado? Simplifique.'], porque: 'A ordem de fora ajuda a criança a construir a ordem de dentro.' },
    obediencia: { pr: 'autonomia', passos: ['Com o cônjuge, escolham só 3 limites que valem sempre.', 'Dê uma ordem por vez, curta, perto dela e olhando nos olhos.', 'Espere e acompanhe até cumprir, sem repetir. Ajude com gentileza se precisar.', 'Quando obedecer de primeira, reconheça com uma frase específica.'], porque: 'Obedecer é confiar. A liberdade cresce quando os limites são poucos, claros e constantes.' },
    telas: { pr: 'abertura', passos: ['Com o cônjuge, escolham os momentos sem tela: refeições, ritual da noite, trajetos curtos.', 'Guardem os celulares dos adultos fora do alcance nesses momentos. O exemplo vale mais.', 'Tenha uma alternativa à mão: livro, massinha, ajudar em casa.', 'Se houver tela, escolham o conteúdo, assistam juntos e avisem antes de terminar.'], porque: 'A criança se abre ao outro no olho no olho. Tela demais rouba o tempo de encontro com a família e com Deus.' },
    ciumes: { pr: 'singularidade', passos: ['Reserve 15 minutos só com o mais velho, no mesmo horário, sem tela. Ele escolhe a brincadeira.', 'Dê a ele um papel real: pegar a fralda, escolher a roupinha do bebê.', 'Acolha o sentimento ("às vezes dá raiva dividir a mamãe"), sem comparar nem corrigir na hora.', 'Se voltar a pedir colo, acolha: passa mais rápido assim.'], porque: 'Cada filho precisa sentir que é amado por ser quem é, não em comparação com o irmão.' },
    separacao: { pr: 'abertura', passos: ['Conte antes, com palavras simples, como será o dia e quem vem buscar.', 'Despedida curta e sempre igual: abraço, a frase de sempre e tchau. Nunca saia escondido.', 'No reencontro, abaixe-se, abrace e pergunte uma coisa específica do dia.', 'Se chorar, é normal. Depois que sair, confirme com a escola como foi.'], porque: 'A criança aprende a se abrir a outras pessoas quando confia que os pais sempre voltam.' },
    fe: { pr: 'abertura', passos: ['Escolha um momento fixo e curto: ao acordar, nas refeições ou ao deitar.', 'Reze em voz alta, devagar, com poucas palavras. Gestos ajudam: mãos postas, sinal da cruz.', 'Deixe a criança escolher uma intenção ou imagem e faça perguntas simples.', 'Aos domingos, preparem juntos a Missa: roupa, uma explicação breve e silêncio no caminho.'], porque: 'A fé se aprende vendo os pais rezarem. É a abertura da criança a Deus, vivida primeiro em casa.' }
  },
  virtude: {
    _: { pr: 'autonomia', passos: ['Escolha uma situação do dia em que a virtude aparece.', 'Mostre você mesmo o exemplo e diga em voz alta o que está fazendo.', 'Faça junto no começo e reduza a sua ajuda aos poucos.', 'Reconheça o esforço com uma frase específica ("vi que esperou a sua vez"). Evite prêmios materiais.'], porque: 'Virtude é hábito: pequenos atos repetidos, com liberdade crescente, formam o caráter.' },
    'Unidade do casal': { pr: 'unidade', passos: ['Rezem juntos pelo bebê todos os dias, nem que sejam 2 minutos.', 'Escolham um momento da semana, sem telas, para conversar sobre como querem educar.', 'Cada um conte como foi educado e o que quer manter ou mudar.', 'Anotem 3 combinados simples.'], porque: 'Os pais educam como um só time. Quando concordam no essencial, a criança se sente segura.' }
  },
  encargo: { pr: 'autonomia', passos: ['Mostre a tarefa uma vez, devagar, e faça junto nos primeiros dias.', 'Use sempre o mesmo horário e lugar, para virar hábito.', 'Aceite o jeito dela, mesmo imperfeito. Não refaça na frente dela.', 'Agradeça pelo que a família ganhou com o gesto.'], porque: 'Pequenos encargos dão à criança o senso de contribuir e de ser responsável.' },
  eu: { pr: 'unidade', passos: ['Escolha uma ação e ligue-a a um momento fixo do dia, como ao escovar os dentes.', 'Se falhar, recomece no dia seguinte, sem se culpar.', 'Conte ao cônjuge o que está tentando, para poderem se apoiar.'], porque: 'Quem educa também se educa. Cuidar de si é parte de cuidar do filho.' }
};

/* Evangelho e virtude do dia.
   Leitura contínua de passagens do Evangelho, sempre as mesmas referências, com resumo próprio do Compasso (não é o texto litúrgico).
   Nas solenidades e festas o Compasso usa o Evangelho próprio do dia (veja LIT_EV). O texto exato da Missa do dia é lido pelo link configurável. */
const EV_PLANO = [
  { r: 'Lc 15,11-24', t: 'O pai misericordioso', s: 'Um filho pede a herança, gasta tudo e volta com fome. O pai o vê de longe, corre, abraça e faz festa.', v: 'Misericórdia', g: 'Quando alguém da família errar hoje, acolha primeiro com um abraço e só depois converse sobre o erro.', k: 'O Pai do céu é assim: sempre espera a gente voltar e faz festa quando volta.', q: 'A quem preciso receber de volta hoje, sem cobrar nada antes?' },
  { r: 'Mt 6,25-34', t: 'Olhai as aves do céu', s: 'Jesus pede que não vivamos agitados pelo que comer ou vestir. O Pai cuida das aves e dos lírios, e cuida muito mais de nós.', v: 'Confiança na Providência', g: 'Escolha uma preocupação do dia, entregue-a a Deus em uma frase de oração e volte ao que está ao seu alcance.', k: 'Deus cuida dos passarinhos e das flores. Ele cuida muito mais de você.', q: 'O que está me tirando a paz e que eu posso entregar a Deus hoje?' },
  { r: 'Lc 10,25-37', t: 'O bom samaritano', s: 'Um homem ferido é ignorado por dois que passam. Um samaritano para, cuida dele e paga a hospedagem. Jesus diz: "Vai e faze tu o mesmo."', v: 'Caridade ativa', g: 'Faça hoje um gesto concreto por alguém que não pediu: um favor, uma ligação, uma ajuda em casa.', k: 'O samaritano parou para ajudar. Quem podemos ajudar hoje?', q: 'Quem está "caído na beira da estrada" perto de mim?' },
  { r: 'Mc 10,13-16', t: 'Deixai vir a mim as crianças', s: 'Os discípulos afastam as crianças, mas Jesus se indigna e as abraça: o Reino pertence aos que são como elas.', v: 'Simplicidade', g: 'Pare tudo por 5 minutos e dê atenção total ao seu filho, no nível dos olhos dele.', k: 'Jesus gosta muito de você e abre os braços para você.', q: 'O que a simplicidade do meu filho me ensina sobre Deus?' },
  { r: 'Mt 5,1-12', t: 'As bem-aventuranças', s: 'No monte, Jesus declara felizes os pobres de espírito, os mansos, os misericordiosos, os puros de coração e os que promovem a paz.', v: 'Mansidão', g: 'Hoje, responda a cada contrariedade com a voz mais baixa e mais lenta do que a vontade pede.', k: 'Jesus disse que é feliz quem é bondoso e faz as pazes.', q: 'Qual bem-aventurança eu mais preciso viver nesta semana?' },
  { r: 'Jo 13,1-15', t: 'O lava-pés', s: 'Na última ceia, Jesus lava os pés dos discípulos e pede que façamos o mesmo uns pelos outros.', v: 'Espírito de serviço', g: 'Faça em silêncio uma tarefa de casa que normalmente é de outra pessoa.', k: 'Jesus lavou os pés dos amigos. Hoje, que serviço pequeno podemos fazer?', q: 'Que serviço escondido posso prestar hoje?' },
  { r: 'Lc 10,38-42', t: 'Marta e Maria', s: 'Marta se agita com muitos afazeres, enquanto Maria se senta aos pés de Jesus para ouvi-lo. Jesus diz que Maria escolheu a melhor parte.', v: 'Recolhimento', g: 'Reserve 5 minutos de silêncio, sem telas, antes de começar a correria do dia ou da noite.', k: 'Maria sentou perto de Jesus só para ficar com Ele. Vamos ficar um pouquinho em silêncio com Jesus?', q: 'Onde eu estou agitado demais e esqueci de escutar?' },
  { r: 'Mt 7,24-27', t: 'A casa sobre a rocha', s: 'Quem ouve a palavra de Jesus e a pratica é como quem constrói a casa sobre a rocha: vêm as chuvas e ela permanece.', v: 'Firmeza', g: 'Cumpra hoje, até o fim, uma decisão pequena que você tem adiado.', k: 'A casa firme na pedra não cai. Nós somos firmes quando fazemos o que Jesus ensina.', q: 'Em que parte da minha vida estou construindo "na areia"?' },
  { r: 'Lc 18,9-14', t: 'O fariseu e o publicano', s: 'Dois homens rezam no templo. O fariseu se compara aos outros; o publicano bate no peito e pede perdão. Este volta para casa justificado.', v: 'Humildade', g: 'Hoje, reconheça um erro seu diante da família e peça desculpas em uma frase simples.', k: 'Deus gosta de quem diz: "Senhor, tem pena de mim."', q: 'Em que momento hoje eu me coloquei acima de alguém?' },
  { r: 'Mt 25,14-30', t: 'Os talentos', s: 'Um senhor confia talentos a três servos. Dois os fazem render; um os enterra por medo. Deus espera que usemos o que recebemos.', v: 'Diligência', g: 'Escolha um dom seu ou do seu filho e dê a ele um pequeno uso concreto hoje.', k: 'Deus deu a cada um coisas boas para fazer. Qual é a sua?', q: 'Que talento meu está "enterrado" por medo ou preguiça?' },
  { r: 'Mc 4,35-41', t: 'A tempestade acalmada', s: 'Jesus dorme no barco durante a tempestade. Os discípulos o acordam com medo, Ele acalma o vento e pergunta: "Por que tendes medo?"', v: 'Confiança em Jesus', g: 'Quando bater o nervosismo hoje, respire fundo e diga: "Jesus, confio em ti."', k: 'Jesus estava no barco e acalmou a tempestade. Ele também está conosco quando temos medo.', q: 'Em qual tempestade eu esqueci que Jesus está no barco?' },
  { r: 'Jo 6,1-15', t: 'A multiplicação dos pães', s: 'Um menino oferece cinco pães e dois peixes. Jesus os abençoa e alimenta milhares, e ainda sobram doze cestos.', v: 'Generosidade', g: 'Partilhe hoje algo seu, mesmo pequeno, com quem precisa ou com um irmão.', k: 'O menino deu o pouco que tinha e Jesus fez um milagre. Vamos partilhar algo hoje?', q: 'O que "pouco" eu tenho e posso oferecer a Jesus?' },
  { r: 'Lc 2,41-52', t: 'O Menino Jesus no Templo', s: 'Aos 12 anos, Jesus fica no Templo e Maria e José o procuram aflitos. Depois, Ele volta com eles a Nazaré e lhes é submisso.', v: 'Obediência', g: 'Dê hoje uma ordem clara e simples e acompanhe até ser cumprida, com carinho e sem pressa.', k: 'Jesus obedecia a Maria e a José com alegria. Obedecer é um jeito de amar.', q: 'Como posso ensinar a obediência dando eu mesmo o exemplo?' },
  { r: 'Mt 18,1-5', t: 'Quem é o maior?', s: 'Os discípulos perguntam quem é o maior no Reino. Jesus coloca uma criança no meio deles: quem se faz pequeno como ela é o maior.', v: 'Humildade', g: 'Hoje, deixe a criança escolher entre duas opções e honre a escolha dela.', k: 'Jesus disse que os pequenos são muito importantes no Reino de Deus.', q: 'O que posso aprender hoje com meu filho?' },
  { r: 'Mt 18,21-35', t: 'Setenta vezes sete', s: 'Pedro pergunta quantas vezes perdoar. Jesus responde "setenta vezes sete" e conta a parábola do servo perdoado que não perdoa.', v: 'Perdão', g: 'Perdoe de coração uma pequena ofensa antiga e diga isso em oração.', k: 'Deus nos perdoa sempre. Por isso também perdoamos.', q: 'Que mágoa eu ainda carrego e posso entregar a Deus?' },
  { r: 'Lc 6,27-38', t: 'Amai os vossos inimigos', s: 'Jesus pede que amemos quem nos faz mal, abençoemos quem nos amaldiçoa e sejamos misericordiosos como o Pai.', v: 'Bondade', g: 'Faça hoje um gesto bom por alguém com quem você tem dificuldade.', k: 'Jesus nos ensina a ser bons até com quem foi chato com a gente.', q: 'Quem está difícil de amar e como posso começar com um gesto pequeno?' },
  { r: 'Mt 6,5-15', t: 'O Pai-Nosso', s: 'Jesus ensina a rezar sem aparência, no segredo, e entrega aos discípulos a oração do Pai-Nosso.', v: 'Espírito de oração', g: 'Reze o Pai-Nosso devagar com a família, pensando em cada frase.', k: 'Jesus nos ensinou a falar com Deus como filhos: "Pai nosso…"', q: 'Qual frase do Pai-Nosso mais me toca hoje?' },
  { r: 'Lc 11,5-13', t: 'O amigo importuno', s: 'Jesus conta de um homem que bate à porta do amigo à noite e insiste até ser atendido. Pedi e recebereis, procurai e achareis.', v: 'Perseverança na oração', g: 'Escolha uma intenção e reze por ela todos os dias desta semana.', k: 'Podemos pedir ao Pai, de novo e de novo. Ele escuta.', q: 'Pelo que estou cansado de pedir? Posso continuar confiando?' },
  { r: 'Mt 22,34-40', t: 'O maior mandamento', s: 'Perguntado sobre o maior mandamento, Jesus responde: amar a Deus de todo o coração e ao próximo como a si mesmo.', v: 'Amor a Deus e ao próximo', g: 'Diga hoje, em voz alta, "Eu te amo" a cada pessoa da casa e reze um instante por ela.', k: 'O mais importante é amar a Deus e amar as pessoas.', q: 'Como posso mostrar meu amor a Deus no meu trabalho de hoje?' },
  { r: 'Jo 15,9-17', t: 'Permanecei no meu amor', s: 'Jesus diz que permanecer no seu amor é guardar os mandamentos, e que não há amor maior do que dar a vida pelos amigos.', v: 'Amizade e caridade', g: 'Escreva ou mande uma mensagem de gratidão a um amigo ou parente.', k: 'Jesus nos chama de amigos. Vamos ser bons amigos uns dos outros?', q: 'Quem precisa saber que eu valorizo a sua amizade?' },
  { r: 'Mc 12,41-44', t: 'O óbolo da viúva', s: 'Jesus vê uma viúva pobre pôr duas moedinhas no tesouro e diz que ela deu mais do que todos, porque deu tudo o que tinha.', v: 'Desapego', g: 'Separe com a criança um brinquedo ou uma peça de roupa para doar.', k: 'A viúva deu tudo o que tinha. Deus vê o nosso coração generoso.', q: 'O que me custa dar e posso oferecer hoje?' },
  { r: 'Lc 19,1-10', t: 'Zaqueu', s: 'Zaqueu, pequeno e rico, sobe numa árvore para ver Jesus. Jesus o chama pelo nome e vai à sua casa. Zaqueu se converte e repara o que fez.', v: 'Conversão alegre', g: 'Corrija hoje com alegria uma atitude pequena, sem drama, e conte à família.', k: 'Zaqueu subiu na árvore para ver Jesus. Jesus também quer ver você de pertinho.', q: 'Que passo concreto de mudança Jesus me pede hoje?' },
  { r: 'Lc 17,11-19', t: 'Os dez leprosos', s: 'Dez leprosos são curados, mas só um volta para agradecer, e era um estrangeiro.', v: 'Gratidão', g: 'Antes de dormir, cada um diz três coisas pelas quais agradece a Deus hoje.', k: 'Só um voltou para dizer obrigado. Vamos agradecer a Jesus?', q: 'Que bem recebido eu deixei de agradecer?' },
  { r: 'Mt 14,22-33', t: 'Pedro caminha sobre as águas', s: 'Pedro caminha sobre o mar em direção a Jesus, mas olha o vento e afunda. Jesus o segura: "Homem de pouca fé, por que duvidaste?"', v: 'Fé', g: 'Diante de uma dificuldade hoje, fixe o olhar em Jesus com uma jaculatória curta.', k: 'Quando Pedro olhou para Jesus, andou sobre a água. Vamos olhar para Jesus.', q: 'Onde estou olhando para o vento e não para Jesus?' },
  { r: 'Mt 11,28-30', t: 'Vinde a mim', s: 'Jesus convida os cansados e sobrecarregados a virem a Ele e promete descanso: seu jugo é suave e seu fardo é leve.', v: 'Mansidão e humildade', g: 'Ofereça a Jesus, em uma frase, o maior cansaço do seu dia.', k: 'Quando estamos cansados, Jesus nos abraça e nos dá descanso.', q: 'Qual peso eu carrego sozinho e posso entregar a Ele?' },
  { r: 'Lc 1,26-38', t: 'A Anunciação', s: 'O anjo Gabriel anuncia a Maria que será a mãe do Filho de Deus. Ela responde: "Eis a serva do Senhor; faça-se em mim segundo a tua palavra."', v: 'Obediência da fé', g: 'Diante de uma tarefa que você não queria, diga "faça-se" e a cumpra com o coração.', k: 'Maria disse "sim" a Deus. Vamos dizer "sim" para fazer o bem hoje?', q: 'A que "sim" Deus está me chamando?' },
  { r: 'Lc 1,39-56', t: 'A Visitação', s: 'Maria vai às pressas visitar sua prima Isabel. A criança salta no ventre de Isabel e Maria canta o Magnificat.', v: 'Alegria e serviço', g: 'Visite, telefone ou ajude alguém de casa com disposição e sem reclamar.', k: 'Maria foi correndo ajudar Isabel. Quando alguém precisa, a gente vai ajudar.', q: 'Quem eu posso visitar ou ajudar com pressa de amor?' },
  { r: 'Mt 20,1-16', t: 'Os operários da vinha', s: 'O dono da vinha paga o mesmo salário aos que chegaram de manhã e aos que chegaram no fim do dia. Ele é bom e generoso com todos.', v: 'Generosidade sem inveja', g: 'Alegre-se hoje, em voz alta, com algo bom que aconteceu a outra pessoa.', k: 'Deus é bom com todo mundo. Vamos ficar felizes quando o outro ganha?', q: 'Quando senti inveja do bem do outro?' },
  { r: 'Lc 12,13-21', t: 'O rico insensato', s: 'Um homem rico enche os celeiros e planeja descansar. Deus lhe diz: "Esta noite pedirão a tua vida." O que vale é ser rico diante de Deus.', v: 'Desapego', g: 'Decida não comprar algo supérfluo hoje e destine o valor a quem precisa.', k: 'O que vale mais é amar a Deus e as pessoas, não ter muitas coisas.', q: 'A que bens estou preso demais?' },
  { r: 'Mc 1,16-20', t: 'O chamado dos primeiros discípulos', s: 'Jesus passa pelo mar da Galileia e chama Simão, André, Tiago e João. Eles deixam as redes e o seguem imediatamente.', v: 'Prontidão', g: 'Atenda ao primeiro pedido que alguém da casa fizer hoje, sem adiar.', k: 'Quando Jesus chamou, os pescadores foram logo. Quando a mamãe ou o papai chamam, vamos logo também.', q: 'O que eu adio e que Jesus me pede agora?' },
  { r: 'Mt 13,1-9', t: 'O semeador', s: 'A semente cai na estrada, nas pedras, nos espinhos e na terra boa, e só nesta dá fruto.', v: 'Docilidade', g: 'Escute hoje com atenção total uma correção ou conselho, sem se defender.', k: 'A palavra de Deus é uma sementinha. Queremos ser terra boa.', q: 'Que tipo de terra sou hoje para a Palavra?' },
  { r: 'Lc 7,36-50', t: 'A mulher pecadora', s: 'Uma mulher chora aos pés de Jesus e os unge com perfume. Jesus diz que muito lhe foi perdoado porque muito amou.', v: 'Amor agradecido', g: 'Faça hoje um gesto de gratidão e carinho por quem já perdoou você.', k: 'Jesus perdoa tudo quando a gente pede perdão de verdade.', q: 'Como retribuo o perdão que recebi?' },
  { r: 'Jo 10,11-18', t: 'O bom pastor', s: 'Jesus se apresenta como o bom pastor que conhece suas ovelhas, as chama pelo nome e dá a vida por elas.', v: 'Confiança', g: 'Chame cada filho pelo nome com ternura e diga que Deus o conhece e ama.', k: 'Jesus conhece você pelo nome e cuida de você como um pastor.', q: 'Em que posso confiar mais na voz de Jesus?' },
  { r: 'Lc 24,13-35', t: 'Os discípulos de Emaús', s: 'Dois discípulos tristes voltam para casa. Jesus caminha com eles e explica as Escrituras; o reconhecem ao partir o pão.', v: 'Esperança', g: 'Faça uma refeição sem telas, abençoada, em que todos contem uma coisa boa do dia.', k: 'Jesus caminha com a gente mesmo quando não o vemos.', q: 'Onde Jesus caminha comigo e eu não percebi?' },
  { r: 'Jo 21,15-19', t: 'Tu me amas?', s: 'Depois da ressurreição, Jesus pergunta três vezes a Pedro se o ama e o confirma como pastor: "Apascenta as minhas ovelhas."', v: 'Fidelidade', g: 'Renove hoje um compromisso pequeno que você assumiu e não tem cumprido.', k: 'Jesus perguntou a Pedro: "Tu me amas?" Podemos responder com nossos gestos.', q: 'Como respondo hoje à pergunta de Jesus: "Tu me amas?"' },
  { r: 'Mt 26,36-46', t: 'O Getsêmani', s: 'Jesus ora ao Pai no horto, com angústia, e diz: "Não se faça a minha vontade, mas a tua." Os discípulos dormem.', v: 'Fortaleza', g: 'Cumpra hoje uma tarefa difícil sem reclamar e ofereça-a a Jesus.', k: 'Jesus rezou quando estava triste. Quando estamos tristes, também podemos rezar.', q: 'O que me custa aceitar e posso confiar ao Pai?' },
  { r: 'Jo 8,1-11', t: 'A mulher adúltera', s: 'Trazem a Jesus uma mulher para ser apedrejada. Ele diz: "Quem não tiver pecado, atire a primeira pedra." Ela é perdoada e convidada a não pecar mais.', v: 'Misericórdia', g: 'Quando for julgar alguém hoje, pare e diga em pensamento: "Também preciso de misericórdia."', k: 'Jesus não jogou pedra em ninguém. Ele perdoa e ajuda a recomeçar.', q: 'A quem estou condenando em pensamento?' },
  { r: 'Mt 7,1-5', t: 'O cisco e a trave', s: 'Jesus pede que não julguemos, para não sermos julgados, e que tiremos primeiro a trave do nosso olho antes de apontar o cisco no do irmão.', v: 'Humildade na correção', g: 'Antes de corrigir alguém hoje, examine o que há de seu na situação.', k: 'Antes de falar do erro do outro, olhamos o nosso.', q: 'Qual trave minha preciso ver antes de corrigir os outros?' },
  { r: 'Lc 9,23-25', t: 'Tomar a cruz', s: 'Jesus diz que quem quiser segui-lo deve renunciar a si mesmo, tomar a cruz cada dia e segui-lo.', v: 'Renúncia', g: 'Faça hoje um pequeno sacrifício escondido, como renunciar a um gosto, e o ofereça a Jesus.', k: 'Quando fazemos algo difícil por amor, damos um presente a Jesus.', q: 'Que pequena renúncia posso oferecer por amor?' },
  { r: 'Mt 5,13-16', t: 'Sal e luz', s: 'Jesus diz aos discípulos que são o sal da terra e a luz do mundo, e que sua luz deve brilhar para que todos glorifiquem o Pai.', v: 'Testemunho', g: 'Seja hoje o exemplo que quer ver em casa, nas palavras e nos gestos.', k: 'Somos luzinhas de Jesus. Vamos fazer o bem para os outros verem.', q: 'O que meu jeito de viver mostra sobre Deus?' },
  { r: 'Mt 25,31-46', t: 'Tive fome e me deste de comer', s: 'No fim, seremos julgados pelo amor: o que fizemos aos pequeninos, fizemos a Jesus.', v: 'Obras de misericórdia', g: 'Escolha uma obra de misericórdia para hoje: alimentar, visitar, consolar, vestir.', k: 'Quando ajudamos alguém, ajudamos o próprio Jesus.', q: 'Em quem posso servir a Jesus hoje?' }
];

/* ================= Refino das fases (12 a 24 meses e demais faixas) =================
   As fases antigas eram largas demais. Agora cada fase tem seu conteúdo, marcos e ações.
   Fases novas sem conteúdo próprio herdam o da fase "base" (veja STAGES). */

/* Marcos: cada lista é o ponto de checagem do CDC (2022) daquela idade, traduzido e adaptado. */
Object.assign(MARCOS, {
  b2: { ate: 'Até 9 meses', area: [
    ['Social', ['Tem receio ou fica agarrado com pessoas desconhecidas', 'Mostra várias expressões no rosto (feliz, triste, bravo, surpreso)', 'Olha quando você chama o nome dele', 'Reage quando você sai (olha, estende os braços, chora)', 'Sorri ou ri no esconde-achou']],
    ['Linguagem', ['Faz sons diferentes, como "mamama" e "babababa"', 'Levanta os braços para ser pego no colo']],
    ['Cognição', ['Procura objetos que caíram e saíram da vista', 'Bate dois objetos um no outro']],
    ['Movimento', ['Senta-se sozinho a partir de deitado', 'Passa um objeto de uma mão para a outra', 'Usa os dedos para puxar a comida para perto', 'Senta sem apoio']]
  ]},
  b3: { ate: 'Até 12 meses', area: [
    ['Social', ['Brinca com você de bater palminhas ou "toca aqui"']],
    ['Linguagem', ['Dá tchau com a mão', 'Chama os pais de "mamã", "papá" ou outro nome especial', 'Entende o "não" (para um instante quando você diz)']],
    ['Cognição', ['Coloca algo dentro de um recipiente, como um bloco num copo', 'Procura o que viu você esconder, como o brinquedo debaixo da manta']],
    ['Movimento', ['Puxa-se para ficar de pé', 'Anda se segurando nos móveis', 'Bebe de um copo aberto, com você segurando', 'Pega coisas pequenas entre o polegar e o indicador (pinça)']]
  ]},
  t1: { ate: 'Até 15 meses', area: [
    ['Social', ['Imita outras crianças brincando', 'Mostra a você um objeto de que gosta', 'Bate palmas quando está animado', 'Abraça um boneco ou brinquedo', 'Demonstra carinho (abraça, aconchega, beija)']],
    ['Linguagem', ['Tenta dizer uma ou duas palavras além de "mamã" e "papá"', 'Olha para um objeto conhecido quando você o nomeia', 'Segue instruções com gesto e palavra ("me dá", estendendo a mão)', 'Aponta para pedir algo ou pedir ajuda']],
    ['Cognição', ['Tenta usar as coisas do jeito certo: telefone, copo, livro', 'Empilha pelo menos dois objetos pequenos']],
    ['Movimento', ['Dá alguns passos sozinho', 'Usa os dedos para comer sozinho um pouco']]
  ]},
  t1b: { ate: 'Até 18 meses', area: [
    ['Social', ['Afasta-se de você, mas olha para confirmar que você está perto', 'Aponta para mostrar algo interessante', 'Estende as mãos para você lavar', 'Olha algumas páginas de um livro com você', 'Ajuda a se vestir: estica o braço na manga ou levanta o pé']],
    ['Linguagem', ['Tenta dizer três ou mais palavras além de "mamã" e "papá"', 'Segue instruções de um passo, sem gestos ("me dá")']],
    ['Cognição', ['Imita você nas tarefas da casa, como varrer', 'Brinca de modo simples com brinquedos, como empurrar o carrinho']],
    ['Movimento', ['Anda sem se segurar em ninguém nem em nada', 'Rabisca', 'Bebe de copo aberto, derramando um pouco', 'Come sozinho com os dedos', 'Tenta usar a colher', 'Sobe e desce do sofá ou da cadeira sem ajuda']]
  ]},
  t1c: { ate: 'Até 2 anos', area: [
    ['Social', ['Percebe quando alguém está machucado ou triste (para, olha, fica sério)', 'Olha para o seu rosto para saber como reagir numa situação nova']],
    ['Linguagem', ['Aponta figuras num livro quando você pergunta "cadê o urso?"', 'Diz pelo menos duas palavras juntas, como "mais leite"', 'Aponta pelo menos duas partes do corpo quando você pede', 'Usa mais gestos além de tchau e apontar, como mandar beijo ou balançar a cabeça para dizer sim']],
    ['Cognição', ['Segura algo numa mão enquanto usa a outra, como segurar um pote e tirar a tampa', 'Tenta usar botões, interruptores e manoplas de brinquedos', 'Brinca com mais de um brinquedo ao mesmo tempo, como pôr comidinha no prato']],
    ['Movimento', ['Chuta uma bola', 'Corre', 'Sobe alguns degraus, com ou sem ajuda', 'Come com a colher']]
  ]},
  t2: { ate: 'Até 2 anos e meio', area: [
    ['Social', ['Brinca ao lado de outras crianças e às vezes com elas', 'Mostra o que consegue fazer dizendo "olha eu!"', 'Segue rotinas simples quando você pede, como ajudar a guardar os brinquedos']],
    ['Linguagem', ['Diz cerca de 50 palavras', 'Junta duas ou mais palavras, com uma ação ("cachorro corre")', 'Nomeia coisas de um livro quando você aponta e pergunta "o que é isto?"', 'Usa palavras como "eu", "me" ou "nós"']],
    ['Cognição', ['Faz de conta, como dar comida de mentira à boneca', 'Resolve problemas simples, como subir num banquinho para alcançar algo', 'Segue instruções de dois passos ("largue o brinquedo e feche a porta")', 'Conhece pelo menos uma cor']],
    ['Movimento', ['Usa as mãos para girar coisas, como maçaneta ou tampa', 'Tira algumas roupas sozinho, como calça larga ou casaco aberto', 'Pula com os dois pés fora do chão', 'Vira as páginas do livro, uma de cada vez']]
  ]},
  t2b: { ate: 'Até 3 anos', area: [
    ['Social', ['Acalma-se em até 10 minutos depois que você sai (escola, creche)', 'Percebe outras crianças e vai brincar com elas']],
    ['Linguagem', ['Conversa com você trocando pelo menos 2 falas', 'Pergunta "quem", "o quê", "onde" ou "por quê"', 'Diz o que está acontecendo numa figura ("correndo", "comendo")', 'Diz o próprio nome quando perguntado', 'Fala de modo que os outros entendem na maior parte do tempo']],
    ['Cognição', ['Desenha um círculo depois de ver você desenhar', 'Evita tocar em coisas quentes, como o fogão, quando avisado']],
    ['Movimento', ['Enfia contas grandes ou macarrão em um cordão', 'Veste algumas peças sozinho, como calça larga ou casaco', 'Usa o garfo']]
  ]},
  p1: { ate: 'Até 4 anos', area: [
    ['Social', ['Faz de conta que é outra pessoa (professor, super-herói, cachorro)', 'Pede para brincar com outras crianças ("posso brincar com o Alex?")', 'Consola quem está machucado ou triste', 'Evita perigos, como pular de lugares altos', 'Gosta de ser ajudante', 'Muda o comportamento conforme o lugar (igreja, biblioteca, parque)']],
    ['Linguagem', ['Diz frases com quatro ou mais palavras', 'Diz algumas palavras de uma música, história ou parlenda', 'Conta algo que aconteceu no dia', 'Responde a perguntas simples ("para que serve um casaco?")']],
    ['Cognição', ['Nomeia algumas cores', 'Diz o que vem depois numa história conhecida', 'Desenha uma pessoa com três ou mais partes do corpo']],
    ['Movimento', ['Pega uma bola grande na maioria das vezes', 'Serve-se de comida ou de água, com supervisão', 'Desabotoa alguns botões', 'Segura o lápis com os dedos e o polegar, sem usar o punho']]
  ]},
  p2: { ate: 'Até 5 anos', area: [
    ['Social', ['Segue regras e espera a vez em jogos com outras crianças', 'Canta, dança ou representa para você', 'Faz pequenas tarefas da casa, como juntar meias ou tirar a mesa']],
    ['Linguagem', ['Conta uma história que ouviu ou inventou, com pelo menos dois acontecimentos', 'Responde a perguntas simples sobre um livro ou uma história', 'Mantém uma conversa com mais de três trocas', 'Usa ou reconhece rimas simples']],
    ['Cognição', ['Conta até 10', 'Nomeia alguns números de 1 a 5 quando você aponta', 'Usa palavras sobre o tempo ("ontem", "amanhã", "manhã", "noite")', 'Presta atenção de 5 a 10 minutos numa atividade', 'Escreve algumas letras do próprio nome', 'Nomeia algumas letras quando você aponta']],
    ['Movimento', ['Abotoa alguns botões', 'Pula num pé só']]
  ]},
  p3: { ate: 'Por volta dos 6 anos (orientação geral)', area: [
    ['Social', ['Brinca em grupo respeitando regras e aceita perder, às vezes com ajuda', 'Fica na escola ou longe dos pais por algumas horas com tranquilidade', 'Pede desculpas e tenta consertar quando machuca alguém']],
    ['Linguagem', ['Conta uma história com começo, meio e fim', 'Explica com palavras o que sente (bravo, triste, com ciúme)']],
    ['Cognição', ['Reconhece as letras e escreve o próprio nome', 'Conta objetos até 20 e reconhece pequenos números', 'Percebe o que é certo e errado e explica o porquê, com ajuda']],
    ['Movimento', ['Anda de bicicleta com rodinhas ou de patinete', 'Corta com tesoura sem ponta seguindo uma linha', 'Veste-se quase sozinho e amarra com ajuda']]
  ]}
});

Object.assign(ENCARGOS, {
  t1: ['Jogar a fralda suja no lixo (você guia a mãozinha)', 'Colocar um brinquedo na caixa quando você mostra', 'Levar um objeto leve a alguém ("leva pro papai")'],
  t1b: ['Guardar os sapatos no lugar', 'Colocar a roupa suja no cesto, com ajuda', 'Jogar o lixo pequeno na lixeira', 'Guardar os brinquedos na caixa, cantando'],
  t1c: ['Guardar os brinquedos na caixa', 'Levar o prato e o copo de plástico à pia', 'Ajudar a limpar uma sujeira pequena com um pano', 'Guardar os sapatos e pendurar o casaco no gancho baixo'],
  t2: ['Pôr os guardanapos na mesa', 'Colocar a roupa suja no cesto', 'Regar uma planta', 'Ajudar a guardar as compras leves'],
  t2b: ['Pôr os guardanapos e os pratos de plástico na mesa', 'Regar uma planta', 'Escolher entre duas roupas e vestir-se com ajuda', 'Guardar os próprios brinquedos antes do jantar'],
  p2: ['Pôr a mesa (talheres e copos de plástico)', 'Arrumar a cama com ajuda', 'Alimentar o animal de estimação', 'Separar meias na roupa lavada', 'Guardar os brinquedos sozinho'],
  p3: ['Pôr e tirar a mesa', 'Arrumar a cama', 'Preparar a roupa do dia seguinte', 'Ajudar no preparo de uma receita simples', 'Cuidar de uma planta ou do cantinho de oração', 'Ajudar o irmão menor']
});

/* Ações do plano por fase (têm prioridade sobre as ações por faixa "peq" e "gde" dos desafios). */
const ACOES_FASE = {
  sono: {
    b2: ['Ritual curto e igual todas as noites: banho, mamada, canção, luz baixa', 'Deitar já sonolento, mas ainda acordado, quando der', 'Dar de duas a três sonecas por dia, olhando os sinais de sono (esfregar os olhos, bocejar)'],
    b3: ['Ritual de 20 minutos, sempre na mesma ordem', 'Baixar o colchão do berço antes que ele fique de pé sozinho', 'Usar a mesma frase de despedida todas as noites'],
    t1: ['Manter duas sonecas enquanto ele aguentar a janela de 3 a 4 horas', 'Ritual previsível de 20 a 30 minutos, com uma canção e uma oração curta', 'Anotar no diário as sonecas e os despertares por 7 dias'],
    t1b: ['Só passar de duas para uma soneca se ele recusar a da manhã por 2 semanas', 'Nas semanas da mudança, adiantar a hora de dormir em 30 minutos', 'Ritual curto e igual, com no máximo uma escolha (qual livro)'],
    t1c: ['Uma soneca depois do almoço, encerrada até as 15h30', 'Ritual com 3 ou 4 passos, mostrado em fotos ou desenhos', 'Uma frase de limite carinhosa e sempre igual: "agora é hora de dormir; eu estou aqui"'],
    t2: ['Manter a soneca de 1 a 2 horas, encerrada até as 15h30', 'Dar um "último pedido" combinado (água ou abraço) e encerrar', 'Acolher os medos sem zombar: luz fraca e oração ao Anjo da Guarda'],
    t2b: ['Manter o ritual igual, mesmo quando ele negociar', 'Deixar a criança escolher dentro do ritual: pijama ou livro', 'Desligar as telas pelo menos 1 hora antes de dormir']
  },
  birras: {
    t1: ['Preparar a casa para dizer menos "não"', 'Distrair e trocar o objeto proibido por um permitido', 'Nomear o sentimento em uma ou duas palavras ("bravo", "triste")'],
    t1b: ['Avisar antes de mudar de atividade, com música ou gesto', 'Oferecer duas opções, e só duas, quando ele pode escolher', 'Durante a birra: ficar perto, calmo e em silêncio, sem ceder ao motivo'],
    t1c: ['Deixar que ele faça sozinho o que puder ("eu mesmo"), mesmo que demore', 'Antecipar fome e sono, as causas mais comuns de birra', 'Depois da birra: abraço e uma frase curta sobre o que houve']
  },
  alimentacao: {
    b2: ['Começar aos 6 meses um alimento novo por vez, amassado, com o leite continuando', 'Sentar o bebê à mesa na hora da refeição da família, sem telas', 'Oferecer água em copo, aos poucos, e deixar explorar a comida com as mãos'],
    b3: ['Oferecer a comida da família com pouco sal, em pedaços macios para pegar com os dedos', 'Evitar mel, açúcar e ultraprocessados antes de 1 ano', 'Deixar que tente comer sozinho, aceitando a sujeira'],
    t1: ['Refeições da família à mesa, em horários regulares, sem telas', 'Oferecer de novo, sem pressão, um alimento recusado (podem ser 10 a 15 vezes)', 'Deixar comer sozinho com a mão e a colher'],
    t1b: ['Não deixar leite, suco ou lanche no meio da tarde tirarem a fome da refeição', 'Pais decidem o quê e quando; a criança decide o quanto', 'Dar um prato e uma colher só dela, com pouca comida de cada vez'],
    t1c: ['Pedir ajuda para lavar uma fruta ou mexer a comida', 'Nada de sobremesa como prêmio nem de prato especial a cada recusa', 'Servir junto um alimento que ela já aceita']
  },
  rotina: {
    b2: ['Acordar e deitar em horários parecidos todos os dias', 'Passeio ao ar livre diário', 'Escrever a rotina ideal do dia (2 a 3 sonecas) e deixar à vista'],
    b3: ['Fixar o horário das refeições e das duas sonecas', 'Tempo no chão, engatinhando ou de pé com apoio, em ambiente seguro, todos os dias', 'Rever no fim da semana o que ficou pesado na rotina'],
    t1: ['Acordar, comer e dormir em horários parecidos todos os dias', 'Passeio ao ar livre diário', 'Guardar um brinquedo na caixa junto com ele, cantando'],
    t1b: ['Escrever a rotina do dia, já com a mudança de soneca', 'Guardar juntos os brinquedos antes de passar para a próxima atividade', 'Passeio ao ar livre diário'],
    t1c: ['Mostrar a rotina com fotos ou desenhos simples', 'Escolher um encargo diário para a criança (guardar os sapatos)', 'Avisar antes de cada transição']
  },
  obediencia: {
    t1: ['Dizer "não" com calma, olhando nos olhos, e manter', 'Combinar com o cônjuge os 3 limites mais importantes, com a segurança em primeiro lugar', 'Dar uma instrução de cada vez, com gesto e palavra'],
    t1b: ['Combinar com o cônjuge os 3 limites mais importantes', 'Ordem curta e clara, uma por vez, junto com um gesto', 'Comemorar quando ele atender de primeira'],
    t1c: ['Dizer "não" com calma e manter', 'Dar instruções simples de um passo ("traga o sapato") e acompanhar até cumprir', 'Reconhecer em uma frase quando ele obedecer']
  }
};
for (const d of DESAFIOS) if (ACOES_FASE[d.id]) d.fase = ACOES_FASE[d.id];

/* Conteúdo das trilhas por fase. Tem prioridade sobre as chaves antigas (que agrupavam várias fases). */
const AFINADO = {
  sono: {
    b2: { resumo: 'De 6 a 9 meses: 12 a 16 horas em 24h, somando 2 a 3 sonecas. Costuma começar a ansiedade de separação, que pode acordar o bebê à noite.', praticas: ['Ritual curto e sempre igual: banho, mamada, canção, luz baixa.', 'Janelas acordado de 2h a 3h; sonecas de manhã, no começo da tarde e, às vezes, uma curta no fim do dia.', 'Quando der, deite já sonolento, mas ainda acordado, para que ele aprenda a dormir sozinho.', 'Sono seguro: de barriga para cima, no berço, sem travesseiro, protetor ou bichinhos.'], evitar: ['Sair escondido: a confiança cresce quando ele sabe que você volta.', 'Telas e luz forte antes de dormir.'] },
    b3: { resumo: 'De 9 a 12 meses: 12 a 16 horas em 24h. Costumam ficar duas sonecas, uma de manhã e uma à tarde. Novas habilidades (ficar de pé) e a saudade dos pais podem causar despertares.', praticas: ['Ritual de uns 20 minutos, sempre na mesma ordem, com canção e uma oração curta.', 'Janelas de 3 a 4 horas entre as sonecas.', 'Baixe o colchão do berço antes que ele consiga ficar de pé e se debruçar.', 'Nos despertares, acalme com poucas palavras e voz baixa, sem acender a luz.'], evitar: ['Mudar o ritual a cada noite.', 'Objetos soltos no berço antes de 1 ano.'] },
    t1: { resumo: 'De 12 a 15 meses: 11 a 14 horas em 24h. A maioria ainda faz duas sonecas, de 1h a 2h somadas, com janelas de 3 a 4 horas.', praticas: ['Mantenha as duas sonecas enquanto ele aguentar bem as janelas.', 'Ritual previsível de 20 a 30 minutos, com canção e uma oração curta.', 'A partir de 1 ano pode haver um paninho ou naninha, sempre pequeno e seguro.', 'Converse com o pediatra sobre mamadas noturnas e desmame noturno.'], evitar: ['Telas: a OMS recomenda nenhuma antes dos 2 anos.', 'Trocar o berço pela cama cedo demais: só se ele já escalar a grade.'] },
    t1b: { resumo: 'De 15 a 18 meses: 11 a 14 horas em 24h. É a fase típica da passagem de duas para uma soneca. A criança já protesta na hora de deitar.', praticas: ['Sinal para mudar: recusa a soneca da manhã por cerca de 2 semanas. Antes disso, mantenha as duas.', 'Nas semanas da transição, adiante a hora de dormir da noite em 30 minutos.', 'Ritual curto e igual, com no máximo uma escolha (qual livro, qual canção).', 'Despedida carinhosa e firme: a mesma frase, a mesma saída.'], evitar: ['Ceder a cada pedido depois do ritual: isso alonga a noite.', 'Soneca tarde demais, que atrasa o sono noturno.'] },
    t1c: { resumo: 'De 18 a 24 meses: 11 a 14 horas em 24h, com uma soneca depois do almoço. Chegam o "não" e os testes de limite, também na hora de dormir.', praticas: ['Uma soneca de 1h30 a 2h30, terminada até as 15h30.', 'Ritual com 3 ou 4 passos, mostrado com fotos ou desenhos que ele ajuda a escolher.', 'Limite carinhoso e firme: "agora é hora de dormir; eu fico aqui um pouquinho".', 'Pesadelos e medos novos: acolha, mantenha uma luz fraca e fique por perto.'], evitar: ['Telas antes de dormir.', 'Fazer da cama um castigo.', 'Mudar para a cama junto com outras grandes mudanças (irmão, escola).'] },
    t2: { resumo: 'De 2 anos a 2 anos e meio: 11 a 14 horas em 24h, com uma soneca. Aparecem os medos, a negociação e, às vezes, a vontade de sair do berço.', praticas: ['Soneca de 1 a 2 horas, terminada até as 15h30 para não empurrar o sono da noite.', 'Combine um "último pedido" (água ou abraço) e depois encerre com carinho.', 'Acolha os medos sem zombar: luz fraca e oração ao Anjo da Guarda.', 'Se for mudar para a cama, faça com calma e use uma grade de proteção.'], evitar: ['Ameaças sobre o escuro ou "monstros".', 'Telas na hora de dormir.'] },
    t2b: { resumo: 'De 2 anos e meio a 3 anos: 10 a 13 horas em 24h. A soneca começa a ser negociada, e a imaginação traz medos e pesadelos.', praticas: ['Mantenha o ritual igual, mesmo quando ela negociar.', 'Dê escolhas dentro do ritual: qual pijama, qual livro.', 'Se a soneca sumir, mantenha um descanso tranquilo no início da tarde.', 'Desligue as telas pelo menos 1 hora antes de dormir.'], evitar: ['Cama como castigo.', 'Ameaças e histórias assustadoras antes de dormir.'] },
    p2: { resumo: 'De 4 a 5 anos: 10 a 13 horas. A soneca já quase não existe, e a criança pode assumir parte do ritual.', praticas: ['Ela prepara a roupa do dia seguinte e guarda os brinquedos antes do banho.', 'Pequeno exame à noite: "Obrigado, Jesus, por…; desculpa por…; amanhã quero…".', 'Descanso tranquilo à tarde, mesmo sem dormir, nos dias mais cheios.'], evitar: ['Agenda lotada que encurta o sono.'] },
    p3: { resumo: 'De 5 a 6 anos: 10 a 13 horas aos 5 anos e 9 a 12 horas a partir dos 6. A vida escolar pede horário regular.', praticas: ['Horário de dormir e de acordar fixos, inclusive no fim de semana.', 'Ela já faz sozinha boa parte do ritual (dentes, pijama, oração).', 'Conversa breve antes de dormir: "o que foi bom hoje?" e um agradecimento a Deus.'], evitar: ['Telas e programas estimulantes à noite.'] }
  },
  alimentacao: {
    b2: { resumo: 'A partir dos 6 meses começa a alimentação complementar, com comida de verdade e o leite continuando. Cada alimento novo pode precisar de várias ofertas.', praticas: ['Um alimento novo por vez, amassado, em colher ou nas mãos dele.', 'Sente o bebê numa cadeira segura, à mesa, durante as refeições da família.', 'Ofereça água em copo, em pequenos goles.', 'Siga as orientações do pediatra sobre alimentos que causam alergia (como ovo e amendoim).'], evitar: ['Mel, açúcar, sal em excesso, ultraprocessados e leite de vaca antes de 1 ano.', 'Telas na hora de comer.'] },
    b3: { resumo: 'De 9 a 12 meses ele já pega comida com a pinça (polegar e indicador) e come quase a comida da família, em pedaços macios.', praticas: ['Ofereça a comida da casa com pouco sal, em pedaços macios para pegar com os dedos.', 'Deixe que tente se alimentar sozinho: sujar faz parte de aprender.', 'Mantenha o leite materno e o ritmo de 5 a 6 refeições ao dia.', 'Treine o copo aberto, com você segurando.'], evitar: ['Mel antes de 1 ano.', 'Pedaços duros, redondos ou pequenos que possam engasgar (uvas inteiras, castanhas).'] },
    t1: { resumo: 'De 12 a 15 meses: o crescimento desacelera e o apetite varia muito de um dia para outro. É normal.', praticas: ['Refeições da família à mesa, em horários regulares, sem telas.', 'Cinco a seis refeições ao dia: três principais e dois lanches.', 'Ofereça de novo, sem pressão, um alimento recusado. Podem ser 10 a 15 ofertas.', 'Deixe comer sozinho com a mão e a colher, aceitando a sujeira.'], evitar: ['Forçar, chantagear ou distrair com telas.', 'Açúcar e ultraprocessados em excesso.'] },
    t1b: { resumo: 'De 15 a 18 meses: ele quer comer sozinho e começa a recusar alimentos. Os pais decidem o quê e quando, e ele decide o quanto.', praticas: ['Prato e colher só dele, com pouca comida de cada vez.', 'Não deixe leite, suco ou lanches no meio da tarde tirarem a fome da refeição.', 'Mantenha os horários e a mesa com a família.', 'Treine o copo aberto ou com canudo.'], evitar: ['Correr atrás dele com a colher.', 'Prato especial a cada recusa.'] },
    t1c: { resumo: 'De 18 a 24 meses: o medo de comidas novas (neofobia) costuma ter seu auge aos 2 anos. É uma fase, não um defeito.', praticas: ['Peça ajuda para lavar uma fruta, mexer a comida ou pôr os guardanapos.', 'Sirva junto um alimento que ele já aceita.', 'Mantenha refeições calmas, à mesa, sem telas.', 'Reze antes das refeições, com um gesto simples.'], evitar: ['Sobremesa como prêmio.', 'Comentar na frente dele que "não come nada".'] },
    t2: { resumo: 'De 2 anos a 2 anos e meio: a criança participa da mesa e experimenta o garfo, mas ainda recusa e muda de gosto com facilidade.', praticas: ['Os pais decidem o quê, quando e onde; a criança decide o quanto.', 'Deixe usar colher e garfo mesmo que suje.', 'Convide-a a lavar frutas ou mexer uma receita simples.', 'Reze antes das refeições, com a família junta.'], evitar: ['Forçar, chantagear ou usar sobremesa como prêmio.', 'Refrigerante e salgadinhos no dia a dia.'] },
    t2b: { resumo: 'De 2 anos e meio a 3 anos: é o tempo das primeiras boas maneiras e de se servir com ajuda.', praticas: ['Ensine "por favor" e "obrigado" na mesa, pelo exemplo.', 'Deixe-a escolher entre duas opções de fruta ou de prato.', 'Espere todos se sentarem antes de começar, com um pequeno gesto de oração.', 'Deixe-a se servir de pequenas porções, com ajuda.'], evitar: ['Beliscar o dia inteiro entre as refeições.', 'Comida como prêmio ou castigo.'] }
  },
  frustracao: {
    b2: { resumo: 'De 6 a 9 meses o choro continua sendo a linguagem do bebê, agora também com saudade e medo de estranhos. Responder com presença constrói confiança.', praticas: ['Responda ao choro com calma e presença: não se "mima" um bebê atendendo.', 'Despeça-se sempre do mesmo jeito: uma frase curta e um beijo.', 'Brinque de esconde-achou: ensina que você some e volta.'], evitar: ['Sair escondido.', 'Deixar chorar até cansar.'] },
    b3: { resumo: 'De 9 a 12 meses aparecem as primeiras frustrações: querer algo e não alcançar. Ele já entende alguns "nãos", mas ainda não consegue se controlar.', praticas: ['Prepare o ambiente: tire do alcance o que é perigoso ou frágil.', 'Distraia e troque o objeto proibido por um permitido.', 'Diga "não" uma vez, curto, e redirecione.'], evitar: ['Explicações longas.', 'Gritar: o susto ensina medo, não autodomínio.'] },
    t1: { resumo: 'De 12 a 15 meses a frustração vem de não conseguir: andar, usar a colher, pegar algo. Distrair e redirecionar funcionam melhor do que qualquer explicação.', praticas: ['Ajude o mínimo possível: acompanhe a tentativa, sem fazer por ele.', 'Nomeie o que ele sente em uma ou duas palavras: "bravo", "triste".', 'Mordeu ou bateu? Segure a mão com calma e diga "bater dói; carinho é assim", mostrando o gesto suave.', 'Troque o objeto proibido por um permitido.'], evitar: ['Rir ou ceder para a birra parar.', 'Castigos: nesta idade ele não os entende.'] },
    t1b: { resumo: 'De 15 a 18 meses chegam o "não!" e as primeiras birras, curtas e intensas. Ele ainda não tem palavras para dizer o que sente.', praticas: ['Avise antes de mudar de atividade, com música ou gesto.', 'Ofereça duas opções, só duas, quando ele pode escolher.', 'Durante a birra: garanta a segurança, fique perto, calmo e em silêncio.', 'Depois: abraço e uma frase curta ("você estava bravo; já passou").'], evitar: ['Ceder ao motivo da birra.', 'Discursos longos no meio da crise.'] },
    t1c: { resumo: 'De 18 a 24 meses é o pico das birras e do "eu mesmo". A criança quer autonomia, mas ainda não tem controle do corpo e das emoções.', praticas: ['Deixe fazer sozinho o que for seguro, mesmo que demore.', 'Antecipe fome e sono, as causas mais comuns de birra.', 'Ensine poucas palavras para o que sente: bravo, triste, medo, alegre.', 'Reconecte depois com abraço e uma frase sobre o que houve.', 'Mordidas: acompanhe de perto, diga "não morde", ofereça algo para morder e leve-a para longe com calma.'], evitar: ['Negociar durante a birra.', 'Comparar com irmãos ou outras crianças.'] },
    t2: { resumo: 'De 2 anos a 2 anos e meio as birras ainda são intensas. A criança fala pouco para o que sente, e isso aumenta a frustração.', praticas: ['Ensine palavras (e gestos) para pedir ajuda e dizer "não quero".', 'Antes: avise as transições ("mais 5 minutos") e dê escolhas limitadas.', 'Durante: segurança, poucas palavras, você por perto; mantenha o limite.', 'Depois: abraço, nomeie o que houve e diga o que fazer da próxima vez.'], evitar: ['Recompensar para parar a birra.', 'Ironias e comparações.'] },
    t2b: { resumo: 'De 2 anos e meio a 3 anos o autocontrole começa a nascer, ainda com a ajuda dos pais. Ela já entende regras simples.', praticas: ['Ensine a respirar: "cheirar a flor, soprar a vela".', 'Dê palavras para o que sente e para o que pode fazer: "bravo, pode pisar forte, não pode bater".', 'Combine poucas regras, as mesmas sempre.', 'Ensine a pedir perdão e a perdoar, com gestos simples.'], evitar: ['Castigos desproporcionais ou decididos com raiva.', 'Envergonhar em público.'] }
  },
  expectativas: {
    b2: { resumo: 'É normal aos 6 a 9 meses: estranhar desconhecidos, chorar quando você sai, jogar coisas no chão sem parar, levar tudo à boca, sentar e começar a engatinhar.', praticas: ['Jogar no chão é experimento, não provocação.'], evitar: ['Não espere ainda: que divida brinquedos, que obedeça a regras ou que fique quieto.'] },
    b3: { resumo: 'É normal aos 9 a 12 meses: ficar de pé, andar de lado nos móveis, apontar, primeiras palavras, entender o "não" e ignorá-lo, acordar à noite.', praticas: ['Repita o mesmo limite com calma: é assim que ele aprende.'], evitar: ['Não espere ainda: que entenda o perigo ou que pare com um "não" dito uma vez.'] },
    t1: { resumo: 'É normal aos 12 a 15 meses: dar os primeiros passos (entre 9 e 17 meses), dizer 1 a 3 palavras, imitar, mudar de interesse em minutos, morder ou bater quando se frustra.', praticas: ['Cada criança anda e fala no próprio tempo; observe os marcos e converse com o pediatra em caso de dúvida.'], evitar: ['Não espere ainda: dividir de boa vontade, esperar, falar frases.'] },
    t1b: { resumo: 'É normal aos 15 a 18 meses: andar com firmeza, cair bastante, dizer o "não!" o tempo todo, apontar para tudo, birras curtas, tirar a roupa e mexer em tudo.', praticas: ['Ele não "faz pirraça": está testando o mundo e a você.', 'Se aos 18 meses ainda não diz palavras ou não aponta, converse com o pediatra.'], evitar: ['Não espere ainda: controle do xixi e do cocô, ficar sentado quieto, esperar com paciência.'] },
    t1c: { resumo: 'É normal aos 18 a 24 meses: explosão de palavras (cerca de 50 aos 2 anos), juntar duas palavras, correr, chutar, brincar ao lado de outras crianças em vez de com elas, o "meu!", birras intensas.', praticas: ['Brincar ao lado é a forma de socializar nesta idade.'], evitar: ['Não espere ainda: dividir os brinquedos, pedir desculpa sincera, fazer o desfralde completo.'] },
    t2: { resumo: 'É normal aos 2 anos a 2 anos e meio: frases de 2 a 3 palavras, faz de conta, rituais rígidos ("tem que ser o copo azul"), medos novos e testes de limite.', praticas: ['Firmeza tranquila funciona. Espere repetir o mesmo limite muitas vezes.'], evitar: ['Não espere ainda: controlar impulsos, entender o ponto de vista do outro.'] },
    t2b: { resumo: 'É normal aos 2 anos e meio a 3 anos: conversar, perguntar "por quê?", disputar brinquedos, ter medo do escuro, regressões quando nasce um irmão.', praticas: ['Responda com simplicidade e seja a calma que ela ainda não tem.'], evitar: ['Não espere ainda: esperar muito tempo, acalmar-se sozinha sempre, pedir desculpa por conta própria.'] }
  },
  rotina: {
    b2: { resumo: 'Rotina com 2 a 3 sonecas, mamadas, papinhas e brincadeira no chão.', praticas: ['Exemplo: 7h acordar e mamar; 8h fruta; 9h30 soneca; 11h30 almoço; 13h soneca; 15h lanche; 17h passeio; 18h30 banho e mamada; 19h30 dormir.', 'Horários parecidos todos os dias, e o resto flexível.'], evitar: ['Rigidez: observe os sinais de sono e fome.'] },
    b3: { resumo: 'Rotina com duas sonecas, três refeições, dois lanches e muito chão para explorar.', praticas: ['Exemplo: 7h acordar; 8h café; 9h30 soneca; 11h30 almoço; 14h soneca; 16h lanche; 17h passeio; 18h30 jantar; 19h ritual e oração; 19h30 dormir.', 'Tempo diário no chão, engatinhando ou de pé com apoio, em ambiente seguro.'], evitar: ['Telas e andadores.'] },
    t1: { resumo: 'A ordem de fora ajuda a ordem de dentro. A criança de 12 a 15 meses adora rotinas e "cada coisa no seu lugar".', praticas: ['Exemplo: 7h acordar; 8h café; 9h30 soneca; 11h30 almoço; 14h soneca; 16h lanche e parque; 18h jantar; 19h banho e ritual; 19h30 dormir.', 'Uma prateleira baixa com poucos brinquedos, cada um com seu lugar.', 'Guarde com ele, cantando, antes de passar para a próxima atividade.'], evitar: ['Fazer sozinho o que ele pode fazer junto.'] },
    t1b: { resumo: 'Entre 15 e 18 meses a rotina muda: a passagem para uma soneca só pede que os horários sejam refeitos com calma.', praticas: ['Exemplo com uma soneca: 7h acordar; 8h café; 10h lanche e parque; 12h almoço; 12h30 soneca; 15h lanche; 18h jantar; 19h ritual; 19h30 dormir.', 'Guarde os brinquedos junto com ele antes do almoço e do jantar.', 'Mantenha um passeio ao ar livre todos os dias.'], evitar: ['Mudar a rotina sem avisar.'] },
    t1c: { resumo: 'De 18 a 24 meses a criança já entende o que vem depois de quê. Rotina visual e pequenos encargos ajudam.', praticas: ['Fotos ou desenhos simples do dia: café, parque, almoço, soneca, banho, dormir.', 'Encargos: guardar sapatos, levar a fralda ao lixo, pôr o guardanapo na mesa.', 'Avise antes de cada transição, com uma música.'], evitar: ['Mudar a rotina sem avisar.', 'Dar muitas ordens de uma vez.'] },
    t2: { resumo: 'De 2 anos a 2 anos e meio: rotina visual, encargos e avisos antes de cada transição.', praticas: ['Quadro com desenhos da rotina do dia.', 'Encargos: guardar sapatos, levar a roupa ao cesto, pôr o guardanapo na mesa.', 'Avise antes de cada transição.'], evitar: ['Mudar a rotina sem avisar.'] },
    t2b: { resumo: 'De 2 anos e meio a 3 anos: a criança já ajuda e gosta de ser "ajudante". Aproveite para dar pequenos encargos fixos.', praticas: ['Quadro de rotina com a criança escolhendo um passo.', 'Um encargo fixo diário, cumprido junto no início.', 'Tempo de brincar livre, sem tela, todos os dias.'], evitar: ['Agenda lotada.'] }
  },
  fe: {
    t1: { resumo: 'De 12 a 15 meses a criança aprende a fé com os sentidos: imagens, gestos e cantos.', praticas: ['Imagens sagradas e um crucifixo na altura dos olhos dela.', 'Faça o sinal da cruz guiando a mãozinha, com a mesma frase todas as vezes.', 'Ensine a mandar um beijo para Jesus e Maria.', 'Levem à Missa; se precisar, saiam um pouco e voltem com calma.'], evitar: ['Desistir da Missa porque "ela atrapalha".'] },
    t1b: { resumo: 'De 15 a 18 meses ela imita os gestos de oração e gosta de cantos e imagens.', praticas: ['Mãos juntas e sinal da cruz, junto com você, todas as noites.', 'Cante uma canção a Nossa Senhora ou ao Anjo da Guarda.', 'Mostre imagens e diga o nome: "Jesus", "Maria".', 'Reze em voz alta perto dela, uma vez por dia.'], evitar: ['Exigir silêncio ou imobilidade na Missa.'] },
    t1c: { resumo: 'De 18 a 24 meses surgem as primeiras orações curtas e o gosto por livrinhos de imagens.', praticas: ['Ensine "Jesus, eu te amo" e a Ave-Maria, aos pedaços.', 'Livros de imagens sobre o Menino Jesus, Maria e São José.', 'Presépio e coroa do Advento em casa, ao alcance dos olhos.', 'Fale de Deus com naturalidade: "obrigado, Jesus, pelo sol".'], evitar: ['Usar Deus como ameaça ("Papai do Céu castiga").'] }
  }
};
for (const m of MODULOS) if (AFINADO[m.id]) Object.assign(m.conteudo, AFINADO[m.id]);

/* ---------------- Sono: métodos de independência e indicação ---------------- */
const SONO_METODOS = {
  ritmo: { nome: 'Rotina e ritmo, sem treino', curto: 'Sem choro programado', idade: [0, 99], duracao: 'contínuo', choro: 'nenhum',
    resumo: 'Em vez de ensinar a dormir sozinho agora, vocês organizam o dia: horários, luz, ritual e ambiente. É o caminho certo nos primeiros meses e uma boa base para qualquer outro método.',
    paraQuem: 'Bebês de até 4 meses, famílias que preferem não fazer nenhum treino, ou quando há saúde ou mudança grande acontecendo.',
    passos: [
      { t: 'Semana 1: o ritmo do dia', a: ['Começar o dia sempre com luz natural e conversa', 'Observar os sinais de sono e deitar na janela certa, antes do cansaço demais', 'À noite, luz baixa, voz baixa e pouca estimulação'] },
      { t: 'Semana 2: o ritual', a: ['Ritual curto e igual todas as noites: banho, pijama, colo, canção e oração', 'Diferenciar sonecas (claro, barulho normal) da noite (escuro e silêncio)', 'Anotar no Compasso como foi cada noite'] },
      { t: 'Depois: consolidar', a: ['Manter o mesmo horário de deitar, com margem de 30 minutos', 'Quando aceitar bem, deitar sonolento, mas ainda acordado', 'Rever a janela acordado a cada mês, porque ela muda'] }],
    ajustar: 'Sem pressa. Quando a criança tiver mais de 4 a 6 meses e vocês quiserem mais autonomia à noite, refaça o questionário.',
    evitar: ['Cobrar que durma a noite toda cedo demais: até os 6 meses muitos bebês ainda mamam à noite.', 'Mudar o ritual toda semana.'] },
  retirada: { nome: 'Retirada gradual do apoio', curto: 'Pouco ou nenhum choro', idade: [4, 99], duracao: '2 a 3 semanas', choro: 'pouco',
    resumo: 'Quem hoje dorme no colo, mamando ou embalado muda aos poucos: menos movimento, menos tempo e cada vez mais perto da cama, até adormecer com tranquilidade.',
    paraQuem: 'Quem prefere quase nenhum choro, bebês que mamam ou dormem no colo, e quem divide o quarto com a criança.',
    passos: [
      { t: 'Semana 1: menos movimento', a: ['Ritual igual e último passo (colo ou mamada) com a criança ainda acordada', 'Reduzir o balanço ou a mamada e parar quando a criança ficar sonolenta', 'Deitar a criança sonolenta e ficar com a mão no corpo até relaxar'] },
      { t: 'Semana 2: mais perto da cama', a: ['Fazer o último momento já no quarto, perto da cama', 'Tirar a mão aos poucos: primeiro um toque leve, depois só a voz', 'Cantar a mesma canção e sair quando a criança estiver sonolenta'] },
      { t: 'Semana 3: dormir sem apoio', a: ['Deitar a criança sonolenta, dar boa-noite com canção curta e sair', 'Se a criança chorar, voltar em poucos minutos, consolar com a voz e sair de novo', 'Manter o ritual igual mesmo nos dias ruins'] }],
    ajustar: 'Se na terceira semana ainda precisar de colo toda noite, repita a semana 2 por mais uma semana. Pequenos passos contam.',
    evitar: ['Pular etapas porque um dia foi bom.', 'Deixar adormecer no colo "só hoje" nas primeiras noites: confunde.'] },
  pegar: { nome: 'Pegar e largar', curto: 'Presença, para bebês', idade: [4, 10], duracao: '1 a 2 semanas', choro: 'pouco',
    resumo: 'Deita-se o bebê sonolento. Se chorar, pega-se no colo até acalmar e coloca-se de volta assim que o choro parar, ainda acordado. O bebê aprende que os pais estão ali e que a cama é segura.',
    paraQuem: 'Bebês de 4 a 10 meses, pais que querem ficar por perto o tempo todo.',
    passos: [
      { t: 'Primeiras noites', a: ['Ritual calmo e deitar sonolento na cama', 'Se chorar, pegar no colo até acalmar e colocar de volta assim que parar, ainda acordado', 'Repetir quantas vezes precisar, com calma e sem conversa'] },
      { t: 'Semana 2', a: ['Esperar 1 a 2 minutos antes de pegar, para ver se acalma sozinho', 'Pegar só quando o choro aumentar', 'Não deixar a criança adormecer no colo'] },
      { t: 'Depois', a: ['Pegar cada vez menos: tocar e falar baixinho já pode bastar', 'Manter o horário e o ritual', 'Anotar a noite no Compasso'] }],
    ajustar: 'Em alguns bebês o colo agita mais do que acalma. Se acontecer por 3 noites, troque pela retirada gradual.',
    evitar: ['Brincar ou conversar quando o bebê é colocado de volta.', 'Usar em criança maior de 10 meses: costuma estimular demais.'] },
  cadeira: { nome: 'Cadeirinha: presença que se afasta', curto: 'Presença, pouco choro', idade: [6, 99], duracao: '2 a 3 semanas', choro: 'pouco',
    resumo: 'Um dos pais fica na cadeira ao lado da cama até a criança adormecer e, a cada poucas noites, afasta a cadeira um pouco, até sair do quarto. A criança dorme na própria cama, com alguém por perto.',
    paraQuem: 'Quem quer permanecer presente, crianças sensíveis ou com medo, quem divide o quarto.',
    passos: [
      { t: 'Semana 1: ao lado da cama', a: ['Ritual, deitar a criança acordada e sentar na cadeira ao lado da cama, em silêncio', 'Tocar só se precisar, e parar de tocar logo que acalmar', 'Sair do quarto só depois que a criança dormir'] },
      { t: 'Semana 2: no meio do quarto', a: ['Mover a cadeira para o meio do quarto, sem tocar', 'Falar pouco e baixo: "estou aqui, é hora de dormir"', 'Se a criança levantar, levar de volta sem conversa'] },
      { t: 'Semana 3: na porta e depois fora', a: ['Cadeira na porta e, depois de 3 noites, fora do quarto', 'Voltar rapidamente se chamar, e sair de novo', 'Celebrar de manhã a conquista de dormir sem ajuda'] }],
    ajustar: 'Se a criança sofrer a cada passo, demore mais em cada posição. O ritmo é da criança.',
    evitar: ['Conversar, olhar nos olhos ou brincar na cadeira.', 'Voltar à cadeira perto da cama depois de ter avançado, sem motivo.'] },
  intervalos: { nome: 'Intervalos progressivos', curto: 'Mais rápido, com choro', idade: [6, 30], duracao: '3 a 14 noites', choro: 'medio',
    resumo: 'Deita-se a criança acordada, dá-se boa-noite e sai. Se chorar, volta-se em intervalos crescentes (3, 5, 10 minutos) só para acalmar com a voz e um toque breve, sem pegar no colo.',
    paraQuem: 'Quem aceita algum choro em troca de resolver em poucos dias, crianças acima de 6 meses, quarto próprio.',
    passos: [
      { t: 'Semana 1: intervalos curtos', a: ['Ritual calmo, deitar a criança sonolenta e dar boa-noite', 'Se a criança chorar, esperar 3 min, voltar, acalmar por 1 a 2 min sem pegar no colo e sair; depois 5 min, depois 10 min', 'Repetir o mesmo plano em cada despertar da noite'] },
      { t: 'Semana 2: aumentar', a: ['Começar a noite com 5 min e subir para 10 e 12', 'Combinar entre os dois quem faz a ida e manter o mesmo plano toda noite', 'Anotar as noites no Compasso'] },
      { t: 'Depois: manter', a: ['Quando os choros forem curtos, manter só a rotina', 'Voltar ao plano por 2 ou 3 noites se aparecer uma recaída (doença, viagem)', 'Celebrar com a criança de manhã'] }],
    ajustar: 'Se depois de 7 noites não melhorar, pare e converse com o pediatra: pode haver algo físico. Troque por um método mais suave.',
    evitar: ['Iniciar na doença, na dentição forte, em viagem ou mudança.', 'Dois adultos com regras diferentes: a criança aprende a esperar o mais cedo.', 'Continuar se o choro virar vômito ou pânico: procure o pediatra.'] },
  hora: { nome: 'Adiar a hora de deitar', curto: 'Sem choro, para quem demora', idade: [12, 99], duracao: '2 a 3 semanas', choro: 'nenhum',
    resumo: 'Se a criança demora para adormecer e protesta na hora de deitar, é possível que ainda não esteja com sono. Deita-se mais tarde, quando o sono chega, e antecipa-se aos poucos.',
    paraQuem: 'Crianças a partir de 1 ano que levam mais de 30 minutos para dormir ou brigam na hora de deitar.',
    passos: [
      { t: 'Semana 1: no horário em que a criança dorme', a: ['Por 3 noites, deitar na hora em que a criança realmente adormece hoje, com ritual calmo', 'Acordar sempre no mesmo horário e cortar sonecas muito tardias', 'Ritual de 20 minutos, sem telas'] },
      { t: 'Semana 2: antecipar', a: ['Antecipar 15 minutos a cada 2 ou 3 noites, quando a criança dormir em menos de 20 minutos', 'Manter a manhã igual todos os dias', 'Celebrar de manhã as noites tranquilas'] },
      { t: 'Semana 3: o horário certo', a: ['Parar de antecipar quando chegar ao horário ideal para a idade', 'Manter o mesmo horário também no fim de semana', 'Rever a soneca da tarde'] }],
    ajustar: 'Se as noites piorarem, volte um passo, ao último horário que funcionou.',
    evitar: ['Deitar cedo "para compensar" e ficar brigando na cama.', 'Telas na hora anterior ao ritual.'] },
  volta: { nome: 'Voltar para a cama sem drama', curto: 'Para quem sai da cama', idade: [24, 99], duracao: '2 a 3 semanas', choro: 'nenhum',
    resumo: 'Para a criança que já sai da cama: acordo feito de dia, volta calma e sempre igual, e reconhecimento de manhã.',
    paraQuem: 'Crianças de 2 anos ou mais que levantam, vão ao quarto dos pais ou pedem "mais uma coisa".',
    passos: [
      { t: 'Semana 1: o combinado', a: ['Combinar durante o dia, com figuras, que à noite a criança fica na cama e tem um só "último pedido"', 'Se a criança levantar, levar de volta em silêncio, com calma, quantas vezes precisar', 'De manhã, reconhecer em uma frase quando ficar na cama'] },
      { t: 'Semana 2: menos voltas', a: ['Levar de volta uma vez e depois só repetir a frase combinada', 'Luz de presença e um objeto de apego', 'Quadro de estrelas pelas noites na cama'] },
      { t: 'Semana 3: manter', a: ['Manter o ritual e o combinado, sem negociar', 'Rever o quadro e celebrar', 'Cuidar da soneca e do horário de deitar'] }],
    ajustar: 'Se a criança voltar com medo de verdade, acolha: sente um pouco e depois combine de novo. Medo não é manha.',
    evitar: ['Conversar ou brigar durante as voltas.', 'Ceder no meio da noite e voltar a firmeza no dia seguinte.'] }
};
/* ---------------- Projeto educativo: virtudes escolhidas pela família ---------------- */
const VIRTUDES_FAMILIA = [
  ['fe', 'Fé', { peq: ['Fazer o sinal da cruz junto, ao acordar e ao dormir', 'Mostrar uma imagem de Jesus ou de Nossa Senhora e dizer o nome com carinho'], gde: ['Rezar juntos uma oração curta ao deitar', 'Contar uma passagem do Evangelho em poucas frases'] }],
  ['alegria', 'Alegria', { peq: ['Cantar uma canção na troca de fralda ou no banho', 'Sorrir e olhar nos olhos na primeira hora do dia'], gde: ['Fazer uma brincadeira de risos no dia, sem tela', 'Agradecer em voz alta por três coisas boas do dia'] }],
  ['obediencia', 'Obediência', { peq: ['Uma instrução simples por vez, com gesto e palavra', 'Comemorar quando atender'], gde: ['Dar ordens curtas, olhando nos olhos, e acompanhar até cumprir', 'Reconhecer em uma frase quando obedecer'] }],
  ['generosidade', 'Generosidade', { peq: ['Oferecer e receber um brinquedo em um jogo de troca', 'Dar um abraço em quem chega ou em quem sai'], gde: ['Escolher junto um brinquedo para doar', 'Ajudar alguém da casa em uma tarefa'] }],
  ['ordem', 'Ordem', { peq: ['Guardar um brinquedo na caixa junto, cantando', 'Ter um lugar fixo para sapatos e casaco'], gde: ['Guardar os brinquedos antes do banho', 'Preparar a roupa do dia seguinte'] }],
  ['gratidao', 'Gratidão', { peq: ['Dizer "obrigado" em casa, de todos para todos', 'Agradecer a Deus pela comida antes de comer'], gde: ['Cada um diz uma coisa pela qual agradece, no jantar', 'Fazer um desenho ou bilhete de obrigado'] }],
  ['sinceridade', 'Sinceridade', { peq: ['Contar as coisas como são, em frases simples, sem enganar', 'Reconhecer a verdade quando a criança aponta algo'], gde: ['Agradecer quando contar a verdade, mesmo sendo um erro', 'Perguntar "o que aconteceu?" com calma antes de corrigir'] }],
  ['paciencia', 'Paciência', { peq: ['Respirar fundo antes de responder ao choro', 'Esperar a vez com um objeto na mão, por poucos segundos'], gde: ['Jogo de esperar a vez em uma brincadeira', 'Nomear o sentimento e esperar acalmar antes de conversar'] }],
  ['coragem', 'Coragem', { peq: ['Estimular uma pequena exploração segura, com você perto', 'Celebrar a tentativa, não só o resultado'], gde: ['Enfrentar um pequeno medo com você ao lado, passo a passo', 'Contar uma história de santo corajoso'] }],
  ['humildade', 'Humildade', { peq: ['Pedir desculpas à criança quando errar', 'Elogiar o esforço mais do que o talento'], gde: ['Reconhecer em voz alta um erro seu e consertar', 'Ensinar a pedir ajuda e a agradecer'] }],
  ['diligencia', 'Diligência', { peq: ['Pequena tarefa diária feita junto, com começo e fim', 'Terminar a brincadeira antes de passar para outra'], gde: ['Um encargo fixo pela manhã, feito pela criança', 'Elogiar quando terminar o que começou'] }],
  ['respeito', 'Respeito', { peq: ['Falar baixo e com gentileza com todos, inclusive com a criança', 'Ensinar o toque gentil nos animais e nas pessoas'], gde: ['Ensinar "por favor" e "com licença" pelo exemplo', 'Corrigir com calma e sem humilhar'] }],
  ['perseveranca', 'Perseverança', { peq: ['Repetir uma pequena habilidade por alguns dias, sem pressa', 'Comemorar cada tentativa'], gde: ['Escolher uma pequena meta da semana e marcar no calendário', 'Não resolver pela criança uma tarefa que ela já consegue fazer'] }],
  ['pureza', 'Pureza e pudor', { peq: ['Ensinar os nomes corretos do corpo, com naturalidade', 'Cuidar do banho com respeito e privacidade'], gde: ['Conversar sobre o corpo como dom de Deus', 'Combinar regras simples de privacidade e de telas'] }]
];
const VIRT_ACOES = Object.fromEntries(VIRTUDES_FAMILIA.map(([id, nome, a]) => [id, { nome, ...a }]));
const AREAS_PROJETO = [
  ['fe', 'Fé em casa', 'Ex.: Terço em família aos domingos, Missa todo domingo, oração antes de dormir.'],
  ['escola', 'Escola e aprendizado', 'Ex.: Ler com a criança todo dia; escola que respeite a nossa fé; incentivar a curiosidade.'],
  ['telas', 'Telas e tecnologia', 'Ex.: Sem telas até os 2 anos; nada nas refeições; só em horário combinado.'],
  ['tempo', 'Tempo em família', 'Ex.: Jantar juntos; um passeio por semana; cada um tem 15 minutos só com o pai e a mãe.'],
  ['saude', 'Saúde e alimentação', 'Ex.: Comer o que a família come; pouco açúcar; sono em primeiro lugar.']
];

/* ---------------- Caminho: pilares e projetos ---------------- */
DESAFIOS.push(
  { id: 'desfralde', nome: 'Desfralde', modulo: 'rotina', acoes: {
    peq: ['Observar os sinais de prontidão: fica seco por 2 horas, avisa ou imita, anda e senta sozinho', 'Apresentar o troninho sem pressão: só sentar vestido e conhecer', 'Falar do xixi e do cocô com naturalidade nas trocas de fralda'],
    gde: ['Sentar no troninho em horários fixos, ao acordar e depois das refeições, por poucos minutos', 'Usar roupas fáceis de tirar e elogiar a tentativa, não só o acerto', 'Reagir aos escapes com calma: "Tudo bem, da próxima vez"', 'Combinar os mesmos passos com a escola ou os avós'] } },
  { id: 'introducao', nome: 'Introdução alimentar', modulo: 'alimentacao', acoes: {
    peq: ['Oferecer um alimento novo por vez, em pequena quantidade, a cada poucos dias', 'Sentar o bebê à mesa com a família, bem apoiado, nas refeições', 'Observar os sinais de fome e de saciedade e respeitar quando virar o rosto'],
    gde: ['Montar o prato com cores variadas, sem forçar', 'Comer junto, sem telas', 'Oferecer de novo o alimento recusado em outro dia, sem insistir'] } },
  { id: 'fala', nome: 'Fala e comunicação', modulo: 'expectativas', acoes: {
    peq: ['Conversar com o bebê no banho, na troca e na refeição, nomeando o que acontece', 'Mostrar um livro de figuras todos os dias, por alguns minutos', 'Responder aos sons e gestos como numa conversa: espere e olhe'],
    gde: ['Ler um livro por dia e deixar a criança apontar e nomear', 'Dar uma palavra a mais: se ela diz "água", responda "quer água?"', 'Cantar canções com gestos e repetições', 'Reduzir as telas para sobrar mais conversa'] } },
  { id: 'tempo', nome: 'Tempo de qualidade e vínculo', modulo: 'pais', acoes: {
    peq: ['Reservar 10 minutos por dia só com a criança, no chão, sem celular', 'Olhar nos olhos e sorrir nas trocas e nas mamadas', 'Dizer em voz alta "eu gosto de estar com você"'],
    gde: ['15 minutos por dia em que a criança escolhe a brincadeira', 'Um ritual de afeto diário: abraço apertado na despedida e ao deitar', 'Ouvir a criança contar uma coisa do dia, sem corrigir'] } }
);
const PILARES = [
  { id: 'fe', nome: 'Fé', papel: 'Raízes', e: '🌱', desc: 'Tudo nasce e se sustenta aqui: a criança conhece o amor de Deus pelo exemplo e pela oração da família.' },
  { id: 'vinculo', nome: 'Vínculo', papel: 'Tronco', e: '🤝', desc: 'O amor seguro entre pais e filho, e entre os pais, sustenta tudo o que cresce.' },
  { id: 'corpo', nome: 'Corpo e ritmo', papel: 'Galho', e: '🌙', desc: 'Sono, alimentação e rotina: os primeiros hábitos e a base da ordem e da temperança.' },
  { id: 'carater', nome: 'Caráter', papel: 'Galho', e: '🌟', desc: 'Emoções, limites e vontade: o caráter se forma com hábitos repetidos e muito amor.' }
];
DESAFIOS.push(
  { id: 'brincar', nome: 'Brincar e aprender', modulo: 'pais', acoes: {
    peq: ['Deitar no chão com o bebê e imitar os sons e gestos dele', 'Oferecer objetos seguros de texturas diferentes e deixar explorar', 'Brincar de esconde-esconde com o rosto, sem pressa'],
    gde: ['Deixar a criança escolher a brincadeira e seguir o ritmo dela por 15 minutos', 'Oferecer poucos brinquedos simples: blocos, panelas, bola, livros', 'Brincar ao ar livre todo dia que der, na terra, na água e na grama', 'Aceitar o tédio por alguns minutos: dele nasce a criatividade'] } },
  { id: 'escola', nome: 'Escola e aprendizado', modulo: 'expectativas', acoes: {
    peq: ['Pensar desde já nos valores que a escola precisa respeitar', 'Visitar escolas ou espaços de acolhida sem pressa, conversando com o casal'],
    gde: ['Conhecer a escola com a criança antes do primeiro dia', 'Ler um livro sobre a escola e falar de como será o dia', 'Fazer uma despedida curta e sempre igual', 'Conversar toda tarde: "do que você mais gostou hoje?"', 'Combinar com a escola os pontos de fé, rotina e limites'] } }
);
const PROJETOS = [
  { id: 'sono', pilar: 'corpo', nome: 'Independência do sono', curto: 'Sono', e: '🌙', virtude: 'Ordem e confiança', idade: [0, 48], especial: 'sono', desc: 'Escolher o método de sono que combina com a família e chegar à data de início com a base pronta.' },
  { id: 'introducao', pilar: 'corpo', nome: 'Introdução alimentar', curto: 'Introdução', e: '🥣', virtude: 'Temperança', idade: [4, 12], desafio: 'introducao', desc: 'Os primeiros alimentos, com calma, à mesa da família.' },
  { id: 'alimentacao', pilar: 'corpo', nome: 'Alimentação e a mesa', curto: 'Alimentação', e: '🍽️', virtude: 'Temperança', idade: [12, 72], desafio: 'alimentacao', desc: 'Comer bem, sem brigas: a mesa como lugar de encontro e de ordem.' },
  { id: 'desfralde', pilar: 'corpo', nome: 'Desfralde', curto: 'Desfralde', e: '🚽', virtude: 'Ordem e autonomia', idade: [18, 42], desafio: 'desfralde', desc: 'Deixar a fralda no tempo da criança, com paciência e rotina.' },
  { id: 'rotina', pilar: 'corpo', nome: 'Rotina e ordem', curto: 'Rotina', e: '🗓️', virtude: 'Ordem', idade: [6, 72], desafio: 'rotina', desc: 'Um dia previsível dá segurança e é a primeira escola de virtudes.' },
  { id: 'telas', pilar: 'corpo', nome: 'Telas e limites', curto: 'Telas', e: '📵', virtude: 'Temperança', idade: [18, 72], desafio: 'telas', desc: 'Ordenar o uso das telas para sobrar tempo de brincar e conversar.' },
  { id: 'birras', pilar: 'carater', nome: 'Birras e emoções', curto: 'Birras', e: '🌧️', virtude: 'Autodomínio', idade: [12, 60], desafio: 'birras', desc: 'Acolher o sentimento e educar o comportamento, com firmeza e carinho.' },
  { id: 'obediencia', pilar: 'carater', nome: 'Limites e obediência', curto: 'Obediência', e: '🧭', virtude: 'Obediência', idade: [15, 72], desafio: 'obediencia', desc: 'Obedecer como confiança: poucos limites claros, sempre os mesmos.' },
  { id: 'separacao', pilar: 'carater', nome: 'Separação e adaptação', curto: 'Separação', e: '👋', virtude: 'Confiança', idade: [8, 36], desafio: 'separacao', desc: 'Despedidas tranquilas na escola, com a babá ou com os avós.' },
  { id: 'ciumes', pilar: 'carater', nome: 'Irmãos e ciúmes', curto: 'Irmãos', e: '👫', virtude: 'Generosidade', idade: [0, 72], desafio: 'ciumes', soSeEscolhido: true, desc: 'A chegada de um irmão e o lugar de cada um na família.' },
  { id: 'brincar', pilar: 'vinculo', nome: 'Brincar e aprender', curto: 'Brincar', e: '🧸', virtude: 'Alegria e simplicidade', idade: [3, 72], desafio: 'brincar', desc: 'Brincar livre e junto: é assim que a criança aprende, se move e se une aos pais.' },
  { id: 'escola', pilar: 'carater', nome: 'Escola e aprendizado', curto: 'Escola', e: '🎒', virtude: 'Diligência', idade: [24, 72], desafio: 'escola', soSeEscolhido: true, desc: 'Escolher e acompanhar a escola em sintonia com a fé e o ritmo da criança.' },
  { id: 'missainf', pilar: 'fe', nome: 'Levar à Missa de domingo', curto: 'Missa', e: '⛪', virtude: 'Piedade', idade: [0, 83], link: '#missa', habito: true, desc: 'Levar a criança à Missa com a família: o hábito nasce antes da obrigação.' },
  { id: 'missa', pilar: 'fe', nome: 'Missa de domingo e festas', curto: 'Missa', e: '⛪', virtude: 'Piedade', idade: [84, 999], link: '#missa', habito: true, desc: 'Preceito dos 7 anos em diante: a Missa aos domingos e nas festas de guarda.' },
  { id: 'fala', pilar: 'vinculo', nome: 'Fala e comunicação', curto: 'Fala', e: '💬', virtude: 'Abertura aos outros', idade: [6, 48], desafio: 'fala', desc: 'Conversar, ler e cantar: a linguagem nasce do vínculo.' },
  { id: 'tempo', pilar: 'vinculo', nome: 'Tempo de qualidade', curto: 'Tempo juntos', e: '💛', virtude: 'Amor e presença', idade: [0, 72], desafio: 'tempo', desc: 'Momentos diários só com a criança, sem pressa e sem tela.' },
  { id: 'paciencia', pilar: 'vinculo', nome: 'Minha paciência', curto: 'Paciência', e: '🕊️', virtude: 'Mansidão', idade: [0, 999], desafio: 'paciencia', desc: 'Educar-se para educar: o autodomínio dos pais.' },
  { id: 'equipe', pilar: 'vinculo', nome: 'Educar em equipe', curto: 'Em equipe', e: '👫', virtude: 'Unidade', idade: [0, 999], link: '#equipe', habito: true, desc: 'Pai e mãe educando juntos: quem faz o quê, combinados e cuidados.' },
  { id: 'fe', pilar: 'fe', nome: 'Oração em família', curto: 'Oração', e: '🙏', virtude: 'Piedade', idade: [0, 999], desafio: 'fe', desc: 'Um momento fixo e curto de oração todos os dias.' },
  { id: 'evangelho', pilar: 'fe', nome: 'Evangelho do dia', curto: 'Evangelho', e: '📜', virtude: 'Fé', idade: [0, 999], link: '#inicio', habito: true, desc: 'Ler ou ouvir o Evangelho do dia e tirar uma virtude para viver.' },
  { id: 'fefam', pilar: 'fe', nome: 'Projeto de fé da família', curto: 'Fé da família', e: '⛪', virtude: 'Fé', idade: [0, 999], link: '#projeto', habito: true, desc: 'Missa, sacramentos e devoções que a família escolhe viver.' }
];

const FRUTOS = { sono: 'Dorme sozinho', introducao: 'Come com a família', alimentacao: 'Come bem à mesa', desfralde: 'Sem fraldas', rotina: 'Dia organizado', telas: 'Telas com limite', birras: 'Acalma-se com ajuda', obediencia: 'Obedece com confiança', separacao: 'Despede-se em paz', ciumes: 'Acolhe o irmão', fala: 'Conversa com alegria', brincar: 'Brinca com alegria', escola: 'Vai à escola em paz', tempo: 'Vínculo firme', paciencia: 'Casa mais mansa' };
PROJETOS.forEach(p => { p.fruto = FRUTOS[p.id] || p.nome; });
