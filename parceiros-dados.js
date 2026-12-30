// =====================================================================
// PARCEIROS DE GATUNDO
// =====================================================================
// Lista copiada da plataforma Batalha de Gatundos
// (https://batalhagatundos.com.br/parceiros) em 18/12/2026.
// Quando um parceiro novo entrar na plataforma, copie um bloco { ... }
// inteiro e troque os dados. Para esconder um parceiro sem apagar,
// use ativo: false.
//
// Campos:
//   ativo       true mostra na galeria, false esconde
//   nome        nome do parceiro
//   foto        logo ou foto. Pode ser um link (como os da plataforma) ou
//               um arquivo na pasta img/parceiros/ (ex.: "img/parceiros/loja.jpg")
//   sobre       texto de apresentação. Para quebrar linha, use \n
//   recompensa  lista com o que o jogador ganha no Batalha de Gatundos
//               online. Ex.: ["Herói exclusivo: Heroína da Taberna"]
//               Deixe [] se o parceiro não tiver recompensa.
//   regra       quem pode resgatar (ex.: "Contas novas ou existentes, após o login")
//   convite     link de convite do parceiro na plataforma. Fica no botão
//               "Recompensa em Batalha de Gatundos online".
//               Na plataforma, é o botão de copiar link ao lado de "Resgatar bônus".
//   site        site ou Instagram do parceiro (o botão vira "Instagram" sozinho
//               quando o link é do Instagram)
//   whatsapp    link de WhatsApp (opcional, "" para não mostrar)
//
// Cuidado: textos ficam entre aspas "..." e cada bloco termina com vírgula.
// =====================================================================

const PARCEIROS = [
  {
    ativo: true,
    nome: "3d Acessivel",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/4ce96c89-5aa3-4a96-ba40-da22fbafe8fd.jpeg",
    sobre: "EU MUNDO GEEK EM 3D\n🗿Miniaturas exclusivas\n🌆Itens decorativos\n⚔️RPG ( D&d; todos)\nCriação do 0 até entrega\nMultiApoiador, Entusiasta\nAgenda na bio.",
    recompensa: ["Item inicial: Escudo temporario de defesa!"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/3d-acessivel",
    site: "https://www.instagram.com/3dacessivel/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Ateliê3dverso",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/3fb163a5-2303-414d-8ae3-afd7b29e8c52.jpeg",
    sobre: "Onde o Universo 3D encontra sua imaginação",
    recompensa: ["Item inicial"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/atelie3dverso",
    site: "https://www.instagram.com/atelie3dverso/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Balu Ceramicas",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/669fcd89-d205-491d-ad94-e02b24422442.jpg",
    sobre: "Baluh | Design, argila e paixão em cada peça.\nPeças feitas à mão em pequena escala 🫰🏻\nApenas a Pronta entrega e 100% autoral\nAcesse baluh.com.br",
    recompensa: ["Herói exclusivo: Heroi Unico"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/balu-ceramicas",
    site: "https://www.instagram.com/baluhceramicas/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Ce quer jogar?",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/008e2472-2ccd-4876-8696-98324a2dc9a3.jpeg",
    sobre: "🎲 Jogos que geram conexão e comunhão\n❤️ Há mais de 7 anos jogando juntos\n👇 Indicações de jogos",
    recompensa: ["Herói exclusivo: Voces ganham um dos herois mais caoticos do universo!"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/ce-quer-jogar",
    site: "https://www.instagram.com/cequerjogar",
    whatsapp: "https://wa.me/5511973619164?text=Ol%C3%A1!%20Conheci%20voc%C3%AAs%20pela%20parceria%20no%20Batalha%20de%20Gatundos.",
  },
  {
    ativo: true,
    nome: "Clã do Escudo Mordido",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/2c265d39-37b6-4152-a815-f2165860eba7.png",
    sobre: "Comunidade de RPG. Desmistificando o jogo. Indicações de mestres/sistemas/leituras/eventos temáticos!RPG não é terapia, mas é terapêutico!",
    recompensa: ["Herói exclusivo: Receberas um heroi especial!"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/cla-do-escudo-mordido",
    site: "https://www.instagram.com/cladoescudomordido/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "GeekTime",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/e9c53f13-605c-44be-a389-886837698045.jpeg",
    sobre: "O maior evento Geek da Região!\ndata: 11/04/27\nlocal: @unifaat_oficial\nhorário: 10:00 as 19:00",
    recompensa: ["Item inicial x5"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/geektime",
    site: "https://www.instagram.com/evento.geektime/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Kamillya Sana",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/6c809799-fbae-46c1-9d33-6243ca4875d6.jpeg",
    sobre: "Mentora de Mulheres\nSagrado feminino aplicado no cotidiano\nTe ensino a voltar a brilhar\n+3k Mulheres Deusas\n↓ Conheça o Método Mulher Deusa",
    recompensa: ["Item inicial x10: Poçoes de vida para seu GatundO!"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/kamillya-sana",
    site: "https://www.instagram.com/kamylladuran?cnvx=MTV4a3BwcmpsdWdm",
    whatsapp: "https://wa.me/5519981239107?text=Ol%C3%A1!%20Conheci%20voc%C3%AAs%20pela%20parceria%20no%20Batalha%20de%20Gatundos.",
  },
  {
    ativo: true,
    nome: "Karibuleiro",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/98d094c3-1074-4a82-8bb9-8974d2659fc3.jpeg",
    sobre: "🔥 Criando conteúdo sobre board games\n🎲 Jogos, unboxings, experiências e opiniões\n🤝🏻 Parcerias e collabs - 📨contato@karibuleiro.com.br",
    recompensa: ["Item inicial x10: 10 Rodadas de hidromel"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/karibuleiro",
    site: "https://www.instagram.com/karibuleiro/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Mesa live",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/d32324ab-155c-42ca-9a80-9465cbf49fa8.png",
    sobre: "Sua mesa. 🎲\nSeu mundo. 🗺️\nAo vivo. 👾\nRPG Online em um só lugar.",
    recompensa: ["Item inicial x4: Juntos somos mais fortes, Ganharás um elixir da força!"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/mesa-live",
    site: "https://mesalive.com.br/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Mestra - Lendas da Aurora",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/bd519478-57cc-460d-be80-d6fda4ffe180.jpg",
    sobre: "Forjados na pandemia, unidos pelo rp e pelas risadas. Campanhas, one shots e Fhistórias com caos, humor e má sorte! Bora rolar uns dados juntos?",
    recompensa: ["Herói exclusivo: Uma heroina especial para vocês"],
    regra: "Exclusivo para quem criar conta pelo convite",
    convite: "https://batalhagatundos.com.br/convite/mestra-lendas-da-aurora",
    site: "https://linktr.ee/lendasdaaurora",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Perola Negra Editora",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/8c7061a8-2306-461d-8e2b-a849319a3296.jpeg",
    sobre: "Com o Pérola negra Edições você encontrará um serviço completo de edição de livros que oferece qualidade, agilidade e preços justos, para que autores indepentends possam lançar seus livros profissionalmente com investimento inteligente.",
    recompensa: ["Item inicial x10: Com a leitura vem o conhecimento, e ganharas poção de experiência"],
    regra: "Exclusivo para quem criar conta pelo convite",
    convite: "https://batalhagatundos.com.br/convite/perola-negra-editora",
    site: "https://luisaghidotti.com.br/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Pet Shop Carmona",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/57c2e034-71ad-4b0e-b7e9-795c6350cd9f.png",
    sobre: "🐶 Cuidando do bem-estar dos seus pets com muita qualidade e preço baixo!\n🐱 Rações | Acessórios | Medicamentos",
    recompensa: ["Herói exclusivo: Ganhará o acesso ao heroi o felino da Carmona", "Herói exclusivo: Ganhará o acesso ao heroi o canino da Carmona"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/pet-shop-carmona",
    site: "https://www.instagram.com/casaderacaocarmona/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Pixel Cat Art",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/7797473c-125a-4b36-b81c-5549f2df617c.jpg",
    sobre: "🎮 Presentes e decoração em pixel art\n✨ Peças prontas + personalizadas\n🐱 Pets, games, cultura pop e muito mais\n📦 Enviamos para todo o Brasil",
    recompensa: [],
    regra: "",
    convite: "https://batalhagatundos.com.br/convite/pixel-cat",
    site: "https://www.instagram.com/pixelcat.art/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Smaug BBQ",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/81884b18-0e9d-4879-9ef6-2823c29a39a4.jpeg",
    sobre: "🐉 SMaug BBQ\n🔥 Onde a fumaça encontra o sabor\n🥩 BBQ artesanal | Estilo texano\n🍖 Carnes defumadas • burgers • acompanhamentos\n📍 Grande ABC — SP",
    recompensa: ["Item inicial x5: Ganha 5 comidas na tabeerna"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/smaug-bbq",
    site: "https://www.instagram.com/smaugbbq/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Taberna da Fenix",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/dbb268d4-339b-41a3-bc51-398d71dbade5.png",
    sobre: "🍻 Aventureiro, sua jornada começa aqui\n⚔️ Artefatos feitos para sua coleção\n🐉 RPG • Geek • Medieval • 3D & MDF",
    recompensa: ["Herói exclusivo: Voce recebe a heroina da Taberna!"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/taberna-da-fenix",
    site: "https://linktr.ee/tabernadafenix",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Toninho Sound",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/5bc3310f-2c77-46ef-a29f-cd89d747fe16.png",
    sobre: "🚗 Seu carro com outra experiência\n🎵 Multimídias • Insulfilm • Acessórios\n📍 Campinas/SP🔧 Instalação profissional",
    recompensa: ["Equipamento exclusivo: Um item unico lendario que da bonus de ataque"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/toninho-sound",
    site: "https://www.instagram.com/toninho_sound/",
    whatsapp: "",
  },
  {
    ativo: true,
    nome: "Ulfrid Cla",
    foto: "https://lbjumhxrqqubxsbffkhu.supabase.co/storage/v1/object/public/game-images/invites/partners/cde83e4e-bb87-4c26-b2df-04e5eda2b09c.jpeg",
    sobre: "UlfrHird é um grupo de recriacionismo(reenactment) com foco na era Viking.\nUlfrHird is a Brazilian reenactment group with a focus on the Viking age.",
    recompensa: [],
    regra: "",
    convite: "https://batalhagatundos.com.br/convite/ulfrid-cla",
    site: "",
    whatsapp: "https://wa.me/5511999357734?text=Ol%C3%A1!%20Conheci%20voc%C3%AAs%20pela%20parceria%20no%20Batalha%20de%20Gatundos.",
  },
  {
    ativo: true,
    nome: "Dojo Oss",
    foto: "img/logo-dojooss-240px.jpg",
    sobre: "O Dojo Oss é uma academia de artes marciais em Campinas, oferecendo treinamentos para crianças, adolescentes e adultos. Com diversas modalidades, professores experientes e um ambiente seguro, ajudamos nossos alunos a desenvolver disciplina, defesa pessoal, condicionamento físico e evolução mental.",
    recompensa: ["Heroi Especial - Nick de pirons a Harpia"],
    regra: "Contas novas ou existentes, após o login",
    convite: "https://batalhagatundos.com.br/convite/3d-acessivel",
    site: "https://www.instagram.com/3dacessivel/",
    whatsapp: "",
  },
];
