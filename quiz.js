// Desafio do Reino de Garras: sorteio, respostas, resultado e card para os Stories.
// As perguntas e o liga/desliga ficam em quiz-dados.js.
(() => {
  const $ = id => document.getElementById(id);
  const telas = ['dq-inicio', 'dq-pergunta', 'dq-resultado', 'dq-desligado'];
  const mostrarTela = id => telas.forEach(t => { $(t).hidden = t !== id; });

  const ATIVO = typeof QUIZ_ATIVO !== 'undefined' && QUIZ_ATIVO;
  const MECANICA = typeof QUIZ_MOSTRAR_MECANICA !== 'undefined' && QUIZ_MOSTRAR_MECANICA;
  const BANCO = (typeof QUIZ_PERGUNTAS !== 'undefined' ? QUIZ_PERGUNTAS : [])
    .filter(p => p && p.ativa !== false && (MECANICA || !p.mecanica) && Array.isArray(p.opcoes) && p.opcoes.some(o => o.certa));
  const TITULOS = typeof QUIZ_TITULOS !== 'undefined' && QUIZ_TITULOS.length ? QUIZ_TITULOS : [{ ate: 100, titulo: 'Aventureiro', texto: '' }];
  const RAPIDO = Math.min(typeof QUIZ_RAPIDO !== 'undefined' ? QUIZ_RAPIDO : 10, BANCO.length);

  if (!ATIVO || !BANCO.length) { mostrarTela('dq-desligado'); return; }

  // ---------- memória no navegador ----------
  const CHAVE_RECORDE = 'gatundo-desafio';
  const CHAVE_EXPLORADOR = 'gatundo-explorador'; // a mesma do mapa vivo
  const lerJSON = chave => { try { return JSON.parse(localStorage.getItem(chave)) || null; } catch (e) { return null; } };
  const gravarJSON = (chave, v) => { try { localStorage.setItem(chave, JSON.stringify(v)); } catch (e) {} };

  const embaralhar = lista => {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const tituloPara = pct => TITULOS.find(t => pct <= t.ate) || TITULOS[TITULOS.length - 1];

  // ---------- abertura ----------
  $('dq-texto-rapido').textContent = `${RAPIDO} perguntas sorteadas, uns ${Math.max(2, Math.round(RAPIDO * 0.3))} minutos.`;
  $('dq-texto-completo').textContent = `Todas as ${BANCO.length} perguntas, para quem quer o título de Lenda.`;
  if (RAPIDO >= BANCO.length) document.querySelector('[data-modo="completo"]').hidden = true;

  const mostrarRecorde = () => {
    const r = lerJSON(CHAVE_RECORDE);
    const el = $('dq-recorde');
    if (r && r.titulo) { el.textContent = `Seu melhor resultado: ${r.titulo}, com ${r.pct}% de acertos.`; el.hidden = false; }
  };
  mostrarRecorde();
  mostrarTela('dq-inicio');

  // ---------- partida ----------
  let noHistorico = false; // a partida ocupa uma entrada do histórico, para o Voltar não sair da página
  let fila = [], atual = 0, acertos = 0, escolhidas = new Set(), respondida = false;

  const iniciar = modo => {
    fila = embaralhar(BANCO).slice(0, modo === 'completo' ? BANCO.length : RAPIDO)
      .map(p => ({ ...p, opcoes: embaralhar(p.opcoes) }));
    atual = 0; acertos = 0;
    if (!noHistorico) { history.pushState(null, ''); noHistorico = true; }
    mostrarTela('dq-pergunta');
    mostrarPergunta();
  };
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => iniciar(b.dataset.modo)));

  const opcoesEl = $('dq-opcoes'), confirmar = $('dq-confirmar'), retorno = $('dq-retorno');

  const mostrarPergunta = () => {
    const p = fila[atual];
    const varias = p.tipo === 'varias';
    escolhidas = new Set(); respondida = false;
    $('dq-contagem').textContent = `Pergunta ${atual + 1} de ${fila.length}`;
    $('dq-barra').style.width = (atual / fila.length * 100) + '%';
    $('dq-enunciado').textContent = p.pergunta;
    $('dq-dica').textContent = varias ? 'Marque todas que se aplicam e confirme.' : 'Escolha uma opção.';
    opcoesEl.replaceChildren(...p.opcoes.map((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dq-opcao' + (varias ? ' varias' : '');
      b.dataset.i = i;
      if (varias) b.setAttribute('aria-pressed', 'false');
      const marca = document.createElement('span'); marca.className = 'dq-marca'; marca.setAttribute('aria-hidden', 'true');
      const txt = document.createElement('span'); txt.textContent = o.texto;
      b.append(marca, txt);
      b.addEventListener('click', () => clicarOpcao(i));
      return b;
    }));
    confirmar.hidden = !varias;
    confirmar.disabled = true;
    retorno.hidden = true;
    $('dq-enunciado').focus({ preventScroll: true });
    $('dq-pergunta').scrollIntoView({ block: 'start', behavior: 'auto' });
  };

  const clicarOpcao = i => {
    if (respondida) return;
    const p = fila[atual];
    if (p.tipo !== 'varias') { escolhidas = new Set([i]); responder(); return; }
    escolhidas.has(i) ? escolhidas.delete(i) : escolhidas.add(i);
    opcoesEl.querySelectorAll('.dq-opcao').forEach(b => b.setAttribute('aria-pressed', escolhidas.has(+b.dataset.i)));
    confirmar.disabled = escolhidas.size === 0;
  };
  confirmar.addEventListener('click', () => { if (escolhidas.size) responder(); });

  const responder = () => {
    respondida = true;
    const p = fila[atual];
    const certas = new Set(p.opcoes.map((o, i) => o.certa ? i : -1).filter(i => i >= 0));
    const acertou = certas.size === escolhidas.size && [...certas].every(i => escolhidas.has(i));
    if (acertou) acertos++;
    opcoesEl.querySelectorAll('.dq-opcao').forEach(b => {
      const i = +b.dataset.i;
      b.disabled = true;
      if (certas.has(i)) b.classList.add('certa');
      else if (escolhidas.has(i)) b.classList.add('errada');
      if (escolhidas.has(i)) b.classList.add('escolhida');
    });
    confirmar.hidden = true;
    $('dq-veredito').textContent = acertou ? 'Acertou! A matilha aprova.' : (p.tipo === 'varias' ? 'Quase! A resposta certa tem as opções marcadas em verde.' : 'Errou o bote! A certa está marcada em verde.');
    $('dq-veredito').className = 'dq-veredito ' + (acertou ? 'ok' : 'nao');
    $('dq-explicacao').textContent = p.explicacao || '';
    $('dq-proxima').textContent = atual + 1 < fila.length ? 'Próxima pergunta' : 'Ver meu título';
    $('dq-barra').style.width = ((atual + 1) / fila.length * 100) + '%';
    retorno.hidden = false;
    retorno.focus({ preventScroll: true });
    retorno.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('dq-proxima').addEventListener('click', () => {
    atual++;
    atual < fila.length ? mostrarPergunta() : terminar();
  });

  // ---------- resultado ----------
  let resultado = null, cardBlob = null;

  const terminar = () => {
    const total = fila.length;
    const pct = Math.round(acertos / total * 100);
    const t = tituloPara(pct);
    resultado = { acertos, total, pct, titulo: t.titulo, texto: t.texto };

    const r = lerJSON(CHAVE_RECORDE);
    if (!r || pct > r.pct) gravarJSON(CHAVE_RECORDE, { pct, titulo: t.titulo, acertos, total });

    // Desbloqueia a página do Desafio na lupa da Meowlex (mapa vivo)
    const exp = Object.assign({ meowlex: [], visitados: [], estados: [] }, lerJSON(CHAVE_EXPLORADOR) || {});
    const nova = !exp.meowlex.includes('desafio');
    if (nova) { exp.meowlex.push('desafio'); gravarJSON(CHAVE_EXPLORADOR, exp); }
    $('dq-desbloqueio').hidden = !nova;

    $('dq-titulo').textContent = t.titulo;
    $('dq-pontos').textContent = `${acertos} de ${total} acertos (${pct}%)`;
    $('dq-texto').textContent = t.texto;
    $('dq-aviso').textContent = '';
    mostrarTela('dq-resultado');
    $('dq-titulo').focus({ preventScroll: true });
    $('dq-resultado').scrollIntoView({ block: 'start', behavior: 'auto' });
    montarCard();
  };

  // ---------- sair da partida ----------
  const janelaSair = $('dq-janela-sair');
  const irAoInicio = () => { mostrarRecorde(); mostrarTela('dq-inicio'); $('dq-inicio').scrollIntoView({ block: 'start' }); };
  const sair = () => {
    janelaSair.close();
    if (noHistorico) { noHistorico = false; history.back(); }
    irAoInicio();
  };
  // Só pergunta se já houver alguma resposta para perder
  const temRespostas = () => !$('dq-pergunta').hidden && (atual > 0 || respondida);
  $('dq-denovo').addEventListener('click', sair);
  $('dq-sair').addEventListener('click', () => { temRespostas() ? janelaSair.showModal() : sair(); });
  $('dq-continuar').addEventListener('click', () => janelaSair.close());
  $('dq-sair-sim').addEventListener('click', sair);
  // Botão Voltar do celular ou do navegador
  addEventListener('popstate', () => {
    if (!noHistorico) return;
    if (!temRespostas()) { noHistorico = false; irAoInicio(); return; }
    history.pushState(null, '');
    janelaSair.open ? janelaSair.close() : janelaSair.showModal();
  });

  // ---------- card para os Stories (1080 x 1920) ----------
  const carregar = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const W = 1080, H = 1920;

  const desenhar = (ctx, fundo, logo) => {
    ctx.fillStyle = '#140a0d'; ctx.fillRect(0, 0, W, H);
    if (fundo) {
      const e = Math.max(W / fundo.width, H / fundo.height);
      const w = fundo.width * e, h = fundo.height * e;
      ctx.globalAlpha = .55; ctx.drawImage(fundo, (W - w) / 2, (H - h) / 2, w, h); ctx.globalAlpha = 1;
    }
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(15,6,10,.55)'); g.addColorStop(.5, 'rgba(37,17,42,.65)'); g.addColorStop(1, 'rgba(10,4,6,.92)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(W / 2, 880, 40, W / 2, 880, 620);
    g.addColorStop(0, 'rgba(143,17,39,.45)'); g.addColorStop(1, 'rgba(143,17,39,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // faíscas
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W, y = 300 + rnd() * (H - 380), r = 2 + rnd() * 4;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,${150 + Math.floor(rnd() * 60)},80,${(.25 + rnd() * .6).toFixed(2)})`;
      ctx.shadowColor = 'rgba(255,140,50,.9)'; ctx.shadowBlur = 14; ctx.fill();
    }
    ctx.shadowBlur = 0;

    // moldura dourada
    ctx.strokeStyle = '#f0a951'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(44, 44, W - 88, H - 88, 36); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,169,81,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(62, 62, W - 124, H - 124, 28); ctx.stroke();

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (logo) ctx.drawImage(logo, W / 2 - 80, 250, 160, 160 * logo.height / logo.width);
    ctx.fillStyle = '#f0a951'; ctx.font = '700 34px Jakarta, Arial, sans-serif';
    ctx.fillText('ESTÚDIO GATUNDO', W / 2, 470);

    ctx.fillStyle = '#fbf0dc'; ctx.font = '700 62px Cinzel, Georgia, serif';
    ctx.fillText('DESAFIO DO', W / 2, 600);
    ctx.fillText('REINO DE GARRAS', W / 2, 680);

    ctx.fillStyle = '#e8c9a8'; ctx.font = '600 38px Jakarta, Arial, sans-serif';
    ctx.fillText('Meu título no Reino', W / 2, 840);

    // título com brilho azul e vermelho
    const tam = resultado.titulo.length > 14 ? 92 : 112;
    ctx.font = `700 ${tam}px Cinzel, Georgia, serif`;
    const linhas = quebrar(ctx, resultado.titulo.toUpperCase(), W - 200);
    let y = 980 - (linhas.length - 1) * tam * .55;
    for (const l of linhas) {
      ctx.shadowColor = 'rgba(80,140,255,.9)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fff4ea'; ctx.fillText(l, W / 2, y);
      ctx.shadowColor = 'rgba(220,40,60,.8)'; ctx.shadowBlur = 22; ctx.fillText(l, W / 2, y);
      y += tam * 1.1;
    }
    ctx.shadowBlur = 0;

    // pontuação
    ctx.fillStyle = '#f0a951'; ctx.font = '700 150px Cinzel, Georgia, serif';
    ctx.fillText(`${resultado.acertos}/${resultado.total}`, W / 2, 1290);
    ctx.fillStyle = '#fbf0dc'; ctx.font = '600 44px Jakarta, Arial, sans-serif';
    ctx.fillText(`${resultado.pct}% de acertos`, W / 2, 1370);

    // chamada
    ctx.fillStyle = '#fbf0dc'; ctx.font = '700 50px Cinzel, Georgia, serif';
    ctx.fillText('Você conhece', W / 2, 1520);
    ctx.fillText('o Reino de Garras?', W / 2, 1585);
    const pill = 'Faça o desafio em gatundos.com.br';
    ctx.font = '700 36px Jakarta, Arial, sans-serif';
    const pw = ctx.measureText(pill).width + 80;
    ctx.fillStyle = '#8f1127'; ctx.beginPath(); ctx.roundRect((W - pw) / 2, 1630, pw, 76, 38); ctx.fill();
    ctx.strokeStyle = '#f0a951'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#f0a951'; ctx.fillText(pill, W / 2, 1680);
  };

  const quebrar = (ctx, texto, max) => {
    const palavras = texto.split(' '), linhas = [];
    let l = '';
    for (const p of palavras) {
      const t = l ? l + ' ' + p : p;
      if (ctx.measureText(t).width > max && l) { linhas.push(l); l = p; } else l = t;
    }
    if (l) linhas.push(l);
    return linhas;
  };

  const paraBlob = canvas => new Promise((ok, falha) => {
    try { canvas.toBlob(b => b ? ok(b) : falha(new Error('vazio')), 'image/png'); } catch (e) { falha(e); }
  });

  const montarCard = async () => {
    cardBlob = null;
    $('dq-baixar').disabled = true;
    try { await Promise.all([document.fonts.load('700 60px Cinzel'), document.fonts.load('700 30px Jakarta')]); } catch (e) {}
    const [fundo, logo] = await Promise.all([carregar('img/reino-de-garras-fundo.jpg'), carregar('img/logo.png')]);
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    desenhar(ctx, fundo, logo);
    try { cardBlob = await paraBlob(canvas); }
    catch (e) {
      // Aberto direto do computador (file://), o navegador bloqueia imagens no download.
      desenhar(ctx, null, null);
      try { cardBlob = await paraBlob(canvas); } catch (e2) { cardBlob = null; }
    }
    if (cardBlob) {
      const img = $('dq-card-img');
      if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
      img.src = URL.createObjectURL(cardBlob);
      $('dq-baixar').disabled = false;
      const arq = new File([cardBlob], 'desafio-reino-de-garras.png', { type: 'image/png' });
      $('dq-compartilhar').hidden = !(navigator.canShare && navigator.canShare({ files: [arq] }));
    } else {
      $('dq-aviso').textContent = 'Não consegui gerar o card neste navegador.';
    }
  };

  const legenda = () => `Fiz o Desafio do Reino de Garras e sou ${resultado.titulo} (${resultado.acertos}/${resultado.total})! Você conhece o RPG de Gatundo? Faça o desafio: https://gatundos.com.br/desafio-reino-de-garras.html`;

  $('dq-baixar').addEventListener('click', () => {
    if (!cardBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(cardBlob);
    a.download = 'desafio-reino-de-garras.png';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $('dq-aviso').textContent = 'Card baixado. Poste nos Stories e marque @Gatundos!';
  });

  $('dq-compartilhar').addEventListener('click', async () => {
    if (!cardBlob) return;
    const arq = new File([cardBlob], 'desafio-reino-de-garras.png', { type: 'image/png' });
    try { await navigator.share({ files: [arq], text: legenda() }); } catch (e) {}
  });
})();
