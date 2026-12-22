// Manualzinho folheável, no estilo do livro de contos. Os textos ficam em manual-dados.js.
// Uso: <button type="button" data-abrir-manual>Abrir o manualzinho</button>
// Precisa de livro.css, voltar.js e manual-dados.js. A page-flip só é baixada quando alguém abre.
(() => {
  if (typeof MANUAL === 'undefined') return;
  const el = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const raiz = el('dialog', 'livro livro-tela manual');
  raiz.setAttribute('aria-label', 'Manualzinho de Patadas Instintivas');
  raiz.innerHTML = `
    <button type="button" class="livro-fechar" data-m="fechar" aria-label="Fechar o manualzinho">×</button>
    <div class="livro-palco" data-m="palco"><div class="livro-mover" data-m="mover"></div></div>
    <div class="livro-texto" data-m="texto" hidden></div>
    <div class="livro-controles">
      <div class="livro-virar" data-m="virar">
        <button type="button" data-m="voltar" aria-label="Página anterior">‹</button>
        <output data-m="posicao" aria-live="polite">Capa</output>
        <button type="button" data-m="avancar" aria-label="Próxima página">›</button>
      </div>
      <button type="button" data-m="modo">Ler em texto</button>
    </div>`;
  document.body.append(raiz);
  const $ = n => raiz.querySelector(`[data-m="${n}"]`);
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const medida = el('div', 'livro-medida');
  raiz.append(medida);
  let larg, alt, dupla, paginas = [], livro, atual = 0;

  const loja = () => {
    const p = typeof PRODUTOS !== 'undefined' && PRODUTOS.find(i => i.nome === MANUAL.fim.produto);
    if (!p || !p.link) return null;
    const a = el('a', 'botao ouro', p.botao || 'Comprar');
    a.href = p.link; a.target = '_blank'; a.rel = 'noopener';
    return a;
  };
  const conteudo = p => [p.selo && el('p', 'numero-conto', p.selo), el('h2', '', p.titulo), ...p.texto.map(t => el('p', '', t))].filter(Boolean);

  // ---------- folhas ----------
  function folha(classe, filhos, numero) {
    const f = el('div', 'folha ' + classe), d = el('div', 'folha-dentro');
    f.append(d);
    f.style.width = larg + 'px'; f.style.height = alt + 'px';
    if (!filhos) return f;
    const corpo = el('div', 'folha-corpo'), centro = el('div', 'centro');
    centro.append(...filhos); corpo.append(centro); d.append(corpo);
    if (numero) d.append(el('div', 'folha-numero', String(numero)));
    // Texto maior que a página: diminui a letra até caber
    medida.replaceChildren(f);
    let letra = 100;
    while (centro.scrollHeight > corpo.clientHeight + 1 && letra > 60) { letra -= 5; centro.style.fontSize = letra + '%'; }
    return f;
  }
  function montarFolhas() {
    const capa = folha('capa');
    const arte = el('img', 'capa-arte');
    arte.src = MANUAL.capa; arte.alt = 'Capa do manualzinho de Patadas Instintivas';
    capa.firstChild.append(arte);
    const miolo = MANUAL.paginas.map((p, i) => folha('', conteudo(p), i + 2));
    // A capa e a contracapa ficam sozinhas, então o total precisa ser par
    if (miolo.length % 2) { const pata = folha('', [el('span', 'manual-pata')]); miolo.push(pata); }
    const verso = folha('capa verso');
    verso.firstChild.append(el('div', 'moldura'));
    verso.querySelector('.moldura').append(el('span', 'manual-pata'));
    const todas = [capa, folha('guarda', [el('p', '', MANUAL.abertura)]), ...miolo, folha('guarda', [el('p', '', MANUAL.fim.texto), loja()].filter(Boolean)), verso];
    medida.replaceChildren();
    todas.forEach((f, i) => {
      f.classList.add(i % 2 ? 'esq' : 'dir');
      f.dataset.density = i < 2 || i > todas.length - 3 ? 'hard' : 'soft';
    });
    return todas;
  }

  // ---------- livro ----------
  function montar() {
    if (livro) { livro.destroy(); livro = null; }
    const L = $('palco').clientWidth, mover = $('mover'), alvo = el('div');
    dupla = L >= 700;
    larg = Math.floor(Math.min(dupla ? (L - 48) / 2 : L - 28, 460, Math.max(420, $('palco').clientHeight - 40) / 1.42));
    alt = Math.floor(larg * 1.42);
    raiz.style.setProperty('--letra', Math.max(17, Math.min(23, larg / 18)) + 'px');
    paginas = montarFolhas();
    mover.replaceChildren(alvo);
    mover.style.width = (dupla ? larg * 2 : larg) + 'px';
    if (dupla && atual && atual % 2 === 0) atual--;
    livro = new St.PageFlip(alvo, {
      width: larg, height: alt, size: 'fixed', showCover: true, usePortrait: !dupla,
      flippingTime: semMovimento ? 1 : 800, maxShadowOpacity: .45, mobileScrollSupport: true, startPage: atual,
    });
    livro.loadFromHTML(paginas);
    // Na tela estreita, basta arrastar 30% da folha para virar (igual a livro.js)
    if (!dupla) {
      const c = livro.getFlipController();
      c.stopMove = () => {
        if (!c.calc) return;
        const pos = c.calc.getPosition(), y = c.calc.getCorner() === 'bottom' ? alt : 0;
        const virou = pos.x < larg * (c.calc.getDirection() === 0 ? .7 : -.4);
        c.animateFlippingTo(pos, { x: virou ? -larg : larg, y }, virou);
      };
    }
    livro.on('flip', e => { atual = e.data; mostrar(); });
    mostrar();
  }
  function centralizar(i) {
    const x = !dupla ? 0 : i <= 0 ? -larg / 2 : i >= paginas.length - 1 ? larg / 2 : 0;
    $('mover').style.transform = x ? `translateX(${x}px)` : 'none';
  }
  function mostrar() {
    const ultimo = paginas.length - 1;
    centralizar(atual);
    $('voltar').disabled = atual === 0;
    $('avancar').disabled = atual >= ultimo;
    $('posicao').textContent = atual === 0 ? 'Capa' : atual >= ultimo ? 'Contracapa' : dupla ? `Páginas ${atual} e ${atual + 1}` : `Página ${atual} de ${ultimo - 1}`;
  }
  const virar = d => {
    if (!livro || livro.getState() !== 'read') return;
    centralizar(Math.max(0, Math.min(paginas.length - 1, atual + d * (dupla ? 2 : 1))));
    d > 0 ? livro.flipNext('bottom') : livro.flipPrev('bottom');
  };

  // ---------- versão em texto (leitor de tela e quem prefere rolar) ----------
  const texto = $('texto');
  function modoTexto(v) {
    texto.hidden = !v;
    $('palco').hidden = $('virar').hidden = v;
    $('modo').textContent = v ? 'Voltar ao manualzinho' : 'Ler em texto';
    if (v && !texto.childElementCount) texto.append(...MANUAL.paginas.map(p => { const a = el('article'); a.append(...conteudo(p)); return a; }));
    if (!v) montar();
  }

  // ---------- abrir, fechar e controles ----------
  let preparado;
  const preparar = () => preparado ||= Promise.allSettled([
    typeof St === 'undefined' && new Promise((ok, erro) => { const s = el('script'); s.src = 'page-flip.browser.js'; s.onload = ok; s.onerror = erro; document.head.append(s); }),
    Promise.race([Promise.allSettled([Object.assign(new Image(), { src: MANUAL.capa }).decode(), document.fonts.load('400 18px "Garamond Livro"'), document.fonts.load('700 24px Cinzel')]), new Promise(r => setTimeout(r, 2500))]),
  ]);
  async function abrir() {
    if (raiz.open) return;
    abrirJanela(raiz);
    document.documentElement.classList.add('livro-aberto');
    raiz.classList.add('carregando');
    await preparar();
    raiz.classList.remove('carregando');
    if (!raiz.open) return;
    atual = 0;
    // Sem a biblioteca, dá para ler tudo em texto
    if (typeof St === 'undefined') { preparado = null; modoTexto(true); $('modo').hidden = true; return; }
    $('modo').hidden = false;
    modoTexto(false);
    $('avancar').focus({ preventScroll: true });
    if (semMovimento) return;
    raiz.classList.add('chegando');
    setTimeout(() => {
      raiz.classList.remove('chegando');
      if (raiz.open && livro && atual === 0) virar(1); // a capa se abre sozinha
    }, 1600);
  }
  raiz.addEventListener('close', () => {
    document.documentElement.classList.remove('livro-aberto');
    if (livro) { livro.destroy(); livro = null; }
  });
  $('fechar').addEventListener('click', () => raiz.close());
  $('avancar').addEventListener('click', () => virar(1));
  $('voltar').addEventListener('click', () => virar(-1));
  $('modo').addEventListener('click', () => modoTexto(texto.hidden));
  document.addEventListener('keydown', e => {
    if (!raiz.open || !texto.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') virar(1);
    if (e.key === 'ArrowLeft') virar(-1);
  });
  let larguraTela = innerWidth, espera;
  addEventListener('resize', () => {
    if (!raiz.open || innerWidth === larguraTela) return;
    larguraTela = innerWidth;
    clearTimeout(espera);
    espera = setTimeout(() => { if (raiz.open && texto.hidden) montar(); }, 200);
  });
  document.querySelectorAll('[data-abrir-manual]').forEach(b => b.addEventListener('click', abrir));
})();
