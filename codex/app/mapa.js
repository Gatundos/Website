// Mapa do Reino (imagem com pontos, zoom e trilhas) e mapa dos biomas (Brasil). Usado pelo Codex e pelo Editor.
(() => {
  const NS = 'http://www.w3.org/2000/svg', { esc, xy } = window.Comum;
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Legenda dos biomas. No Mapa do Reino, cada amostra é um recorte do próprio desenho; no mapa do Brasil, é a cor do bioma.
  // [bioma, x, y do recorte de 84 por 60 no desenho, nome no lugar do nome do bioma]
  const AMOSTRAS = [['amazonia', 1524, 1292], ['mata-atlantica', 255, 880], ['pampa', 1062, 182], ['cerrado', 640, 672], ['cerrado', 1559, 388, 'Serras do Cerrado'], ['caatinga', 1063, 680], ['pantanal', 1003, 1028]];
  const NOMES = { amazonia: 'Amazônia', 'mata-atlantica': 'Ruínas da Mata Atlântica', pampa: 'Pampa', cerrado: 'Cerrado', caatinga: 'Caatinga', pantanal: 'Pantanal' };
  function legenda(caixa, img, abrir) {
    const B = window.MAPA_BASE?.biomas || {}, d = document.createElement('details'); d.className = 'mr-leg'; d.open = !!abrir && innerWidth > 900 && caixa.clientWidth > 640;
    const itens = img ? AMOSTRAS : Object.keys(NOMES).map(b => [b]);
    d.innerHTML = '<summary>Biomas</summary><ul>' + itens.map(([b, , , n]) => { const t = (img ? '<canvas width="126" height="90"></canvas>' : `<i style="background:${B[b]?.cor || '#999'}"></i>`) + `<span>${esc(n || NOMES[b])}</span>`; return `<li>${abrir && B[b] ? `<a href="#b/${b}">${t}</a>` : `<div>${t}</div>`}</li>`; }).join('') + '</ul>';
    if (img) { const f = new Image(); f.onload = () => d.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(f, AMOSTRAS[i][1], AMOSTRAS[i][2], 84, 60, 0, 0, 126, 90)); f.src = img; }
    caixa.append(d);
  }

  function Reino(caixa, { D, img, abrir, clicar, coberto }) {
    caixa.classList.add('mapa'); caixa.innerHTML = '';
    const { w: W, h: H } = D.mapa, svg = el('svg', { 'aria-label': 'Mapa do Reino de Gatundo', role: 'group' }, caixa);
    el('rect', { x: -4000, y: -4000, width: 10000, height: 10000, class: 'mr-mar' }, svg);
    el('image', { href: img, width: W, height: H }, svg);
    const gR = el('g', {}, svg), gT = el('g', { class: 'mr-terr' }, svg), gP = el('g', {}, svg), gH = el('g', {}, svg);
    let v = { x: 0, y: 0, k: 1 }, k0 = 1, itens = [], foco = null, moveu = false;
    const tam = () => [caixa.clientWidth || 1, caixa.clientHeight || 1];
    const aplica = () => {
      const [cw, ch] = tam();
      v.k = Math.min(k0 * 1.15, Math.max(k0 / 7, v.k));
      const vw = cw * v.k, vh = ch * v.k, m = 120 * v.k;
      v.x = Math.min(W - m, Math.max(m - vw, v.x)); v.y = Math.min(H - m, Math.max(m - vh, v.y));
      svg.setAttribute('viewBox', `${v.x} ${v.y} ${vw} ${vh}`);
      const z = k0 / v.k;
      for (const i of itens) {
        i.g.setAttribute('transform', `translate(${i.x},${i.y}) scale(${v.k * (i.esc || 1)})`);
      }
      // Nomes: mostra o que cabe, sem um por cima do outro
      const ocup = [];
      for (const i of itens.filter(i => i.txt).sort((a, b) => (b.id === foco) - (a.id === foco) || a.min - b.min)) {
        const px = (i.x - v.x) / v.k, py = (i.y - v.y) / v.k, l = i.txt.textContent.length * 3.8, cx = [px - l, py + 10, px + l, py + 28];
        const ok = i.id === foco || (z > i.min && !ocup.some(o => cx[0] < o[2] && cx[2] > o[0] && cx[1] < o[3] && cx[3] > o[1]));
        i.txt.style.display = ok ? '' : 'none'; if (ok) ocup.push(cx);
      }
      gT.style.display = z > 1.9 ? 'none' : '';
    };
    const inteiro = () => { const [cw, ch] = tam(); k0 = Math.max(W / cw, H / ch); v.k = k0; v.x = (W - cw * k0) / 2; v.y = (H - ch * k0) / 2; aplica(); };
    let anim = 0;
    const ir = (x, y, z = 2.6) => {
      cancelAnimationFrame(anim);
      const [cw, ch] = tam(), k = Math.min(v.k, k0 / z), a = [v.x + cw * v.k / 2, v.y + ch * v.k / 2, v.k], b = [x, y + ch * k * (coberto?.() || 0) / 2, k], t0 = performance.now(), T = calmo ? 1 : 550;
      const f = t => { let u = Math.min(1, (t - t0) / T); u = u * u * (3 - 2 * u); const c = a.map((q, i) => q + (b[i] - q) * u); v = { k: c[2], x: c[0] - cw * c[2] / 2, y: c[1] - ch * c[2] / 2 }; aplica(); if (u < 1) anim = requestAnimationFrame(f); };
      anim = requestAnimationFrame(f);
    };
    const zoom = (f, cx, cy) => { const [cw, ch] = tam(); cx ??= cw / 2; cy ??= ch / 2; const px = v.x + cx * v.k, py = v.y + cy * v.k; const n = Math.min(k0 * 1.15, Math.max(k0 / 7, v.k / f)); v = { k: n, x: px - cx * n, y: py - cy * n }; aplica(); };

    const desenhaLugares = () => {
      gP.innerHTML = ''; gT.innerHTML = ''; itens = itens.filter(i => i.fixo);
      for (const t of D.mapa.terr) { const l = D.lugares.find(x => x.id === t.id); if (!l) continue;
        const e = el('text', { x: t.x, y: t.y, tabindex: 0, role: 'button' }, gT); e.textContent = l.nome.toUpperCase(); e.onclick = () => moveu || abrir(l.id); e.onkeydown = ev => ev.key === 'Enter' && abrir(l.id); }
      for (const p of D.mapa.portais) { const g = el('g', { class: 'mr-portal' }, gP); el('title', {}, g).textContent = p.nome; el('circle', { r: 11 }, g); el('circle', { r: 5 }, g); if (p.perto) g.onclick = () => moveu || abrir(p.perto); itens.push({ g, x: p.x, y: p.y, esc: .8 }); }
      const cheio = {}; D.personagens.forEach(p => p.lugar && (cheio[p.lugar] = (cheio[p.lugar] || 0) + 1));
      for (const l of D.lugares) { if (l.x == null || l.x === '' || l.ehRegiao) continue;
        const n = cheio[l.id], g = el('g', { class: 'mr-pino' + (n ? ' tem' : '') + (l.pos === 'Proposta' ? ' prop' : ''), tabindex: 0, role: 'button', 'aria-label': l.nome + (n ? `, ${n} personagem(ns)` : '') }, gP);
        g.dataset.id = l.id;
        el('circle', { r: 16, fill: 'transparent' }, g); el('circle', { r: n ? 9 : 5.5, class: 'd' }, g);
        if (n) el('text', { y: 3.6, class: 'n' }, g).textContent = n;
        const txt = el('text', { y: 23, class: 'nome' }, g); txt.textContent = l.nome;
        g.onclick = () => moveu || abrir(l.id); g.onkeydown = e => { if (e.key === 'Enter') abrir(l.id); };
        g.onpointerenter = () => { txt.style.display = ''; }; g.onpointerleave = aplica;
        itens.push({ g, x: +l.x, y: +l.y, txt, id: l.id, min: n ? 1.35 : 2.3 }); }
      marcar(foco);
    };
    const marcar = id => { foco = id; gP.querySelectorAll('.mr-pino').forEach(g => g.classList.toggle('foco', g.dataset.id === id)); aplica(); };
    const ponto = id => { const l = D.lugares.find(x => x.id === id); if (!l) return null; if (l.x != null && l.x !== '') return [+l.x, +l.y]; const r = D.lugares.find(x => x.id === l.regiao); return r ? [r.x, r.y] : null; };
    // Trilha: segue as estradas do mapa quando existe caminho; senão, liga em linha reta
    const viz = {}; for (const [a, b, x, y] of D.mapa.estradas) { (viz[a] ||= []).push([b, x, y]); (viz[b] ||= []).push([a, x, y]); }
    const caminho = (a, b) => {
      if (a === b) return '';
      const ant = { [a]: null }, fila = [a];
      while (fila.length && !(b in ant)) { const u = fila.shift(); for (const [n, x, y] of viz[u] || []) if (!(n in ant)) { ant[n] = [u, x, y]; fila.push(n); } }
      const p = ponto(a), q = ponto(b); if (!p || !q) return '';
      if (!(b in ant)) return `M${p} Q${(p[0] + q[0]) / 2 - (q[1] - p[1]) * .15},${(p[1] + q[1]) / 2 + (q[0] - p[0]) * .15} ${q}`;
      let d = '', k = b; while (ant[k]) { const [u, x, y] = ant[k]; d = `M${ponto(u)} Q${x},${y} ${ponto(k)} ` + d; k = u; } return d;
    };
    const trilha = (t, passo, retrato) => {
      gR.innerHTML = ''; gH.innerHTML = ''; itens = itens.filter(i => !i.tr);
      if (!t) return aplica();
      t.passos.forEach((s, i) => { if (i) { const d = caminho(t.passos[i - 1].lugar, s.lugar); if (d) { el('path', { d, class: 'mr-tr0' }, gR); el('path', { d, class: 'mr-tr' + (i <= passo ? ' feito' : '') }, gR); } } });
      const p = ponto(t.passos[passo]?.lugar); if (!p) return aplica();
      const pers = t.passos[passo].pers;
      const g = el('g', { class: 'mr-herois' }, gH), q = Math.min(5, pers.length);
      pers.slice(0, 5).forEach((id, i) => { const u = el('g', { transform: `translate(${(i - (q - 1) / 2) * 46},-42)` }, g); retrato(u, id, 22); });
      if (q) itens.push({ g, x: p[0], y: p[1], tr: 1 });
      ir(p[0], p[1], 2.2); marcar(t.passos[passo].lugar);
    };

    const pts = new Map(); let ini, dist;
    svg.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { moveu = false; ini = [e.clientX, e.clientY]; } else { const [a, b] = [...pts.values()]; dist = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { if (!moveu && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) < 6) return; moveu = true; v.x -= (e.clientX - o[0]) * v.k; v.y -= (e.clientY - o[1]) * v.k; aplica(); }
      else { moveu = true; const [a, b] = [...pts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]), r = svg.getBoundingClientRect(); zoom(q / dist, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); dist = q; }
    });
    const solta = e => pts.delete(e.pointerId); addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    if (clicar) svg.addEventListener('click', e => { if (moveu) return; const r = svg.getBoundingClientRect(); clicar(Math.round(v.x + (e.clientX - r.left) * v.k), Math.round(v.y + (e.clientY - r.top) * v.k)); });
    const z = document.createElement('div'); z.className = 'mr-zoom';
    z.innerHTML = '<button aria-label="Aproximar">+</button><button aria-label="Afastar">−</button><button aria-label="Ver o mapa inteiro">⤢</button>';
    [...z.children].forEach((b, i) => b.onclick = () => i === 2 ? inteiro() : zoom(i ? 1 / 1.5 : 1.5)); caixa.append(z); legenda(caixa, img, !clicar);
    let lw = 0; new ResizeObserver(() => { const [cw, ch] = tam(); if (cw < 5 || ch < 5) return; const s = cw + 'x' + ch; if (s === lw) return; const era = lw; lw = s; if (!era || v.k >= k0 * .98) inteiro(); else { k0 = Math.max(W / cw, H / ch); aplica(); } }).observe(caixa);
    desenhaLugares(); inteiro();
    return { ir, marcar, trilha, inteiro, ponto, redesenhar: desenhaLugares, irLugar(id, z) { const p = ponto(id); marcar(id); if (p) ir(p[0], p[1], z); } };
  }

  // Mapa dos biomas: mesmo desenho do mapa vivo da página Lore
  function Brasil(caixa, { M, estados, modo, cla, abrir }) {
    const cam = pts => 'M' + pts.map(p => xy(p[0], p[1]).map(n => n.toFixed(1)).join(',')).join(' L') + ' Z';
    const ROT = { amazonia: 'Amazônia', cerrado: 'Cerrado', caatinga: 'Caatinga', 'mata-atlantica': 'Mata Atlântica', pantanal: 'Pantanal', pampa: 'Pampa' };
    caixa.innerHTML = ''; const svg = el('svg', { viewBox: '-10 -14 690 664', class: 'mb ' + modo, role: 'group', 'aria-label': 'Mapa dos biomas do Reino de Garras' }, caixa);
    const c = el('clipPath', { id: 'mb-br' }, el('defs', {}, svg)); for (const u in M.estados) el('path', { d: M.estados[u].d }, c);
    const liga = (e, h, n) => { e.setAttribute('tabindex', 0); e.setAttribute('role', 'button'); e.setAttribute('aria-label', n); e.onclick = () => abrir(h); e.onkeydown = ev => ev.key === 'Enter' && abrir(h); };
    const gb = el('g', { 'clip-path': 'url(#mb-br)' }, svg);
    for (const b in M.contornos) { const o = M.contornos[b].contorno, f = o ? el('path', { d: cam(o) }, gb) : el('rect', { x: -20, y: -20, width: 720, height: 700 }, gb); f.style.fill = M.biomas[b].cor; f.setAttribute('class', 'mb-b'); if (modo === 'biomas') liga(f, 'b/' + b, M.biomas[b].nome); }
    const ge = el('g', { class: 'mb-e' }, svg);
    for (const u in M.estados) { const f = el('path', { d: M.estados[u].d }, ge); f.dataset.uf = u; const tem = cla && (estados[u]?.clas || []).includes(cla); if (cla) f.setAttribute('class', tem ? 'tem' : 'nao'); if (modo === 'estados') liga(f, 'uf/' + u, M.info[u].nome); }
    const gt = el('g', { class: 'mb-t' }, svg);
    if (modo === 'biomas') for (const b in M.contornos) { const [x, y] = xy(...M.contornos[b].rotulo); el('text', { x, y }, gt).textContent = ROT[b]; }
    else for (const u in M.estados) { const m = M.estados[u], [x, y] = m.fora || m.rotulo; el('text', { x, y, class: 'uf' }, gt).textContent = u; }
    const [px, py] = xy(-47.06, -22.91), g = el('g', { class: 'mb-portal', transform: `translate(${px},${py})` }, svg); liga(g, 'mapa', 'Campinas: atravessar o portal para o Reino de Gatundo');
    el('circle', { r: 24, fill: 'transparent' }, g); el('circle', { r: 13, class: 'o' }, g); el('circle', { r: 7 }, g); el('text', { x: 20, y: 22 }, g).textContent = 'Campinas: atravesse o portal';
    legenda(caixa, '', true);
  }
  window.Mapas = { Reino, Brasil, el, esc };
})();
