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
  {
    ativo: true,
    nome: "Josiane Schuede",
    funcao: "Especialista Comercial e Eventos",
    foto: "img/equipe/josiane-schuede.jpg",
    frase: "",
    sobre: "",
    instagram: "",
    site: "",
  },
  {
    ativo: true,
    nome: "Dhi",
    funcao: "Diretora de arte e Ilustração",
    foto: "img/equipe/dhi.jpg",
    frase: "",
    sobre: "É apaixonada por arte em todas as suas formas e tem uma queda especial por personagens, cartoons e animações. Esse amor vem desde sempre e, com certeza, influencia muito seu olhar criativo. Seu universo artístico é alimentado pela mistura de moda, arte, ilustração e pelo encantamento que sempre teve pelo universo lúdico.",
    instagram: "",
    site: "https://linktr.ee/dimarchiori",
  },
];
