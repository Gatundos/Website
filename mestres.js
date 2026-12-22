// Galeria dos Mestres de Gatundo. Para editar os mestres, use mestres-dados.js.
(() => {
  const galeria = document.getElementById('mestres-galeria');
  const modal = document.getElementById('mestre-modal');
  if (!galeria || !modal) return;
  if (typeof MESTRES === 'undefined') {
    galeria.innerHTML = '<p class="mestres-vazio">Não foi possível carregar mestres-dados.js. Confira se não falta uma aspa ou vírgula na última alteração.</p>';
    return;
  }

  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const iniciais = n => n.split(/\s+/).filter(p => p.length > 2 || /^[A-Z]/.test(p)).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
  const linkInstagram = i => {
    if (!i) return '';
    if (/^https?:\/\//.test(i)) return i;
    return 'https://instagram.com/' + i.replace(/^@/, '').trim();
  };
  const arroba = i => i ? (/^https?:/.test(i) ? '@' + i.replace(/\/+$/, '').split('/').pop() : (i.startsWith('@') ? i : '@' + i)) : '';
  const linkMesa = m => m.mesa || `mailto:gatundos@gmail.com?subject=${encodeURIComponent('Solicitar mesa com ' + m.nome)}&body=${encodeURIComponent('Olá! Gostaria de solicitar uma mesa de Gatundo: Reino de Garras com ' + m.nome + '.\n\nCidade ou online:\nData desejada:\nQuantidade de jogadores:\n')}`;

  const retrato = (m, classe) => {
    const caixa = html('div', classe);
    if (m.foto) {
      const img = html('img');
      img.src = m.foto;
      img.alt = 'Foto de ' + m.nome;
      img.loading = 'lazy';
      img.addEventListener('error', () => { img.replaceWith(html('span', 'mestre-iniciais', iniciais(m.nome))); });
      caixa.append(img);
    } else caixa.append(html('span', 'mestre-iniciais', iniciais(m.nome)));
    return caixa;
  };

  const mestres = MESTRES.filter(m => m && m.ativo && m.nome).map(m => ({ ...m, id: slug(m.nome) }));
  if (!mestres.length) {
    galeria.append(html('p', 'mestres-vazio', 'Os primeiros mestres oficiais estão sendo convocados. Volte em breve!'));
    return;
  }

  // ---------- quadrados ----------
  for (const m of mestres) {
    const b = html('button', 'mestre-cartao');
    b.type = 'button';
    b.dataset.id = m.id;
    b.setAttribute('aria-haspopup', 'dialog');
    b.append(retrato(m, 'mestre-foto'), html('span', 'mestre-nome', m.nome));
    if (m.titulo) b.append(html('span', 'mestre-titulo', m.titulo));
    if (m.exemplo) b.append(html('span', 'mestre-exemplo', 'Exemplo'));
    b.addEventListener('click', () => abrir(m.id, true));
    const li = html('li');
    li.append(b);
    galeria.append(li);
  }

  // ---------- destaque (modal) ----------
  const conteudo = document.getElementById('mestre-conteudo');
  let origem = null;
  function abrir(id, mudarEndereco) {
    const m = mestres.find(x => x.id === id);
    if (!m) return;
    origem = galeria.querySelector(`[data-id="${id}"]`);
    const info = html('div', 'mestre-info');
    if (m.titulo) info.append(html('p', 'rdg-selo', m.titulo));
    const titulo = html('h2', '', m.nome);
    titulo.id = 'mestre-modal-nome';
    info.append(titulo);
    if (m.fala) {
      const q = html('blockquote', 'mestre-fala');
      q.append(html('p', '', '“' + m.fala.replace(/^["“]|["”]$/g, '') + '”'));
      info.append(q);
    }
    if (m.experiencia) info.append(html('h3', '', 'Experiência'), html('p', 'mestre-experiencia', m.experiencia));
    const botoes = html('div', 'botoes');
    const mesa = html('a', 'botao ouro', 'Solicitar mesa');
    mesa.href = linkMesa(m);
    if (m.mesa) { mesa.target = '_blank'; mesa.rel = 'noopener'; }
    botoes.append(mesa);
    if (m.instagram) {
      const ig = html('a', 'botao contorno mestre-ig');
      ig.href = linkInstagram(m.instagram);
      ig.target = '_blank';
      ig.rel = 'noopener';
      ig.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>';
      ig.append(document.createTextNode(arroba(m.instagram)));
      ig.setAttribute('aria-label', 'Instagram de ' + m.nome + ' (abre em nova aba)');
      botoes.append(ig);
    }
    info.append(botoes);
    conteudo.replaceChildren(retrato(m, 'mestre-foto grande'), info);
    abrirJanela(modal, !mudarEndereco);
    modal.scrollTop = 0;
    if (mudarEndereco) history.replaceState(null, '', '#' + id);
  }
  const fechar = () => modal.close();
  modal.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (origem) origem.focus();
  });
  document.getElementById('mestre-fechar').addEventListener('click', fechar);
  modal.addEventListener('click', e => { if (e.target === modal) fechar(); });

  // Link direto para um mestre: mestres.html#nome-do-mestre
  const abrirPeloEndereco = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && mestres.some(m => m.id === id)) abrir(id, false); };
  addEventListener('hashchange', abrirPeloEndereco);
  abrirPeloEndereco();
})();
