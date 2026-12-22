// Faz o botão Voltar (do celular ou do navegador) fechar a janela aberta em vez de sair da página.
// Uso: carregue este arquivo antes dos outros scripts e troque janela.showModal() por abrirJanela(janela).
// Janela aberta por link direto (como lenda-dos-miados.html#fuba): abrirJanela(janela, true).
// Nesse caso, o Voltar leva à página de onde a pessoa veio.
const abrirJanela = (() => {
  const conhecidas = new WeakSet();
  let atual = null, noHistorico = false;

  addEventListener('popstate', () => {
    if (!atual || (!noHistorico && location.hash)) return;
    noHistorico = false;
    atual.close();
  });

  return (janela, peloEndereco = false) => {
    if (janela.open) return;
    if (!conhecidas.has(janela)) {
      conhecidas.add(janela);
      janela.addEventListener('close', () => {
        if (janela.open) return; // já foi reaberta
        if (atual === janela) atual = null;
        // Fechou pelo botão da janela: retira do histórico a entrada criada ao abrir
        if (noHistorico) { noHistorico = false; history.back(); }
      });
    }
    atual = janela;
    noHistorico = !peloEndereco;
    if (noHistorico) history.pushState(null, '');
    janela.showModal();
  };
})();
