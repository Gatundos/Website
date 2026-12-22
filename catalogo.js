// Lê o catálogo de produtos.js e monta os cartões usados no carrossel da home,
// na página Jogos e na página Livros. Para mudar itens, edite produtos.js.
const Catalogo = (() => {
  const lista = typeof PRODUTOS !== 'undefined' && Array.isArray(PRODUTOS) ? PRODUTOS : [];
  const tiposDe = p => Array.isArray(p.tipos) ? p.tipos : (p.jogo ? ['jogo'] : []);

  // Itens ativos de uma área: "carrossel", "jogo", "livro" ou "produto"
  const itens = area => lista.filter(p => p && p.ativo !== false && (
    area === 'carrossel' ? p.carrossel !== false : tiposDe(p).includes(area)
  ));

  // Endereço de um livro dentro da página Livros, como "livro-o-chamado-do-tear"
  const ancora = p => 'livro-' + p.nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // Destino fora do site abre em nova aba
  const externo = url => /^https?:/.test(url);

  const novo = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  };

  // Cartão de um item. "classe" acrescenta estilos, como "livro" para capas em pé.
  const cartao = (p, classe = '') => {
    const li = novo('li', ('cartao produto ' + classe).trim()), img = novo('img'), corpo = novo('div');
    img.alt = p.nome; img.width = 800; img.height = classe.includes('livro') ? 1067 : 800; img.loading = 'lazy';
    // Imagem ainda não enviada: mostra o logo no lugar
    img.onerror = () => { img.onerror = null; img.className = 'sem-foto'; img.alt = ''; img.src = 'img/logo.png'; };
    img.src = p.imagem || 'img/logo.png';
    if (p.etiqueta) corpo.append(novo('p', 'livro-tipo', p.etiqueta));
    corpo.append(novo('h3', '', p.nome), novo('p', '', p.descricao));
    if (p.emBreve) {
      corpo.append(novo('span', 'em-breve', 'Em breve'));
    } else {
      if (p.preco) corpo.append(novo('strong', 'preco', p.preco));
      if (p.link) {
        const a = novo('a', 'botao vinho', p.botao || 'Comprar');
        a.href = p.link; a.target = '_blank'; a.rel = 'noopener';
        corpo.append(a);
      } else {
        corpo.append(novo('span', 'em-breve disponivel', 'Disponível'));
      }
    }
    // Botão "Saiba mais": o destino é o campo "pagina" do item
    if (p.pagina) {
      const a = novo('a', 'botao contorno-vinho conhecer', 'Saiba mais');
      a.href = p.pagina;
      a.setAttribute('aria-label', 'Saiba mais sobre ' + p.nome);
      if (externo(p.pagina)) { a.target = '_blank'; a.rel = 'noopener'; }
      corpo.append(a);
    }
    li.append(img, corpo);
    return li;
  };

  // Preenche uma lista da página com os itens de uma área.
  // Se não houver itens (ou o catálogo tiver erro), mantém o texto que já está na página.
  const preencher = (idLista, area, classe) => {
    const ul = document.getElementById(idLista);
    const lista = itens(area);
    if (!ul || !lista.length) return [];
    ul.replaceChildren(...lista.map(p => cartao(p, classe)));
    return lista;
  };

  return { itens, ancora, externo, cartao, preencher };
})();
