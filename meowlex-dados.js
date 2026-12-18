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
// visitante clica no mar, na nau ou na rosa dos ventos do mapa.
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
];
