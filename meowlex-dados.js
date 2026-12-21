// =====================================================================
// MAPA VIVO DA MEOWLEX: textos editáveis
//
// RASCUNHO: os textos abaixo foram escritos como ponto de partida.
// Revise e troque à vontade. Os nomes dos biomas, as cores e as
// Cartas Ativas vêm de lore-dados.js (o mesmo arquivo do mapa da Lore).
//
// REGRAS PARA NÃO QUEBRAR O MAPA
//   - Todo texto fica entre aspas duplas; dentro dele, use aspas simples.
//   - Cada linha termina com vírgula, e nenhum texto pode quebrar de linha.
//   - Códigos dos biomas: amazonia, cerrado, caatinga, mata-atlantica,
//     pantanal, pampa.
// =====================================================================


// ---------------------------------------------------------------------
// 1. ROTAS DOS VIAJANTES
// Linhas tracejadas que ligam um bioma ao vizinho. O texto aparece
// quando o visitante segue a rota (vale para os dois sentidos).
// ---------------------------------------------------------------------
const ROTAS = [
  {
    de: "amazonia", para: "cerrado",
    nome: "Trilha dos Rios Descendentes",
    texto: "Os rios largos vão afinando entre as pedras. A sombra das copas se abre, e o chão vermelho do Cerrado aparece entre as raízes.",
  },
  {
    de: "cerrado", para: "pantanal",
    nome: "Rota das Águas do Pantanal",
    texto: "Da beira da chapada, o horizonte brilha. Não é miragem: é o Pantanal, onde a trilha vira rio na metade do ano.",
  },
  {
    de: "cerrado", para: "caatinga",
    nome: "Estrada da Poeira Dourada",
    texto: "As árvores tortas ficam mais espaçadas, o capim seca e o sol aperta. Quem chega à Caatinga aprende a guardar água e fôlego.",
  },
  {
    de: "mata-atlantica", para: "cerrado",
    nome: "Passagem da Serra",
    texto: "Ao atravessar a serra, o ar úmido dá lugar à poeira dourada, e o canto das goteiras some atrás dos paredões de pedra.",
  },
  {
    de: "caatinga", para: "mata-atlantica",
    nome: "Caminho do Agreste",
    texto: "Entre o sertão e o litoral, o vento muda de cheiro. Primeiro a terra quente, depois o verde, e por fim o rumor das ruínas escondidas na mata.",
  },
  {
    de: "mata-atlantica", para: "pampa",
    nome: "Trilha da Mata Atlântica",
    texto: "A floresta se abre em campos sem fim. O som das goteiras dá lugar ao galope e ao vento que corre solto pelos Pampas.",
  },
];


// ---------------------------------------------------------------------
// 2. TRECHOS PERDIDOS
// Pedaços do Livro de 30 Aventuras e minicontos de 'Gatundos: A Lenda
// dos Miados', escondidos em cada bioma. Enquanto a lista estiver vazia,
// o painel mostra um aviso de que os trechos ainda estão perdidos.
//
// Exemplo de como preencher:
//   amazonia: [
//     { origem: "Livro de 30 Aventuras", titulo: "A Árvore que Sussurra", texto: "Seu texto aqui." },
//   ],
// ---------------------------------------------------------------------
const TRECHOS = {
  amazonia: [],
  cerrado: [],
  caatinga: [],
  "mata-atlantica": [],
  pantanal: [],
  pampa: [],
};


// ---------------------------------------------------------------------
// 3. PÁGINAS EXTRAS DA MEOWLEX
// Além dos 6 biomas e das rotas, estas páginas se desbloqueiam quando o
// visitante clica no mar, na nau, na rosa dos ventos ou no portal de
// Campinas no mapa, ou quando
// termina o Desafio do Reino de Garras.
// ---------------------------------------------------------------------
const MEOWLEX_EXTRAS = [
  {
    id: "oceano",
    titulo: "Oceano Atlântico",
    texto: "O mar que abraça o Reino de Garras pelo leste. Os antigos juram que serpentes dormem sob as ondas e que só uma nau conhece a rota segura entre elas.",
    dica: "Clique no mar.",
  },
  {
    id: "nau",
    titulo: "A Nau dos Viajantes",
    texto: "Velas remendadas, casco marcado por garras e uma tripulação que jura nunca ter perdido um único gato no mar. Os cães a bordo discordam.",
    dica: "Encontre a nau no oceano.",
  },
  {
    id: "rosa-dos-ventos",
    titulo: "A Rosa dos Ventos",
    texto: "Presente dos primeiros cartógrafos de Gatundo. Dizem que ela não aponta para o norte, e sim para a próxima aventura.",
    dica: "Gire a rosa dos ventos.",
  },
  {
    // A bola azul sobre Campinas no mapa vivo.
    id: "portal-campinas",
    titulo: "Campinas",
    texto: "Um dos portais para Gatundo. É daqui que o Estúdio Gatundo abre caminho para o Reino de Garras.",
    dica: "Encontre a luz azul no mapa.",
  },
  {
    // Desbloqueada ao terminar o Desafio do Reino de Garras (quiz).
    // Com o quiz desligado, só aparece para quem já a desbloqueou.
    id: "desafio",
    quiz: true,
    titulo: "O Desafio das Garras",
    texto: "Dizem que nas tabernas do Reino ninguém senta à mesa sem antes provar que conhece as regras. Você provou. A partir de hoje, o Reino lembra do seu nome.",
    dica: "Complete o Desafio do Reino de Garras.",
  },
];


// ---------------------------------------------------------------------
// 4. SELOS
// Os ícones redondos abaixo do mapa vivo. Ao clicar, abre a explicação
// do selo, e cada selo lido desbloqueia uma página da Meowlex (conta como
// ponto de exploração).
//
// FILEIRAS: "fileira" diz em que linha o selo aparece (1 = topo,
// 2 = meio, 3 = base). Dentro da fileira, a ordem é a desta lista, e o
// do meio fica no centro. Selo sem "fileira" vai para a última linha.
//
// CÓDIGO DE CADA SELO (o nome antes dos dois-pontos):
//   - Selos de bioma usam o código do bioma: amazonia, cerrado, caatinga,
//     "mata-atlantica", pantanal, pampa. Pegam a cor do bioma no mapa.
//   - Selos especiais usam qualquer código SEM espaços e SEM acentos,
//     de preferência entre aspas: "mestre", "triade-metabolica".
//     Use "rotulo" para o texto pequeno abaixo do nome.
//
// IMAGENS: ficam em img/selos-bioma/, otimizadas (560 x 560, em .jpg).
// Nomes de arquivo sem espaços, sem acentos e em minúsculas.
// Se a imagem faltar, aparece um círculo com uma pata.
//
// Lembre: contar o mundo, sem revelar números de regra.
// ---------------------------------------------------------------------
const SELOS = {
  "veu-do-tear": {
    fileira: 1,
    nome: "Véu do Tear",
    rotulo: "A regra do universo",
    imagem: "img/selos-bioma/selo-veu-do-tear.jpg",
    // RASCUNHO: lema provisório. Troque à vontade.
    lema: "O destino também tem sua própria teia. Pode sentir a energia.",
    texto: "Você fecha os olhos, respira fundo e sente o Véu do Tear se mover entre duas camadas complementares de existência, mudando como os personagens/jogadores percebem e interagem com o Universo de Gatundo.",
  },
  "triade-metabolica": {
    fileira: 1,
    nome: "Tríade Metabólica",
    rotulo: "Reino de Garras",
    imagem: "img/selos-bioma/selo-triade-metabolica.jpg",
    lema: "Corpo, fôlego e cansaço andam juntos.",
    // RASCUNHO: texto provisório. Troque pelo texto da Tríade.
    texto: "Três forças sustentam todo sobrevivente do Reino: o corpo que resiste, o fôlego que segura o esforço e o cansaço que cobra cada passo. Quem aprende a equilibrar as três chega mais longe do que qualquer garra.",
  },
  "feiticaria-feral": {
    fileira: 1,
    nome: "Feitiçaria Feral",
    rotulo: "A magia do Reino",
    imagem: "img/selos-bioma/selo-feiticaria-feral.jpg",
    // RASCUNHO: lema provisório. Troque à vontade.
    lema: "A magia não se estuda. Se sente.",
    texto: "É o sistema de magia de Gatundo: Reino de Garras. Diferente de magias acadêmicas baseadas em grimórios, ela nasce da comunhão visceral com as forças primordiais da natureza, com os espíritos dos biomas.",
  },
  "mestre": {
    fileira: 2,
    nome: "Selo Mestre",
    rotulo: "Mestre do Reino de Garras",
    imagem: "img/selos-bioma/selo-mestre.jpg",
    lema: "Quem ouve o eco, muda o destino.",
    texto: "O selo dos selos regido pelo conselho do etemorã, guardado pelos escolários a todo custo, utilizado como icone do etemorã!",
  },
  amazonia: {
    fileira: 3,
    nome: "Selo da Floresta Ancestral",
    imagem: "img/selos-bioma/selo-amazonia.jpg",
    lema: "Quem escuta a floresta, volta para casa.",
    texto: "Concedido a quem atravessa a floresta mais antiga do reino sem se perder. Na Amazônia, as árvores escutam, os rios mudam de lugar e quem para para descansar descobre que os esporos não perdoam. Quem carrega este selo aprendeu a ouvir antes de andar.",
  },
  cerrado: {
    fileira: 3,
    nome: "Selo da Chapada",
    imagem: "img/selos-bioma/selo-cerrado.jpg",
    lema: "O fôlego é o mapa.",
    texto: "A marca dos andarilhos das serras. No Cerrado, cada subida cobra o seu preço e as noites sem lua engolem as trilhas. Quem carrega este selo sabe poupar o fôlego e enxergar no escuro quando a lua some.",
  },
  caatinga: {
    fileira: 3,
    nome: "Selo do Sol a Pino",
    imagem: "img/selos-bioma/selo-caatinga.jpg",
    lema: "Leve como o vento seco.",
    texto: "Dado a quem sobrevive ao sertão. Na Caatinga, o sol não tem pressa de ir embora, os galhos se retorcem atrás de sombra e até a armadura vira inimiga no Campo Queimado. Quem carrega este selo aprendeu a viajar leve.",
  },
  "mata-atlantica": {
    fileira: 3,
    nome: "Selo das Ruínas Verdes",
    imagem: "img/selos-bioma/selo-mata-atlantica.jpg",
    lema: "Toda ruína guarda uma página.",
    texto: "Os humanos deixaram cidades, e a mata as engoliu. Entre paredes cobertas de musgo, os clãs encontram abrigo, segredos e páginas esquecidas. Quem carrega este selo sabe onde se esconder quando começa a pingar das copas.",
  },
  pantanal: {
    fileira: 3,
    nome: "Selo das Águas que Vão e Voltam",
    imagem: "img/selos-bioma/selo-pantanal.jpg",
    lema: "Espere a água baixar.",
    texto: "No Pantanal, metade do ano é trilha e metade é rio. Quem nasce aqui aprende a esperar, a nadar em silêncio e a armar emboscadas que ninguém vê chegar. Este selo é dos pacientes.",
  },
  pampa: {
    fileira: 3,
    nome: "Selo do Vento Sem Dono",
    imagem: "img/selos-bioma/selo-pampa.jpg",
    lema: "Corra com o vento, não contra ele.",
    texto: "Nos Pampas não há onde se esconder: o campo é aberto até o horizonte e o vento corre mais rápido que qualquer clã. Quem carrega este selo tem a velocidade dos galopes e a coragem de ser visto de longe.",
  },
};
