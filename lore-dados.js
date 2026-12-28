// =====================================================================
// DADOS DA PÁGINA LORE (lore.html)
//
// Este é o único arquivo que você precisa editar para mudar o que o mapa
// mostra. Abra no Bloco de Notas ou no VS Code, altere e salve.
// Depois, abra lore.html e aperte Ctrl+F5.
//
// REGRAS PARA NÃO QUEBRAR O MAPA
//   - Todo texto fica entre aspas duplas: "assim".
//   - Dentro do texto, não use aspas duplas. Use aspas simples: 'assim'.
//   - Listas ficam entre colchetes, com itens separados por vírgula:
//       clas: ["Miaulus", "Patas Negras"],
//   - Lista vazia é assim:  clas: [],
//   - Não apague as vírgulas do fim das linhas nem as chaves { }.
//   - Se o mapa sumir depois de uma edição, quase sempre é uma aspa
//     ou uma vírgula faltando na linha que você mexeu.
// =====================================================================


// ---------------------------------------------------------------------
// 1. ESTADOS: clãs e animais de cada região
//
// Para colocar um clã em um estado, escreva o nome dele dentro de "clas".
// Exemplo (Amazonas com dois clãs e três animais):
//
//   AM: {
//     nome: "Amazonas",
//     biomas: ["amazonia"],
//     clas: ["Miaulus", "Caramelos"],
//     animais: ["Onça-pintada", "Boto-cor-de-rosa", "Gato-maracajá"],
//     texto: "Rios do tamanho de mares e aldeias nas copas.",
//   },
//
// Use o nome do clã sempre do mesmo jeito em todos os estados: é por ele
// que o filtro "Onde vive cada clã" encontra os estados.
//
// "biomas" usa estes códigos: amazonia, cerrado, caatinga,
// mata-atlantica, pantanal, pampa. O primeiro da lista é o principal.
// "texto" é opcional: deixe "" para não mostrar nada.
// ---------------------------------------------------------------------
const ESTADOS = {
  AC: { nome: "Acre", biomas: ["amazonia"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "Cultores Silvarum"], animais: [], texto: "" },
  AL: { nome: "Alagoas", biomas: ["mata-atlantica", "caatinga"], clas: ["Miaulus", "Lagar&Tixa", "Escórnum", "Tabéérneiros"], animais: [], texto: "" },
  AP: { nome: "Amapá", biomas: ["amazonia"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "Cultores Silvarum"], animais: [], texto: "" },
  AM: { nome: "Amazonas", biomas: ["amazonia"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "Cultores Silvarum"], animais: [], texto: "" },
  BA: { nome: "Bahia", biomas: ["caatinga", "cerrado", "mata-atlantica"], clas: ["Miaulus", "Samuranhas", "Escolares Lagartildo", "Escórnum", "KikiWi", "Tabéérneiros", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  CE: { nome: "Ceará", biomas: ["caatinga"], clas: ["Miaulus", "Samuranhas", "Escolares Lagartildo", "Escórnum", "Tabéérneiros"], animais: [], texto: "" },
  DF: { nome: "Distrito Federal", biomas: ["cerrado"], clas: ["Cães Uivantes", "Clã de Milhares", "KikiWi", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  ES: { nome: "Espírito Santo", biomas: ["mata-atlantica"], clas: ["Miaulus", "Lagar&Tixa", "Tabéérneiros"], animais: [], texto: "" },
  GO: { nome: "Goiás", biomas: ["cerrado"], clas: ["Cães Uivantes", "Clã de Milhares", "KikiWi", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  MA: { nome: "Maranhão", biomas: ["cerrado", "amazonia", "caatinga"], clas: ["Cães Uivantes", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "Escórnum", "KikiWi", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  MT: { nome: "Mato Grosso", biomas: ["amazonia", "cerrado", "pantanal"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "KikiWi", "Clupim Ventre Dourado", "Cultores Silvarum", "Susu", "Banhado"], animais: [], texto: "" },
  MS: { nome: "Mato Grosso do Sul", biomas: ["cerrado", "pantanal", "mata-atlantica"], clas: ["Miaulus", "Cães Uivantes", "Clã de Milhares", "KikiWi", "Tabéérneiros", "Clupim Ventre Dourado", "Cultores Silvarum", "Susu", "Banhado"], animais: [], texto: "" },
  MG: { nome: "Minas Gerais", biomas: ["cerrado", "mata-atlantica", "caatinga"], clas: ["Miaulus", "Cães Uivantes", "Clã de Milhares", "Escórnum", "KikiWi", "Tabéérneiros", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  PA: { nome: "Pará", biomas: ["amazonia"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "Cultores Silvarum"], animais: [], texto: "" },
  PB: { nome: "Paraíba", biomas: ["caatinga", "mata-atlantica"], clas: ["Miaulus", "Samuranhas", "Escolares Lagartildo", "Escórnum", "Tabéérneiros"], animais: [], texto: "" },
  PR: { nome: "Paraná", biomas: ["mata-atlantica", "cerrado"], clas: ["Miaulus", "Lagar&Tixa", "KikiWi", "Tabéérneiros", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  PE: { nome: "Pernambuco", biomas: ["caatinga", "mata-atlantica"], clas: ["Miaulus", "Samuranhas", "Escolares Lagartildo", "Escórnum", "Tabéérneiros"], animais: [], texto: "" },
  PI: { nome: "Piauí", biomas: ["caatinga", "cerrado"], clas: ["Miaulus", "Samuranhas", "Escolares Lagartildo", "Escórnum", "KikiWi", "Tabéérneiros", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
  RJ: { nome: "Rio de Janeiro", biomas: ["mata-atlantica"], clas: ["Miaulus", "Lagar&Tixa", "Tabéérneiros"], animais: [], texto: "" },
  RN: { nome: "Rio Grande do Norte", biomas: ["caatinga", "mata-atlantica"], clas: ["Miaulus", "Samuranhas", "Escolares Lagartildo", "Escórnum", "Tabéérneiros"], animais: [], texto: "" },
  RS: { nome: "Rio Grande do Sul", biomas: ["pampa", "mata-atlantica"], clas: ["Miaulus", "Patas Negras", "Cães Uivantes", "Tabéérneiros", "Freire Força"], animais: [], texto: "" },
  RO: { nome: "Rondônia", biomas: ["amazonia", "cerrado"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "KikiWi", "Clupim Ventre Dourado", "Cultores Silvarum", "Susu"], animais: [], texto: "" },
  RR: { nome: "Roraima", biomas: ["amazonia"], clas: ["Miaulus", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "Cultores Silvarum"], animais: [], texto: "" },
  SC: { nome: "Santa Catarina", biomas: ["mata-atlantica"], clas: ["Miaulus", "Lagar&Tixa", "Tabéérneiros"], animais: [], texto: "" },
  SP: { nome: "São Paulo", biomas: ["mata-atlantica", "cerrado"], clas: ["Clãoramelo", "Patas Negras", "Miaulus", "Lagar&Tixa", "Tabéérneiros"], animais: [], texto: "" },
  SE: { nome: "Sergipe", biomas: ["mata-atlantica", "caatinga"], clas: ["Miaulus", "Lagar&Tixa", "Escórnum", "Tabéérneiros"], animais: [], texto: "" },
  TO: { nome: "Tocantins", biomas: ["cerrado", "amazonia"], clas: ["Cães Uivantes", "Clã de Milhares", "Samuranhas", "Lagar&Tixa", "Escolares Lagartildo", "KikiWi", "Clupim Ventre Dourado", "Susu"], animais: [], texto: "" },
};


// ---------------------------------------------------------------------
// 2. BIOMAS: textos que aparecem ao clicar em um bioma
//
// "cartas" é a lista de Cartas Ativas. Cada carta tem nome e, se quiser,
// um efeito entre parênteses. Para uma carta sem efeito, use efeito: "".
// "cor" é a cor do bioma no mapa (código hexadecimal).
// ---------------------------------------------------------------------
const BIOMAS = {
  amazonia: {
    nome: "Amazônia Primária",
    cor: "#3d7a45",
    texto: "A floresta mais antiga do reino. Rios do tamanho de mares, árvores que guardam segredos e esporos que não perdoam quem para para descansar.",
    cartas: [
      { nome: "Bosque Tóxico", efeito: "dano passivo por esporos" },
    ],
  },
  cerrado: {
    nome: "Cerrado Íngreme & Serras",
    cor: "#d9c27e",
    texto: "Chapadas, serras e noites sem lua. Quem atravessa o Cerrado aprende a poupar o fôlego e a enxergar no escuro.",
    cartas: [
      { nome: "Montanha Íngreme", efeito: "+ Fadiga" },
      { nome: "Escuridão Total", efeito: "" },
    ],
  },
  caatinga: {
    nome: "Caatinga Seca",
    cor: "#d9925a",
    texto: "Terra de sol a pino e galhos retorcidos. Aqui, até a armadura sente o calor.",
    cartas: [
      { nome: "Calor Extremo", efeito: "" },
      { nome: "Campo Queimado", efeito: "dano em armadura" },
    ],
  },
  "mata-atlantica": {
    nome: "Ruínas da Mata Atlântica",
    cor: "#73a457",
    texto: "Floresta úmida que esconde as ruínas de cidades antigas. Cuidado com o que pinga das copas.",
    cartas: [
      { nome: "Goteira Ácida", efeito: "" },
    ],
  },
  pantanal: {
    nome: "Pantanal Alagado",
    cor: "#5a9fb3",
    texto: "Metade do ano é chão, metade é rio. Terra de emboscadas silenciosas e trilhas que somem com a cheia.",
    cartas: [
      { nome: "Floresta Alagada", efeito: "" },
    ],
  },
  pampa: {
    nome: "Pampas do Sul",
    cor: "#bccf8c",
    texto: "Campos abertos até o horizonte, onde o vento corre mais rápido que qualquer clã.",
    cartas: [
      { nome: "Ventania Forte", efeito: "" },
      { nome: "Sol Escaldante", efeito: "" },
    ],
  },
};


// ---------------------------------------------------------------------
// 3. CIDADES MARCADAS NO MAPA
//
// Para marcar outra cidade, copie uma linha e troque o nome e as
// coordenadas. A longitude vem primeiro e as duas são negativas no Brasil
// (você acha as coordenadas pesquisando 'coordenadas de Recife', por exemplo).
//
// Se o nome de uma cidade ficar por cima de outro texto, mude o lado:
//   lado: "direita" (padrão), "esquerda", "acima" ou "abaixo".
// ---------------------------------------------------------------------
const CIDADES = [
  { nome: "Manaus", lon: -60.02, lat: -3.12 },
  { nome: "Belém", lon: -48.50, lat: -1.46 },
  { nome: "Brasília", lon: -47.93, lat: -15.78 },
  { nome: "Salvador", lon: -38.50, lat: -12.97 },
  { nome: "Rio de Janeiro", lon: -43.20, lat: -22.91 },
  { nome: "São Paulo", lon: -46.63, lat: -23.55, lado: "abaixo" },
  { nome: "Campinas", lon: -47.06, lat: -22.91, lado: "esquerda" },
  { nome: "Porto Alegre", lon: -51.23, lat: -30.03 },
];

// Os livros e contos agora ficam em produtos.js, junto com jogos e produtos.
