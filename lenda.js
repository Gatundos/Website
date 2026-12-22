// Página Gatundo: A Lenda dos Miados. Para editar personagens, use lenda-dados.js.
(() => {
  const galeria = document.getElementById('lenda-galeria');
  const modal = document.getElementById('lenda-modal');
  if (!galeria || !modal) return;
  if (typeof LENDA_PERSONAGENS === 'undefined') {
    galeria.innerHTML = '<p class="mestres-vazio">Não foi possível carregar lenda-dados.js. Confira se não falta uma aspa ou vírgula na última alteração.</p>';
    return;
  }

  const NUMEROS = typeof LENDA_MOSTRAR_NUMEROS !== 'undefined' && LENDA_MOSTRAR_NUMEROS;
  const RARIDADE = typeof LENDA_MOSTRAR_RARIDADE !== 'undefined' && LENDA_MOSTRAR_RARIDADE;
  const MAX = typeof LENDA_MAXIMOS !== 'undefined' ? LENDA_MAXIMOS : { vida: 200, padrao: 10 };
  const TOTAL = Math.max(typeof LENDA_TOTAL !== 'undefined' ? LENDA_TOTAL : 30, 0);

  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const PATA = '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="42" rx="14" ry="12"/><ellipse cx="15" cy="27" rx="6" ry="8"/><ellipse cx="25" cy="16" rx="6" ry="8"/><ellipse cx="39" cy="16" rx="6" ry="8"/><ellipse cx="49" cy="27" rx="6" ry="8"/></svg>';
  const vazio = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
  const emBreve = texto => html('p', 'lenda-breve', texto || 'Em breve. Esta página das crônicas ainda está sendo escrita.');

  const retrato = (p, classe) => {
    const caixa = html('div', classe);
    const sem = () => { caixa.classList.add('sem-imagem'); caixa.innerHTML = PATA; };
    // Tenta o arquivo da pasta do site; se não existir, usa o link online
    const fontes = p ? [p.imagem, p.imagemOnline].filter(Boolean) : [];
    if (fontes.length) {
      const img = html('img');
      img.alt = p.nome ? 'Arte de ' + p.nome : '';
      img.loading = 'lazy';
      let n = 0;
      img.addEventListener('error', () => { n++; if (n < fontes.length) img.src = fontes[n]; else sem(); });
      img.src = fontes[0];
      caixa.append(img);
    } else sem();
    return caixa;
  };

  const subtitulo = p => p.titulo || (p.classe && p.classe.nome) || '';
  const personagens = LENDA_PERSONAGENS.filter(p => p && p.nome && p.ativo !== false).map(p => ({ ...p, id: p.id || slug(p.nome), raridade: RARIDADE ? p.raridade : '' }));

  // ---------- grade de quadrados ----------
  const cartoes = [];
  for (let i = 0; i < Math.max(TOTAL, personagens.length); i++) {
    const p = personagens[i];
    const li = html('li');
    if (p) {
      const b = html('button', 'mestre-cartao lenda-cartao');
      b.type = 'button';
      b.dataset.id = p.id;
      b.setAttribute('aria-haspopup', 'dialog');
      b.append(retrato(p, 'mestre-foto lenda-foto'), html('span', 'mestre-nome', p.nome));
      if (subtitulo(p)) b.append(html('span', 'mestre-titulo', subtitulo(p)));
      if (p.raridade) b.append(html('span', 'lenda-raridade ' + slug(p.raridade), p.raridade));
      b.addEventListener('click', () => abrir(p.id, true));
      li.append(b);
      cartoes.push([li, p]);
    } else {
      li.className = 'lenda-vaga';
      const c = html('div', 'mestre-cartao lenda-cartao lenda-oculta');
      c.setAttribute('aria-label', 'Lenda por revelar');
      const f = html('div', 'mestre-foto lenda-foto');
      f.append(html('span', 'lenda-interrogacao', '?'));
      c.append(f, html('span', 'mestre-nome', 'Lenda por revelar'), html('span', 'mestre-titulo', 'Nº ' + String(i + 1).padStart(2, '0')));
      li.append(c);
    }
    galeria.append(li);
  }
  const contador = document.getElementById('lenda-contador');
  const contar = (n, filtrado) => {
    if (!contador) return;
    if (filtrado) contador.textContent = n === 1 ? '1 herói encontrado' : `${n} heróis encontrados`;
    else contador.textContent = personagens.length >= TOTAL ? `${personagens.length} heróis nas crônicas` : `${personagens.length} de ${TOTAL} lendas reveladas`;
  };
  contar(personagens.length, false);

  // ---------- filtros: busca e clã ----------
  const filtros = document.getElementById('lenda-filtros');
  if (filtros && personagens.length > 8) {
    const busca = html('input', 'lenda-busca');
    busca.type = 'search';
    busca.placeholder = 'Buscar herói, classe ou clã';
    busca.setAttribute('aria-label', 'Buscar herói');
    const rotuloCla = c => c.replace(/^Clã (dos |de |da |do )?/i, '');
    const clas = [...new Set(personagens.map(p => p.cla).filter(Boolean))].sort((a, b) => rotuloCla(a).localeCompare(rotuloCla(b), 'pt'));
    const chips = html('div', 'lenda-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Filtrar por clã');
    let cla = '';
    const botoesCla = ['', ...clas].map(c => {
      const b = html('button', 'lenda-chip', c ? rotuloCla(c) : 'Todos');
      b.type = 'button';
      if (c) b.title = c;
      b.setAttribute('aria-pressed', c === '');
      b.addEventListener('click', () => { cla = c; botoesCla.forEach(([x, bb]) => bb.setAttribute('aria-pressed', x === c)); aplicar(); });
      chips.append(b);
      return [c, b];
    });
    const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function aplicar() {
      const q = sem(busca.value.trim());
      let n = 0;
      for (const [li, p] of cartoes) {
        const texto = sem([p.nome, subtitulo(p), p.cla, p.especie, p.raridade].join(' '));
        const ok = (!cla || p.cla === cla) && (!q || texto.includes(q));
        li.hidden = !ok;
        if (ok) n++;
      }
      const filtrado = !!(cla || q);
      galeria.querySelectorAll('.lenda-vaga').forEach(li => { li.hidden = filtrado; });
      contar(n, filtrado);
    }
    busca.addEventListener('input', aplicar);
    filtros.append(busca, chips);
  }

  // ---------- abas da janela ----------
  const barra = (rotulo, valor, max, cor, texto) => {
    const linha = html('div', 'lenda-barra');
    linha.style.setProperty('--cor', cor);
    linha.append(html('span', 'lenda-barra-nome', rotulo));
    const trilho = html('span', 'lenda-barra-trilho');
    const cheio = html('span', 'lenda-barra-cheio');
    cheio.style.width = Math.max(0, Math.min(100, (valor / max) * 100)) + '%';
    trilho.append(cheio);
    linha.append(trilho);
    if (texto !== undefined) linha.append(html('span', 'lenda-barra-valor', texto));
    return linha;
  };
  const NIVEL = { 'baixa': 25, 'media': 50, 'alta': 75, 'muito alta': 100 };

  const abaClasse = p => {
    const c = p.classe || {};
    if (!c.nome && !p.cla && !p.especie) return emBreve();
    const d = html('div');
    if (c.nome) d.append(html('h3', 'lenda-sub', c.nome));
    if (c.resumo) d.append(html('p', '', c.resumo));
    const dados = [['Clã', p.cla], ['Espécie', p.especie], ['Raridade', p.raridade]].filter(([, v]) => v);
    if (dados.length) {
      const dl = html('dl', 'lenda-dados');
      for (const [t, v] of dados) { const div = html('div'); div.append(html('dt', '', t), html('dd', '', v)); dl.append(div); }
      d.append(dl);
    }
    const t = c.tendencias || {};
    if (Object.keys(t).length) {
      const g = html('div', 'lenda-barras');
      const cores = ['#e0473a', '#5b8def', '#21b07a', '#f2d27a'];
      Object.entries(t).forEach(([nome, nivel], k) => g.append(barra(nome, NIVEL[slug(nivel || '').replace(/-/g, ' ')] || 0, 100, cores[k % cores.length], nivel)));
      d.append(html('p', 'lenda-legenda', 'Tendências da classe'), g);
    }
    return d;
  };

  const CAMPOS = [
    ['vida', 'Vida', '#e5484d'], ['ataque', 'Ataque', '#f97316'], ['defesa', 'Defesa', '#5b8def'], ['agilidade', 'Agilidade', '#eab308'], ['esquiva', 'Esquiva', '#21b07a'],
    null,
    ['peso', 'Peso', '#f5a524'], ['cansaco', 'Cansaço', '#9aa5b8'], ['fofura', 'Fofura', '#f472b6'], ['lealdade', 'Lealdade', '#f2d27a'], ['cura', 'Cura', '#2f8a57'], ['habilidade', 'Habilidade', '#b28cff'],
    null,
    ['custo', 'Custo', '#c9a2ff'],
  ];
  const abaFicha = p => {
    const f = p.ficha || {};
    if (vazio(f)) return emBreve();
    const d = html('div', 'lenda-barras lenda-ficha');
    let ultimoFoiLinha = true;
    for (const c of CAMPOS) {
      if (!c) { if (!ultimoFoiLinha) { d.append(html('hr')); ultimoFoiLinha = true; } continue; }
      const [k, nome, cor] = c;
      if (f[k] === undefined || f[k] === '') continue;
      d.append(barra(nome, +f[k], k === 'vida' ? MAX.vida : MAX.padrao, cor, NUMEROS ? String(f[k]) : undefined));
      ultimoFoiLinha = false;
    }
    const box = html('div');
    box.append(d);
    if (!NUMEROS) box.append(html('p', 'selo-livro', 'Os números da ficha chegam com o lançamento.'));
    return box;
  };

  const TIPOS = [['Ativa', 'Ativas'], ['Passiva', 'Passivas'], ['Ultimate', 'Ultimate']];
  const abaHabilidades = p => {
    const lista = (p.habilidades || []).filter(h => h && h.nome);
    if (!lista.length) return emBreve();
    const d = html('div');
    for (const [tipo, titulo] of TIPOS) {
      const doTipo = lista.filter(h => (h.tipo || 'Ativa').toLowerCase() === tipo.toLowerCase());
      if (!doTipo.length) continue;
      d.append(html('p', 'lenda-legenda', `${titulo} (${doTipo.length})`));
      for (const h of doTipo) {
        const a = html('article', 'lenda-habilidade');
        const topo = html('div', 'lenda-hab-topo');
        topo.append(html('h4', '', h.nome));
        const marcas = html('div', 'lenda-hab-marcas');
        if (h.alcance) marcas.append(html('span', 'lenda-etiqueta', h.alcance));
        if (NUMEROS && h.custo !== undefined) marcas.append(html('span', 'lenda-etiqueta escura', h.custo + ' MP'));
        if (NUMEROS && h.dano) marcas.append(html('span', 'lenda-etiqueta escura', h.dano + ' dano'));
        if (NUMEROS && h.cura) marcas.append(html('span', 'lenda-etiqueta escura', h.cura + ' cura'));
        if (NUMEROS && h.duracao) marcas.append(html('span', 'lenda-etiqueta ouro', h.duracao + 'T'));
        if (NUMEROS && h.recarga) marcas.append(html('span', 'lenda-etiqueta ouro', 'Recarga ' + h.recarga + 'T'));
        topo.append(marcas);
        a.append(topo);
        if (h.descricao) a.append(html('p', '', h.descricao));
        if (NUMEROS && h.nivel) a.append(html('p', 'lenda-nivel', 'Nível ' + h.nivel));
        d.append(a);
      }
    }
    return d;
  };

  const abaHistoria = p => {
    if (!p.historia) return emBreve();
    const d = html('div', 'lenda-texto');
    String(p.historia).split(/\n\s*\n/).forEach(par => d.append(html('p', '', par.trim())));
    return d;
  };

  const abaComportamentos = p => {
    const c = Array.isArray(p.comportamentos) ? p.comportamentos.filter(Boolean) : (p.comportamentos ? [p.comportamentos] : []);
    if (!c.length) return emBreve();
    const ul = html('ul', 'lenda-comportamentos');
    c.forEach(t => ul.append(html('li', '', t)));
    return ul;
  };

  const youtube = url => {
    const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/);
    return m ? m[1] : null;
  };
  const abaVideo = p => {
    if (!p.video) return emBreve('O vídeo de apresentação deste herói está a caminho.');
    const caixa = html('div', 'lenda-video');
    const yt = youtube(p.video);
    if (yt) {
      const f = html('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + yt;
      f.title = 'Vídeo de apresentação: ' + p.nome;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.loading = 'lazy';
      caixa.append(f);
    } else {
      const v = html('video');
      v.src = p.video; v.controls = true; v.preload = 'metadata';
      caixa.append(v);
    }
    return caixa;
  };

  const ABAS = [
    ['classe', 'Classe', abaClasse], ['ficha', 'Ficha', abaFicha], ['habilidades', 'Habilidades', abaHabilidades],
    ['historia', 'História', abaHistoria], ['comportamentos', 'Comportamentos', abaComportamentos], ['video', 'Vídeo', abaVideo],
  ];

  // ---------- janela do herói ----------
  const conteudo = document.getElementById('lenda-conteudo');
  let origem = null, idAtual = '', abaAtual = 'classe';
  // Heróis que o Anterior e o Próximo percorrem: os que estão visíveis com a busca e o filtro
  const naGrade = () => cartoes.filter(([li]) => !li.hidden).map(([, p]) => p.id);
  function abrir(id, mudarEndereco, aba = 'classe') {
    const p = personagens.find(x => x.id === id);
    if (!p) return;
    idAtual = id;
    origem = galeria.querySelector(`[data-id="${id}"]`);
    const arte = html('div', 'lenda-arte');
    arte.append(retrato(p, 'mestre-foto grande lenda-foto-grande'));
    const info = html('div', 'lenda-info');
    const t = html('h2', '', p.nome);
    t.id = 'lenda-modal-nome';
    info.append(t);
    const selos = html('div', 'lenda-selos');
    if (p.raridade) selos.append(html('span', 'lenda-raridade ' + slug(p.raridade), p.raridade));
    if (subtitulo(p)) selos.append(html('span', 'lenda-etiqueta', subtitulo(p)));
    if (p.cla) selos.append(html('span', 'lenda-etiqueta escura', p.cla));
    if (selos.childElementCount) info.append(selos);

    const abas = html('div', 'lenda-abas');
    abas.setAttribute('role', 'tablist');
    abas.setAttribute('aria-label', 'Informações de ' + p.nome);
    const painel = html('div', 'lenda-painel');
    painel.setAttribute('role', 'tabpanel');
    painel.id = 'lenda-painel';
    painel.tabIndex = 0;
    const botoes = ABAS.map(([chave, rotulo, gerar]) => {
      const b = html('button', 'lenda-aba', rotulo);
      b.type = 'button';
      b.id = 'lenda-aba-' + chave;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'lenda-painel');
      b.addEventListener('click', () => escolher(chave));
      abas.append(b);
      return [chave, b, gerar];
    });
    function escolher(chave) {
      abaAtual = chave;
      for (const [c, b, gerar] of botoes) {
        const ativo = c === chave;
        b.setAttribute('aria-selected', ativo);
        b.tabIndex = ativo ? 0 : -1;
        if (ativo) { painel.replaceChildren(gerar(p)); painel.setAttribute('aria-labelledby', b.id); }
      }
    }
    abas.addEventListener('keydown', e => {
      const i = botoes.findIndex(([, b]) => b === document.activeElement);
      if (i < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? botoes.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + botoes.length) % botoes.length;
      botoes[n][1].focus(); escolher(botoes[n][0]);
    });
    escolher(aba);
    info.append(abas, painel);
    conteudo.replaceChildren(arte, info);
    const ids = naGrade();
    document.getElementById('heroi-posicao').textContent = ids.includes(id) ? `${ids.indexOf(id) + 1} de ${ids.length}` : '';
    modal.querySelector('.janela-navegar').hidden = ids.length < 2;
    abrirJanela(modal, !mudarEndereco);
    modal.scrollTop = 0;
    if (mudarEndereco) history.replaceState(null, '', '#' + id);
  }
  // Passa para o herói vizinho, mantendo a aba que a pessoa está lendo
  const vizinho = d => {
    const ids = naGrade(), i = ids.indexOf(idAtual);
    abrir(ids[i < 0 ? 0 : (i + d + ids.length) % ids.length], true, abaAtual);
  };
  document.getElementById('heroi-anterior').addEventListener('click', () => vizinho(-1));
  document.getElementById('heroi-proximo').addEventListener('click', () => vizinho(1));
  const fechar = () => modal.close();
  document.getElementById('lenda-fechar').addEventListener('click', fechar);
  modal.addEventListener('click', e => { if (e.target === modal) fechar(); });
  modal.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (origem) origem.focus();
  });

  // Link direto: lenda-dos-miados.html#fuba abre o Fubá
  const doEndereco = () => { const id = decodeURIComponent(location.hash.slice(1)); if (personagens.some(p => p.id === id)) abrir(id, false); };
  window.addEventListener('hashchange', doEndereco);
  doEndereco();
})();
