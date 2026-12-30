// Página Quem somos. Para editar as pessoas, use o painel do site ou equipe-dados.js.
(() => {
  const galeria = document.getElementById('equipe-galeria');
  const modal = document.getElementById('equipe-modal');
  if (!galeria || !modal) return;

  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const avisar = texto => { const li = html('li', 'equipe-aviso'); li.append(html('p', '', texto)); galeria.append(li); };
  if (typeof EQUIPE === 'undefined') {
    avisar('Não foi possível carregar equipe-dados.js. Confira se não falta uma aspa ou vírgula na última alteração.');
    return;
  }

  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Primeira e última palavra do nome: "Ana de Souza" vira "AS"
  const iniciais = n => { const p = n.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean); return (p.length > 1 ? p[0][0] + p.at(-1)[0] : (p[0] || '?')[0]).toUpperCase(); };
  const ehLink = u => /^https?:\/\//i.test(u);
  const linkInstagram = i => ehLink(i) ? i : 'https://instagram.com/' + i.replace(/^@/, '').trim();
  const arroba = i => '@' + i.replace(/\?.*$/, '').replace(/\/+$/, '').split('/').pop().replace(/^@/, '');

  const retrato = (p, classe) => {
    const caixa = html('span', classe), vazio = () => { const s = html('span', 'mestre-iniciais', iniciais(p.nome)); s.setAttribute('aria-hidden', 'true'); return s; };
    if (!p.foto) { caixa.append(vazio()); return caixa; }
    const img = html('img');
    img.alt = 'Foto de ' + p.nome;
    img.loading = 'lazy';
    img.addEventListener('error', () => img.replaceWith(vazio()));
    img.src = p.foto;
    caixa.append(img);
    return caixa;
  };
  const link = (href, texto, rotulo) => {
    const a = html('a', 'botao contorno', texto);
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', rotulo + ' (abre em nova aba)');
    return a;
  };

  const usados = {};
  const pessoas = EQUIPE.filter(p => p && p.ativo && p.nome).map(p => {
    let id = slug(p.nome) || 'pessoa';
    usados[id] = (usados[id] || 0) + 1;
    if (usados[id] > 1) id += '-' + usados[id];
    return { ...p, id, temMais: !!(p.frase || p.sobre || p.instagram || ehLink(p.site || '')) };
  });
  // O convite para tocar nos cartões só faz sentido se algum deles abre
  const convite = document.querySelector('#equipe .intro');
  if (convite && !pessoas.some(p => p.temMais)) convite.hidden = true;
  if (!pessoas.length) { avisar('Os rostos por trás do Reino aparecem aqui em breve.'); return; }

  // Cartões: só vira botão quem tem algo a mais para mostrar
  for (const p of pessoas) {
    const c = html(p.temMais ? 'button' : 'div', 'equipe-cartao');
    c.dataset.id = p.id;
    c.append(retrato(p, 'equipe-foto'), html('span', 'equipe-nome', p.nome));
    if (p.funcao) c.append(html('span', 'equipe-funcao', p.funcao));
    if (p.temMais) {
      c.type = 'button';
      c.setAttribute('aria-haspopup', 'dialog');
      c.append(html('span', 'equipe-mais', 'Conhecer'));
      c.addEventListener('click', () => abrir(p, true));
    }
    const li = html('li');
    li.append(c);
    galeria.append(li);
  }

  // Janela com a apresentação da pessoa
  const conteudo = document.getElementById('equipe-conteudo');
  let origem = null;
  function abrir(p, mudarEndereco) {
    origem = galeria.querySelector(`[data-id="${p.id}"]`);
    const info = html('div', 'mestre-info'), titulo = html('h2', '', p.nome);
    titulo.id = 'equipe-modal-nome';
    if (p.funcao) info.append(html('p', 'rdg-selo', p.funcao));
    info.append(titulo);
    if (p.frase) {
      const q = html('blockquote', 'mestre-fala');
      q.append(html('p', '', '“' + p.frase.replace(/^["“]|["”]$/g, '') + '”'));
      info.append(q);
    }
    for (const t of (p.sobre || '').split(/\n+/).filter(t => t.trim())) info.append(html('p', 'equipe-sobre', t));
    const botoes = html('div', 'botoes');
    if (p.instagram) botoes.append(link(linkInstagram(p.instagram), arroba(p.instagram), 'Instagram de ' + p.nome));
    if (ehLink(p.site || '')) botoes.append(link(p.site, 'Ver site', 'Site de ' + p.nome));
    if (botoes.children.length) info.append(botoes);
    conteudo.replaceChildren(retrato(p, 'mestre-foto grande'), info);
    abrirJanela(modal, !mudarEndereco);
    modal.scrollTop = 0;
    if (mudarEndereco) history.replaceState(null, '', '#' + p.id);
  }
  modal.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (origem) origem.focus();
  });
  document.getElementById('equipe-fechar').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  // Link direto para uma pessoa: quem-somos.html#nome-da-pessoa
  const abrirPeloEndereco = () => { const id = decodeURIComponent(location.hash.slice(1)), p = pessoas.find(x => x.id === id && x.temMais); if (p) abrir(p, false); };
  addEventListener('hashchange', abrirPeloEndereco);
  abrirPeloEndereco();
})();
