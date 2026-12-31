// =====================================================================
// QUEM SOMOS: PESSOAS DO ESTÚDIO GATUNDO
// =====================================================================
// O jeito mais fácil de editar é pelo painel do site, na área "Quem somos".
// Aqui, cada pessoa é um bloco { ... }. A ordem dos blocos é a ordem na página.
//
// Campos:
//   ativo      true mostra na página, false esconde sem apagar
//   nome       nome da pessoa
//   funcao     o que ela faz no estúdio. Ex.: "Ilustração"
//   foto       caminho da foto, na pasta img/equipe/. Sem foto (""), aparecem as iniciais.
//   frase      uma frase da pessoa, sem aspas (opcional)
//   sobre      a apresentação dela (opcional)
//   instagram  o @ ou o link completo (opcional)
//   site       link do site ou portfólio (opcional)
//
// Cuidado: textos ficam entre aspas "..." e cada linha termina com vírgula.
// O bloco abaixo é um MODELO escondido: troque os dados e mude para ativo: true.
// =====================================================================

const EQUIPE = [
  {
    ativo: true,
    nome: "Emerson Schuede",
    funcao: "Criador e Idealizador de Gatundo",
    foto: "img/equipe/emerson-schuede.jpg",
    frase: "Vou sempre falar com o coração, essa é minha tradição.",
    sobre: "Atuando na área de tecnologia a mais de 24 anos, 10 como gerente de projetos, apaixonado por Histórias e jogos e seus animais decidiu eterniza-los através de livros, jogos e contos.",
    instagram: "https://www.instagram.com/emersonschuede/",
    site: "",
  },
];
