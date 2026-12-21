// Página Crônicas da Era das Sombras. Para editar os contos, use cronicas-dados.js.
(() => {
  const lista = document.getElementById('cronicas-lista');
  const modal = document.getElementById('cronica-modal');
  if (!lista || !modal) return;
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
      b.dataset.id = c.id;
      b.setAttribute('aria-haspopup', 'dialog');
      b.append(html('span', 'cronica-numero', 'Conto ' + romano(c.n)));
      if (c.exemplo) b.append(html('span', 'mestre-exemplo', 'Exemplo'));
      b.append(html('span', 'cronica-titulo', c.titulo));
      if (c.epoca) b.append(html('span', 'cronica-epoca', c.epoca));
      if (c.resumo) b.append(html('span', 'cronica-resumo', c.resumo));
      b.append(html('span', 'cronica-ler', 'Ler o conto'));
      b.addEventListener('click', () => abrir(c.id, true));
      li.append(b);
    } else {
      const d = html('div', 'cronica-cartao cronica-selada');
      d.append(html('span', 'cronica-numero', 'Conto ' + romano(i + 1)), html('span', 'cronica-lacre', ''), html('span', 'cronica-titulo', 'Conto selado'), html('span', 'cronica-resumo', 'Esta página ainda dorme no Livro Sagrado.'));
      li.append(d);
    }
    lista.append(li);
  }

  // ---------- leitura ----------
  const conteudo = document.getElementById('cronica-conteudo');
  let origem = null;
  function abrir(id, mudarEndereco) {
    const i = contos.findIndex(x => x.id === id);
    if (i < 0) return;
    const c = contos[i];
    origem = lista.querySelector(`[data-id="${id}"]`);
    const art = html('article', 'cronica-leitura');
    if (c.imagem) {
      const img = html('img', 'cronica-imagem');
      img.src = c.imagem; img.alt = ''; img.loading = 'lazy';
      img.addEventListener('error', () => img.remove());
      art.append(img);
    }
    art.append(html('p', 'rdg-selo', ['Conto ' + romano(c.n), c.epoca].filter(Boolean).join(' · ')));
    const t = html('h2', '', c.titulo);
    t.id = 'cronica-modal-titulo';
    art.append(t);
    const meta = [c.lugar && 'Onde: ' + c.lugar, c.livro && 'Ligado ao livro: ' + c.livro].filter(Boolean);
    if (meta.length) art.append(html('p', 'cronica-meta', meta.join('  ·  ')));
    const corpo = html('div', 'cronica-corpo');
    const pars = Array.isArray(c.texto) ? c.texto : String(c.texto || '').split(/\n\s*\n/);
    pars.filter(p => String(p).trim()).forEach(p => corpo.append(html('p', '', String(p).trim())));
    if (!corpo.childElementCount) corpo.append(html('p', 'lenda-breve', 'Este conto ainda está sendo escrito.'));
    art.append(corpo);
    const nav = html('div', 'botoes cronica-nav');
    if (contos[i - 1]) { const b = html('button', 'botao contorno', '← Conto anterior'); b.type = 'button'; b.addEventListener('click', () => abrir(contos[i - 1].id, true)); nav.append(b); }
    if (contos[i + 1]) { const b = html('button', 'botao ouro', 'Próximo conto →'); b.type = 'button'; b.addEventListener('click', () => abrir(contos[i + 1].id, true)); nav.append(b); }
    if (nav.childElementCount) art.append(nav);
    conteudo.replaceChildren(art);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (mudarEndereco) history.replaceState(null, '', '#' + c.id);
  }
  document.getElementById('cronica-fechar').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (origem) origem.focus();
  });
  const doEndereco = () => { const id = decodeURIComponent(location.hash.slice(1)); if (contos.some(c => c.id === id)) abrir(id, false); };
  window.addEventListener('hashchange', doEndereco);
  doEndereco();
})();
