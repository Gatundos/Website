// Livro folheável das Crônicas da Era das Sombras.
//
// COMO USAR EM QUALQUER PÁGINA DO SITE
//   <link rel="stylesheet" href="livro.css">
//   <script src="livro.js"></script>
//   <button type="button" data-abrir-livro>Abrir o livro</button>
// Para abrir direto em um conto: data-abrir-livro="id-do-conto".
// Link que já abre o livro: cronicas.html#livro ou cronicas.html#livro-id-do-conto
//
// Os contos vêm de cronicas-dados.js: ao mudar um texto lá, as páginas,
// a numeração e o sumário deste livro se refazem sozinhos.
// A biblioteca de virar página só é baixada quando alguém abre o livro.
(() => {
  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const CAPA = 'img/livro-capa.jpg'; // proporção 1 : 1,42 (ex.: 1080 x 1534)
  const LINK_LIVROS = document.currentScript?.dataset.livros || 'livros.html';
  const raiz = el('dialog', 'livro livro-tela');
  raiz.setAttribute('aria-label', 'Livro das Crônicas da Era das Sombras');
  raiz.innerHTML = `
    <button type="button" class="livro-fechar" data-livro="fechar" aria-label="Fechar o livro">×</button>
    <div class="livro-palco" data-livro="palco"><div class="livro-mover" data-livro="mover"></div></div>
    <div class="livro-texto" data-livro="texto" hidden></div>
    <div class="livro-controles">
      <div class="livro-virar" data-so-livro>
        <button type="button" data-livro="voltar" aria-label="Página anterior">‹</button>
        <output data-livro="posicao" aria-live="polite">Capa</output>
        <button type="button" data-livro="avancar" aria-label="Próxima página">›</button>
      </div>
      <button type="button" data-livro="sumario" data-so-livro>Sumário</button>
      <button type="button" data-livro="letra" data-so-livro aria-label="Letra maior">A+</button>
      <button type="button" data-livro="som" data-so-livro aria-pressed="false">Som</button>
      <button type="button" data-livro="modo">Ler em texto</button>
    </div>`;
  document.body.append(raiz);
  const $ = nome => raiz.querySelector(`[data-livro="${nome}"]`);
  let contos = [], total = 0;
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
  const romano = n => ROMANOS[n - 1] || String(n);
  // Mesma regra de cronicas.js para contos sem id.
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const paragrafos = c => (Array.isArray(c.texto) ? c.texto : String(c.texto || '').split(/\n\s*\n/)).map(p => String(p).trim()).filter(Boolean);
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHAVE = 'gatundo-livro-cronicas';
  const guardado = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } })();
  const estado = { letra: guardado.letra || 0, som: false, conto: guardado.conto, par: guardado.par || 0 };
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ letra: estado.letra, conto: estado.conto, par: estado.par })); } catch { /* sem armazenamento */ } };

  const LUA = `<svg viewBox="0 0 200 200" aria-hidden="true" fill="#f0a951"><circle cx="100" cy="100" r="94" fill="none" stroke="#f0a951" stroke-width="2"/><circle cx="100" cy="100" r="87" fill="none" stroke="#f0a951" stroke-width="1" stroke-dasharray="2 7"/><path d="M118 28a74 74 0 1 0 0 144 60 60 0 1 1 0-144Z" fill="#ffc57c"/><g transform="translate(118 104) scale(.92)"><path d="M0-2c15 0 28 15 28 28 0 11-9 14-16 12-5-1-8-2-12-2s-7 1-12 2c-7 2-16-1-16-12C-28 13-15-2 0-2Z"/><ellipse cx="-29" cy="-8" rx="8" ry="12" transform="rotate(-28 -29 -8)"/><ellipse cx="-11" cy="-23" rx="8.500" ry="13" transform="rotate(-8 -11 -23)"/><ellipse cx="11" cy="-23" rx="8.500" ry="13" transform="rotate(8 11 -23)"/><ellipse cx="29" cy="-8" rx="8" ry="12" transform="rotate(28 29 -8)"/></g></svg>`;
  const LACRE = `<svg class="lacre" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4c9 0 13 6 21 8s15 4 18 12 1 14 4 22 4 15-1 22-10 9-15 16-13 10-21 9-13 4-21 1-10-9-17-13S6 72 6 63s3-13 2-22 2-16 10-20 11-11 18-14 9-3 14-3Z" fill="#7d0f22"/><circle cx="50" cy="50" r="31" fill="#a01a31"/><circle cx="50" cy="50" r="31" fill="none" stroke="#5c0b1a" stroke-width="3"/><g fill="#5c0b1a" transform="translate(50 52) scale(.62)"><path d="M0-2c15 0 28 15 28 28 0 11-9 14-16 12-5-1-8-2-12-2s-7 1-12 2c-7 2-16-1-16-12C-28 13-15-2 0-2Z"/><ellipse cx="-29" cy="-8" rx="8" ry="12"/><ellipse cx="-11" cy="-23" rx="8" ry="13"/><ellipse cx="11" cy="-23" rx="8" ry="13"/><ellipse cx="29" cy="-8" rx="8" ry="12"/></g></svg>`;

  // ---------- montagem das folhas ----------
  let larg, alt, dupla, paginas, livro, atual = 0;
  const medida = el('div', 'livro-medida');
  raiz.append(medida);

  function folha(classe, comNumero) {
    const f = el('div', 'folha ' + (classe || ''));
    const d = el('div', 'folha-dentro');
    f.append(d);
    f.corpo = el('div', 'folha-corpo');
    if (comNumero) { d.append(f.corpo, el('div', 'folha-numero')); }
    f.dentro = d;
    f.style.width = larg + 'px';
    f.style.height = alt + 'px';
    return f;
  }
  const cheia = f => f.corpo.scrollHeight > f.corpo.clientHeight + 1;

  // Distribui um conto em quantas folhas forem necessárias, cortando
  // parágrafos longos entre palavras.
  function folhasDoConto(c, n) {
    const saida = [];
    let f, texto;
    const nova = par => {
      f = folha('', true);
      f.dataset.conto = c.id; f.dataset.par = par;
      texto = el('div', 'texto');
      f.corpo.append(texto);
      medida.replaceChildren(f);
      saida.push(f);
    };
    nova(0);
    if (c.imagem) { const i = el('img', 'conto-imagem'); i.src = c.imagem; i.alt = ''; i.onerror = () => i.remove(); texto.before(i); }
    texto.before(el('p', 'numero-conto', 'Conto ' + romano(n) + (c.epoca ? ', ' + c.epoca : '') + (c.exemplo ? ' (exemplo)' : '')), el('h3', '', c.titulo));
    const meta = [c.lugar && 'Onde: ' + c.lugar, c.livro && 'Ligado ao livro: ' + c.livro].filter(Boolean).join('. ');
    texto.before(el('p', 'meta', meta));
    paragrafos(c).forEach((t, i) => {
      let palavras = t.split(/\s+/), primeiro = true;
      while (palavras.length) {
        const p = el('p', i === 0 && primeiro ? 'abre' : '', palavras.join(' '));
        texto.append(p);
        if (!cheia(f)) break;
        let a = 0, b = palavras.length;
        while (a < b) { const m = (a + b + 1) >> 1; p.textContent = palavras.slice(0, m).join(' '); cheia(f) ? b = m - 1 : a = m; }
        const vazia = texto.childElementCount === 1;
        if (a < 4 && !vazia) { p.remove(); a = 0; }
        else { a = Math.max(a, 1); p.textContent = palavras.slice(0, a).join(' '); primeiro = false; }
        palavras = palavras.slice(a);
        if (palavras.length) nova(i);
      }
    });
    return saida;
  }

  function montarPaginas() {
    const capa = folha('capa');
    const arte = el('img', 'capa-arte');
    arte.src = CAPA; arte.alt = 'Capa: Gatundos, Crônicas da Era das Sombras';
    capa.dentro.append(arte);

    const guarda = folha('guarda');
    const g = el('div', 'centro');
    g.append(el('p', '', 'Antes das lendas, houve a escuridão.'));
    guarda.dentro.append(g);

    const rosto = folha('', true);
    const r = el('div', 'centro');
    r.append(el('h2', '', 'O tempo mais escuro dos reinos'), el('p', '', 'Contos que correm em paralelo aos livros do universo de Gatundo e contam um pouco mais de como este mundo se formou.'));
    rosto.corpo.append(r);

    const sumario = folha('', true);
    const lista = el('ol', 'sumario');
    sumario.corpo.append(el('h2', '', 'Sumário'), lista);
    sumario.dataset.conto = 'sumario';

    const miolo = [];
    for (let i = 0; i < total; i++) {
      const c = contos[i];
      const b = el('button', c ? '' : 'fechado');
      b.type = 'button';
      const pagina = 4 + miolo.length;
      b.append(el('b', '', romano(i + 1)), el('span', '', c ? c.titulo : 'Conto selado'), el('i', '', String(pagina)));
      b.addEventListener('click', () => irPara(pagina));
      const li = el('li'); li.append(b); lista.append(li);
      if (c) miolo.push(...folhasDoConto(c, i + 1));
      else {
        const s = folha('', true);
        const d = el('div', 'centro');
        d.append(el('p', 'numero-conto', 'Conto ' + romano(i + 1)));
        d.insertAdjacentHTML('beforeend', LACRE);
        d.append(el('h3', '', 'Conto selado'), el('p', '', 'Esta página ainda dorme no Livro Sagrado.'));
        s.corpo.append(d);
        s.dataset.conto = 'selado-' + (i + 1);
        miolo.push(s);
      }
    }
    // A capa e a contracapa ficam sozinhas, então o total precisa ser par.
    if (miolo.length % 2) miolo.push(folha('', false));

    const guarda2 = folha('guarda');
    const g2 = el('div', 'centro');
    const a = el('a', 'botao ouro', 'Conhecer os livros');
    a.href = LINK_LIVROS;
    g2.append(el('p', '', 'A história continua nos livros de Gatundo.'), a);
    guarda2.dentro.append(g2);

    const fim = folha('capa verso');
    const m2 = el('div', 'moldura');
    m2.style.justifyContent = 'center';
    m2.insertAdjacentHTML('beforeend', LUA);
    fim.dentro.append(m2);

    medida.replaceChildren();
    const todas = [capa, guarda, rosto, sumario, ...miolo, guarda2, fim];
    todas.forEach((f, i) => {
      f.classList.add(i % 2 ? 'esq' : 'dir');
      f.dataset.density = i < 2 || i > todas.length - 3 ? 'hard' : 'soft';
      const n = f.querySelector('.folha-numero');
      if (n) n.textContent = i;
    });
    return todas;
  }

  // ---------- tamanho ----------
  function calcular() {
    const L = $('palco').clientWidth;
    dupla = L >= 700;
    const alturaLivre = Math.max(420, $('palco').clientHeight - 40);
    larg = Math.floor(Math.min(dupla ? (L - 48) / 2 : L - 28, 500, alturaLivre / 1.42));
    alt = Math.floor(larg * 1.42);
    const base = Math.max(16, Math.min(20, larg / 21));
    raiz.style.setProperty('--letra', (base + estado.letra * 3) + 'px');
    raiz.style.setProperty('--larg', larg + 'px');
  }

  // ---------- livro ----------
  function indiceGuardado() {
    if (!estado.conto) return 0;
    let achado = 0;
    paginas.forEach((f, i) => { if (f.dataset.conto === estado.conto && (Number(f.dataset.par) || 0) <= estado.par) achado = i; });
    return achado;
  }
  function montar() {
    if (livro) { livro.destroy(); livro = null; }
    $('mover').replaceChildren();
    calcular();
    paginas = montarPaginas();
    const mover = $('mover');
    const alvo = el('div');
    mover.replaceChildren(alvo);
    mover.style.width = (dupla ? larg * 2 : larg) + 'px';
    atual = indiceGuardado();
    if (dupla && atual && atual % 2 === 0) atual--; // página dupla sempre começa na folha da esquerda
    livro = new St.PageFlip(alvo, {
      width: larg, height: alt, size: 'fixed', showCover: true, usePortrait: !dupla,
      flippingTime: semMovimento ? 1 : 850, maxShadowOpacity: .45, mobileScrollSupport: true, startPage: atual,
    });
    livro.loadFromHTML(paginas);
    // Na tela estreita a biblioteca só vira se o dedo sair pela borda. Aqui basta arrastar 30% da folha.
    if (!dupla) {
      const c = livro.getFlipController();
      c.stopMove = () => {
        if (!c.calc) return;
        const pos = c.calc.getPosition(), y = c.calc.getCorner() === 'bottom' ? alt : 0;
        const virou = pos.x < larg * (c.calc.getDirection() === 0 ? .7 : -.4);
        c.animateFlippingTo(pos, { x: virou ? -larg : larg, y }, virou);
      };
    }
    livro.on('flip', e => { atual = e.data; aoVirar(); });
    livro.on('changeState', e => { if (e.data === 'flipping') { sussurro(); centralizar(destino()); } else if (e.data === 'read') centralizar(atual); });
    aoVirar();
  }
  // Só para centralizar a capa enquanto ela abre.
  let rumo = 0;
  const destino = () => rumo ? Math.max(0, Math.min(paginas.length - 1, atual + rumo)) : (atual === 0 ? 1 : atual);
  function centralizar(i) {
    const x = !dupla ? 0 : i === 0 ? -larg / 2 : i >= paginas.length - 1 ? larg / 2 : 0;
    $('mover').style.transform = x ? `translateX(${x}px)` : 'none';
  }
  function aoVirar() {
    rumo = 0;
    const ultimo = paginas.length - 1;
    centralizar(atual);
    $('voltar').disabled = atual === 0;
    $('avancar').disabled = dupla ? atual >= ultimo - (ultimo % 2 ? 0 : 1) : atual >= ultimo;
    const par = dupla && atual > 0 && atual < ultimo;
    $('posicao').textContent = atual === 0 ? 'Capa' : atual >= ultimo ? 'Contracapa' : par ? `Páginas ${atual} e ${atual + 1}` : `Página ${atual} de ${ultimo - 1}`;
    const vista = [paginas[atual], par && paginas[atual + 1]].filter(Boolean).reverse().find(f => f.dataset.conto);
    estado.conto = vista ? vista.dataset.conto : '';
    estado.par = vista ? Number(vista.dataset.par) || 0 : 0;
    guardar();
  }
  function irPara(i) { if (i !== atual) livro.flip(i); }
  const virar = d => { rumo = d * (dupla ? 2 : 1); d > 0 ? livro.flipNext('bottom') : livro.flipPrev('bottom'); };

  // ---------- som de papel, gerado na hora (nenhum arquivo de áudio) ----------
  let audio;
  function sussurro() {
    if (!estado.som || !audio) return;
    const dur = .45, n = audio.sampleRate * dur, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 2 * (.55 + .45 * Math.sin(t * 38)); }
    const fonte = audio.createBufferSource(), filtro = audio.createBiquadFilter(), vol = audio.createGain();
    fonte.buffer = buf; filtro.type = 'bandpass'; filtro.Q.value = .7;
    filtro.frequency.setValueAtTime(1400, audio.currentTime); filtro.frequency.linearRampToValueAtTime(3800, audio.currentTime + dur);
    vol.gain.value = .22;
    fonte.connect(filtro).connect(vol).connect(audio.destination); fonte.start();
  }

  // ---------- versão em texto (leitor de tela, busca e quem prefere rolar) ----------
  const texto = $('texto');
  function montarTexto() {
    texto.replaceChildren(...contos.map(c => {
      const a = el('article');
      a.append(el('h2', '', c.titulo), ...paragrafos(c).map(p => el('p', '', p)));
      return a;
    }));
  }
  function modoTexto(v) {
    texto.hidden = !v;
    $('palco').hidden = v;
    raiz.querySelectorAll('[data-so-livro]').forEach(e => { e.hidden = v; });
    $('modo').textContent = v ? 'Voltar ao livro' : 'Ler em texto';
    if (!v) montar();
  }

  // ---------- controles ----------
  $('avancar').addEventListener('click', () => virar(1));
  $('voltar').addEventListener('click', () => virar(-1));
  $('sumario').addEventListener('click', () => irPara(dupla ? 2 : 3));
  $('letra').addEventListener('click', e => { estado.letra = estado.letra ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!estado.letra); montar(); });
  $('letra').setAttribute('aria-pressed', !!estado.letra);
  $('som').addEventListener('click', e => {
    estado.som = !estado.som;
    if (estado.som) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); sussurro(); }
    e.currentTarget.setAttribute('aria-pressed', estado.som);
  });
  $('modo').addEventListener('click', () => modoTexto(texto.hidden));
  document.addEventListener('keydown', e => {
    if (!raiz.open || !livro || !texto.hidden || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') virar(1);
    if (e.key === 'ArrowLeft') virar(-1);
  });
  // No celular a barra de endereço muda a altura o tempo todo: só refaz quando a largura muda.
  let larguraTela = innerWidth, espera;
  addEventListener('resize', () => {
    if (!raiz.open || innerWidth === larguraTela) return;
    larguraTela = innerWidth;
    clearTimeout(espera);
    espera = setTimeout(() => { if (raiz.open && texto.hidden) montar(); }, 200);
  });

  // ---------- abrir e fechar ----------
  const carregar = arquivo => new Promise((ok, erro) => {
    const t = el('script');
    t.src = arquivo; t.onload = ok; t.onerror = () => { t.remove(); erro(new Error(arquivo)); };
    document.head.append(t);
  });
  let preparado;
  function preparar() {
    return preparado ||= (async () => {
      await Promise.allSettled([
        typeof CRONICAS === 'undefined' && carregar('cronicas-dados.js'),
        typeof St === 'undefined' && carregar('page-flip.browser.js'),
        Promise.race([
          Promise.allSettled([Object.assign(new Image(), { src: CAPA }).decode(), ...['400 18px "Garamond Livro"', 'italic 400 18px "Garamond Livro"', '700 24px Cinzel'].map(f => document.fonts.load(f))]),
          new Promise(r => setTimeout(r, 2500)),
        ]),
      ]);
      if (typeof CRONICAS === 'undefined') return;
      contos = CRONICAS.filter(c => c && c.titulo && c.ativo !== false).map(c => ({ ...c, id: c.id || slug(c.titulo) }));
      total = Math.max(typeof CRONICAS_TOTAL === 'undefined' ? 0 : CRONICAS_TOTAL, contos.length);
      montarTexto();
    })();
  }

  let noHistorico = false;
  async function abrir(conto) {
    if (raiz.open) return;
    raiz.showModal();
    document.documentElement.classList.add('livro-aberto');
    // O botão Voltar do celular fecha o livro em vez de sair da página.
    try { history.pushState({ livro: true }, ''); noHistorico = true; } catch { noHistorico = false; }
    raiz.classList.add('carregando');
    await preparar();
    raiz.classList.remove('carregando');
    if (!raiz.open) return;
    if (!contos.length) {
      preparado = null;
      texto.replaceChildren(el('p', '', 'Não foi possível abrir o livro agora. Confira a conexão e tente de novo.'));
    }
    // Sem a biblioteca, o visitante ainda lê tudo em texto.
    if (typeof St === 'undefined' || !contos.length) { modoTexto(true); $('modo').hidden = true; return; }
    $('modo').hidden = false;
    if (contos.some(c => c.id === conto)) { estado.conto = conto; estado.par = 0; }
    modoTexto(false);
    $('avancar').focus({ preventScroll: true });
    if (semMovimento) return;
    raiz.classList.add('chegando');
    setTimeout(() => {
      raiz.classList.remove('chegando');
      if (raiz.open && livro && atual === 0 && livro.getState() === 'read') virar(1); // a capa se abre sozinha
    }, 2000);
  }
  raiz.addEventListener('close', () => {
    document.documentElement.classList.remove('livro-aberto');
    if (livro) { livro.destroy(); livro = null; }
    if (noHistorico) { noHistorico = false; history.back(); }
  });
  addEventListener('popstate', () => { if (raiz.open) { noHistorico = false; raiz.close(); } });
  $('fechar').addEventListener('click', () => raiz.close());
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-abrir-livro]');
    if (b) { e.preventDefault(); abrir(b.dataset.abrirLivro); }
  });
  const doEndereco = () => { const m = decodeURIComponent(location.hash).match(/^#livro(?:-(.+))?$/); if (m) abrir(m[1]); };
  addEventListener('hashchange', doEndereco);
  doEndereco();
})();
