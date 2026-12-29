// Envia o formulário de parceria sem sair da página.
// Serviço de envio: Web3Forms. As propostas chegam no e-mail em que a chave abaixo foi criada.
// Com a chave vazia, volta a usar o FormSubmit (e-mail de destino no "action" do formulário, em index.html).
(() => {
  const CHAVE_WEB3FORMS = '85fb70f3-4031-41ee-aa64-2a56efc248fa';
  const EMAIL_ESTUDIO = 'gatundos@gmail.com';
  const form = document.getElementById('form-parceria');
  if (!form) return;
  const aviso = document.getElementById('p-aviso'), botao = form.querySelector('[type=submit]');
  const avisar = (texto, erro) => { aviso.textContent = texto; aviso.classList.toggle('erro', !!erro); saida.hidden = true; };

  if (CHAVE_WEB3FORMS) {
    const nota = form.querySelector('.nota');
    if (nota) nota.textContent = nota.textContent.replace('FormSubmit', 'Web3Forms');
  }

  // Saída para quando o serviço de envio falha: a proposta segue pelo e-mail da própria pessoa
  const saida = document.createElement('div');
  saida.hidden = true;
  saida.style.marginTop = '12px';
  const abrir = document.createElement('a'), copiar = document.createElement('button');
  abrir.className = copiar.className = 'botao vinho';
  abrir.textContent = 'Enviar pelo meu e-mail';
  copiar.type = 'button';
  copiar.textContent = 'Copiar proposta';
  abrir.style.margin = copiar.style.margin = '0 10px 10px 0';
  saida.append(abrir, copiar);
  aviso.after(saida);

  const textoDaProposta = () => [...form.querySelectorAll('.campos [name]')]
    .filter(c => c.value.trim())
    .map(c => form.querySelector(`label[for="${c.id}"]`).textContent.replace(/\s*\(opcional\)/, '').trim() + ': ' + c.value.trim())
    .join('\n');
  const oferecerEmail = () => {
    // Programas de e-mail cortam links longos: nesse caso a pessoa cola o texto copiado
    const link = corpo => `mailto:${EMAIL_ESTUDIO}?subject=${encodeURIComponent('Proposta de parceria pelo site')}&body=${encodeURIComponent(corpo)}`;
    const completo = link(textoDaProposta().replace(/\n/g, '\r\n'));
    abrir.href = completo.length <= 1900 ? completo : link('Cole aqui a proposta (use o botão "Copiar proposta" no site).');
    copiar.textContent = 'Copiar proposta';
    saida.hidden = false;
  };
  form.addEventListener('input', () => { if (!saida.hidden) oferecerEmail(); });
  copiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(textoDaProposta());
      copiar.textContent = 'Copiada!';
    } catch {
      copiar.textContent = 'Não deu para copiar';
    }
  });

  // Quem quer ser mestre oficial precisa informar o Instagram
  const tipo = document.getElementById('p-tipo'), insta = document.getElementById('p-instagram');
  const opcional = document.getElementById('p-instagram-opcional');
  const MESTRE = 'Ser mestre oficial de Gatundo';
  const ajustarInstagram = () => {
    if (!tipo || !insta) return;
    const mestre = tipo.value === MESTRE;
    insta.required = mestre;
    if (opcional) opcional.hidden = mestre;
  };
  if (tipo) {
    tipo.addEventListener('change', ajustarInstagram);
    // Link vindo da página Mestres (index.html?parceria=mestre) já escolhe a opção
    if (new URLSearchParams(location.search).get('parceria') === 'mestre') tipo.value = MESTRE;
    ajustarInstagram();
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (location.protocol === 'file:') {
      avisar('O envio só funciona com o site publicado. Aqui, no arquivo do computador, dá para testar apenas o visual.', true);
      return;
    }
    botao.disabled = true;
    avisar('Enviando...');
    const parar = new AbortController(), relogio = setTimeout(() => parar.abort(), 20000);
    try {
      const dados = new FormData(form);
      let destino = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      if (CHAVE_WEB3FORMS) {
        if (dados.get('_honey')) throw new Error('Envio automático bloqueado');
        destino = 'https://api.web3forms.com/submit';
        dados.set('access_key', CHAVE_WEB3FORMS);
        dados.set('subject', dados.get('_subject'));
        ['_subject', '_template', '_honey'].forEach(n => dados.delete(n));
      }
      const r = await fetch(destino, {
        method: 'POST', headers: { Accept: 'application/json' }, body: dados, signal: parar.signal
      });
      const d = await r.json();
      if (!r.ok || String(d.success) !== 'true') throw new Error(d.message);
      form.reset();
      ajustarInstagram();
      avisar('Proposta enviada! O bando vai ler e responder no seu e-mail.');
    } catch (err) {
      console.error('Formulário de parceria:', err);
      avisar('O envio automático não confirmou o recebimento. Seu texto continua aqui: mande a proposta pelo seu e-mail.', true);
      oferecerEmail();
    } finally {
      clearTimeout(relogio);
      botao.disabled = false;
    }
  });
})();
