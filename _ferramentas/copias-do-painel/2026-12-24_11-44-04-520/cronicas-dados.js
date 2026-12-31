// =====================================================================
// CRÔNICAS DA ERA DAS SOMBRAS
// Contos que correm em paralelo aos livros do universo de Gatundo.
// Página: cronicas.html
//
// COMO ADICIONAR UM CONTO
// - Copie um bloco { ... } inteiro, cole na lista CRONICAS e troque
//   os textos. Não esqueça a vírgula depois de cada bloco.
// - A ordem da lista é a ordem da página (Conto I, II, III...).
// - texto: cada parágrafo entre aspas, separados por vírgula.
//   Para um diálogo, comece o parágrafo com travessão normalmente.
// - imagem (opcional): arquivo em img/cronicas/, sem espaços e sem acentos.
// - livro (opcional): nome do livro com que o conto se conecta.
// - Para esconder um conto sem apagar, coloque   ativo: false,
// - exemplo: true mostra a etiqueta "Exemplo" (útil para rascunhos).
// =====================================================================

// Quantos contos aparecem no total. Os que ainda não existem aparecem
// como "Conto selado".
const CRONICAS_TOTAL = 6;

const CRONICAS = [
  {
    id: "o-silencio-depois-dos-humanos",
    titulo: "O silêncio depois dos humanos",
    epoca: "Início da Era das Sombras",
    lugar: "Reino de Garras",
    livro: "",
    imagem: "",
    resumo: "Quando o último passo humano ecoou, os animais descobriram que o mundo tinha voz, e que nem toda voz era gentil.",
    texto: [
      "Ninguém sabe dizer em que noite os humanos partiram. Os mais velhos juram que foi numa lua minguante, quando até os grilos se calaram.",
      "Pela manhã, as casas estavam vazias e as ruas, quietas demais. Foi então que os gatos ouviram pela primeira vez o sussurro das coisas: o portão rangia lembranças, a chaleira chorava saudade, e as páginas dos livros abandonados se mexiam sozinhas.",
      "Assim começou a Era das Sombras. Um tempo de fome, de medo e de clãs que nasciam do nada, cada um jurando proteger os seus. E, em algum lugar, guardado sob poeira e raízes, o Livro Sagrado esperava para ser encontrado.",
    ],
  },
  {
    ativo: true,
    id: "o-silencio-depois-dos-humanos-my1nny8a",
    titulo: "Entrando no portal de Gatundo",
    epoca: "Durante a era das sombras",
    lugar: "Reino de Garras",
    livro: "Chamado do Tear",
    imagem: "img/livro-capa.jpg",
    resumo: "Puca segue Arana até o Reino de Garras. Guarda uma biblioteca, fecha a porta e sai para consertar rasgos na realidade",
    texto: [
      "Por este feitiço, eu invoco o poder de um milhão de gatos! Transforme este lugar em um reino felino, onde eu possa encontrar meu humano!\"",
    ],
  },
];
