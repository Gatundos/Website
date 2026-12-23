// =====================================================================
// MESTRES OFICIAIS DE GATUNDO
// =====================================================================
// Cada mestre é um bloco { ... } dentro da lista. Para adicionar um mestre,
// copie um bloco inteiro (da chave { até a chave } com a vírgula) e troque
// os textos. Para tirar um mestre da galeria sem apagar, use ativo: false.
//
// Campos:
//   ativo       true mostra na galeria, false esconde
//   nome        nome que aparece no quadrado e no destaque
//   foto        caminho da foto. Coloque as fotos na pasta img/mestres/
//               (de preferência quadradas, uns 600 x 600 pixels, em .jpg).
//               Sem foto (""), aparece o emblema com as iniciais.
//   titulo      um apelido ou título curto (opcional). Ex.: "Guardião do Pantanal"
//   fala        a frase ou expressão do mestre, sem aspas
//   experiencia o texto sobre a experiência do mestre
//   instagram   o @ do mestre (ex.: "@mestrefulano") ou o link completo
//   mesa        link para solicitar mesa (WhatsApp, formulário, agenda...).
//               Se ficar vazio (""), o botão abre um e-mail para gatundos@gmail.com.
//
// Cuidado: textos ficam entre aspas "..." e cada linha termina com vírgula.
// Se precisar usar aspas dentro do texto, use as aspas curvas “ ” ou ' '.
//
// Os dois mestres abaixo são EXEMPLOS: troque pelos dados reais ou
// mude para ativo: false. Enquanto exemplo: true, o quadrado mostra
// a etiqueta "Exemplo".
// =====================================================================

const MESTRES = [
  {
    ativo: false,
    exemplo: true,
    nome: "Nome do Mestre",
    foto: "img/mestres/Mesa de Rpg.jpeg",
    titulo: "Guardião das Chapadas",
    fala: "Role os dados, mas lembre: no Cerrado, até o silêncio tem garras.",
    experiencia: "Narra RPG há 8 anos. Conduz campanhas de exploração e mistério no Reino de Garras, com mesas presenciais em Campinas e online.",
    instagram: "@gatundos",
    mesa: "",
  },
  {
    ativo: false,
    exemplo: true,
    nome: "Nome da Mestra",
    foto: "img/mestres/Mesa de Rpg.jpeg",
    titulo: "Voz das Marés",
    fala: "Toda maré traz uma história. Algumas trazem dentes.",
    experiencia: "Mestra de mesas para iniciantes e famílias. Especialista em aventuras curtas de uma sessão e em eventos.",
    instagram: "@gatundos",
    mesa: "",
  },
   {
    ativo: true,
    exemplo: false,
    nome: "Lendas da Aurora",
    foto: "img/mestres/lendasdaaurora.jpg",
    titulo: "EU sou a Lenda ",
    fala: "Oi eu sou Jessy.",
    experiencia: "Forjados na pandemia, unidos pelo rp e pelas risadas. Campanhas, one shots e histórias com caos, humor e má sorte! Bora rolar uns dados juntos? ",
    instagram: "@lendasdaaurora",
    mesa: "",
  },
];
