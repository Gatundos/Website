// Galeria dos Parceiros de Gatundo. Para editar os parceiros, use parceiros-dados.js.
(() => {
  const galeria = document.getElementById('parceiros-galeria');
  const modal = document.getElementById('parceiro-modal');
  if (!galeria || !modal) return;
  if (typeof PARCEIROS === 'undefined') {
    galeria.innerHTML = '<p class="mestres-vazio">Não foi possível carregar parceiros-dados.js. Confira se não falta uma aspa ou vírgula na última alteração.</p>';
    return;
  }

  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const iniciais = n => n.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
  const ehInstagram = u => /instagram\.com/i.test(u || '');
  const arroba = u => '@' + u.replace(/\?.*$/, '').replace(/\/+$/, '').split('/').pop();
  const ICONE_IG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>';
  const ICONE_PRESENTE = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';

  const retrato = (p, classe) => {
    const caixa = html('div', classe);
    const vazio = () => html('span', 'mestre-iniciais', iniciais(p.nome));
    if (p.foto) {
      const img = html('img');
      img.src = p.foto;
      img.alt = 'Logo de ' + p.nome;
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => img.replaceWith(vazio()));
      caixa.append(img);
    } else caixa.append(vazio());
    return caixa;
  };
  const link = (classe, href, texto, icone, rotulo) => {
    const a = html('a', classe);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    if (icone) a.innerHTML = icone;
    a.append(document.createTextNode(texto));
    if (rotulo) a.setAttribute('aria-label', rotulo + ' (abre em nova aba)');
    return a;
  };

  const usados = {};
  const parceiros = PARCEIROS.filter(p => p && p.ativo && p.nome).map(p => {
    let id = slug(p.nome) || 'parceiro';
    usados[id] = (usados[id] || 0) + 1;
    if (usados[id] > 1) id += '-' + usados[id];
    return { ...p, recompensa: Array.isArray(p.recompensa) ? p.recompensa : (p.recompensa ? [p.recompensa] : []), id };
  });
  if (!parceiros.length) {
    galeria.append(html('p', 'mestres-vazio', 'Novos parceiros estão chegando ao Reino. Volte em breve!'));
    return;
  }

  // ---------- quadrados ----------
  for (const p of parceiros) {
    const b = html('button', 'mestre-cartao parceiro-cartao');
    b.type = 'button';
    b.dataset.id = p.id;
    b.setAttribute('aria-haspopup', 'dialog');
    b.append(retrato(p, 'mestre-foto'), html('span', 'mestre-nome', p.nome));
    if (p.recompensa.length) b.append(html('span', 'parceiro-selo', 'Recompensa no jogo'));
    b.addEventListener('click', () => abrir(p.id, true));
    const li = html('li');
    li.append(b);
    galeria.append(li);
  }

  // ---------- destaque (modal) ----------
  const conteudo = document.getElementById('parceiro-conteudo');
  let origem = null;
  function abrir(id, mudarEndereco) {
    const p = parceiros.find(x => x.id === id);
    if (!p) return;
    origem = galeria.querySelector(`[data-id="${id}"]`);
    const info = html('div', 'mestre-info');
    info.append(html('p', 'rdg-selo', 'Parceiro do Reino'));
    const titulo = html('h2', '', p.nome);
    titulo.id = 'parceiro-modal-nome';
    info.append(titulo);
    if (p.sobre) info.append(html('p', 'mestre-fala parceiro-sobre', p.sobre));

    if (p.recompensa.length) {
      info.append(html('h3', '', 'Recompensa em Batalha de Gatundos'));
      const ul = html('ul', 'parceiro-recompensas');
      for (const r of p.recompensa) {
        const li = html('li');
        const [tipo, ...resto] = String(r).split(':');
        li.append(html('strong', '', tipo.trim()));
        if (resto.length) li.append(document.createTextNode(': ' + resto.join(':').trim()));
        ul.append(li);
      }
      info.append(ul);
      if (p.regra) info.append(html('p', 'parceiro-regra', 'Resgate: ' + p.regra));
    }

    const botoes = html('div', 'botoes');
    if (p.convite) botoes.append(link('botao ouro parceiro-recompensa', p.convite, 'Recompensa em Batalha de Gatundos online', ICONE_PRESENTE, `Recompensa de ${p.nome} em Batalha de Gatundos online`));
    if (p.site) botoes.append(ehInstagram(p.site)
      ? link('botao contorno mestre-ig', p.site, arroba(p.site), ICONE_IG, 'Instagram de ' + p.nome)
      : link('botao contorno', p.site, 'Visitar site', '', 'Site de ' + p.nome));
    if (p.whatsapp) botoes.append(link('botao contorno', p.whatsapp, 'WhatsApp', '', 'WhatsApp de ' + p.nome));
    info.append(botoes);

    conteudo.replaceChildren(retrato(p, 'mestre-foto grande'), info);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (mudarEndereco) history.replaceState(null, '', '#' + id);
  }
  modal.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (origem) origem.focus();
  });
  document.getElementById('parceiro-fechar').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  // Link direto para um parceiro: parceiros.html#nome-do-parceiro
  const abrirPeloEndereco = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && parceiros.some(p => p.id === id)) abrir(id, false); };
  addEventListener('hashchange', abrirPeloEndereco);
  abrirPeloEndereco();
})();
