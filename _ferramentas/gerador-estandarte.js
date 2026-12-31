// Gerador de estandartes de clã: desenha o estandarte em pé e o deitado (com tochas).
// Depende de estandarte-pecas.js (moldura, parede, letra e figuras) e é ligado
// à ferramenta por window.GERADOR, em gerador-de-posts.html.
(() => {
'use strict';
const PECAS = window.PECAS_ESTANDARTE;
const TAU = Math.PI * 2;

// ====================================================================
// AJUSTES: listas que aparecem na aba. Cores em [tecido, metal, escudo 1, escudo 2].
// ====================================================================
const ESTILOS = [
  ['Clupim', '#4a3d12', '#d8b32a', '#5a4a14', '#1c1a14', 'colmeia', 'raios'],
  ['Patas Negras', '#8a1420', '#c9ccd2', '#b81d22', '#8a1219', 'pata', 'diagonal', '#e0453c'],
  ['Cultivadores do Abismo', '#1f5136', '#9dbb7c', '#1f5136', '#3d2259', 'ossos', 'diagonal'],
  ['Miaulus', '#26408f', '#c3d3f2', '#2f55b0', '#1d3478', 'pata', 'quartos'],
  ['KikiWi', '#7a4a12', '#eba62c', '#a4401a', '#7d2f13', 'pena', 'faixa'],
  ['Escórnum', '#47246b', '#c58a35', '#d9a55a', '#d9a55a', 'garra', 'liso', '#b98bc9'],
  ['Lagar&Tixa', '#3d5c12', '#c9cf3a', '#5b3c17', '#3a2610', 'escama', 'quartos'],
  ['Clã de Milhares', '#5c1d14', '#e07a35', '#efe3b8', '#d9c78e', 'colmeia', 'pontas', '#ea6a3c'],
  ['Samuranhas', '#2f2c4d', '#c5c8d8', '#3b3568', '#7d1734', 'teia', 'metade'],
  ['Tabéérneiros', '#135a63', '#d9a13c', '#1d7f8a', '#0f4a55', 'folha', 'asna'],
  ['Clãoramelo', '#a34a18', '#f0ab4e', '#f3e6bf', '#dcb878', 'pata', 'raios'],
  ['Cães Uivantes', '#2f4468', '#b4c4e4', '#38547f', '#1f2a4d', 'pata', 'metade'],
  ['Escolares Lagartildo', '#1c5a30', '#a9bd54', '#f0e2b0', '#d2bb77', 'escama', 'metade'],
  ['Banhado', '#225863', '#8fb8a0', '#ebe2b0', '#c6bc88', 'escama', 'faixa'],
  ['Freire Força', '#5d202d', '#cdb38a', '#334a87', '#21305d', 'estrela', 'quartos'],
  ['Susu', '#64471b', '#d9a441', '#2e5736', '#1e3c27', 'pata', 'asna'],
  ['Cultores Silvarum', '#465d1d', '#b9c465', '#58391e', '#392412', 'folha', 'metade'],
  ['Cerberus Vorax', '#701129', '#c9a05a', '#3b3643', '#5d182a', 'ossos', 'metade'],
  ['Gansolants', '#3a526b', '#a9bccd', '#466484', '#2a3f56', 'escama', 'faixa'],
  ['Corujais', '#5d4d26', '#cdb67a', '#36486c', '#22304c', 'estrela', 'quartos'],
  ['Harpyja', '#732043', '#d59aa8', '#a63254', '#711f3a', 'pena', 'diagonal'],
  ['Tamanduás', '#765a1a', '#dcae4a', '#9a7521', '#674c14', 'garra', 'asna'],
];
const PADROES = [['pata', 'Patinhas'], ['garra', 'Garras'], ['ossos', 'Ossos cruzados'], ['pena', 'Penas'], ['folha', 'Folhas'], ['escama', 'Escamas'], ['teia', 'Teias'], ['colmeia', 'Colmeia'], ['estrela', 'Estrelas'], ['gota', 'Gotas'], ['nenhum', 'Tecido liso']];
const DIVISOES = [['liso', 'Uma cor só'], ['metade', 'Metade e metade'], ['quartos', 'Quatro partes'], ['diagonal', 'Diagonal'], ['faixa', 'Em cima e embaixo'], ['asna', 'Ponta para cima'], ['raios', 'Raios'], ['pontas', 'Cantos']];
const MAX_LINHAS = 3;

// ---- cores ----
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clarear = (c, t) => mistura(c, [255, 255, 255], t), escurecer = (c, t) => mistura(c, [0, 0, 0], t);

function sorteio(n) { let s = (n * 2654435761 >>> 0) || 1; return () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function folha(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d', { willReadFrequently: true })]; }

// Ruído suave em camadas (0 a 1), usado nas manchas, na madeira e no brilho do metal
function ruido(w, h, ex, ey, camadas, semente) {
  const r = sorteio(semente), v = new Float32Array(w * h);
  let peso = 1, soma = 0;
  for (let o = 0; o < camadas; o++) {
    const nx = Math.ceil(w / ex) + 2, ny = Math.ceil(h / ey) + 2, g = Float32Array.from({ length: nx * ny }, r);
    for (let y = 0; y < h; y++) {
      const fy = y / ey, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const fx = x / ex, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), k = iy * nx + ix;
        v[y * w + x] += peso * ((g[k] * (1 - sx) + g[k + 1] * sx) * (1 - sy) + (g[k + nx] * (1 - sx) + g[k + nx + 1] * sx) * sy);
      }
    }
    soma += peso; peso *= .55; ex = Math.max(1, ex / 2); ey = Math.max(1, ey / 2);
  }
  for (let i = 0; i < v.length; i++) v[i] /= soma;
  return v;
}
function telaDeRuido(v, w, h, pintar) {
  const [c, g] = folha(w, h), d = g.createImageData(w, h);
  for (let i = 0; i < v.length; i++) pintar(v[i], d.data, i * 4);
  g.putImageData(d, 0, 0); return c;
}

// Distância de cada ponto até o ponto marcado mais próximo (em pixels)
function distancia(marcado, w, h) {
  const INF = 1e12, f = new Float64Array(w * h), n = Math.max(w, h);
  for (let i = 0; i < f.length; i++) f[i] = marcado(i) ? 0 : INF;
  const v = new Int32Array(n), z = new Float64Array(n + 1), l = new Float64Array(n);
  const passo = (ini, inc, tam) => {
    for (let i = 0; i < tam; i++) l[i] = f[ini + i * inc];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < tam; q++) {
      let s;
      do { const p = v[k]; s = ((l[q] + q * q) - (l[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < tam; q++) { while (z[k + 1] < q) k++; f[ini + q * inc] = (q - v[k]) ** 2 + l[v[k]]; }
  };
  for (let x = 0; x < w; x++) passo(x, w, h);
  for (let y = 0; y < h; y++) passo(y * w, 1, w);
  return Float32Array.from(f, Math.sqrt);
}

// Linhas de contorno do campo de distância no nível pedido
function contornos(d, w, h, nivel) {
  const prox = new Map(), chave = (x, y, lado) => (y * w + x) * 2 + lado; // lado 0: aresta de cima; 1: aresta da esquerda
  const pontos = new Map();
  const em = (x, y) => d[y * w + x] - nivel;
  const corte = (a, b) => a / (a - b);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const a = em(x, y), b = em(x + 1, y), c = em(x + 1, y + 1), e = em(x, y + 1);
    const n = (a < 0) | (b < 0) << 1 | (c < 0) << 2 | (e < 0) << 3;
    if (!n || n === 15) continue;
    const T = () => { const k = chave(x, y, 0); pontos.set(k, [x + corte(a, b), y]); return k; };
    const B = () => { const k = chave(x, y + 1, 0); pontos.set(k, [x + corte(e, c), y + 1]); return k; };
    const L = () => { const k = chave(x, y, 1); pontos.set(k, [x, y + corte(a, e)]); return k; };
    const R = () => { const k = chave(x + 1, y, 1); pontos.set(k, [x + 1, y + corte(b, c)]); return k; };
    const liga = (p, q) => prox.set(p, q);
    // o lado de dentro (menor que o nível) fica sempre à direita do caminho
    switch (n) {
      case 1: liga(L(), T()); break; case 2: liga(T(), R()); break; case 3: liga(L(), R()); break;
      case 4: liga(R(), B()); break; case 5: liga(L(), T()); liga(R(), B()); break; case 6: liga(T(), B()); break;
      case 7: liga(L(), B()); break; case 8: liga(B(), L()); break; case 9: liga(B(), T()); break;
      case 10: liga(T(), R()); liga(B(), L()); break; case 11: liga(B(), R()); break; case 12: liga(R(), L()); break;
      case 13: liga(R(), T()); break; case 14: liga(T(), L()); break;
    }
  }
  const voltas = [];
  while (prox.size) {
    const ini = prox.keys().next().value, volta = [];
    let k = ini;
    while (prox.has(k)) { volta.push(pontos.get(k)); const p = prox.get(k); prox.delete(k); k = p; }
    if (volta.length > 20) voltas.push(volta);
  }
  return voltas;
}

// ====================================================================
// FIGURAS desenhadas em código (centradas em 0,0; raio aproximado s)
// ====================================================================
function figura(g, tipo, s, cor) {
  g.save(); g.fillStyle = g.strokeStyle = cor; g.lineWidth = s * .13; g.lineCap = g.lineJoin = 'round';
  const el = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x * s, y * s, a * s, b * s, r, 0, TAU); g.fill(); };
  const poli = (n, r, ini = -Math.PI / 2) => { g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(Math.cos(ini + i * TAU / n) * r * s, Math.sin(ini + i * TAU / n) * r * s); g.closePath(); };
  switch (tipo) {
    case 'pata': el(0, .42, .56, .46); el(-.76, -.06, .22, .28, -.35); el(-.28, -.55, .22, .3, -.1); el(.28, -.55, .22, .3, .1); el(.76, -.06, .22, .28, .35); break;
    case 'garra': for (const x of [-.55, 0, .55]) { g.beginPath(); g.moveTo((x + .28) * s, -.95 * s); g.quadraticCurveTo((x + .12) * s, .2 * s, (x - .32) * s, .95 * s); g.quadraticCurveTo((x - .18) * s, 0, (x + .28) * s, -.95 * s); g.fill(); g.stroke(); } break;
    case 'ossos': g.lineWidth = s * .2; for (const a of [Math.PI / 4, -Math.PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-.65 * s, 0); g.lineTo(.65 * s, 0); g.stroke(); for (const x of [-.78, .78]) { el(x, -.15, .17, .17); el(x, .15, .17, .17); } g.restore(); } break;
    case 'pena': g.rotate(.7); g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(.5 * s, -.2 * s, .1 * s, .6 * s); g.lineTo(-.1 * s, .6 * s); g.quadraticCurveTo(-.5 * s, -.2 * s, 0, -s); g.fill(); g.lineWidth = s * .09; g.beginPath(); g.moveTo(0, .4 * s); g.lineTo(0, 1.05 * s); g.stroke(); break;
    case 'folha': g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(.95 * s, -.45 * s, .6 * s, .55 * s, 0, .65 * s); g.bezierCurveTo(-.6 * s, .55 * s, -.95 * s, -.45 * s, 0, -s); g.fill(); g.lineWidth = s * .1; g.beginPath(); g.moveTo(0, .5 * s); g.lineTo(0, s); g.stroke(); break;
    case 'escama': g.translate(0, -.35 * s); g.lineWidth = s * .12; for (const r of [.95, .62, .3]) { g.beginPath(); g.arc(0, 0, r * s, 0, Math.PI); g.stroke(); } break;
    case 'teia': g.lineWidth = s * .08; for (const r of [.9, .58, .28]) { poli(8, r); g.stroke(); } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(-Math.cos(a) * s, -Math.sin(a) * s); g.stroke(); } break;
    case 'colmeia': g.lineWidth = s * .12; poli(6, .95); g.stroke(); poli(6, .5); g.stroke(); break;
    case 'estrela': g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .42 : 1, a = -Math.PI / 2 + i * TAU / 10; g.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s); } g.closePath(); g.fill(); break;
    case 'gota': g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(.3 * s, -.35 * s, .65 * s, 0, .65 * s, .35 * s); g.arc(0, .35 * s, .65 * s, 0, Math.PI); g.bezierCurveTo(-.65 * s, 0, -.3 * s, -.35 * s, 0, -s); g.fill(); break;
  }
  g.restore();
}

// Emblemas próprios, em duas cores (caixa de -1 a 1)
function emblemaProprio(g, tipo, s, c1, c2) {
  g.save(); g.scale(s, s); g.lineJoin = 'round';
  const base = rgb(c1);
  const pinta = (cor, y0, y1) => { const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, css(clarear(cor, .22))); d.addColorStop(1, css(escurecer(cor, .22))); return d; };
  const almofada = () => { g.beginPath(); g.moveTo(0, .02); g.bezierCurveTo(.3, .02, .38, .26, .58, .48); g.bezierCurveTo(.78, .7, .56, .98, .3, .88); g.bezierCurveTo(.12, .81, -.12, .81, -.3, .88); g.bezierCurveTo(-.56, .98, -.78, .7, -.58, .48); g.bezierCurveTo(-.38, .26, -.3, .02, 0, .02); g.closePath(); g.fillStyle = pinta(base, 0, .95); g.fill(); };
  const dedos = [[-.74, .02, -.42], [-.27, -.36, -.12], [.27, -.36, .12], [.74, .02, .42]];
  const unha = (alt, larg) => { g.beginPath(); g.moveTo(-larg, 0); g.quadraticCurveTo(-larg * .9, -alt * .6, larg * .15, -alt); g.quadraticCurveTo(larg * 1.1, -alt * .5, larg, 0); g.quadraticCurveTo(0, larg * .8, -larg, 0); g.closePath(); g.fillStyle = pinta(rgb(c2), -alt, 0); g.fill(); };
  if (tipo === 'pata' || tipo === 'garras') {
    for (const [x, y, a] of dedos) {
      g.save(); g.translate(x, y); g.rotate(a); if (x > 0) g.scale(-1, 1);
      if (tipo === 'garras') { g.save(); g.translate(0, -.12); unha(.5, .11); g.restore(); }
      g.beginPath(); g.ellipse(0, 0, .19, .27, 0, 0, TAU); g.fillStyle = pinta(base, -.27, .27); g.fill();
      g.restore();
    }
    almofada();
  } else if (tipo === 'laminas') {
    for (const [x, y, a] of dedos) { g.save(); g.translate(x * .98, y + .24); g.rotate(a); if (x > 0) g.scale(-1, 1); unha(.8, .17); g.restore(); }
    almofada();
  } else if (tipo === 'arranhao') {
    for (const [x, t] of [[-.62, .8], [-.2, 1], [.22, 1], [.64, .8]]) {
      g.beginPath(); g.moveTo(x + .3 * t, -.95 * t); g.quadraticCurveTo(x + .2, .1, x - .28 * t, .95 * t); g.quadraticCurveTo(x - .06, 0, x + .3 * t, -.95 * t); g.closePath();
      g.fillStyle = pinta(base, -1, 1); g.strokeStyle = c1; g.lineWidth = .06; g.fill(); g.stroke();
    }
  }
  g.restore();
}

// ====================================================================
// PEÇAS CARREGADAS
// ====================================================================
const imagens = new Map();
function imagem(src) {
  if (!imagens.has(src)) imagens.set(src, new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('imagem')); i.src = src; }));
  return imagens.get(src);
}
let letraPronta = null;
const letra = () => letraPronta || (letraPronta = new FontFace('Estandarte', `url(${PECAS.letra})`).load().then(f => { document.fonts.add(f); }));
const svgFigura = nome => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 32 32">${PECAS.figuras[nome][1]}</svg>`);

// ====================================================================
// EMBLEMA: recorte da imagem enviada e bordado (fio dourado em volta)
// ====================================================================
function aparar(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) if (d[i] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const [r, g] = folha(x1 - x0 + 1, y1 - y0 + 1); g.drawImage(c, -x0, -y0); return r;
}
// Tira o fundo liso: apaga, a partir das bordas, o que tem a cor do fundo
function tirarFundo(c, tolerancia) {
  const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data;
  const visto = new Uint8Array(w * h), fila = new Int32Array(w * h); let n = 0;
  const cantos = [0, w - 1, (h - 1) * w, h * w - 1].map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
  const lim = tolerancia * 3;
  const longe = i => Math.min(...cantos.map(k => Math.abs(d[i * 4] - k[0]) + Math.abs(d[i * 4 + 1] - k[1]) + Math.abs(d[i * 4 + 2] - k[2])));
  const tenta = i => { if (!visto[i] && longe(i) <= lim) { visto[i] = 1; fila[n++] = i; } };
  for (let x = 0; x < w; x++) { tenta(x); tenta((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { tenta(y * w); tenta(y * w + w - 1); }
  for (let q = 0; q < n; q++) { const i = fila[q], x = i % w; if (x) tenta(i - 1); if (x < w - 1) tenta(i + 1); if (i >= w) tenta(i - w); if (i < w * (h - 1)) tenta(i + w); }
  for (let i = 0; i < visto.length; i++) if (visto[i]) d[i * 4 + 3] = 0;
  g.putImageData(im, 0, 0);
}
let emblemaGuardado = { chave: '', valor: null };
async function prepararEmblema(E) {
  const chave = [E.emblema, E.envio && E.envio.slice(-80), E.envio && E.envio.length, E.recorte, E.tolerancia, E.corEmblema, E.corEmblema2].join('|');
  if (emblemaGuardado.chave === chave) return emblemaGuardado.valor;
  let c = null, g;
  if (E.emblema === 'enviado') {
    if (E.envio) {
      const i = await imagem(E.envio), e = Math.min(1, 900 / Math.max(i.naturalWidth, i.naturalHeight));
      [c, g] = folha(i.naturalWidth * e, i.naturalHeight * e); g.drawImage(i, 0, 0, c.width, c.height);
      if (E.recorte === 'redondo') {
        const l = Math.min(c.width, c.height), [r, h] = folha(l, l);
        h.beginPath(); h.arc(l / 2, l / 2, l / 2 - 1, 0, TAU); h.clip(); h.drawImage(c, (l - c.width) / 2, (l - c.height) / 2); c = r;
      } else if (E.recorte === 'fundo') tirarFundo(c, E.tolerancia);
      c = aparar(c);
    }
  } else if (E.emblema.startsWith('figura:')) {
    const n = E.emblema.slice(7);
    if (PECAS.figuras[n]) { [c, g] = folha(640, 640); g.drawImage(await imagem(svgFigura(n)), 0, 0, 640, 640); c = aparar(c); }
  } else if (E.emblema !== 'nenhum') { [c, g] = folha(700, 700); g.translate(350, 350); emblemaProprio(g, E.emblema, 330, E.corEmblema, E.corEmblema2); c = aparar(c); }
  emblemaGuardado = { chave, valor: c };
  return c;
}

function bordarEmblema(arte, lado, esc) {
  const e = lado / Math.max(arte.width, arte.height), aw = arte.width * e, ah = arte.height * e, m = Math.ceil(34 * esc);
  const [c, g] = folha(aw + m * 2, ah + m * 2), w = c.width, h = c.height;
  g.imageSmoothingQuality = 'high'; g.drawImage(arte, m, m, aw, ah);
  const px = g.getImageData(0, 0, w, h).data;
  const fora = distancia(i => px[i * 4 + 3] > 110, w, h);
  // relevo de bordado: linhas diagonais e luz na beirada
  g.globalCompositeOperation = 'source-atop';
  const dentro = distancia(i => px[i * 4 + 3] <= 110, w, h);
  const [rl, rg] = folha(w, h), rd = rg.createImageData(w, h), b = 9 * esc;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, d = dentro[i]; if (!d) continue;
    let luz = Math.sin((x * .35 + y) * TAU / (5.2 * esc)) * .055;
    if (d < b) luz -= ((dentro[i + 1] - dentro[i - 1]) * -.5 + (dentro[i + w] - dentro[i - w]) * -.8) * .3 * (1 - d / b);
    const k = i * 4, v = luz > 0 ? 255 : 0; rd.data[k] = rd.data[k + 1] = rd.data[k + 2] = v; rd.data[k + 3] = Math.min(150, Math.abs(luz) * 255);
  }
  rg.putImageData(rd, 0, 0); g.drawImage(rl, 0, 0);
  // contorno preto e fio dourado torcido
  const [s, q] = folha(w, h), contorno = q.createImageData(w, h), R = 7 * esc;
  for (let i = 0; i < fora.length; i++) { const a = Math.max(0, Math.min(1, R + 4 * esc - fora[i])); contorno.data[i * 4] = 14; contorno.data[i * 4 + 1] = 10; contorno.data[i * 4 + 2] = 8; contorno.data[i * 4 + 3] = a * 255; }
  q.putImageData(contorno, 0, 0); q.drawImage(c, 0, 0);
  for (const v of contornos(fora, w, h, R + 2 * esc)) {
    const n = v.length, liso = v.map((_, i) => { let x = 0, y = 0; for (let k = -4; k <= 4; k++) { const p = v[(i + k + n * 4) % n]; x += p[0]; y += p[1]; } return [x / 9, y / 9]; });
    let area = 0; for (let i = 0; i < n; i++) { const a = liso[i], z = liso[(i + 1) % n]; area += a[0] * z[1] - z[0] * a[1]; }
    if (Math.abs(area) / 2 < 900 * esc * esc) continue; // furinho pequeno: sem fio
    const trilha = () => { q.beginPath(); liso.forEach(p => q.lineTo(p[0], p[1])); q.closePath(); };
    q.lineJoin = 'round';
    trilha(); q.strokeStyle = '#24160a'; q.lineWidth = 9.5 * esc; q.stroke();
    trilha(); q.strokeStyle = '#a87420'; q.lineWidth = 6.6 * esc; q.stroke();
    q.lineCap = 'round';
    let resto = 0;
    for (let i = 0; i < n; i++) {
      const a = liso[i], z = liso[(i + 1) % n], dx = z[0] - a[0], dy = z[1] - a[1], t = Math.hypot(dx, dy) || 1e-6; resto += t;
      if (resto < 5.6 * esc) continue; resto = 0;
      const ux = dx / t, uy = dy / t, k = 2.7 * esc;
      const risco = (desl, cor, larg) => { const x = a[0] + ux * desl, y = a[1] + uy * desl; q.strokeStyle = cor; q.lineWidth = larg; q.beginPath(); q.moveTo(x - uy * k - ux * k, y + ux * k - uy * k); q.lineTo(x + uy * k + ux * k, y - ux * k + uy * k); q.stroke(); };
      risco(0, '#ffe07a', 2.1 * esc); risco(2.7 * esc, '#5b390c', 1.3 * esc);
    }
  }
  return s;
}

// ====================================================================
// ESCUDO (desenhado na escala do estandarte em pé, 620 x 720)
// ====================================================================
const EX = 230, EY = 276; // canto do recorte da moldura no estandarte em pé
function caminhoEscudo(g, fora) {
  const [ax, ay, tx, ty, px, py, c1x, c1y, c2x, c2y, by] = fora ? [240, 290, 430, 320, 540, 282, 220, 680, 306, 868, 989] : [266, 320, 430, 342, 540, 312, 255, 662, 328, 852, 961];
  const X = x => x - EX, Y = y => y - EY, E = x => 1080 - x;
  g.beginPath(); g.moveTo(X(px), Y(py)); g.quadraticCurveTo(X(E(tx)), Y(ty), X(E(ax)), Y(ay));
  g.bezierCurveTo(X(E(c1x)), Y(c1y), X(E(c2x)), Y(c2y), X(px), Y(by)); g.bezierCurveTo(X(c2x), Y(c2y), X(c1x), Y(c1y), X(ax), Y(ay)); g.quadraticCurveTo(X(tx), Y(ty), X(px), Y(py)); g.closePath();
}
// Maior tamanho em que a figura inteira, com o fio, fica dentro do escudo
function ladoQueCabe(arte) {
  const [p, h] = folha(60, 60), k = 60 / Math.max(arte.width, arte.height), w = Math.max(1, Math.round(arte.width * k)), a = Math.max(1, Math.round(arte.height * k)); h.drawImage(arte, 0, 0, w, a);
  const d = h.getImageData(0, 0, w, a).data, [, g] = folha(620, 720), pts = []; caminhoEscudo(g, false);
  for (let y = 0; y < a; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) pts.push([(x + .5 - w / 2) / 60, (y + .5 - a / 2) / 60]);
  const cx = 540 - EX, cy = 600 - EY, folga = 20;
  let lado = 460;
  while (lado > 240 && pts.some(([x, y]) => !g.isPointInPath(cx + x * lado + Math.sign(x) * folga, cy + y * lado + Math.sign(y) * folga))) lado -= 10;
  return lado;
}
async function desenharEscudo(E, arte, esc) {
  const [c, g] = folha(620 * esc, 720 * esc); g.scale(esc, esc);
  const r = sorteio(E.semente + 77), cx = 540 - EX, cy = 620 - EY, c1 = E.escudo1, c2 = E.escudo2;
  g.save(); caminhoEscudo(g, false); g.clip();
  g.fillStyle = c1; g.fillRect(0, 0, 620, 720); g.fillStyle = c2;
  const tri = (...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  switch (E.divisao) {
    case 'metade': g.fillRect(cx, 0, 400, 720); break;
    case 'quartos': g.fillRect(cx, 0, 400, cy); g.fillRect(0, cy, cx, 500); break;
    case 'diagonal': tri(0, 0, 620, 620 * 1.05, 620, 720, 0, 720); break;
    case 'faixa': g.fillRect(0, cy - 130, 620, 700); break;
    case 'asna': tri(cx, cy - 10, 620, cy + 200, 620, 720, 0, 720, 0, cy + 200); break;
    case 'raios': for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, b = a + TAU / 16; tri(cx, cy, cx + Math.cos(a) * 700, cy + Math.sin(a) * 700, cx + Math.cos(b) * 700, cy + Math.sin(b) * 700); } break;
    case 'pontas': tri(0, 0, 210, 0, 0, 210); tri(620, 0, 410, 0, 620, 210); tri(cx, 520, 620, 720, 0, 720); break;
  }
  // veios da madeira
  const v = ruido(310, 180, 5, 120, 4, E.semente + 5);
  const veio = telaDeRuido(v, 310, 180, (n, d, i) => { const l = (n - .5) * 2.6; d[i] = d[i + 1] = d[i + 2] = l > 0 ? 255 : 0; d[i + 3] = Math.min(90, Math.abs(l) * (l > 0 ? 45 : 95)); });
  g.drawImage(veio, 0, 0, 620, 720);
  g.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const x = 60 + r() * 500, y = 60 + r() * 560, l = 40 + r() * 100, t = r() < .7 ? (r() - .5) * .5 : (r() - .5) * 2;
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1 + r() * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(t) * l, y + Math.cos(t) * l); g.stroke();
  }
  let d = g.createLinearGradient(0, 40, 0, 690); d.addColorStop(0, 'rgba(255,255,255,.1)'); d.addColorStop(.5, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = d; g.fillRect(0, 0, 620, 720);
  g.save(); g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 26 * esc; g.shadowOffsetY = 6 * esc; g.strokeStyle = '#000'; g.lineWidth = 8; caminhoEscudo(g, false); g.stroke(); g.restore();
  g.restore();
  if (arte) {
    const lado = ladoQueCabe(arte) * E.tamanho / 100, b = bordarEmblema(arte, lado * esc, esc);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    caminhoEscudoEscalado(g, esc); g.clip();
    g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 14 * esc; g.shadowOffsetX = 4 * esc; g.shadowOffsetY = 8 * esc;
    g.drawImage(b, cx * esc - b.width / 2, (cy - 20 + E.altura * 2) * esc - b.height / 2); g.restore();
  }
  g.drawImage(await imagem(PECAS.moldura), 0, 0, 620, 720);
  return c;
}
function caminhoEscudoEscalado(g, esc) { g.save(); g.scale(esc, esc); caminhoEscudo(g, true); g.restore(); }

// ====================================================================
// NOME em metal, com relevo
// ====================================================================
const semQuebra = t => t.trim().replace(/\s+/g, ' ');
function linhasDoNome(E, medir) {
  const nome = E.nome.trim();
  if (!nome) return [];
  if (nome.includes('\n')) return nome.split('\n').map(semQuebra).filter(Boolean).slice(0, MAX_LINHAS);
  const p = semQuebra(nome).split(' ');
  if (p.length === 1) return p;
  // escolhe a divisão em que a linha mais larga fica menor
  let melhor = null;
  const testar = linhas => { const m = Math.max(...linhas.map(medir)) * (1 + linhas.length * .06); if (!melhor || m < melhor.m) melhor = { m, linhas }; };
  const j = (a, b) => p.slice(a, b).join(' ');
  for (let i = 1; i < p.length; i++) { testar([j(0, i), j(i)]); if (p.length > 3) for (let k = i + 1; k < p.length; k++) testar([j(0, i), j(i, k), j(k)]); }
  return melhor.linhas;
}
function nomeEmMetal(E, larg, alt, teto) {
  const [, m] = folha(4, 4), fonte = t => `700 ${t}px Estandarte`;
  const medir = t => { m.font = fonte(100); return m.measureText(t).width; };
  const itens = linhasDoNome(E, medir).map(t => ({ t, tam: Math.min(teto, larg / medir(t) * 100) }));
  const comp = semQuebra(E.complemento);
  if (comp) itens.push({ t: comp, tam: Math.min(teto * .62, larg / medir(comp) * 100) });
  if (!itens.length) return null;
  const ENTRE = .93; let total = itens.reduce((a, i) => a + i.tam * ENTRE, 0);
  if (total > alt) { const f = alt / total; itens.forEach(i => { i.tam *= f; }); total = alt; }
  const M = 40, [c, g] = folha(larg + M * 2, total + M * 2), w = c.width, h = c.height;
  g.font = fonte(80); g.textAlign = 'center'; g.fillStyle = '#fff';
  let y = M; const faixas = [];
  for (const i of itens) { g.font = fonte(i.tam); g.fillText(i.t, w / 2, y + i.tam * .72); faixas.push([y + i.tam * .04, y + i.tam * .78]); y += i.tam * ENTRE; }
  const im = g.getImageData(0, 0, w, h), d = im.data, dist = distancia(i => d[i * 4 + 3] < 128, w, h);
  const larguraBisel = Math.max(4, itens[0].tam * .062), alturaPx = new Float32Array(w * h);
  const amassado = ruido(w, h, 26, 20, 3, E.semente + 31);
  for (let i = 0; i < alturaPx.length; i++) { const k = Math.min(1, dist[i] / larguraBisel); alturaPx[i] = k * larguraBisel * .95 + amassado[i] * 2.6; }
  const metal = rgb(E.corNome || E.metal), alto = clarear(metal, .52), baixo = escurecer(metal, .12);
  const luz = [-.42, -.7, .58];
  for (let yy = 1; yy < h - 1; yy++) {
    const f = faixas.find(k => yy < k[1] + 12) || faixas[faixas.length - 1], base = mistura(alto, baixo, Math.max(0, Math.min(1, (yy - f[0]) / (f[1] - f[0]))));
    for (let x = 1; x < w - 1; x++) {
      const i = yy * w + x; if (!d[i * 4 + 3]) continue;
      // inclinação média de 3x3, para o relevo não serrilhar
      const nx = -(alturaPx[i + 1] - alturaPx[i - 1] + alturaPx[i + 1 + w] - alturaPx[i - 1 + w] + alturaPx[i + 1 - w] - alturaPx[i - 1 - w]) / 6;
      const ny = -(alturaPx[i + w] - alturaPx[i - w] + alturaPx[i + w + 1] - alturaPx[i - w + 1] + alturaPx[i + w - 1] - alturaPx[i - w - 1]) / 6;
      const n = 1 / Math.hypot(nx, ny, 1), l = (nx * luz[0] + ny * luz[1] + luz[2]) * n;
      const v = .36 + Math.max(0, l) * 1.08, br = Math.max(0, l - .8) * 330;
      for (let k = 0; k < 3; k++) d[i * 4 + k] = base[k] * v + br;
    }
  }
  g.putImageData(im, 0, 0);
  return { c, w, h, margem: M };
}
function pousarNome(g, n, cx, cy) {
  const x = Math.round(cx - n.w / 2), y = Math.round(cy - n.h / 2);
  g.save(); g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 16; g.shadowOffsetX = 3; g.shadowOffsetY = 7;
  g.drawImage(n.c, x, y); g.shadowBlur = 7; g.shadowOffsetX = 1; g.shadowOffsetY = 3; g.drawImage(n.c, x, y); g.restore();
}

// ====================================================================
// TECIDO
// ====================================================================
function furo(g, x, y, s, r) { // rasgo irregular, mais alto que largo
  const n = 6 + Math.floor(r() * 3), ini = r() * TAU; g.moveTo(x + Math.cos(ini) * s * .5, y + Math.sin(ini) * s);
  for (let i = 1; i < n; i++) { const a = ini + i * TAU / n, k = .6 + r() * .6; g.lineTo(x + Math.cos(a) * s * .5 * k, y + Math.sin(a) * s * k); }
  g.closePath();
}
// contorno: caminho de fora; campo: caminho do miolo; moldes: medidas do formato
function tecido(E, W, H, F) {
  const [c, g] = folha(W, H), r = sorteio(E.semente + 11), cor = rgb(E.tecido), metal = rgb(E.metal);
  const trilha = pts => { g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); };
  trilha(F.contorno); g.fillStyle = '#1b1210'; g.fill();
  // miolo
  g.save(); trilha(F.campo); g.clip();
  g.fillStyle = css(mistura(cor, [0, 0, 0], .16)); g.fillRect(0, 0, W, H);
  g.fillStyle = css(escurecer(cor, .62)); trilha(F.sombra); g.fill();
  for (const [x, y, raio, a] of F.luzes) { const b = g.createRadialGradient(x, y, 0, x, y, raio); b.addColorStop(0, css(cor.map(v => Math.min(255, v * F.claridade + 6)), a)); b.addColorStop(1, css(cor, 0)); g.fillStyle = b; g.fillRect(0, 0, W, H); }
  if (E.padrao !== 'nenhum') {
    const tinta = css(mistura(clarear(cor, .42), metal, .4), E.forca / 100);
    let linha = 0;
    for (let y = F.y0; y < H; y += 53.5, linha++) for (let x = F.x0 + (linha % 2 ? -43 : 0); x < W; x += 86) { g.save(); g.translate(x, y); figura(g, E.padrao, 16, tinta); g.restore(); }
  }
  for (let i = 0; i < F.dobras; i++) { // dobras leves
    const x = W * r(), l = 60 + r() * 120, b = g.createLinearGradient(x - l, 0, x + l, 0), a = .05 + r() * .09, k = i % 2 ? '255,255,255' : '0,0,0';
    b.addColorStop(0, `rgba(${k},0)`); b.addColorStop(.5, `rgba(${k},${i % 2 ? a * .6 : a * 1.5})`); b.addColorStop(1, `rgba(${k},0)`); g.fillStyle = b; g.fillRect(0, 0, W, H);
  }
  const vin = g.createLinearGradient(0, F.y0, 0, H); vin.addColorStop(0, 'rgba(0,0,0,.22)'); vin.addColorStop(.12, 'rgba(0,0,0,0)'); vin.addColorStop(.7, 'rgba(0,0,0,0)'); vin.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vin; g.fillRect(0, 0, W, H);
  g.restore();
  // debruns de metal com brilho irregular
  g.save(); g.lineJoin = 'miter'; g.miterLimit = 20;
  const brilho = (x0, y0, x1, y1) => { const b = g.createLinearGradient(x0, y0, x1, y1), n = 14; for (let i = 0; i <= n; i++) { const k = r(); b.addColorStop(i / n, css(k > .5 ? clarear(metal, (k - .5) * 1.2) : escurecer(metal, (.5 - k) * .9))); } return b; };
  trilha(F.campo); g.strokeStyle = '#0d0808'; g.lineWidth = 12; g.stroke();
  trilha(F.debrum); g.strokeStyle = brilho(...F.eixo); g.lineWidth = 6; g.stroke();
  g.strokeStyle = brilho(...F.eixo); g.lineWidth = 4; for (const [a, b, x, y] of F.fios) { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); }
  g.restore();
  g.globalCompositeOperation = 'source-atop';
  // trama do pano
  const [t, tg] = folha(3, 3); tg.fillStyle = 'rgba(0,0,0,.13)'; tg.fillRect(0, 0, 3, 1); tg.fillRect(0, 0, 1, 3); tg.fillStyle = 'rgba(255,255,255,.03)'; tg.fillRect(1, 1, 2, 2);
  g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, W, H);
  // manchas de fuligem
  const q = 8, mw = Math.ceil(W / q), mh = Math.ceil(H / q), corte = .69 - E.desgaste * .0016;
  const mancha = telaDeRuido(ruido(mw, mh, 20, 15, 4, E.semente + 3), mw, mh, (n, d, i) => { d[i + 3] = Math.max(0, Math.min(150, (n - corte) * 950)); });
  g.imageSmoothingQuality = 'high'; if (E.desgaste) g.drawImage(mancha, 0, 0, W, H);
  // rasgos e furos: primeiro a beirada queimada, depois o corte
  const nf = Math.round(E.desgaste / 100 * F.furos), nr = Math.round(E.desgaste / 100 * F.rasgos);
  const cortes = [];
  for (let i = 0; i < nf; i++) { const [x0, y0, x1, y1] = F.lugares[Math.floor(r() * F.lugares.length)], p = new Path2D(); furo(p, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 12 + r() * 26, r); cortes.push(p); }
  for (let i = 0; i < nr; i++) { const [x, y] = F.barra(r()), h = (24 + r() ** 2 * 80) * F.altRasgo, l = 8 + r() * 10, p = new Path2D(); p.moveTo(x - l, y + 60); p.lineTo(x - l * .7, y - h * .3); p.lineTo(x + (r() - .5) * 8, y - h); p.lineTo(x + l * .8, y - h * .25); p.lineTo(x + l, y + 60); p.closePath(); cortes.push(p); }
  g.save(); g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 16; g.strokeStyle = 'rgba(10,6,5,.95)'; g.lineWidth = 6; g.lineJoin = 'round'; for (const p of cortes) { g.stroke(p); g.stroke(p); } g.restore();
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const p of cortes) g.fill(p);
  return c;
}
// Beirada de baixo desfiada entre dois pontos
function desfiar(a, b, r, amp) { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14), v = []; let k = 0; for (let i = 1; i < n; i++) { k = k * .6 + (r() - .5) * amp; v.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + k]); } return v; }
function haste(g, x0, x1, y0, y1) { const b = g.createLinearGradient(0, y0, 0, y1); b.addColorStop(0, '#2b160a'); b.addColorStop(.3, '#8a5a30'); b.addColorStop(.55, '#6b4220'); b.addColorStop(1, '#1d0e06'); g.fillStyle = b; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
function alca(g, x, y, w, h, E, borda) { g.fillStyle = css(escurecer(rgb(E.tecido), .5)); g.fillRect(x, y, w, h); g.strokeStyle = E.metal; g.lineWidth = borda; g.strokeRect(x + borda / 2, y + borda / 2, w - borda, h - borda); }

// ====================================================================
// OS DOIS FORMATOS
// ====================================================================
async function desenharEmPe(E) {
  const W = 1080, H = 1920, [c, g] = folha(W, H), arte = await prepararEmblema(E), r = sorteio(E.semente + 21);
  await letra();
  const contorno = [[130, 178], [950, 178], [950, 1819], ...desfiar([950, 1817], [540, 1572], r, 13), [540, 1572], ...desfiar([540, 1572], [130, 1817], r, 13), [130, 1819]];
  const pano = tecido(E, W, H, {
    contorno, campo: [[164, 204], [916, 204], [916, 1768], [540, 1542], [164, 1768]], debrum: [[158, 198], [922, 198], [922, 1779], [540, 1549], [158, 1779]],
    sombra: [[540, 840], [916, 1014], [916, 1900], [164, 1900], [164, 1014]], fios: [[136, 182, 136, 1812], [944, 182, 944, 1812]], eixo: [0, 180, 0, 1800],
    luzes: [[690, 240, 420, .8], [220, 900, 330, .5], [880, 720, 300, .4], [600, 1480, 360, .22]], claridade: 1.12, x0: 173, y0: 222, dobras: 7, furos: 9, rasgos: 17, altRasgo: 1,
    lugares: [[150, 1380, 930, 1560], [150, 1380, 930, 1560], [150, 1500, 380, 1700], [700, 1500, 930, 1700], [150, 215, 215, 700], [870, 215, 930, 700]],
    barra: t => { const x = 150 + t * 780; return [x, 1572 + Math.abs(x - 540) * .598]; },
  });
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.drawImage(pano, 0, 0); g.restore();
  // haste, corda, ponteiras e alças
  haste(g, 84, 996, 146, 182);
  g.strokeStyle = '#75532c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(102, 150); g.lineTo(540, 22); g.lineTo(978, 150); g.stroke();
  g.fillStyle = '#75532c'; g.beginPath(); g.arc(540, 22, 14, 0, TAU); g.fill();
  for (const e of [1, -1]) { g.save(); if (e < 0) { g.translate(W, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(19, 164); g.lineTo(84, 128); g.lineTo(84, 200); g.closePath(); g.fillStyle = E.metal; g.fill(); g.strokeStyle = '#100a08'; g.lineWidth = 4; g.stroke(); g.restore(); }
  for (let i = 0; i < 6; i++) alca(g, 154 + i * 146, 134, 42, 66, E, 4);
  const esc = await desenharEscudo(E, arte, 1);
  g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 34; g.shadowOffsetX = 8; g.shadowOffsetY = 18; g.drawImage(esc, EX, EY); g.restore();
  const n = nomeEmMetal(E, 630, 400, 176); if (n) pousarNome(g, n, 540, 1204);
  return c;
}
async function desenharDeitado(E) {
  const W = 2880, H = 600, [c, g] = folha(W, H), arte = await prepararEmblema(E), r = sorteio(E.semente + 21);
  await letra();
  g.drawImage(await imagem(PECAS.parede), 0, 0, W, H);
  // juntas da parede, vistas pelos rasgos
  g.fillStyle = 'rgba(0,0,0,.6)'; for (const y of [76, 216, 352, 474]) g.fillRect(331, y, 2218, 7);
  const contorno = [[332, 32], [2548, 32], [2548, 568], ...desfiar([2548, 566], [332, 566], r, 9), [332, 568]];
  const pano = tecido(E, W, H, {
    contorno, campo: [[364, 60], [2520, 60], [2520, 545], [364, 545]], debrum: [[358, 54], [2526, 54], [2526, 551], [358, 551]],
    sombra: [[364, 60], [1150, 60], [1150, 545], [364, 545]], fios: [[336, 34, 336, 562], [2544, 34, 2544, 562], [336, 33, 2544, 33]], eixo: [336, 0, 2544, 0],
    luzes: [[2450, 330, 620, .6], [1400, 420, 520, .4], [420, 330, 300, .4], [1900, 120, 500, .25]], claridade: .95, x0: 373, y0: 78, dobras: 14, furos: 12, rasgos: 24, altRasgo: .8,
    lugares: [[1160, 65, 2500, 120], [1160, 440, 2500, 540], [2380, 70, 2510, 530], [380, 70, 500, 530], [980, 70, 1190, 530]],
    barra: t => [350 + t * 2180, 566],
  });
  g.save(); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.drawImage(pano, 0, 0); g.restore();
  for (let i = 0; i < 15; i++) alca(g, 357 + i * 152.9, 4, 26, 47, E, 3);
  // luz das tochas: pontas quentes, meio mais escuro
  g.save(); g.beginPath(); g.rect(331, 33, 2218, 536); g.clip();
  const l = g.createLinearGradient(331, 0, 2549, 0); l.addColorStop(0, 'rgba(120,60,25,.2)'); l.addColorStop(.12, 'rgba(0,0,0,.24)'); l.addColorStop(.5, 'rgba(0,0,0,.34)'); l.addColorStop(.88, 'rgba(0,0,0,.22)'); l.addColorStop(1, 'rgba(120,60,25,.22)'); g.fillStyle = l; g.fillRect(331, 33, 2218, 536); g.restore();
  const k = 440 / 604, esc = await desenharEscudo(E, arte, k);
  g.save(); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 30; g.shadowOffsetX = 6; g.shadowOffsetY = 14; g.drawImage(esc, 740 - (540 - EX) * k, 46 - 6 * k); g.restore();
  const n = nomeEmMetal(E, 1200, 400, 248), cy = 268; if (n) pousarNome(g, n, 1831, cy);
  // filete com o símbolo do tecido
  const m = rgb(E.metal), simbolo = E.padrao !== 'nenhum';
  for (const e of [-1, 1]) { const a = 1831 + e * (simbolo ? 40 : 0), z = 1831 + e * 420, b = g.createLinearGradient(a, 0, z, 0); b.addColorStop(0, css(m, .9)); b.addColorStop(1, css(m, 0)); g.fillStyle = b; g.beginPath(); g.moveTo(a, 505.5); g.lineTo(z, 507.5); g.lineTo(z, 508.5); g.lineTo(a, 510.5); g.fill(); }
  if (simbolo) { g.save(); g.translate(1831, 507); figura(g, E.padrao, 18, E.metal); g.restore(); }
  return c;
}

// ====================================================================
// ABA NA FERRAMENTA
// ====================================================================
const GUARDADO = 'gatundo-estandarte';
const PADRAO = { nome: 'Nome do Clã', complemento: '', tecido: '#2f4468', metal: '#b4c4e4', corNome: '', padrao: 'pata', forca: 45, emblema: 'garras', corEmblema: '#1c8a72', corEmblema2: '#e8405a', envio: '', recorte: 'nenhum', tolerancia: 18, tamanho: 100, altura: 0, divisao: 'metade', escudo1: '#f0e2b0', escudo2: '#d2bb77', desgaste: 60, semente: 7 };
let E = { ...PADRAO }, formato = 'pe';
try { E = limpar(JSON.parse(localStorage.getItem(GUARDADO))); } catch (e) {}
// Aceita só campos conhecidos e do tipo certo (projeto aberto do computador ou guardado no navegador)
function limpar(o) {
  const n = { ...PADRAO };
  if (!o || typeof o !== 'object') return n;
  for (const k of Object.keys(PADRAO)) if (typeof o[k] === typeof PADRAO[k]) n[k] = o[k];
  for (const k of ['tecido', 'metal', 'corEmblema', 'corEmblema2', 'escudo1', 'escudo2']) if (!/^#[0-9a-f]{6}$/i.test(n[k])) n[k] = PADRAO[k];
  if (n.corNome && !/^#[0-9a-f]{6}$/i.test(n.corNome)) n.corNome = '';
  if (n.envio && !/^data:image\//.test(n.envio)) n.envio = '';
  const limites = { forca: [10, 90], tolerancia: [2, 60], tamanho: [50, 130], altura: [-40, 40], desgaste: [0, 100] };
  for (const [k, [a, b]] of Object.entries(limites)) n[k] = Math.max(a, Math.min(b, n[k] || 0));
  if (!PADROES.some(p => p[0] === n.padrao)) n.padrao = PADRAO.padrao;
  if (!DIVISOES.some(p => p[0] === n.divisao)) n.divisao = PADRAO.divisao;
  return n;
}

const aba = document.getElementById('aba-estandarte');
const opcoes = l => l.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
aba.innerHTML = `
  <div>
    <section class="painel">
      <h2>1. Nome e estilo</h2>
      <label for="e-nome">Nome do clã</label>
      <textarea id="e-nome" data-k="nome" style="min-height:58px" maxlength="80"></textarea>
      <p class="dica">Use Enter para escolher onde a linha quebra.</p>
      <label for="e-complemento">Complemento, em letra menor (opcional)</label>
      <input type="text" id="e-complemento" data-k="complemento" maxlength="40" placeholder="Ex.: Ventre Dourado">
      <label for="e-estilo">Começar com as cores de um clã</label>
      <div class="linha"><select id="e-estilo"><option value="">Escolha...</option>${ESTILOS.map((e, i) => `<option value="${i}">${e[0].replace('&', '&amp;')}</option>`).join('')}</select>
      <button class="botao contorno" type="button" id="e-sortear" style="flex:0 0 auto">Sortear</button></div>
    </section>
    <section class="painel">
      <h2>2. Emblema</h2>
      <label for="e-emblema">Figura</label>
      <select id="e-emblema" data-k="emblema">
        <option value="enviado">Minha imagem (enviar)</option>
        <optgroup label="Patas e garras (cores à escolha)"><option value="garras">Pata com garras</option><option value="pata">Pata</option><option value="laminas">Garras afiadas</option><option value="arranhao">Arranhão</option></optgroup>
        <optgroup label="Figuras prontas">${opcoes(Object.entries(PECAS.figuras).map(([k, f]) => ['figura:' + k, f[0]]))}</optgroup>
        <option value="nenhum">Sem emblema</option>
      </select>
      <div id="e-envio-caixa">
        <label for="e-envio">Imagem do emblema</label>
        <input type="file" id="e-envio" accept="image/*">
        <p class="dica" id="e-envio-dica">O melhor é um PNG com fundo transparente.</p>
        <label for="e-recorte">Recorte</label>
        <select id="e-recorte" data-k="recorte"><option value="nenhum">Já tem fundo transparente</option><option value="fundo">Tirar o fundo liso</option><option value="redondo">Recortar em círculo</option></select>
        <div id="e-tolerancia-caixa"><label for="e-tolerancia">Quanto do fundo tirar</label><input type="range" id="e-tolerancia" data-k="tolerancia" min="2" max="60"></div>
      </div>
      <div class="linha cores" id="e-cores-emblema"><label>Cor da pata <input type="color" data-k="corEmblema"></label><label id="e-cor2">Cor das garras <input type="color" data-k="corEmblema2"></label></div>
      <label for="e-tamanho">Tamanho</label><input type="range" id="e-tamanho" data-k="tamanho" min="50" max="130">
      <label for="e-altura">Subir ou descer</label><input type="range" id="e-altura" data-k="altura" min="-40" max="40">
    </section>
    <section class="painel">
      <h2>3. Escudo</h2>
      <label for="e-divisao">Divisão</label>
      <select id="e-divisao" data-k="divisao">${opcoes(DIVISOES)}</select>
      <div class="linha cores"><label>Cor 1 <input type="color" data-k="escudo1"></label><label id="e-escudo2">Cor 2 <input type="color" data-k="escudo2"></label></div>
    </section>
    <section class="painel">
      <h2>4. Tecido</h2>
      <div class="linha cores"><label>Tecido <input type="color" data-k="tecido"></label><label>Bordas e ponteiras <input type="color" data-k="metal"></label><label>Nome <input type="color" id="e-cor-nome"></label></div>
      <label class="check"><input type="checkbox" id="e-nome-igual"> Nome na mesma cor das bordas</label>
      <label for="e-padrao">Desenho do tecido</label>
      <select id="e-padrao" data-k="padrao">${opcoes(PADROES)}</select>
      <div id="e-forca-caixa"><label for="e-forca">Força do desenho</label><input type="range" id="e-forca" data-k="forca" min="10" max="90"></div>
      <label for="e-desgaste">Marcas de batalha (rasgos e fuligem)</label>
      <div class="linha"><input type="range" id="e-desgaste" data-k="desgaste" min="0" max="100"><button class="botao contorno" type="button" id="e-embaralhar" style="flex:0 0 auto" title="Muda o lugar dos rasgos e das manchas">Embaralhar</button></div>
    </section>
    <section class="painel">
      <h2>5. Colocar no site</h2>
      <p class="dica">Baixe as duas imagens prontas para o site e guarde cada uma na pasta indicada. Depois, em clas-dados.js, troque um dos espaços vazios (nome: "") pelo texto abaixo.</p>
      <p class="dica" id="e-destinos"></p>
      <textarea id="e-codigo" aria-label="Texto para clas-dados.js" readonly style="min-height:190px;font-family:monospace;font-size:.82rem"></textarea>
      <div class="acoes"><button class="botao contorno" type="button" id="e-site">Baixar imagens do site</button><button class="botao contorno" type="button" id="e-copiar">Copiar texto</button></div>
    </section>
    <section class="painel">
      <h2>6. Continuar depois</h2>
      <p class="dica">O último estandarte fica guardado neste navegador. Para manter vários, salve um projeto de cada.</p>
      <div class="acoes"><button class="botao contorno" type="button" id="e-salvar">Salvar projeto</button><button class="botao contorno" type="button" id="e-abrir">Abrir projeto</button><button class="botao contorno" type="button" id="e-novo">Começar do zero</button></div>
      <input type="file" id="e-arquivo" accept=".json,application/json" hidden>
    </section>
  </div>
  <div class="palco">
    <div class="formatos abas" role="group" aria-label="Formato do estandarte"><button type="button" data-formato="pe">Em pé (1080 x 1920)</button><button type="button" data-formato="deitado">Deitado, com tochas (2880 x 600)</button></div>
    <div class="palco-quadro" style="margin-top:12px"><canvas id="e-tela" width="1080" height="1920" aria-label="Prévia do estandarte"></canvas></div>
    <div class="acoes">
      <button class="botao" type="button" id="e-baixar">Baixar PNG</button>
      <button class="botao contorno" type="button" id="e-baixar-dois">Baixar os 2 formatos</button>
      <button class="botao contorno" type="button" id="e-post">Usar em um post</button>
    </div>
    <p class="aviso" id="e-aviso" role="status" hidden></p>
  </div>`;

const $ = id => document.getElementById(id);
const avisar = t => { $('e-aviso').textContent = t; $('e-aviso').hidden = !t; };
const nomeLimpo = () => semQuebra(E.nome.replace(/\n/g, ' ') + ' ' + E.complemento);
const arquivo = () => window.GERADOR.slug(nomeLimpo() || 'novo-cla');

function mostrar() { // leva o estado para os campos
  aba.querySelectorAll('[data-k]').forEach(el => { el.value = E[el.dataset.k]; });
  $('e-nome-igual').checked = !E.corNome; $('e-cor-nome').value = E.corNome || E.metal; $('e-cor-nome').disabled = !E.corNome;
  ajustarCampos();
}
function ajustarCampos() {
  $('e-envio-caixa').hidden = E.emblema !== 'enviado';
  $('e-tolerancia-caixa').hidden = E.recorte !== 'fundo';
  $('e-cores-emblema').hidden = !['garras', 'pata', 'laminas', 'arranhao'].includes(E.emblema);
  $('e-cor2').hidden = !['garras', 'laminas'].includes(E.emblema);
  $('e-escudo2').hidden = E.divisao === 'liso';
  $('e-forca-caixa').hidden = E.padrao === 'nenhum';
  aba.querySelectorAll('[data-formato]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.formato === formato)));
  const a = arquivo();
  $('e-destinos').textContent = `Em pé: img/clas/${a}.webp. Deitado: img/clas/faixas/${a}-faixa.webp.`;
  $('e-codigo').value = `  {\n    nome: ${JSON.stringify(nomeLimpo())},\n    imagem: "img/clas/${a}.webp",\n    faixa: "img/clas/faixas/${a}-faixa.webp",\n    texto: "",\n    fundador: "", especialidade: "", cores: "",\n    especie: "", biomas: "", governo: "",\n  },`;
}

const gerar = f => (f === 'pe' ? desenharEmPe : desenharDeitado)(E);
let marcado = false, desenhando = false;
async function atualizar() { // um desenho por vez; se algo mudar no meio, refaz no fim
  marcado = true; if (desenhando) return;
  desenhando = true;
  try {
    while (marcado) {
      marcado = false; await new Promise(r => setTimeout(r, 30)); if (marcado) continue;
      const c = await gerar(formato), t = $('e-tela'); t.width = c.width; t.height = c.height; t.getContext('2d').drawImage(c, 0, 0);
      avisar(E.emblema === 'enviado' && !E.envio ? 'Escolha a imagem do emblema no passo 2.' : E.emblema === 'enviado' && !emblemaGuardado.valor ? 'O recorte apagou a imagem inteira. Diminua "Quanto do fundo tirar" ou escolha outro recorte.' : '');
    }
  } catch (e) { avisar(e.message === 'imagem' ? 'Não foi possível abrir essa imagem. Tente um arquivo PNG, JPG ou WebP.' : 'Não foi possível desenhar o estandarte: ' + e.message); }
  desenhando = false;
}
function mudou() {
  ajustarCampos(); atualizar();
  try { localStorage.setItem(GUARDADO, JSON.stringify(E)); }
  catch (e) { try { localStorage.setItem(GUARDADO, JSON.stringify({ ...E, envio: '' })); } catch (e2) {} } // imagem grande demais: guarda o resto
}

aba.querySelectorAll('[data-k]').forEach(el => el.addEventListener('input', () => { const k = el.dataset.k; E[k] = typeof PADRAO[k] === 'number' ? +el.value : el.value; if (k === 'metal' && !E.corNome) $('e-cor-nome').value = E.metal; mudou(); }));
$('e-nome-igual').addEventListener('change', e => { E.corNome = e.target.checked ? '' : E.metal; mostrar(); mudou(); });
$('e-cor-nome').addEventListener('input', e => { E.corNome = e.target.value; mudou(); });
$('e-estilo').addEventListener('change', e => { if (e.target.value === '') return; usarEstilo(ESTILOS[+e.target.value]); mostrar(); mudou(); });
function usarEstilo([, tecido, metal, escudo1, escudo2, padrao, divisao, corNome = '']) { Object.assign(E, { tecido, metal, escudo1, escudo2, padrao, divisao, corNome }); }
$('e-sortear').addEventListener('click', () => { // cores que combinam: tecido escuro, metal claro e escudo em contraste
  const s = Math.random, hsl = (h, sa, l) => { const a = sa * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const t = s() * 360, claro = s() < .5, h2 = s() < .5 ? t : t + 150 + s() * 60, item = l => l[Math.floor(s() * l.length)][0];
  Object.assign(E, { tecido: hsl(t, .45 + s() * .3, .22 + s() * .12), metal: s() < .5 ? hsl(38 + s() * 12, .75, .58) : hsl(220, .3, .8), corNome: '', escudo1: claro ? hsl(45, .6, .82) : hsl(h2 % 360, .55, .36), escudo2: claro ? hsl(42, .45, .66) : hsl(h2 % 360, .55, .24), padrao: item(PADROES.slice(0, -1)), divisao: item(DIVISOES), semente: Math.floor(s() * 1e6) });
  $('e-estilo').value = ''; mostrar(); mudou();
});
$('e-embaralhar').addEventListener('click', () => { E.semente = Math.floor(Math.random() * 1e6); mudou(); });
$('e-envio').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  const url = URL.createObjectURL(f);
  try {
    const i = await imagem(url), k = Math.min(1, 900 / Math.max(i.naturalWidth, i.naturalHeight)), [c, g] = folha(i.naturalWidth * k, i.naturalHeight * k);
    g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data; let furado = false; for (let p = 3; p < d.length && !furado; p += 4) furado = d[p] < 250;
    E.envio = c.toDataURL('image/webp', .92); E.recorte = furado ? 'nenhum' : 'fundo';
    $('e-envio-dica').textContent = 'Usando: ' + f.name + (furado ? '' : '. Ela não tem fundo transparente, então o fundo liso foi tirado.');
    mostrar(); mudou();
  } catch (erro) { avisar('Não foi possível abrir essa imagem. Tente um arquivo PNG, JPG ou WebP.'); }
  URL.revokeObjectURL(url); imagens.delete(url); e.target.value = '';
});
aba.querySelectorAll('[data-formato]').forEach(b => b.addEventListener('click', () => { formato = b.dataset.formato; ajustarCampos(); atualizar(); }));

const paraBlob = (c, tipo, q) => new Promise(r => c.toBlob(r, tipo, q));
function baixar(blob, nome) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return new Promise(r => setTimeout(r, 400)); }
const NOMES = { pe: 'em-pe', deitado: 'deitado' };
const baixarPNG = async f => baixar(await paraBlob(await gerar(f), 'image/png'), `estandarte-${arquivo()}-${NOMES[f]}.png`);
$('e-baixar').addEventListener('click', () => baixarPNG(formato));
$('e-baixar-dois').addEventListener('click', async () => { await baixarPNG('pe'); await baixarPNG('deitado'); });
$('e-site').addEventListener('click', async () => {
  for (const f of ['pe', 'deitado']) {
    const c = await gerar(f), [d, g] = f === 'pe' ? folha(1056, 1824) : folha(1680, 350); g.imageSmoothingQuality = 'high';
    if (f === 'pe') g.drawImage(c, -12, -4); else g.drawImage(c, 0, 0, 1680, 350);
    const b = await paraBlob(d, 'image/webp', .86);
    if (b.type !== 'image/webp') { avisar('Este navegador não cria imagens WebP. Abra a ferramenta no Chrome ou no Edge para baixar as imagens do site.'); return; }
    await baixar(b, arquivo() + (f === 'pe' ? '' : '-faixa') + '.webp');
  }
});
$('e-copiar').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('e-codigo').value); } catch (e) { $('e-codigo').select(); document.execCommand('copy'); } $('e-copiar').textContent = 'Copiado!'; setTimeout(() => { $('e-copiar').textContent = 'Copiar texto'; }, 1600); });
$('e-post').addEventListener('click', async () => window.GERADOR.usarNoPost(await paraBlob(await desenharEmPe(E), 'image/png'), nomeLimpo()));
$('e-salvar').addEventListener('click', () => baixar(new Blob([JSON.stringify(E)], { type: 'application/json' }), `estandarte-${arquivo()}.json`));
$('e-abrir').addEventListener('click', () => $('e-arquivo').click());
$('e-arquivo').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; e.target.value = '';
  try { const o = JSON.parse(await f.text()); if (!o || typeof o.tecido !== 'string') throw 0; E = limpar(o); mostrar(); mudou(); } catch (erro) { avisar('Esse arquivo não é um projeto de estandarte.'); }
});
$('e-novo').addEventListener('click', () => { E = { ...PADRAO }; $('e-estilo').value = ''; mostrar(); mudou(); });

mostrar();
let aberta = false;
window.ESTANDARTE = { abrir() { if (!aberta) { aberta = true; atualizar(); } } };
})();
