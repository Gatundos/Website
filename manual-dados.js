// =====================================================================
// MANUALZINHO de Patadas Instintivas (abre como livro em patadas-instintivas.html)
//
// Cada bloco { ... } é uma página. A ordem da lista é a ordem do livro.
// - titulo: título da página
// - selo (opcional): linha pequena acima do título, como "2 jogadores"
// - texto: cada parágrafo entre aspas, separados por vírgula
// Use textos curtos: cada bloco precisa caber em uma página
// (a letra diminui um pouco sozinha se o texto for maior).
// =====================================================================
const MANUAL = {
  capa: "img/manual-capa.jpg",
  abertura: "Sabe quando o gato simplesmente chega e dá uma patada no gato (ou cachorro) do lado dele?",
  paginas: [
    {
      titulo: "Escutem aqui!",
      texto: [
        "Escutem aqui, seus humanos desprovidos de agilidade. Se vocês acham que controlar um deck de cartas é difícil, tentem convencer seis gatos a não derrubarem o copo de água da mesa ao mesmo tempo.",
        "O Conselho Superior de Gatundo decidiu como essa bagunça vai funcionar.",
        "Afiem as garras e vamos à luta!",
      ],
    },
    {
      titulo: "Uma briga de rua",
      texto: [
        "É como uma briga de rua que dura exatamente 4 segundos e termina com todo mundo correndo para um lado diferente.",
        "Sabe quando o gato simplesmente chega e dá uma patada no gato (ou cachorro) do lado dele?",
        "Esqueça a elegância.",
      ],
    },
    {
      titulo: "Um caos maravilhoso",
      texto: [
        "Com seis gatos na mesa, a pilha de cartas some mais rápido que petisco de salmão.",
        "É um caos maravilhoso. É instintivo. Não tem estratégia, tem destino.",
      ],
    },
    {
      titulo: "O leão da savana",
      texto: [
        "Se a sua carta for ruim, você só aceita, faz uma cara de superior e espera a próxima rodada para tentar derrubar o líder do topo da estante.",
        "Não importa quantos humanos estejam na mesa, o importante é que no final alguém saia se sentindo o leão da savana (ou pelo menos o dono da caixa de papelão).",
      ],
    },
    {
      selo: "2 jogadores",
      titulo: "O Duelo de Quintal",
      texto: [
        "Dois gatos em cima do muro. Ninguém se mexe, só as orelhas.",
        "Quem perder suas vidas primeiro (7 ou 9) é derrotado.",
      ],
    },
    {
      selo: "3 a 4 jogadores",
      titulo: "A Reunião do Clã",
      texto: [
        "A hora do sachê. Muita agitação, mas ainda tem um pouco de ordem.",
        "Cada jogador que perder suas vidas (7 ou 9) sai do jogo.",
      ],
    },
    {
      selo: "5 a 6 jogadores",
      titulo: "A Disputa de Tribo",
      texto: [
        "Alguém ligou o aspirador de pó. Salve-se quem puder!",
        "Cada jogador que perder suas vidas (7 ou 9) sai do jogo.",
      ],
    },
  ],
  // Última página, com o botão da loja. O link vem de produtos.js, pelo nome do produto.
  fim: { texto: "Agora é com as suas garras.", produto: "Patadas Instintivas BIG" },
};
