// Mapa vivo do Reino de Garras (página lore.html): estados, biomas, atmosfera,
// rotas de viajantes e Meowlex desbloqueável.
// Textos dos estados, biomas e cidades: lore-dados.js.
// Rotas, trechos perdidos e páginas secretas: meowlex-dados.js. Sons: meowlex-sons.js.
(() => {
  const svg = document.getElementById('mv-mapa');
  if (!svg || typeof MAPA_ESTADOS === 'undefined' || typeof BIOMAS === 'undefined') return;
  const painel = document.getElementById('mv-painel');
  const ROTAS_ = typeof ROTAS !== 'undefined' ? ROTAS : [];
  const TRECHOS_ = typeof TRECHOS !== 'undefined' ? TRECHOS : {};
  const EXTRAS_ = typeof MEOWLEX_EXTRAS !== 'undefined' ? MEOWLEX_EXTRAS : [];
  const SELOS_ = typeof SELOS !== 'undefined' ? SELOS : {};
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const K = 611.99 / 39.2;
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const xy = (lon, lat) => [(lon + 73.99) * K + 0.26, 0.26 + (merc(5.27) - merc(lat)) * K * 180 / Math.PI];
  const caminho = pts => 'M' + pts.map(p => xy(p[0], p[1]).map(n => n.toFixed(1)).join(',')).join(' L') + ' Z';
  const aleatorio = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // Ponto central de cada bioma (longitude, latitude): luz, rotas e detalhes
  const CENTRO = { amazonia: [-61, -5], cerrado: [-48, -13.5], caatinga: [-40.3, -8.6], 'mata-atlantica': [-42.4, -19.8], pantanal: [-56.8, -18.6], pampa: [-54.3, -30.6] };
  const ROTULO = { amazonia: 'Amazônia', cerrado: 'Cerrado', caatinga: 'Caatinga', 'mata-atlantica': 'Mata Atlântica', pantanal: 'Pantanal', pampa: 'Pampa' };
  const IDS = Object.keys(MAPA_BIOMAS).filter(id => BIOMAS[id]);
  const SELO_IDS = Object.keys(SELOS_).filter(id => SELOS_[id] && SELOS_[id].nome);

  // ---------- memória do explorador (salva no navegador) ----------
  const CHAVE = 'gatundo-explorador';
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
  let memoria = Object.assign({ meowlex: [], visitados: [], estados: [] }, ler());
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(memoria)); } catch (e) {} };

  // ---------- desenho ----------
  const defs = el('defs', {}, svg);
  const clipBR = el('clipPath', { id: 'mv-brasil' }, defs);
  for (const uf in MAPA_ESTADOS) el('path', { d: MAPA_ESTADOS[uf].d }, clipBR);
  const brilho = el('radialGradient', { id: 'mv-brilho' }, defs);
  el('stop', { offset: '0', 'stop-color': '#fff8df', 'stop-opacity': '.75' }, brilho);
  el('stop', { offset: '1', 'stop-color': '#fff8df', 'stop-opacity': '0' }, brilho);

  // Oceano (fica por trás do Brasil)
  const OCEANO = [[-54, 6], [-51, 4.3], [-49.5, 0], [-44, -2.3], [-38.5, -3.7], [-35.2, -5.4], [-34.8, -7.5], [-35.5, -9.5], [-37, -11.5], [-38.9, -13.5], [-39, -17.5], [-40, -20], [-41.5, -22.5], [-44, -23.2], [-48, -26], [-48.8, -28.5], [-50.5, -31], [-52.5, -33.5], [-53.5, -34.3], [-56, -34.9], [-58.4, -34.6], [-60, -40], [-20, -40], [-20, 12], [-54, 12]];
  const oceano = el('path', { d: caminho(OCEANO), class: 'mv-oceano', role: 'button', tabindex: '0', 'aria-label': 'Oceano Atlântico' }, svg);
  oceano.dataset.alvo = 'oceano';
  const ondas = el('g', { class: 'mv-ondas', 'aria-hidden': 'true' }, svg);
  for (const [lo, la] of [[-31, -3], [-33, -10], [-30, -16], [-34.5, -21], [-37, -26], [-42, -27.5], [-45.5, -30.5], [-31, -22], [-28, -9], [-36, -1], [-45, 2], [-30, -28], [-40, -31.5]]) {
    const [x, y] = xy(lo, la);
    el('path', { d: `M${x - 9},${y} q4.5,-5 9,0 t9,0`, class: 'mv-onda', style: `animation-delay:${(-aleatorio() * 4).toFixed(2)}s` }, ondas);
  }

  // Biomas
  const camadaBiomas = el('g', { class: 'mv-biomas', 'clip-path': 'url(#mv-brasil)' }, svg);
  const formas = {};
  for (const id of IDS) {
    const c = MAPA_BIOMAS[id].contorno;
    const f = c ? el('path', { d: caminho(c) }, camadaBiomas) : el('rect', { x: -20, y: -20, width: 720, height: 700 }, camadaBiomas);
    f.setAttribute('class', 'mv-bioma');
    f.setAttribute('role', 'button');
    f.setAttribute('tabindex', '0');
    f.setAttribute('aria-label', BIOMAS[id].nome);
    f.style.fill = BIOMAS[id].cor;
    f.dataset.alvo = id;
    formas[id] = f;
  }
  const ESTADOS_ = typeof ESTADOS !== 'undefined' ? ESTADOS : {};
  const camadaEstados = el('g', { class: 'mv-estados' }, svg);
  const formasEstado = {};
  for (const uf in MAPA_ESTADOS) {
    const f = el('path', { d: MAPA_ESTADOS[uf].d }, camadaEstados);
    if (!ESTADOS_[uf]) continue;
    f.setAttribute('class', 'mv-estado');
    f.setAttribute('role', 'button');
    f.setAttribute('aria-label', ESTADOS_[uf].nome);
    f.dataset.uf = uf;
    formasEstado[uf] = f;
  }
  // Bioma principal de cada estado (o primeiro da lista em lore-dados.js)
  const biomaDoEstado = uf => (ESTADOS_[uf] && ESTADOS_[uf].biomas.find(b => BIOMAS[b])) || null;

  // Luz que acompanha o bioma em foco
  const luz = el('circle', { r: 150, fill: 'url(#mv-brilho)', class: 'mv-luz', 'aria-hidden': 'true' }, svg);

  // Detalhes que ganham vida em cada bioma
  const detalhes = el('g', { class: 'mv-detalhes', 'clip-path': 'url(#mv-brasil)', 'aria-hidden': 'true' }, svg);
  const grupos = {};
  for (const id of IDS) {
    const g = el('g', { class: 'mv-detalhe mv-d-' + id }, detalhes);
    grupos[id] = g;
    const [cx, cy] = xy(...CENTRO[id]);
    const espalhar = (n, raio, fn) => { for (let i = 0; i < n; i++) { const a = aleatorio() * Math.PI * 2, r = Math.sqrt(aleatorio()) * raio; fn(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, i); } };
    const atraso = () => `animation-delay:${(-aleatorio() * 3).toFixed(2)}s`;
    if (id === 'amazonia') {
      espalhar(5, 90, (x, y) => el('path', { d: `M${x - 7},${y - 3} q3.5,4 7,0 q3.5,4 7,0`, class: 'mv-ave', style: atraso() }, g));
      espalhar(16, 120, (x, y) => el('line', { x1: x, y1: y, x2: x - 3, y2: y + 10, class: 'mv-gota', style: atraso() }, g));
    } else if (id === 'cerrado') {
      espalhar(14, 85, (x, y) => el('circle', { cx: x, cy: y, r: 2.4, class: 'mv-vagalume', style: atraso() }, g));
    } else if (id === 'caatinga') {
      espalhar(16, 60, (x, y) => el('circle', { cx: x, cy: y, r: 1.8, class: 'mv-poeira', style: atraso() }, g));
    } else if (id === 'mata-atlantica') {
      espalhar(18, 70, (x, y) => el('line', { x1: x, y1: y, x2: x - 2, y2: y + 8, class: 'mv-gota', style: atraso() }, g));
    } else if (id === 'pantanal') {
      espalhar(5, 22, (x, y) => el('circle', { cx: x, cy: y, r: 6, class: 'mv-ondinha', style: atraso() }, g));
    } else if (id === 'pampa') {
      espalhar(7, 40, (x, y) => el('path', { d: `M${x - 14},${y} q7,-4 14,0 t14,0`, class: 'mv-vento', style: atraso() }, g));
    }
  }

  // Rotas dos viajantes
  const camadaRotas = el('g', { class: 'mv-rotas' }, svg);
  const formasRota = ROTAS_.map((r, i) => {
    if (!CENTRO[r.de] || !CENTRO[r.para]) return null;
    const [x1, y1] = xy(...CENTRO[r.de]), [x2, y2] = xy(...CENTRO[r.para]);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    const d = `M${x1.toFixed(1)},${y1.toFixed(1)} Q${(mx - dy * 0.18).toFixed(1)},${(my + dx * 0.18).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
    const p = el('path', { d, class: 'mv-rota', role: 'button', tabindex: '-1', 'aria-label': 'Seguir a ' + r.nome }, camadaRotas);
    p.dataset.rota = i;
    return p;
  });
  const viajante = el('circle', { r: 6, class: 'mv-viajante', 'aria-hidden': 'true' }, svg);

  // Nomes dos biomas
  const rotulos = el('g', { class: 'mv-rotulos', 'aria-hidden': 'true' }, svg);
  for (const id of IDS) {
    const [x, y] = xy(...MAPA_BIOMAS[id].rotulo);
    el('text', { x, y }, rotulos).textContent = ROTULO[id] || BIOMAS[id].nome;
  }

  // Siglas dos estados e cidades (aparecem no modo Estados)
  const siglas = el('g', { class: 'mv-siglas', 'aria-hidden': 'true' }, svg);
  const textoSigla = {};
  for (const uf in formasEstado) {
    const m = MAPA_ESTADOS[uf];
    const [x, y] = m.fora || m.rotulo;
    if (m.fora) el('line', { x1: m.rotulo[0], y1: m.rotulo[1], x2: x - 9, y2: y - 4, class: 'mv-guia' }, siglas);
    textoSigla[uf] = el('text', { x, y }, siglas);
    textoSigla[uf].textContent = uf;
  }
  const cidades = el('g', { class: 'mv-cidades', 'aria-hidden': 'true' }, svg);
  for (const c of (typeof CIDADES !== 'undefined' ? CIDADES : []).filter(c => c.nome !== 'Campinas')) {
    const [x, y] = xy(c.lon, c.lat);
    el('circle', { cx: x, cy: y, r: 3.2 }, cidades);
    const pos = ({ esquerda: { x: x - 5, y: y + 3.5, 'text-anchor': 'end' }, acima: { x, y: y - 6, 'text-anchor': 'middle' }, abaixo: { x, y: y + 12, 'text-anchor': 'middle' } })[c.lado] || { x: x + 5, y: y + 3.5 };
    el('text', pos, cidades).textContent = c.nome;
  }

  // Portal de Campinas: bola azul sempre visível (texto em meowlex-dados.js, id "portal-campinas")
  const [cx_, cy_] = xy(-47.06, -22.91);
  const portal = el('g', { class: 'mv-portal', transform: `translate(${cx_.toFixed(1)},${cy_.toFixed(1)})`, role: 'button', tabindex: '0', 'aria-label': 'Campinas, um dos portais para Gatundo. Atravessar para o mapa do Reino' }, svg);
  portal.dataset.alvo = 'portal-campinas';
  el('circle', { r: 26, fill: 'transparent' }, portal); // área de toque maior, para o celular
  el('circle', { r: 14, class: 'mv-portal-onda' }, portal);
  el('circle', { r: 7, class: 'mv-portal-bola' }, portal);
  el('circle', { r: 2.6, class: 'mv-portal-brilho', cx: -2, cy: -2 }, portal);
  el('text', { x: -12, y: -3, class: 'mv-portal-nome', 'text-anchor': 'end' }, portal).textContent = 'Campinas';
  el('text', { x: -12, y: 8, class: 'mv-portal-texto', 'text-anchor': 'end' }, portal).textContent = 'um dos portais para Gatundo';

  // Nau dos viajantes
  const [nx, ny] = xy(-33.6, -14.5);
  const nau = el('g', { class: 'mv-nau', transform: `translate(${nx.toFixed(1)},${ny.toFixed(1)})`, role: 'button', tabindex: '0', 'aria-label': 'A Nau dos Viajantes' }, svg);
  nau.dataset.alvo = 'nau';
  const casco = el('g', { class: 'mv-nau-corpo' }, nau);
  el('path', { d: 'M-22,6 L22,6 L16,16 L-16,16 Z', class: 'mv-nau-casco' }, casco);
  el('line', { x1: 0, y1: 6, x2: 0, y2: -26, class: 'mv-nau-mastro' }, casco);
  el('path', { d: 'M1,-24 Q17,-15 1,-6 Z', class: 'mv-nau-vela' }, casco);
  el('path', { d: 'M-1,-22 Q-15,-13 -1,-4 Z', class: 'mv-nau-vela' }, casco);
  el('path', { d: 'M0,-26 L9,-29 L0,-31 Z', class: 'mv-nau-bandeira' }, casco);

  // Rosa dos ventos
  const [rx, ry] = xy(-36.5, -30);
  const rosa = el('g', { class: 'mv-rosa', transform: `translate(${rx.toFixed(1)},${ry.toFixed(1)})`, role: 'button', tabindex: '0', 'aria-label': 'A Rosa dos Ventos' }, svg);
  rosa.dataset.alvo = 'rosa-dos-ventos';
  const giro = el('g', { class: 'mv-rosa-giro' }, rosa);
  el('circle', { r: 30, class: 'mv-rosa-aro' }, giro);
  el('path', { d: 'M0,-34 L6,0 L0,34 L-6,0 Z M-34,0 L0,-6 L34,0 L0,6 Z', class: 'mv-rosa-estrela' }, giro);
  el('path', { d: 'M0,-34 L6,0 L-6,0 Z', class: 'mv-rosa-norte' }, giro);
  el('path', { d: 'M-17,-17 L3,-3 L17,17 L-3,3 Z M17,-17 L3,3 L-17,17 L-3,-3 Z', class: 'mv-rosa-diag' }, giro);
  el('text', { x: 0, y: -40, class: 'mv-rosa-n' }, rosa).textContent = 'N';

  // ---------- foco: luz, som e detalhes ----------
  let selecionado = null, foco = null;
  const definirFoco = id => {
    if (id === foco) return;
    foco = id;
    svg.classList.toggle('com-foco', !!id);
    svg.classList.toggle('mar', id === 'oceano' || id === 'nau');
    for (const b of IDS) {
      formas[b].classList.toggle('foco', b === id);
      grupos[b].classList.toggle('vivo', b === id);
    }
    if (CENTRO[id]) {
      const [x, y] = xy(...CENTRO[id]);
      luz.setAttribute('cx', x); luz.setAttribute('cy', y);
      luz.classList.add('acesa');
    } else luz.classList.remove('acesa');
    if (typeof SonsDoReino !== 'undefined') SonsDoReino.tocar(id === 'nau' ? 'oceano' : (id === 'rosa-dos-ventos' ? null : id));
  };
  const alvoDoFoco = a => a.dataset.uf ? biomaDoEstado(a.dataset.uf) : a.dataset.alvo;
  svg.addEventListener('pointerover', e => {
    const a = e.target.closest('[data-alvo], [data-uf]');
    if (a) definirFoco(alvoDoFoco(a));
  });
  svg.addEventListener('pointerleave', () => definirFoco(selecionado));
  svg.addEventListener('focusin', e => { const a = e.target.closest('[data-alvo], [data-uf]'); if (a) definirFoco(alvoDoFoco(a)); });

  // ---------- modo: Estados ou Biomas ----------
  let modo = 'biomas', estadoAtivo = null, filtroCla = '';
  const botoesModo = document.querySelectorAll('[data-modo]');
  const seletor = document.getElementById('escolher-estado');
  const filtro = document.getElementById('filtro-cla');
  const mudarModo = m => {
    modo = m;
    svg.classList.toggle('modo-estados', m === 'estados');
    svg.classList.toggle('modo-biomas', m === 'biomas');
    botoesModo.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === m)));
    for (const f of Object.values(formasEstado)) f.setAttribute('tabindex', m === 'estados' ? '0' : '-1');
    for (const f of Object.values(formas)) f.setAttribute('tabindex', m === 'biomas' ? '0' : '-1');
    if (m === 'estados') mostrarRotas(null);
    else if (selecionado && BIOMAS[selecionado]) mostrarRotas(selecionado);
  };
  const marcarEstados = () => {
    for (const [uf, f] of Object.entries(formasEstado)) {
      f.classList.toggle('ativo', uf === estadoAtivo);
      f.classList.toggle('destaque', !!filtroCla && ESTADOS_[uf].clas.includes(filtroCla));
      textoSigla[uf].classList.toggle('ativa', uf === estadoAtivo && !MAPA_ESTADOS[uf].fora);
    }
    if (seletor) seletor.value = estadoAtivo || '';
  };

  // ---------- Meowlex desbloqueável ----------
  const paginas = [
    ...IDS.map(id => ({ id, titulo: BIOMAS[id].nome, texto: BIOMAS[id].texto, cartas: BIOMAS[id].cartas, dica: `Explore ${ROTULO[id] || BIOMAS[id].nome} no mapa.`, cor: BIOMAS[id].cor })),
    ...ROTAS_.map((r, i) => ({ id: 'rota-' + i, titulo: r.nome, texto: r.texto, dica: 'Siga uma rota entre biomas.' })),
    ...SELO_IDS.map(id => ({ id: 'selo-' + id, titulo: SELOS_[id].nome, texto: SELOS_[id].texto, dica: BIOMAS[id] ? `Leia o selo de ${ROTULO[id] || BIOMAS[id].nome}.` : 'Leia um selo especial.', cor: BIOMAS[id] && BIOMAS[id].cor })),
    ...EXTRAS_.filter(p => !p.quiz || (typeof QUIZ_ATIVO !== 'undefined' && QUIZ_ATIVO) || memoria.meowlex.includes(p.id)),
  ];
  const lupa = document.getElementById('mv-lupa');
  const contador = document.getElementById('mv-contador');
  const aviso = document.getElementById('mv-aviso');
  const atualizarContador = () => {
    const n = paginas.filter(p => memoria.meowlex.includes(p.id)).length;
    if (contador) contador.textContent = `${n}/${paginas.length}`;
  };
  let tempoAviso;
  const desbloquear = id => {
    if (!paginas.some(p => p.id === id) || memoria.meowlex.includes(id)) return;
    memoria.meowlex.push(id);
    salvar();
    atualizarContador();
    const p = paginas.find(x => x.id === id);
    aviso.textContent = `Nova página na Meowlex: ${p.titulo}`;
    aviso.classList.add('visivel');
    lupa.classList.add('nova');
    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(() => aviso.classList.remove('visivel'), 3200);
  };

  const dialogo = document.getElementById('mv-meowlex');
  const listaPaginas = document.getElementById('mv-paginas');
  const progresso = document.getElementById('mv-progresso');
  const abrirMeowlex = () => {
    lupa.classList.remove('nova');
    const abertas = paginas.filter(p => memoria.meowlex.includes(p.id)).length;
    progresso.textContent = `${abertas} de ${paginas.length} páginas desbloqueadas`;
    listaPaginas.replaceChildren(...paginas.map(p => {
      const li = html('li', 'mv-pagina');
      if (memoria.meowlex.includes(p.id)) {
        if (p.cor) li.style.setProperty('--cor', p.cor);
        li.append(html('h3', '', p.titulo), html('p', '', p.texto));
        if (p.cartas && p.cartas.length) li.append(html('p', 'mv-cartas', 'Cartas Ativas: ' + p.cartas.map(c => c.nome + (c.efeito ? ` (${c.efeito})` : '')).join(', ')));
      } else {
        li.classList.add('trancada');
        li.append(html('h3', '', 'Página perdida'), html('p', '', p.dica || 'Continue explorando o mapa.'));
      }
      return li;
    }));
    abrirJanela(dialogo);
  };
  lupa.addEventListener('click', abrirMeowlex);
  document.getElementById('mv-fechar').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
  document.getElementById('mv-recomecar').addEventListener('click', () => {
    if (!confirm('Apagar o progresso da exploração neste navegador?')) return;
    memoria = { meowlex: [], visitados: [], estados: [] };
    salvar(); atualizarContador(); atualizarSelos(); abrirMeowlex();
  });

  // ---------- selos de bioma ----------
  const listaSelos = document.getElementById('selos-lista');
  const progressoSelos = document.getElementById('selos-progresso');
  const modalSelo = document.getElementById('selo-modal');
  // Enquanto a imagem do selo não existe, aparece uma pata na cor do bioma.
  const PATA = '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="42" rx="14" ry="12"/><ellipse cx="15" cy="27" rx="6" ry="8"/><ellipse cx="25" cy="16" rx="6" ry="8"/><ellipse cx="39" cy="16" rx="6" ry="8"/><ellipse cx="49" cy="27" rx="6" ry="8"/></svg>';
  const figuraSelo = (id, pai) => {
    const s = SELOS_[id];
    pai.style.setProperty('--cor', (BIOMAS[id] && BIOMAS[id].cor) || 'var(--ouro)');
    pai.replaceChildren();
    const marca = html('span', 'selo-iniciais');
    marca.innerHTML = PATA;
    if (s.imagem) {
      const img = document.createElement('img');
      img.alt = ''; img.src = s.imagem; img.loading = 'lazy';
      img.addEventListener('error', () => { img.remove(); pai.classList.add('sem-imagem'); });
      pai.classList.remove('sem-imagem');
      pai.append(img, marca);
    } else { pai.classList.add('sem-imagem'); pai.append(marca); }
  };
  const atualizarSelos = () => {
    if (!listaSelos) return;
    let lidos = 0;
    listaSelos.querySelectorAll('.selo').forEach(b => {
      const lido = memoria.meowlex.includes('selo-' + b.dataset.bioma);
      if (lido) lidos++;
      b.classList.toggle('lido', lido);
      b.querySelector('.selo-estado').textContent = lido ? 'Lido' : 'Novo';
    });
    progressoSelos.textContent = `${lidos} de ${SELO_IDS.length} selos lidos`;
  };
  if (listaSelos && SELO_IDS.length) {
    // Fileiras: cada selo diz a sua em "fileira" (1 = topo). Sem fileira, vai para a última.
    const ultima = Math.max(1, ...SELO_IDS.map(id => +SELOS_[id].fileira || 0));
    const numFileira = id => +SELOS_[id].fileira || ultima;
    const ordenados = SELO_IDS.slice().sort((a, b) => numFileira(a) - numFileira(b));
    const fileiras = [...new Set(ordenados.map(numFileira))];
    const fileiraDe = k => fileiras.indexOf(numFileira(ordenados[k]));
    listaSelos.replaceChildren(...ordenados.flatMap((id, k) => {
      const antes = k > 0 && fileiraDe(k) !== fileiraDe(k - 1) ? [Object.assign(document.createElement('li'), { className: 'selos-quebra' })] : [];
      antes.forEach(q => q.setAttribute('aria-hidden', 'true'));
      const li = document.createElement('li');
      li.className = 'selo-item fileira-' + fileiraDe(k);
      const b = html('button', 'selo');
      b.type = 'button'; b.dataset.bioma = id;
      b.setAttribute('aria-haspopup', 'dialog');
      const fig = html('span', 'selo-figura');
      fig.setAttribute('aria-hidden', 'true');
      figuraSelo(id, fig);
      b.append(fig, html('span', 'selo-nome', SELOS_[id].nome), html('span', 'selo-bioma', SELOS_[id].rotulo || ROTULO[id] || (BIOMAS[id] ? BIOMAS[id].nome : 'Selo especial')), html('span', 'selo-estado', ''));
      b.addEventListener('click', () => {
        const s = SELOS_[id];
        document.getElementById('selo-bioma').textContent = BIOMAS[id] ? 'Selo de bioma · ' + BIOMAS[id].nome : 'Selo especial · ' + (s.rotulo || 'Reino de Garras');
        document.getElementById('selo-titulo').textContent = s.nome;
        document.getElementById('selo-lema').textContent = s.lema ? '“' + s.lema + '”' : '';
        document.getElementById('selo-texto').textContent = s.texto;
        figuraSelo(id, document.getElementById('selo-figura'));
        abrirJanela(modalSelo);
        desbloquear('selo-' + id);
        atualizarSelos();
      });
      li.append(b);
      return [...antes, li];
    }));
    document.getElementById('selo-fechar').addEventListener('click', () => modalSelo.close());
    modalSelo.addEventListener('click', e => { if (e.target === modalSelo) modalSelo.close(); });
    atualizarSelos();
  } else if (document.getElementById('selos')) document.getElementById('selos').hidden = true;

  // ---------- painel ----------
  const mostrar = (partes, rolar) => {
    painel.replaceChildren(...partes);
    if (rolar && painel.getBoundingClientRect().top > innerHeight * 0.65) painel.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
  };
  const bloco = (titulo, ...filhos) => { const d = html('div', 'painel-bloco'); d.append(html('h4', '', titulo), ...filhos); return d; };

  const rotasDe = id => ROTAS_.map((r, i) => ({ r, i })).filter(({ r }) => r.de === id || r.para === id);
  const mostrarRotas = id => formasRota.forEach((p, i) => {
    if (!p) return;
    const ativa = !!id && (ROTAS_[i].de === id || ROTAS_[i].para === id);
    p.classList.toggle('visivel', ativa);
    p.setAttribute('tabindex', ativa ? '0' : '-1');
  });

  function abrirBioma(id, rota, rolar) {
    const b = BIOMAS[id];
    selecionado = id;
    estadoAtivo = null;
    if (modo !== 'biomas') mudarModo('biomas');
    marcarEstados();
    definirFoco(id);
    for (const x of IDS) formas[x].classList.toggle('escolhido', x === id);
    mostrarRotas(id);
    if (!memoria.visitados.includes(id)) { memoria.visitados.push(id); salvar(); }
    desbloquear(id);

    const partes = [];
    if (rota) {
      const v = html('div', 'mv-viagem');
      v.append(html('p', 'painel-tipo', 'Pela ' + rota.nome), html('p', '', rota.texto));
      partes.push(v);
    }
    const cab = html('div', 'painel-bioma');
    cab.style.setProperty('--cor', b.cor);
    cab.append(html('p', 'painel-tipo', 'Bioma'), html('h3', '', b.nome));
    partes.push(cab);
    if (b.texto) partes.push(html('p', '', b.texto));

    const ul = html('ul', 'cartas-ativas');
    for (const c of b.cartas || []) { const li = html('li'); li.append(html('strong', '', c.nome)); if (c.efeito) li.append(html('span', '', ` (${c.efeito})`)); ul.append(li); }
    partes.push(bloco('Cartas Ativas', ul));

    const clas = typeof ESTADOS !== 'undefined' ? [...new Set(Object.values(ESTADOS).filter(e => e.biomas.includes(id)).flatMap(e => e.clas))] : [];
    if (clas.length) { const l = html('ul', 'etiquetas'); clas.forEach(c => l.append(html('li', '', c))); partes.push(bloco('Clãs que habitam aqui', l)); }
    else partes.push(bloco('Clãs que habitam aqui', html('p', 'vazio', 'Os cartógrafos ainda não registraram os clãs deste bioma.')));

    const ufs = Object.keys(ESTADOS_).filter(uf => ESTADOS_[uf].biomas.includes(id));
    if (ufs.length) { const l = html('ul', 'etiquetas'); ufs.forEach(uf => { const li = html('li'); li.append(chipEstado(uf)); l.append(li); }); partes.push(bloco('Onde encontrar', l)); }

    const rotas = rotasDe(id);
    if (rotas.length) {
      const l = html('div', 'mv-lista-rotas');
      for (const { r, i } of rotas) {
        const destino = r.de === id ? r.para : r.de;
        const bt = html('button', 'mv-botao-rota');
        bt.type = 'button';
        bt.append(html('span', 'mv-rota-nome', r.nome), html('span', 'mv-rota-destino', 'Seguir para ' + (BIOMAS[destino] ? BIOMAS[destino].nome : destino)));
        bt.addEventListener('click', () => viajar(i, id));
        l.append(bt);
      }
      partes.push(bloco('Rotas dos viajantes', l));
    }

    const trechos = TRECHOS_[id] || [];
    if (trechos.length) {
      const d = html('div');
      for (const t of trechos) {
        const det = html('details', 'mv-trecho');
        const s = html('summary', '', t.titulo || 'Trecho perdido');
        det.append(s);
        if (t.origem) det.append(html('p', 'painel-tipo', t.origem));
        det.append(html('p', '', t.texto));
        d.append(det);
      }
      partes.push(bloco('Trechos perdidos', d));
    } else {
      partes.push(bloco('Trechos perdidos', html('p', 'vazio', 'Há páginas do Livro de 30 Aventuras escondidas por aqui. Os cartógrafos ainda estão procurando.')));
    }
    mostrar(partes, rolar);
  }

  function chipBioma(id) {
    const b = html('button', 'chip', BIOMAS[id] ? BIOMAS[id].nome : id);
    b.type = 'button';
    if (BIOMAS[id]) { b.style.setProperty('--cor', BIOMAS[id].cor); b.addEventListener('click', () => abrirBioma(id, null, true)); }
    return b;
  }
  function chipEstado(uf) {
    const b = html('button', 'chip', ESTADOS_[uf].nome);
    b.type = 'button';
    b.style.setProperty('--cor', 'var(--vinho)');
    b.addEventListener('click', () => abrirEstado(uf, true));
    return b;
  }
  const listaSimples = (titulo, itens, vazio) => {
    if (!itens.length) return bloco(titulo, html('p', 'vazio', vazio));
    const l = html('ul', 'etiquetas');
    itens.forEach(i => { const li = html('li'); if (i instanceof Node) li.append(i); else li.textContent = i; l.append(li); });
    return bloco(titulo, l);
  };

  function abrirEstado(uf, rolar) {
    const e = ESTADOS_[uf];
    if (!e) return;
    estadoAtivo = uf;
    if (modo !== 'estados') mudarModo('estados');
    selecionado = biomaDoEstado(uf);
    for (const x of IDS) formas[x].classList.remove('escolhido');
    definirFoco(selecionado);
    marcarEstados();
    if (!memoria.estados.includes(uf)) { memoria.estados.push(uf); salvar(); }
    const partes = [html('p', 'painel-tipo', 'Estado'), html('h3', '', `${e.nome} (${uf})`)];
    if (e.texto) partes.push(html('p', '', e.texto));
    partes.push(
      listaSimples('Clãs encontrados aqui', e.clas, 'Nenhum clã registrado nesta região ainda.'),
      listaSimples('Animais', e.animais, 'Ainda não catalogados pelos cartógrafos de Gatundo.'),
      listaSimples('Biomas', e.biomas.map(chipBioma), 'Sem bioma informado.')
    );
    mostrar(partes, rolar);
  }

  function abrirExtra(id, rolar) {
    const p = EXTRAS_.find(x => x.id === id);
    if (!p) return;
    selecionado = id === 'rosa-dos-ventos' ? null : 'oceano';
    estadoAtivo = null; marcarEstados();
    for (const x of IDS) formas[x].classList.remove('escolhido');
    mostrarRotas(null);
    desbloquear(id);
    mostrar([html('p', 'painel-tipo', 'Meowlex'), html('h3', '', p.titulo), html('p', '', p.texto)], rolar);
  }

  // Portal de Campinas: única entrada do mapa do Reino (mapa-do-reino.html).
  // A página confere a marca "gatundo-portal"; sem ela, devolve o visitante para cá.
  // Não criar link para ela em menus ou em outras páginas.
  let atravessando = false;
  function atravessarPortal() {
    if (atravessando) return;
    try { sessionStorage.setItem('gatundo-portal', 'campinas'); } catch (e) {}
    atravessando = true;
    const r = portal.querySelector('.mv-portal-bola').getBoundingClientRect();
    const clarao = html('div', 'mv-travessia');
    clarao.style.setProperty('--x', r.left + r.width / 2 + 'px');
    clarao.style.setProperty('--y', r.top + r.height / 2 + 'px');
    document.body.append(clarao);
    setTimeout(() => { location.href = 'mapa-do-reino.html'; }, calmo ? 0 : 650);
  }
  // Ao voltar do mapa do Reino, o navegador pode reabrir a página como estava
  addEventListener('pageshow', () => {
    atravessando = false;
    document.querySelectorAll('.mv-travessia').forEach(c => c.remove());
  });

  let viajando = false;
  function viajar(i, origem) {
    if (viajando) return;
    const r = ROTAS_[i], p = formasRota[i];
    const destino = r.de === origem ? r.para : r.de;
    desbloquear('rota-' + i);
    if (calmo || !p) { abrirBioma(destino, r, true); return; }
    viajando = true;
    p.classList.add('percorrendo');
    const L = p.getTotalLength(), inicio = performance.now(), dur = 1400, ida = r.de === origem;
    viajante.classList.add('visivel');
    const passo = agora => {
      const t = Math.min(1, (agora - inicio) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pt = p.getPointAtLength((ida ? e : 1 - e) * L);
      viajante.setAttribute('cx', pt.x); viajante.setAttribute('cy', pt.y);
      if (t < 1) requestAnimationFrame(passo);
      else { viajante.classList.remove('visivel'); p.classList.remove('percorrendo'); viajando = false; abrirBioma(destino, r, true); }
    };
    requestAnimationFrame(passo);
  }

  // ---------- cliques e teclado ----------
  const acionar = (alvo, rolar) => {
    if (alvo.dataset.rota !== undefined) { const i = +alvo.dataset.rota; viajar(i, selecionado === ROTAS_[i].para ? ROTAS_[i].para : ROTAS_[i].de); return; }
    const id = alvo.dataset.alvo;
    if (id === 'rosa-dos-ventos') { rosa.classList.remove('girou'); void rosa.getBBox(); rosa.classList.add('girou'); }
    if (BIOMAS[id]) abrirBioma(id, null, rolar);
    else if (id === 'portal-campinas') { abrirExtra(id, false); atravessarPortal(); }
    else abrirExtra(id, rolar);
  };
  svg.addEventListener('click', e => {
    const a = e.target.closest('[data-alvo], [data-rota], [data-uf]');
    if (!a) return;
    if (a.dataset.uf) abrirEstado(a.dataset.uf, true); else acionar(a, true);
  });
  svg.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const a = e.target.closest('[data-alvo], [data-rota], [data-uf]');
    if (a && a.dataset.uf) { e.preventDefault(); abrirEstado(a.dataset.uf, true); return; }
    if (a) { e.preventDefault(); acionar(a, true); }
  });

  // Legenda (atalho para teclado e telas pequenas)
  const legenda = document.getElementById('mv-legenda');
  for (const id of IDS) {
    const b = html('button', 'chip', BIOMAS[id].nome);
    b.type = 'button';
    b.style.setProperty('--cor', BIOMAS[id].cor);
    b.addEventListener('click', () => abrirBioma(id, null, true));
    b.addEventListener('pointerenter', () => definirFoco(id));
    b.addEventListener('pointerleave', () => definirFoco(selecionado));
    legenda.append(b);
  }

  // Som
  const botaoSom = document.getElementById('mv-som');
  if (typeof SonsDoReino === 'undefined' || !SonsDoReino.disponivel) botaoSom.hidden = true;
  else botaoSom.addEventListener('click', () => {
    const ligado = SonsDoReino.alternar();
    botaoSom.setAttribute('aria-pressed', String(ligado));
    const rotulo = ligado ? 'Sons ligados' : 'Ativar sons do reino';
    botaoSom.querySelector('span').textContent = rotulo;
    botaoSom.setAttribute('aria-label', rotulo);
    if (ligado) SonsDoReino.tocar(foco === 'nau' ? 'oceano' : foco);
  });

  // Controles: alternar modo, ir para estado, filtro por clã
  botoesModo.forEach(b => b.addEventListener('click', () => mudarModo(b.dataset.modo)));
  if (seletor) {
    for (const uf of Object.keys(ESTADOS_).sort((a, b) => ESTADOS_[a].nome.localeCompare(ESTADOS_[b].nome, 'pt'))) {
      const o = html('option', '', ESTADOS_[uf].nome); o.value = uf; seletor.append(o);
    }
    seletor.addEventListener('change', () => { if (seletor.value) abrirEstado(seletor.value, true); });
  }
  // O filtro por clã só aparece quando algum estado tiver clãs preenchidos em lore-dados.js
  const todosClas = [...new Set(Object.values(ESTADOS_).flatMap(e => e.clas))].sort((a, b) => a.localeCompare(b, 'pt'));
  if (filtro && todosClas.length) {
    for (const c of todosClas) { const o = html('option', '', c); o.value = c; filtro.append(o); }
    filtro.closest('.campo-filtro').hidden = false;
    filtro.addEventListener('change', () => { filtroCla = filtro.value; mudarModo('estados'); marcarEstados(); });
  }

  mudarModo(location.hash === '#estados' ? 'estados' : 'biomas');
  atualizarContador();
})();
