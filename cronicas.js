// Página Crônicas da Era das Sombras. Para editar os contos, use cronicas-dados.js.
(() => {
  const lista = document.getElementById('cronicas-lista');
  if (!lista) return;
  if (typeof CRONICAS === 'undefined') {
    lista.innerHTML = '<p class="mestres-vazio">Não foi possível carregar cronicas-dados.js. Confira se não falta uma aspa ou vírgula na última alteração.</p>';
    return;
  }
  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const romano = n => { let r = ''; for (const [v, s] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { r += s; n -= v; } return r; };
  const TOTAL = typeof CRONICAS_TOTAL !== 'undefined' ? CRONICAS_TOTAL : 6;
  const contos = CRONICAS.filter(c => c && c.titulo && c.ativo !== false).map((c, i) => ({ ...c, id: c.id || slug(c.titulo), n: i + 1 }));

  // ---------- lista de contos ----------
  for (let i = 0; i < Math.max(TOTAL, contos.length); i++) {
    const c = contos[i];
    const li = html('li');
    if (c) {
      const b = html('button', 'cronica-cartao');
      b.type = 'button';
      b.dataset.abrirLivro = c.id; // livro.js abre o livro neste conto
      b.setAttribute('aria-haspopup', 'dialog');
      b.append(html('span', 'cronica-numero', 'Conto ' + romano(c.n)));
      if (c.exemplo) b.append(html('span', 'mestre-exemplo', 'Exemplo'));
      b.append(html('span', 'cronica-titulo', c.titulo));
      if (c.epoca) b.append(html('span', 'cronica-epoca', c.epoca));
      if (c.resumo) b.append(html('span', 'cronica-resumo', c.resumo));
      b.append(html('span', 'cronica-ler', 'Ler no livro'));
      li.append(b);
    } else {
      const d = html('div', 'cronica-cartao cronica-selada');
      d.append(html('span', 'cronica-numero', 'Conto ' + romano(i + 1)), html('span', 'cronica-lacre', ''), html('span', 'cronica-titulo', 'Conto selado'), html('span', 'cronica-resumo', 'Esta página ainda dorme no Livro Sagrado.'));
      li.append(d);
    }
    lista.append(li);
  }
})();

// ---------- quadros dos livros ----------
// Os livros vêm de produtos.js. Cada quadro leva à página do livro (campo "pagina"),
// ao link de compra ou, sem nenhum dos dois, ao livro em livros.html.
(() => {
  const area = document.getElementById('cronicas-livros'), lista = document.getElementById('quadros-livros');
  if (!area || !lista || typeof Catalogo === 'undefined') return;
  const livros = Catalogo.itens('livro');
  if (!livros.length) return;
  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  };
  lista.replaceChildren(...livros.map(p => {
    const li = html('li'), a = html('a', 'quadro-livro'), img = html('img'), corpo = html('span', 'quadro-livro-corpo');
    // Destino que aponta para esta mesma página não serve aqui: usa a loja ou livros.html
    const pagina = p.pagina && !p.pagina.startsWith('cronicas.html') ? p.pagina : '';
    const compra = pagina ? Catalogo.externo(pagina) : !p.emBreve && p.link;
    a.href = pagina || compra || 'livros.html#' + Catalogo.ancora(p);
    if (compra) { a.target = '_blank'; a.rel = 'noopener'; }
    img.alt = ''; img.width = 600; img.height = 600; img.loading = 'lazy';
    img.onerror = () => { img.onerror = null; img.className = 'sem-foto'; img.src = 'img/logo.png'; };
    img.src = p.imagem || 'img/logo.png';
    if (p.etiqueta && p.etiqueta !== p.nome) corpo.append(html('span', 'cronica-numero', p.etiqueta));
    corpo.append(html('span', 'cronica-titulo', p.nome));
    if (p.emBreve) corpo.append(html('span', 'cronica-epoca', 'Em breve'));
    corpo.append(html('span', 'cronica-ler', compra ? 'Ver na loja' : 'Conhecer'));
    a.append(img, corpo);
    li.append(a);
    return li;
  }));
  area.hidden = false;
})();
