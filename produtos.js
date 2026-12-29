// =====================================================================
// CATÁLOGO DO SITE: jogos, livros e produtos em um só lugar
//
// Cada item deste arquivo aparece sozinho nas áreas do site, conforme
// a linha "tipos" e a linha "carrossel":
//
//   tipos: ["jogo"]             -> página JOGOS (jogos.html)
//   tipos: ["livro"]            -> página LIVROS (livros.html) e quadros em cronicas.html
//   tipos: ["produto"]          -> itens da loja, como pelúcia e camiseta
//   tipos: ["jogo", "livro"]    -> um item pode estar em mais de uma área
//
//   carrossel: true             -> também gira no carrossel da página inicial
//   carrossel: false            -> fica fora do carrossel
//
// COMO CADA ITEM APARECE
//   emBreve: true    -> selo "Em breve" (sem preço e sem botão)
//   emBreve: false   -> disponível:
//                       - com link: mostra o preço e o botão de compra
//                       - sem link (""): mostra o selo "Disponível"
//   ativo: false     -> esconde o item em todas as áreas, sem apagar
//   etiqueta         -> texto pequeno acima do nome, como "Livro 1" (opcional)
//   pagina           -> DESTINO DO BOTÃO "SAIBA MAIS". Escreva entre as aspas para onde ele leva:
//                         "reino-de-garras.html"              uma página do site
//                         "batalha-de-gatundos.html#caixa-online"   uma parte da página
//                         "https://..."                       outro site (abre em nova aba)
//                         ""                                  sem botão "Saiba mais"
//                       Páginas que já existem:
//                         Jogos: reino-de-garras.html, batalha-de-gatundos.html,
//                           patadas-instintivas.html, patadas-estrategicas.html, garras-e-gloria.html,
//                           aventuras-para-pets.html
//                         Enciclopédia: meowlex.html, lore.html (mapa), clas.html,
//                           lenda-dos-miados.html, cronicas.html
//                         Listas: jogos.html, livros.html
//                       Os quadros de livros de cronicas.html usam o mesmo destino.
//
// PARA ADICIONAR UM ITEM
//   1. Salve a imagem na pasta img (quadrada 800 x 800 para jogos e
//      produtos; em pé 600 x 800 para capas de livro).
//   2. Copie um bloco inteiro, de { até }, cole antes do ]; no final
//      e troque os textos.
//   3. Salve e aperte Ctrl+F5 na página.
//
// CUIDADOS
//   - Todo texto fica entre aspas duplas; dentro dele, use aspas simples.
//   - Cada linha termina com vírgula, e nenhum texto pode quebrar de linha.
//   - O nome da imagem precisa ser exatamente igual ao do arquivo.
//   - Nas páginas Jogos e Livros, a ordem é a deste arquivo.
//     No carrossel da home, a ordem é sorteada a cada visita.
// =====================================================================

// Segundos até o carrossel girar sozinho (0 = só gira com as setas)
const SEGUNDOS_POR_GIRO = 5;

const PRODUTOS = [

  // ---------- JOGOS E PRODUTOS ----------
  {
    ativo: true,
    tipos: ["jogo", "livro"],
    carrossel: true,
    emBreve: false,
    etiqueta: "",
    nome: "Aventuras para Pets",
    descricao: "Livro físico, cartas e dado para transformar a sala em reino e o seu pet em lenda.",
    preco: "R$ 110,00",
    imagem: "img/aventuras-para-pets.jpg",
    pagina: "aventuras-para-pets.html",
    botao: "Comprar o kit",
    link: "https://gatundos.lojavirtualnuvem.com.br/produtos/gatundos-aventuras-para-pets-livro-fisico-e-cartas/",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: false,
    etiqueta: "",
    nome: "Patadas Instintivas BIG",
    descricao: "Card game de 120 cartas para 2 a 6 jogadores.",
    preco: "R$ 189,90",
    imagem: "img/patadas-instintivas.jpg",
    pagina: "patadas-instintivas.html",
    botao: "Comprar o card game",
    link: "https://gatundos.lojavirtualnuvem.com.br/produtos/patadas-instintivas-big-1ew2e/",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: false,
    etiqueta: "",
    nome: "Batalha de Gatundos Digital",
    descricao: "Partidas multiplayer online para o bando jogar junto, mesmo à distância.",
    preco: "Por assinatura",
    imagem: "img/batalha-digital.jpg",
    pagina: "batalha-de-gatundos.html#caixa-online",
    botao: "Assinar",
    link: "http://batalhagatundos.com.br/",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: true,
    etiqueta: "",
    nome: "Batalha de Gatundos",
    descricao: "Partidas de tabuleiro para o bando jogar junto, Crie sua lenda, lidere seu clã e descubra se suas patas aguentam o peso da coroa.",
    preco: "",
    imagem: "img/midia-kit/batalha-de-gatundo.jpg",
    pagina: "batalha-de-gatundos.html#caixa-tabuleiro",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: false,
    etiqueta: "",
    nome: "Aventuras para Pets: e-book",
    descricao: "A versão digital do livro, para começar a brincar hoje mesmo.",
    preco: "R$ 50,00",
    imagem: "img/aventuras-ebook.jpg",
    pagina: "aventuras-para-pets.html",
    botao: "Comprar o e-book",
    link: "https://gatundos.lojavirtualnuvem.com.br/produtos/jogo-digital-de-rpg-para-brincar-com-gatos-e-cachorros-aventuras-rapidas-sem-telas-ideais-para-criancas-adultos-e-familias-download-imediato/",
  },
  {
    ativo: true,
    tipos: ["produto"],
    carrossel: true,
    emBreve: false,
    etiqueta: "",
    nome: "Pelúcia Filipinho",
    descricao: "O guerreiro mais fofo de Gatundo, pronto para defender a sua estante.",
    preco: "R$ 59,90",
    imagem: "img/pelucia-filipinho.jpg",
    pagina: "",
    botao: "Comprar a pelúcia",
    link: "https://gatundos.lojavirtualnuvem.com.br/produtos/gatocavaleiro/",
  },
  {
    ativo: true,
    tipos: ["produto"],
    carrossel: true,
    emBreve: false,
    etiqueta: "",
    nome: "Camiseta Gatundo",
    descricao: "Para mostrar de que lado você luta, na mesa e fora dela.",
    preco: "R$ 65,00",
    imagem: "img/camiseta-gatundo.png",
    pagina: "",
    botao: "Comprar a camiseta",
    link: "https://gatundos.lojavirtualnuvem.com.br/produtos/camiseta-gatundo/",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: true,
    etiqueta: "",
    nome: "Patadas Estratégicas",
    descricao: "Um novo jogo do universo Gatundo está afiando as garras.",
    preco: "",
    imagem: "img/Gatundo patadas estrategicas.jpeg",
    pagina: "patadas-estrategicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: true,
    etiqueta: "",
    nome: "Garras e Glória",
    descricao: "Gatundo: Garras e Glória\n\nO que é o jogo?\nÉ um jogo de ação e fantasia para 1 a 4 jogadores, na mesma tela, em fases de 5 a 10 minutos, para se divertir sozinho ou com a família e os amigos.\n\nVocê escolhe seu herói, enfrenta as pragas e resgata os Gatundos presos, para libertar os castelos e selar os túneis de onde o mal saiu!\nEm Gatundo, tudo tem alma. Por isso, cada herói tem um poder que só ele tem:\nPuca faz sete livros girarem e dispararem feitiços.\nNala faz nascer uma árvore que prende as pragas e cura o bando.\nRomeu congela a tela inteira.\nAnthony acorda um gato gigante de pedra que chama raios.\n\nCada herói que você salva entra no seu bando. São 33, de cinco clãs:\n- Miaulus: os gatos de Mesópolis, governados pela Rainha Cute. São cavaleiros, magos e ladinos, e é com eles que a história começa.\n- Cães Uivantes: uivam para a lua, e o som passa de colina em colina. Até a noite em que se calaram.\n- Caramelos: moram num castelo branco como uma nuvem baixa e dão bom dia até para estranhos. São equilibrados e protegem os amigos.\n-Patas Negras: ergueram seu castelo com os ossos de quem o defendeu. São os mais brutos: batem forte e andam devagar.\n- Harpyja: lutam sem armas, com garras, chutes e o vento das asas. Só descem da montanha por quem aguentar dez ondas de inimigos.\n\nEm Gatundo, tudo tem alma. Por isso, cada herói tem um poder que só ele tem:\nPuca faz sete livros girarem e dispararem feitiços.\nNala faz nascer uma árvore que prende as pragas e cura o bando.\nRomeu congela a tela inteira.\nAnthony acorda um gato gigante de pedra que chama raios.\nE aqui não existe moeda. A magia pede o que a terra dá: ervas, ramos, raízes e água, que você colhe pelo caminho.\n\nGatundo vive! É hora de dar 7 vidas à sua imaginação.",
    preco: "",
    imagem: "img/Gatundo Garras e Gloriav2.jpg",
    pagina: "garras-e-gloria.html",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: true,
    etiqueta: "",
    nome: "Gatundo RPG: Reino de Garras",
    descricao: "Sistema próprio de RPG brasileiro, com regras acessíveis e suporte para narradores.",
    preco: "",
    imagem: "img/Gatundo Reino de Garras.jpg",
    pagina: "reino-de-garras.html",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: true,
    etiqueta: "",
    nome: "Gatundo: O Coliseu",
    descricao: "Jogo de luta em pixel art: heróis gatos e cães em duelos um contra um na arena. É hora de dar 7 vidas à sua imaginação!\nGatundo: O Coliseu \n\nO que é o jogo?\n- Um jogo de luta para 1 ou 2 jogadores, em partidas de 2 a 3 minutos, para se divertir sozinho ou desafiar quem está ao seu lado.\n- O Torneio inteiro soma cerca de 30 minutos de luta no Fácil e quase 2 horas no Difícil.\nVocê escolhe seu herói entre 6 clãs e vence os lutadores de cada castelo para conquistar o Torneio do Colyseum!\n\nOs clãs\nMiaulus: os gatos de Mesópolis, com o Capitão Surigato entre eles. É o maior clã, com 16 heróis, de Mancha, o estrategista, a Puca, a guardiã da Biblioteca Proibida.\nClãoramelo: os cães de Canilândia, onde se late bom dia até para estranhos. Frida protege a matilha, e Romeu congela quem passar do limite.\nPatas Negras: o castelo deles foi erguido com os ossos de quem o defendeu. Eles não acham isso triste. Acham que é companhia.\nCães Uivantes: uivam para a lua, e o som passa de colina em colina. É o clã de Fred, o Puaugilista, que nunca perdeu na arena.\nHarpyja: treinam de noite, à luz das tochas. Quem entra no Dojo luta, e Nick de Pirons está esperando.\nVerdevazante: o clã de Nala, a anciã que faz as raízes lutarem ao lado dela.\nA parte mais mágica\n\nEm Gatundo, tudo tem alma, e cada herói tem um poder que é só dele. Você luta, enche a fúria e, na hora certa, solta:\nAnthony acorda um gato gigante de pedra.\nRomeu traz um inverno inteiro para a arena.\nPipoca faz um trono de ossos brotar do chão.\nFrodo solta o uivo que acordou Mesópolis.\n\nSão 33 heróis, cada um com sete vidas por assalto. É hora de dar 7 vidas à sua imaginação!\nno Coliseu, o jogador escolhe o herói, e o clã vem com ele.",
    preco: "",
    imagem: "img/coliseu-cartao.jpg",
    pagina: "coliseu.html",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["jogo"],
    carrossel: true,
    emBreve: true,
    etiqueta: "",
    nome: "Reino de Garras: Conquista",
    descricao: "O que é Reino de Garras: Conquista?\nUm jogo de estratégia Multiplayer, em partidas de 10 a 25 minutos, para divertir quem gosta de planejar, construir e ver o plano virar batalha.  \n\nVocê escolhe seu clã, ergue seu reino e treina seu exército para conquistar Gatundo.\n\nJogue a campanha ou enfrente o computador no mapa que quiser.\n\nEscolha seu clã \nSão 66 heróis, cada um com um poder que pode virar a batalha!\nAo todo são 22 clãs, cada um com 3 heróis e um jeito próprio de viver e lutar. Eles seguem três eixos:\n\nConcordância do Equilíbrio: as tropas se recuperam perto de casa. Miaulus, Tabéérneiros, Caramelos, Patas Negras, Cães Uivantes, KikiWi, Lagartildo, Lagar&Tixa, Banhado, Freire Força, Cultores Silvarum, Susu, Cerberus Vorax e Corujais.\nNeutralidade Pragmática: troca o que sobra pelo que falta. Samuranhas, Tamanduás e Gansolants.\nDominação Absoluta: forma soldados mais rápido. Escornum, Milhares, Cultivadores do Abismo, Clupim e Harpyja.\n\nEm Gatundo, tudo tem alma. Gatos leem profecias, aranhas tecem o próprio castelo e ratos roubam a terra debaixo do celeiro.\n\n\nE a terra também luta: goteiras ácidas, ventanias e florestas alagadas mudam a guerra no meio do caminho.\n\nEscolha seu clã. Erga seu reino. Gatundo vive!\n",
    preco: "",
    imagem: "img/conquista-cartao.jpg",
    pagina: "reino-de-garras-conquista.html",
    botao: "",
    link: "",
  },

  // ---------- LIVROS E CONTOS ----------
  {
    ativo: true,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Livro 1",
    nome: "O Chamado do Tear",
    descricao: "A saga começa: gatos descobrem magia nas páginas esquecidas, e a primeira profecia é revelada.",
    preco: "",
    imagem: "img/livros/o-chamado-do-tear.jpg",
    pagina: "cronicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Livro 2",
    nome: "A Era do Véu Fino",
    descricao: "A transformação de Gatundo. Guerras territoriais e alianças improváveis.",
    preco: "",
    imagem: "img/livros/a-era-do-veu-fino.jpg",
    pagina: "cronicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Livro 3",
    nome: "As Guerras Tecidas",
    descricao: "O destino do mundo nas patas de heróis improváveis.",
    preco: "",
    imagem: "img/livros/as-guerras-tecidas.jpg",
    pagina: "cronicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Reino de Garras",
    nome: "Reino de Garras",
    descricao: "Experiencie a fura da natureza no nosso Sistema de RPG Brasileiro! Gatundo:reino de Garras é vivo, ele reage a cada passo, cada fôlego e cada ataque.",
    preco: "",
    imagem: "img/livros/Livro Reino de garras.jpeg",
    pagina: "reino-de-garras.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Conto 1",
    nome: "As Aventuras de Schina, o Velho",
    descricao: "Um dos primeiros líderes caninos de Gatundo impõe, com ferocidade, as regras do clã Patas Negras.",
    preco: "",
    imagem: "img/livros/schina-o-velho.jpg",
    pagina: "cronicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Conto 2",
    nome: "As Crônicas do Último Sol",
    descricao: "O tanque imortal que segura muralhas sozinho contra hordas demoníacas.",
    preco: "",
    imagem: "img/livros/cronicas-do-ultimo-sol.jpg",
    pagina: "cronicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Conto 3",
    nome: "As Aventuras de Flokk",
    descricao: "Como salvar a Montanha Branca?",
    preco: "",
    imagem: "img/livros/aventuras-de-flokk.jpg",
    pagina: "cronicas.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Guia",
    nome: "Fundamentos da Brutalidade",
    descricao: "As lições de combate do Mestre Bigódinho.",
    preco: "",
    imagem: "img/livros/fundamentos-da-brutalidade.jpg",
    pagina: "meowlex.html",
    botao: "",
    link: "",
  },
  {
    ativo: false,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Guia",
    nome: "Cartografia de Gatundo",
    descricao: "Mapas detalhados para aumentar a imersão do RPG e descobrir os lugares citados nos livros.",
    preco: "",
    imagem: "img/livros/cartografia-de-gatundo.jpg",
    pagina: "lore.html",
    botao: "",
    link: "",
  },
  {
    ativo: true,
    tipos: ["livro"],
    carrossel: false,
    emBreve: true,
    etiqueta: "Guia",
    nome: "Meowlex - o Còdice de gatundo",
    descricao: "A filosofia do equilíbrio e as formas de governo de Gatundo.",
    preco: "",
    imagem: "img/livros/meowlex.jpg",
    pagina: "meowlex.html",
    botao: "",
    link: "",
  },
];
