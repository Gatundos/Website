// Botão "i" de "Tudo tem alma". Para mudar o texto do quadro, edite TUDO_TEM_ALMA.
// Para colocar o botão em outro lugar, cole no HTML:
//   <button type="button" class="info-i" data-info aria-label="O que é Tudo tem alma?">i</button>
// e carregue este arquivo no fim da página: <script src="tudo-tem-alma.js"></script>
const TUDO_TEM_ALMA = {
  titulo: "Tudo tem alma",
  texto: "A filosofia central do cenário estabelece que objetos e magias nascem da ressonância espiritual dos que vivem em Gatundo. Na Era das Sombras, <strong>os sonhos de um gato podem se condensar em aço e artefatos reais</strong>, enquanto fragmentos e páginas esquecidas do <strong>Livro Sagrado</strong>, que narra o passado, o presente e o futuro, foram descobertos pelos felinos e têm o poder de reescrever o destino de civilizações inteiras.",
};

(() => {
  const botoes = document.querySelectorAll('[data-info]');
  if (!botoes.length) return;
  const caixa = document.createElement('div');
  caixa.className = 'info-caixa';
  caixa.id = 'info-caixa';
  caixa.setAttribute('role', 'dialog');
  caixa.setAttribute('aria-label', TUDO_TEM_ALMA.titulo);
  caixa.hidden = true;
  caixa.innerHTML = '<button type="button" class="info-fechar" aria-label="Fechar">×</button><p class="info-titulo"></p><p class="info-texto"></p>';
  caixa.querySelector('.info-titulo').textContent = TUDO_TEM_ALMA.titulo;
  caixa.querySelector('.info-texto').innerHTML = TUDO_TEM_ALMA.texto;
  document.body.append(caixa);
  let atual = null;

  const posicionar = () => {
    if (!atual) return;
    const r = atual.getBoundingClientRect(), m = 12;
    const largura = Math.min(380, innerWidth - 2 * m);
    caixa.style.width = largura + 'px';
    let x = r.left + r.width / 2 - largura / 2;
    x = Math.max(m, Math.min(x, innerWidth - largura - m));
    const alto = caixa.offsetHeight;
    let y = r.bottom + 10;
    if (y + alto > innerHeight - m && r.top - alto - 10 > m) y = r.top - alto - 10;
    caixa.style.left = (x + scrollX) + 'px';
    caixa.style.top = (y + scrollY) + 'px';
  };
  const fechar = (devolverFoco) => {
    if (!atual) return;
    atual.setAttribute('aria-expanded', 'false');
    caixa.hidden = true;
    if (devolverFoco) atual.focus();
    atual = null;
  };
  const abrir = b => {
    if (atual === b) return fechar(false);
    fechar(false);
    atual = b;
    b.setAttribute('aria-expanded', 'true');
    caixa.hidden = false;
    posicionar();
    caixa.querySelector('.info-fechar').focus({ preventScroll: true });
  };
  botoes.forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'info-caixa');
    b.addEventListener('click', e => { e.stopPropagation(); abrir(b); });
  });
  caixa.querySelector('.info-fechar').addEventListener('click', () => fechar(true));
  caixa.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', () => fechar(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(true); });
  addEventListener('resize', posicionar);
})();
