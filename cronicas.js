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
