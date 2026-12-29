// CLÃS DE REINO DE GARRAS: CONQUISTA (página reino-de-garras-conquista.html)
// Imagem: salve em img/conquista-clas/ e escreva o caminho em "imagem", como "img/conquista-clas/miaulus.webp".
// Imagem vazia (""): o cartão aparece só com o texto. ativo: false esconde o clã.
// Para incluir outro clã, copie um bloco inteiro, das chaves { até },
const CLAS_CONQUISTA = [
  {
    ativo: true,
    nome: "Miaulus",
    especie: "Gatos",
    texto: "Plantam ramos, pescam nos rios e enxergam longe do alto dos telhados. Quando você os nota, já chegaram.",
    imagem: "img/conquista-clas/miaulus.webp",
  },
  {
    ativo: true,
    nome: "Samuranhas",
    especie: "Aranhas",
    texto: "Tecem a própria fortaleza, fio por fio. Quem pisa na teia avisa que chegou.",
    imagem: "img/conquista-clas/samuranhas.webp",
  },
  {
    ativo: true,
    nome: "Escórnum",
    especie: "Escorpiões",
    texto: "Governam por baixo da terra. A muralha mais alta não serve de nada contra quem cava.",
    imagem: "img/conquista-clas/escornum.webp",
  },
  {
    ativo: true,
    nome: "Tabéérneiros",
    especie: "Bodes",
    texto: "Cuidam da horta de dia e da taverna de noite. Quem chega com sede é amigo; quem chega com espada sai com dor de cabeça.",
    imagem: "img/conquista-clas/tabeerneiros.webp",
  },
  {
    ativo: true,
    nome: "Clãoramelo",
    especie: "Cães Caramelo",
    texto: "Todo Caramelo tem doçura no coração. E um muro bem alto em volta do trigo.",
    imagem: "img/conquista-clas/claoramelo.webp",
  },
  {
    ativo: true,
    nome: "Patas Negras",
    especie: "Cães Pretos",
    texto: "Quando a conversa acaba, a força resolve. Às vezes, a conversa nem começa.",
    imagem: "img/conquista-clas/patas-negras.webp",
  },
  {
    ativo: true,
    nome: "Cães Uivantes",
    especie: "Cães Peludos",
    texto: "Um uiva, todos respondem. Caçam juntos, marcham juntos e desafinam juntos.",
    imagem: "img/conquista-clas/caes-uivantes.webp",
  },
  {
    ativo: true,
    nome: "Clã de Milhares",
    especie: "Formigas",
    texto: "Uma formiga não assusta ninguém. O problema é que ela nunca vem sozinha.",
    imagem: "img/conquista-clas/milhares.webp",
  },
  {
    ativo: true,
    nome: "Clupim Ventre Dourado",
    especie: "Cupins",
    texto: "Para eles, toda floresta é uma obra em andamento. E toda porta de madeira é um convite.",
    imagem: "img/conquista-clas/clupim.webp",
  },
  {
    ativo: true,
    nome: "KikiWi",
    especie: "Bem-te-vis",
    texto: "Moram no alto e veem tudo antes de todo mundo. Bem te viram, aliás.",
    imagem: "img/conquista-clas/kikiwi.webp",
  },
  {
    ativo: true,
    nome: "Escolares Lagartildo",
    especie: "Lagartos e iguanas",
    texto: "Estudam de manhã, tomam sol à tarde e defendem a escola a qualquer hora.",
    imagem: "img/conquista-clas/lagartildo.webp",
  },
  {
    ativo: true,
    nome: "Lagar&Tixa",
    especie: "Lagartixas",
    texto: "Acendem o lampião e esperam. Quem vem pela luz raramente sai pela porta.",
    imagem: "img/conquista-clas/lagar-e-tixa.webp",
  },
  {
    ativo: true,
    nome: "Banhado",
    especie: "Capivaras",
    texto: "Fazem amizade com todo mundo e não têm pressa nenhuma. Só não tente tirá-los da água.",
    imagem: "img/conquista-clas/banhado.webp",
  },
  {
    ativo: true,
    nome: "Freire Força",
    especie: "Cavalos e unicórnios",
    texto: "Colhem o feno, escovam a crina e partem a galope. Educados até o primeiro coice.",
    imagem: "img/conquista-clas/freire-forca.webp",
  },
  {
    ativo: true,
    nome: "Cultores Silvarum",
    especie: "Bichos da mata",
    texto: "Plantam o bambuzal hoje e se escondem nele amanhã. A mata sempre sabe quem entrou.",
    imagem: "img/conquista-clas/cultores-silvarum.webp",
  },
  {
    ativo: true,
    nome: "Susu",
    especie: "Onças e lobos-guará",
    texto: "Erguem templos de pedra e andam sem fazer barulho. Se você ouviu, foi de propósito.",
    imagem: "img/conquista-clas/susu.webp",
  },
  {
    ativo: true,
    nome: "Cerberus Vorax",
    especie: "Cães de três cabeças e veados",
    texto: "Guardam o carvalho antigo ao lado de aliados improváveis. Três cabeças discordam, uma muralha resolve.",
    imagem: "img/conquista-clas/cerberus-vorax.webp",
  },
  {
    ativo: true,
    nome: "Cultivadores do Abismo",
    especie: "",
    texto: "",
    imagem: "img/conquista-clas/cultivadores-do-abismo.webp",
  },
  {
    ativo: false, // ainda não aparece na página de clãs do site: troque para true quando quiser revelar
    nome: "Tamanduás",
    especie: "Tamanduás",
    texto: "",
    imagem: "img/conquista-clas/tamanduas.webp",
  },
];

// Daqui para baixo, monta os cartões. Não precisa mexer.
(() => {
  const area = document.getElementById('conquista-clas'), lista = CLAS_CONQUISTA.filter(c => c.ativo !== false && c.nome);
  if (!area || !lista.length) return;
  const novo = (tag, texto) => Object.assign(document.createElement(tag), { textContent: texto || '' });
  area.replaceChildren(...lista.map(c => {
    const li = novo('li'), corpo = novo('div');
    if (c.imagem) {
      const img = novo('img');
      img.alt = `Castelo e guerreiros do clã ${c.nome}`; img.width = 800; img.height = 600; img.loading = 'lazy';
      img.onerror = () => img.remove(); // arquivo não encontrado: fica só o texto
      img.src = c.imagem;
      li.append(img);
    }
    corpo.append(novo('h3', c.nome));
    if (c.especie) corpo.append(novo('span', c.especie));
    if (c.texto) corpo.append(novo('p', c.texto));
    li.append(corpo);
    return li;
  }));
  area.closest('section').hidden = false;
})();
