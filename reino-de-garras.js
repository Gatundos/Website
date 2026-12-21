// Página Reino de Garras: faíscas, reação ao movimento e aviso dos botões.
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const secao = document.getElementById('rdg');
  const faiscas = document.querySelector('.rdg-faiscas');
  const fundo = document.querySelector('.rdg-imagem');

  // Faíscas subindo das brasas
  if (faiscas && !calmo) {
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span');
      s.style.left = (10 + Math.random() * 80) + '%';
      s.style.animationDuration = (5 + Math.random() * 6) + 's';
      s.style.animationDelay = (-Math.random() * 10) + 's';
      s.style.setProperty('--desvio', (Math.random() * 80 - 40) + 'px');
      faiscas.append(s);
    }
  }

  // O reino reage a cada passo: a arte acompanha levemente o mouse ou o dedo
  if (secao && !calmo) {
    let quadro = 0;
    secao.addEventListener('pointermove', e => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = secao.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width - .5).toFixed(3), my = ((e.clientY - r.top) / r.height - .5).toFixed(3);
        for (const el of [secao, fundo]) { el.style.setProperty('--mx', mx); el.style.setProperty('--my', my); }
      });
    });
    secao.addEventListener('pointerleave', () => { for (const el of [secao, fundo]) { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); } });
  }

  // Desafio do Reino de Garras: só aparece se QUIZ_ATIVO = true em quiz-dados.js
  if (typeof QUIZ_ATIVO !== 'undefined' && QUIZ_ATIVO) {
    document.querySelectorAll('[data-quiz]').forEach(el => { el.hidden = false; });
  }

  // Botões ainda sem destino: avisam que estão em breve
  const aviso = document.getElementById('rdg-aviso');
  if (aviso) document.querySelectorAll('.rdg-opcao:not([data-modo])').forEach(b => b.addEventListener('click', () => {
    const nome = b.querySelector('.rdg-opcao-titulo').textContent;
    aviso.textContent = '';
    requestAnimationFrame(() => { aviso.textContent = `${nome}: esta parte do Reino ainda está sendo forjada. Volte em breve!`; });
  }));
})();
