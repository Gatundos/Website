// Página Livros: itens com "livro" em tipos, no arquivo produtos.js.
const livros = Catalogo.preencher('livros', 'livro', 'livro');

// Cada livro ganha um endereço próprio, como livros.html#livro-o-chamado-do-tear,
// usado pelos quadros de cronicas.html.
livros.forEach((p, i) => { document.getElementById('livros').children[i].id = Catalogo.ancora(p); });
const mostrarLivro = () => {
  const alvo = livros.some(p => '#' + Catalogo.ancora(p) === location.hash) && document.getElementById(location.hash.slice(1));
  document.querySelectorAll('.livro-destaque').forEach(e => e.classList.remove('livro-destaque'));
  if (!alvo) return;
  alvo.classList.add('livro-destaque');
  alvo.scrollIntoView({ block: 'center' });
};
mostrarLivro();
window.addEventListener('load', mostrarLivro);
window.addEventListener('hashchange', mostrarLivro);
