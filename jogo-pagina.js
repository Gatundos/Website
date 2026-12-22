// Páginas dos jogos: vídeos, caixas que abrem e botões de compra.
(() => {
  // Vídeos: usa os links de jogos-dados.js
  const codigo = link => (String(link).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
  const videos = typeof VIDEOS_JOGOS !== 'undefined' ? VIDEOS_JOGOS : {};
  document.querySelectorAll('[data-video]').forEach(area => {
    const id = codigo(videos[area.dataset.video] || '');
    if (!id) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'jogo-video-play';
    b.setAttribute('aria-label', 'Assistir: ' + area.dataset.titulo);
    b.innerHTML = '<span class="jogo-play" aria-hidden="true"></span><span>Assistir ao gameplay</span>';
    // O YouTube só é carregado depois do clique
    b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.title = area.dataset.titulo;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      area.replaceChildren(f);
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
    b.addEventListener('click', () => { caixa.showModal(); caixa.scrollTop = 0; });
    caixa.querySelector('.mestre-fechar').addEventListener('click', () => caixa.close());
    caixa.addEventListener('click', e => { if (e.target === caixa) caixa.close(); });
    // Endereço com #id-da-caixa, como batalha-de-gatundos.html#caixa-online, já abre a caixa
    if (location.hash === '#' + caixa.id) caixa.showModal();
    // Ao fechar, o vídeo para
    caixa.addEventListener('close', () => caixa.querySelectorAll('iframe').forEach(f => { f.src = f.src.replace('autoplay=1', 'autoplay=0'); }));
  });
})();
