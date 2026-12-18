// Funcionamento do carrossel. Os itens vêm de produtos.js (os que têm carrossel: true).
(() => {
  // Se produtos.js tiver erro ou estiver vazio, a home mantém o link para a loja
  if (typeof Catalogo === 'undefined') return;
  const lista = Catalogo.itens('carrossel');
  if (!lista.length) return;

  // Sorteia a ordem a cada visita
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }

  const trilho = document.getElementById('produtos');
  trilho.replaceChildren(...lista.map(p => Catalogo.cartao(p)));

  const controles = document.getElementById('controles'), pausar = document.getElementById('pausar');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sobra = () => trilho.scrollWidth - trilho.clientWidth;
  const passo = () => trilho.children.length > 1 ? trilho.children[1].offsetLeft - trilho.children[0].offsetLeft : 0;
  const girar = d => {
    const x = trilho.scrollLeft, fim = sobra();
    let alvo = x + d * passo();
    if (d > 0 && x >= fim - 4) alvo = 0;
    if (d < 0 && x <= 4) alvo = fim;
    trilho.scrollTo({ left: alvo, behavior: calmo ? 'auto' : 'smooth' });
  };
  const ajustar = () => { controles.hidden = sobra() < 4; };
  ajustar();
  addEventListener('resize', ajustar);

  const segundos = typeof SEGUNDOS_POR_GIRO === 'number' ? SEGUNDOS_POR_GIRO : 5;
  let parado = calmo || segundos <= 0, visivel = false, relogio;
  const armar = () => {
    clearInterval(relogio);
    if (parado) return;
    relogio = setInterval(() => {
      // Espera enquanto a pessoa está lendo, usando o teclado ou em outra parte da página
      if (visivel && !document.hidden && !trilho.matches(':hover, :focus-within')) girar(1);
    }, segundos * 1000);
  };
  if (segundos <= 0) pausar.hidden = true;
  const rotulo = () => { pausar.textContent = parado ? 'Girar' : 'Pausar'; };
  pausar.addEventListener('click', () => { parado = !parado; rotulo(); armar(); });
  document.getElementById('anterior').addEventListener('click', () => { girar(-1); armar(); });
  document.getElementById('proximo').addEventListener('click', () => { girar(1); armar(); });
  trilho.addEventListener('touchstart', armar, { passive: true });
  new IntersectionObserver(e => { visivel = e[0].isIntersecting; }, { threshold: .3 }).observe(trilho);
  rotulo();
  armar();
})();
