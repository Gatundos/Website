// Envia o formulário de parceria sem sair da página.
// Para mudar o e-mail de destino, troque o endereço no "action" do formulário, em index.html.
(() => {
  const form = document.getElementById('form-parceria');
  if (!form) return;
  const aviso = document.getElementById('p-aviso'), botao = form.querySelector('[type=submit]');
  const avisar = (texto, erro) => { aviso.textContent = texto; aviso.classList.toggle('erro', !!erro); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (location.protocol === 'file:') {
      avisar('O envio só funciona com o site publicado. Aqui, no arquivo do computador, dá para testar apenas o visual.', true);
      return;
    }
    botao.disabled = true;
    avisar('Enviando...');
    try {
      const r = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form)
      });
      const d = await r.json();
      if (!r.ok || String(d.success) !== 'true') throw new Error(d.message);
      form.reset();
      avisar('Proposta enviada! O bando vai ler e responder no seu e-mail.');
    } catch (err) {
      console.error('Formulário de parceria:', err);
      avisar('Não foi possível enviar agora. Seu texto continua aqui: tente de novo ou escreva para gatundos@gmail.com.', true);
    }
    botao.disabled = false;
  });
})();
