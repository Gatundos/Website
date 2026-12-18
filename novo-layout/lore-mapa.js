// Funcionamento do mapa da Lore. Para mudar textos, clãs e animais, edite lore-dados.js.
(() => {
  const svg = document.getElementById('mapa');
  const painel = document.getElementById('painel');
  if (!svg || typeof MAPA_ESTADOS === 'undefined') return;
  if (typeof ESTADOS === 'undefined' || typeof BIOMAS === 'undefined') {
    painel.textContent = 'Não foi possível carregar lore-dados.js. Confira se não falta uma aspa ou vírgula na última alteração.';
    return;
  }

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, pai) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (pai) pai.append(e);
    return e;
  };
  const html = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };

  // Converte longitude e latitude em posição no desenho (projeção de Mercator)
  const K = 611.99 / 39.2;
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const xy = (lon, lat) => [(lon + 73.99) * K + 0.26, 0.26 + (merc(5.27) - merc(lat)) * K * 180 / Math.PI];
  const caminho = pts => 'M' + pts.map(p => xy(p[0], p[1]).map(n => n.toFixed(1)).join(',')).join(' L') + ' Z';

  // ---------- Desenho ----------
  const defs = el('defs', {}, svg);
  const recorte = el('clipPath', { id: 'contorno-brasil' }, defs);
  for (const uf in MAPA_ESTADOS) el('path', { d: MAPA_ESTADOS[uf].d }, recorte);

  const camadaBiomas = el('g', { class: 'camada-biomas' }, svg);
  const formasBioma = {};
  for (const id in MAPA_BIOMAS) {
    if (!BIOMAS[id]) continue;
    const c = MAPA_BIOMAS[id].contorno;
    const f = c ? el('path', { d: caminho(c) }, camadaBiomas) : el('rect', { x: -10, y: -10, width: 680, height: 680 }, camadaBiomas);
    f.setAttribute('clip-path', 'url(#contorno-brasil)');
    f.setAttribute('class', 'bioma');
    f.style.fill = BIOMAS[id].cor;
    f.dataset.bioma = id;
    f.setAttribute('role', 'button');
    f.setAttribute('aria-label', 'Bioma ' + BIOMAS[id].nome);
    formasBioma[id] = f;
  }

  const camadaEstados = el('g', { class: 'camada-estados' }, svg);
  const formasEstado = {};
  for (const uf in MAPA_ESTADOS) {
    if (!ESTADOS[uf]) continue;
    const f = el('path', { d: MAPA_ESTADOS[uf].d, class: 'estado', role: 'button', 'aria-label': ESTADOS[uf].nome }, camadaEstados);
    f.dataset.uf = uf;
    formasEstado[uf] = f;
  }

  const rotulos = el('g', { class: 'rotulos', 'aria-hidden': 'true' }, svg);
  const siglas = {};
  for (const uf in formasEstado) {
    const m = MAPA_ESTADOS[uf];
    const [x, y] = m.fora || m.rotulo;
    if (m.fora) el('line', { x1: m.rotulo[0], y1: m.rotulo[1], x2: x - 9, y2: y - 4, class: 'guia' }, rotulos);
    const t = el('text', { x, y, class: 'sigla' }, rotulos);
    t.textContent = uf;
    siglas[uf] = t;
  }

  const rotulosBioma = el('g', { class: 'rotulos-bioma', 'aria-hidden': 'true' }, svg);
  for (const id in formasBioma) {
    const [x, y] = xy(...MAPA_BIOMAS[id].rotulo);
    const t = el('text', { x, y, class: 'nome-bioma' }, rotulosBioma);
    t.textContent = ({ amazonia: 'Amazônia', cerrado: 'Cerrado', caatinga: 'Caatinga', 'mata-atlantica': 'Mata Atlântica', pantanal: 'Pantanal', pampa: 'Pampa' })[id] || BIOMAS[id].nome;
  }

  const cidades = el('g', { class: 'cidades', 'aria-hidden': 'true' }, svg);
  for (const c of (typeof CIDADES !== 'undefined' ? CIDADES : [])) {
    const [x, y] = xy(c.lon, c.lat);
    el('circle', { cx: x, cy: y, r: 3.2 }, cidades);
    const pos = ({
      esquerda: { x: x - 5, y: y + 3.5, 'text-anchor': 'end' },
      acima: { x, y: y - 6, 'text-anchor': 'middle' },
      abaixo: { x, y: y + 12, 'text-anchor': 'middle' },
    })[c.lado] || { x: x + 5, y: y + 3.5 };
    const t = el('text', pos, cidades);
    t.textContent = c.nome;
  }

  // ---------- Estado da tela ----------
  let modo = 'estados', ativo = null, filtroCla = '';
  const botoesModo = document.querySelectorAll('[data-modo]');
  const legenda = document.getElementById('legenda');
  const filtro = document.getElementById('filtro-cla');
  const seletor = document.getElementById('escolher-estado');

  const focavel = () => {
    for (const f of Object.values(formasEstado)) f.setAttribute('tabindex', modo === 'estados' ? '0' : '-1');
    for (const f of Object.values(formasBioma)) f.setAttribute('tabindex', modo === 'biomas' ? '0' : '-1');
  };

  const mudarModo = m => {
    modo = m;
    svg.classList.toggle('modo-biomas', m === 'biomas');
    svg.classList.toggle('modo-estados', m === 'estados');
    botoesModo.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === m)));
    focavel();
  };

  const marcar = () => {
    for (const [uf, f] of Object.entries(formasEstado)) {
      const sel = !!(ativo && ativo.tipo === 'estado' && ativo.id === uf);
      f.classList.toggle('ativo', sel);
      siglas[uf].classList.toggle('ativa', sel && !MAPA_ESTADOS[uf].fora);
      f.classList.toggle('destaque', !!filtroCla && ESTADOS[uf].clas.includes(filtroCla));
      f.classList.toggle('tem-bioma', !!(ativo && ativo.tipo === 'bioma' && ESTADOS[uf].biomas.includes(ativo.id)));
    }
    for (const [id, f] of Object.entries(formasBioma)) {
      f.classList.toggle('ativo', !!(ativo && ativo.tipo === 'bioma' && ativo.id === id));
      f.classList.toggle('apagado', !!(ativo && ativo.tipo === 'bioma' && ativo.id !== id));
    }
    legenda.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(!!(ativo && ativo.tipo === 'bioma' && ativo.id === b.dataset.bioma))));
    if (seletor) seletor.value = ativo && ativo.tipo === 'estado' ? ativo.id : '';
  };

  const lista = (titulo, itens, vazio) => {
    const bloco = html('div', 'painel-bloco');
    bloco.append(html('h4', '', titulo));
    if (!itens.length) { bloco.append(html('p', 'vazio', vazio)); return bloco; }
    const ul = html('ul', 'etiquetas');
    for (const i of itens) ul.append(i instanceof Node ? (() => { const li = html('li'); li.append(i); return li; })() : html('li', '', i));
    bloco.append(ul);
    return bloco;
  };

  const chipBioma = id => {
    const b = html('button', 'chip', BIOMAS[id] ? BIOMAS[id].nome : id);
    b.type = 'button';
    if (BIOMAS[id]) b.style.setProperty('--cor', BIOMAS[id].cor);
    b.addEventListener('click', () => abrirBioma(id, true));
    return b;
  };
  const chipEstado = uf => {
    const b = html('button', 'chip', ESTADOS[uf].nome);
    b.type = 'button';
    b.addEventListener('click', () => abrirEstado(uf, true));
    return b;
  };

  const mostrar = (conteudo, rolar) => {
    painel.replaceChildren(...conteudo);
    // No celular o painel fica abaixo do mapa: leva o visitante até ele
    if (rolar && painel.getBoundingClientRect().top > innerHeight * 0.6) painel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  function abrirEstado(uf, rolar) {
    const e = ESTADOS[uf];
    ativo = { tipo: 'estado', id: uf };
    mudarModo('estados');
    marcar();
    const partes = [html('p', 'painel-tipo', 'Estado'), html('h3', '', `${e.nome} (${uf})`)];
    if (e.texto) partes.push(html('p', '', e.texto));
    partes.push(
      lista('Clãs encontrados aqui', e.clas, 'Nenhum clã registrado nesta região ainda.'),
      lista('Animais', e.animais, 'Ainda não catalogados pelos cartógrafos de Gatundo.'),
      lista('Biomas', e.biomas.map(chipBioma), 'Sem bioma informado.')
    );
    mostrar(partes, rolar);
  }

  function abrirBioma(id, rolar) {
    const b = BIOMAS[id];
    if (!b) return;
    ativo = { tipo: 'bioma', id };
    mudarModo('biomas');
    marcar();
    const cab = html('div', 'painel-bioma');
    cab.style.setProperty('--cor', b.cor);
    cab.append(html('p', 'painel-tipo', 'Bioma'), html('h3', '', b.nome));
    const partes = [cab];
    if (b.texto) partes.push(html('p', '', b.texto));
    const cartas = html('div', 'painel-bloco');
    cartas.append(html('h4', '', 'Cartas Ativas'));
    const ul = html('ul', 'cartas-ativas');
    for (const c of b.cartas || []) {
      const li = html('li');
      li.append(html('strong', '', c.nome));
      if (c.efeito) li.append(html('span', '', ` (${c.efeito})`));
      ul.append(li);
    }
    cartas.append(ul);
    partes.push(cartas);
    const ufs = Object.keys(ESTADOS).filter(uf => ESTADOS[uf].biomas.includes(id));
    partes.push(lista('Onde encontrar', ufs.map(chipEstado), 'Nenhum estado informado.'));
    mostrar(partes, rolar);
  }

  // ---------- Controles ----------
  svg.addEventListener('click', e => {
    const alvo = e.target.closest('[data-uf], [data-bioma]');
    if (!alvo) return;
    if (alvo.dataset.uf) abrirEstado(alvo.dataset.uf, true); else abrirBioma(alvo.dataset.bioma, true);
  });
  svg.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const alvo = e.target.closest('[data-uf], [data-bioma]');
    if (!alvo) return;
    e.preventDefault();
    alvo.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  botoesModo.forEach(b => b.addEventListener('click', () => { mudarModo(b.dataset.modo); }));

  for (const id in formasBioma) {
    const b = html('button', 'chip', BIOMAS[id].nome);
    b.type = 'button';
    b.dataset.bioma = id;
    b.style.setProperty('--cor', BIOMAS[id].cor);
    b.addEventListener('click', () => abrirBioma(id, true));
    legenda.append(b);
  }

  if (seletor) {
    for (const uf of Object.keys(ESTADOS).sort((a, b) => ESTADOS[a].nome.localeCompare(ESTADOS[b].nome, 'pt'))) {
      const o = html('option', '', ESTADOS[uf].nome);
      o.value = uf;
      seletor.append(o);
    }
    seletor.addEventListener('change', () => { if (seletor.value) abrirEstado(seletor.value, true); });
  }

  // Filtro por clã: só aparece quando algum estado tiver clãs preenchidos
  const todosClas = [...new Set(Object.values(ESTADOS).flatMap(e => e.clas))].sort((a, b) => a.localeCompare(b, 'pt'));
  if (filtro && todosClas.length) {
    for (const c of todosClas) { const o = html('option', '', c); o.value = c; filtro.append(o); }
    filtro.closest('.campo-filtro').hidden = false;
    filtro.addEventListener('change', () => { filtroCla = filtro.value; mudarModo('estados'); marcar(); });
  }

  mudarModo('estados');
})();
