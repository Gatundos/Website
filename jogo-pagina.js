// Páginas dos jogos: vídeos, caixas que abrem e botões de compra.
(() => {
  // Vídeos: usa os links de jogos-dados.js
  const codigo = link => (String(link).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
  const videos = typeof VIDEOS_JOGOS !== 'undefined' ? VIDEOS_JOGOS : {};
  // Segundo trailer: o nome terminado em "-2" em jogos-dados.js. A galeria de imagens continua com um vídeo só.
  document.querySelectorAll('[data-video]').forEach(area => {
    const nome = area.dataset.video, dois = nome + '-2';
    if (!codigo(videos[dois] || '') || area.closest('.jogo-galeria')) return;
    if (!codigo(videos[nome] || '')) { area.dataset.video = dois; return; } // só o segundo tem link: ele ocupa a área
    const dupla = document.createElement('div'), outro = area.cloneNode(true);
    dupla.className = 'jogo-trailers';
    outro.dataset.video = dois;
    area.dataset.trailer = 'Trailer 1';
    outro.dataset.trailer = 'Trailer 2';
    area.replaceWith(dupla);
    dupla.append(area, outro);
  });
  document.querySelectorAll('[data-video]').forEach(area => {
    const link = videos[area.dataset.video] || '', id = codigo(link);
    if (!id) return;
    // Shorts são vídeos em pé
    if (link.includes('/shorts/')) area.classList.add('jogo-video-vertical');
    const trailer = area.dataset.trailer, titulo = (trailer ? trailer + ': ' : '') + area.dataset.titulo;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'jogo-video-play';
    b.setAttribute('aria-label', 'Assistir: ' + titulo);
    b.innerHTML = '<span class="jogo-play" aria-hidden="true"></span><span>' + (trailer || 'Assistir ao vídeo') + '</span>';
    // O YouTube só é carregado depois do clique
    b.addEventListener('click', () => {
      // Página aberta direto da pasta do computador: o YouTube recusa tocar em arquivo local.
      // Nesse caso, o vídeo toca aqui mesmo, passando pelo player do site publicado (player/index.html).
      const local = location.protocol === 'file:';
      const f = document.createElement('iframe');
      f.src = local ? `https://gatundos.com.br/player/?v=${id}` : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.title = titulo;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      area.replaceChildren(f);
      if (!local) return;
      // Sem internet ou com o player ainda não publicado: mostra um aviso no lugar do vídeo
      const aviso = document.createElement('div');
      aviso.className = 'jogo-video-vazio';
      aviso.textContent = 'Este vídeo toca aqui depois que o site for publicado e com internet ligada.';
      const espera = setTimeout(() => f.replaceWith(aviso), 8000);
      addEventListener('message', e => { if (e.source === f.contentWindow && e.data === 'gatundo-player') clearTimeout(espera); });
    });
    area.querySelector('.jogo-video-vazio').replaceWith(b);
  });

  // Compra: preço e link vêm de produtos.js, pelo nome do item
  const lista = typeof PRODUTOS !== 'undefined' ? PRODUTOS : [];
  document.querySelectorAll('[data-produto]').forEach(el => {
    const p = lista.find(i => i.nome === el.dataset.produto);
    if (!p) return;
    const preco = el.querySelector('[data-preco]'), link = el.querySelector('[data-comprar]');
    if (preco && p.preco) preco.textContent = p.preco;
    if (link && p.link && !p.emBreve) { link.href = p.link; link.textContent = p.botao || 'Comprar'; }
  });

  // Caixas: o cartão com data-caixa="id" abre o <dialog> com esse id
  document.querySelectorAll('[data-caixa]').forEach(b => {
    const caixa = document.getElementById(b.dataset.caixa);
    b.addEventListener('click', () => { abrirJanela(caixa); caixa.scrollTop = 0; });
    caixa.querySelector('.mestre-fechar').addEventListener('click', () => caixa.close());
    caixa.addEventListener('click', e => { if (e.target === caixa) caixa.close(); });
    // Endereço com #id-da-caixa, como batalha-de-gatundos.html#caixa-online, já abre a caixa
    if (location.hash === '#' + caixa.id) abrirJanela(caixa, true);
    // Ao fechar, o vídeo para
    caixa.addEventListener('close', () => caixa.querySelectorAll('iframe').forEach(f => { f.src = f.src.replace('autoplay=1', 'autoplay=0'); }));
  });
})();
