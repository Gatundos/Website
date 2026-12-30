// Livro: monta o Codex em páginas (capa, sumário, capítulos e índice) para salvar em PDF. Usado pelo Codex.
(() => {
  const { norm, esc, publico, doCla, aparicoes } = window.Comum, M = window.MAPA_BASE;
  const FORMATOS = { livro: ['Livro, 16 × 23 cm', 160, 230], a5: ['A5, 14,8 × 21 cm', 148, 210], a4: ['A4, 21 × 29,7 cm', 210, 297] };
  const CAPITULOS = [['mapas', 'Mapas e biomas'], ['lugares', 'Lugares'], ['clas', 'Clãs'], ['herois', 'Heróis e lendas'], ['historias', 'Histórias'], ['obras', 'Jogos e livros'], ['tempo', 'Linha do tempo'], ['deidades', 'Deidades'], ['glossario', 'Glossário'], ['indice', 'Índice de nomes']];
  const CH = 'meowlex-livro', LARGURA_MIN = 500; // imagens mais estreitas que isto não enchem a página: entram pequenas
  const src = i => encodeURI(i).replace(/#/g, '%23');
  const cria = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const lista = (...l) => l.filter(Boolean).join(' · ');
  const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt');

  // Divide um parágrafo na altura "fim", sem deixar linha sozinha. Devolve o que sobra ou null se não dá para dividir.
  const dividir = (p, fim) => {
    const alt = parseFloat(getComputedStyle(p).lineHeight), r = p.getBoundingClientRect(), total = Math.round(r.height / alt);
    const n = Math.min(Math.floor((fim - r.top + .5) / alt), total - 2); if (n < 2) return null;
    const y = r.top + (n - .5) * alt, cortes = [], w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), faixa = document.createRange();
    while (w.nextNode()) for (const m of w.currentNode.data.matchAll(/\s+(?=\S)/g)) cortes.push([w.currentNode, m.index + m[0].length]);
    const abaixo = ([no, i]) => { faixa.setStart(no, i); faixa.setEnd(no, i + 1); const q = faixa.getBoundingClientRect(); return (q.top + q.bottom) / 2 > y; };
    let a = 0, b = cortes.length; while (a < b) { const m = (a + b) >> 1; abaixo(cortes[m]) ? b = m : a = m + 1; }
    if (a === cortes.length) return null;
    faixa.setStart(...cortes[a]); faixa.setEnd(p, p.childNodes.length);
    const resto = p.cloneNode(false); resto.removeAttribute('id'); resto.append(faixa.extractContents()); resto.classList.add('cont'); return resto;
  };

  // Distribui os blocos pelas páginas, de cima para baixo
  function Paginador(caixa) {
    let col = null, colunas = 1, titulo = '';
    const nova = (cls = '', html = '') => { const p = cria('section', 'lv-pg ' + cls, html); caixa.append(p); col = null; return p; };
    const folha = (cls = '') => { const p = nova(cls, `<div class="lv-cab">${esc(titulo)}</div><div class="lv-cx" style="--n:${colunas}">${'<div class="lv-col"></div>'.repeat(colunas)}</div>`); col = p.querySelector('.lv-col'); return p; };
    const fim = () => col.getBoundingClientRect().bottom + .5;
    const sobra = () => col?.lastElementChild ? fim() - col.lastElementChild.getBoundingClientRect().bottom : 0;
    const avanca = () => { if (col?.nextElementSibling) col = col.nextElementSibling; else folha(); };
    const por = el => {
      if (!col) folha(); col.append(el);
      if (el.getBoundingClientRect().bottom <= fim()) return el;
      if (el.tagName === 'P') { const resto = dividir(el, fim()); if (resto) { avanca(); por(resto); return el; } }
      el.remove(); const leva = [el]; // título não fica sozinho no pé da página
      while (col.children.length > 1 && col.lastElementChild.dataset.cola) { leva.unshift(col.lastElementChild); col.lastElementChild.remove(); }
      if (!col.children.length) { col.append(el); return el; } // maior que a página: fica assim mesmo
      avanca(); leva.forEach(por); return el;
    };
    // Apaga as páginas criadas depois da de número n, para montar de novo
    const voltar = n => { while (caixa.children.length > n) caixa.lastElementChild.remove(); col = null; };
    return { nova, folha, por, sobra, voltar, total: () => caixa.children.length, cabecalho: (t, n = 1) => { titulo = t; colunas = n; col = null; } };
  }

  async function montar(caixa, D, op, vale) {
    const interno = !D.publico, idx = c => Object.fromEntries(D[c].map(x => [x.id, x])), P = idx('personagens'), L = idx('lugares'), C = Object.fromEntries(D.clas.map(c => [c.nome, c]));
    const AVISO = interno ? 'Estúdio: não publicar' : '', frente = cria('div', 'lv-parte'), corpo = cria('div', 'lv-parte');
    caixa.innerHTML = ''; caixa.append(frente, corpo);
    await Promise.all([document.fonts.load('700 20px Cinzel'), document.fonts.load('400 16px Jakarta')]);
    const medidas = {}; // mede só as imagens que o livro usa; a que não abrir fica de fora
    const medir = i => new Promise(ok => { const im = new Image(); im.onload = () => { medidas[i] = im.naturalWidth; ok(); }; im.onerror = ok; im.src = src(i); });
    await Promise.all([op.capa, ...[...D.personagens, ...D.lugares, ...D.clas, ...(D.obras || [])].map(o => o.imgs?.[0]), ...[...D.personagens, ...D.lugares, ...D.clas].flatMap(o => aparicoes(D, o).flatMap(a => a.imgs.slice(0, 2)))].filter(Boolean).map(medir));
    let t0 = performance.now(); // cede a vez ao navegador para a página não travar nos livros grandes
    const respiro = async () => { if (performance.now() - t0 > 80) { await new Promise(r => setTimeout(r)); t0 = performance.now(); } if (!vale()) throw new Error('cancelado'); };
    await respiro();

    const pg = Paginador(corpo), sumario = [], nomes = [];
    const alvo = (el, id) => { el.id = 'lv-' + id; return el; };
    const tit = (tag, texto, id, cls = '') => { const e = cria(tag, cls, texto); e.dataset.cola = 1; if (id) alvo(e, id); return pg.por(e); };
    const par = (html, cls = '') => pg.por(cria('p', cls, html));
    const texto = (t, rotulo = '', cls = '') => String(t ?? '').split(/\n+/).map(x => x.trim()).filter(Boolean).forEach((x, i) => par((rotulo && !i ? `<b>${rotulo}.</b> ` : '') + esc(x), cls));
    const campos = (o, cs, cab = '') => { const v = cs.filter(([k]) => o[k]); if (!v.length) return; if (cab) tit('h4', cab); v.forEach(([k, n]) => texto(o[k], n, 'nota')); };
    const segredo = o => interno && texto(o.seg, 'Só para os livros', 'seg');
    // Como a ficha é mostrada em cada jogo ou livro: uma fila de imagens com legenda
    const nosJogos = o => {
      const l = aparicoes(D, o); if (!l.length) return; tit('h4', 'Nos jogos e livros');
      l.forEach(a => { const t = [a.nome && norm(a.nome) !== norm(o.nome) && `lá se chama ${a.nome}`, a.texto].filter(Boolean).join('. '); if (t || !a.imgs.some(i => medidas[i])) texto(t || 'Aparece neste título', a.o.nome); });
      const fs = l.flatMap(a => a.imgs.slice(0, 2).filter(i => medidas[i]).map(i => [i, a.o.curto || a.o.nome]));
      for (let i = 0; i < fs.length; i += 3) pg.por(cria('div', 'lv-jogos', fs.slice(i, i + 3).map(([f, n]) => `<figure><img src="${src(f)}" alt="${esc(o.nome)}"><figcaption>${esc(n)}</figcaption></figure>`).join('')));
    };
    let num = 0;
    const capitulo = (id, nome, intro, colunas = 1) => {
      if (op.imprimir && pg.total() % 2) pg.nova('lv-vazia');
      const p = pg.nova('lv-abre', `<div><span>${id === 'indice' ? '' : 'Capítulo ' + ++num}</span><h2 id="lv-cap-${id}">${esc(nome)}</h2><p>${esc(intro)}</p></div>`);
      sumario.push([1, nome, 'cap-' + id]); pg.cabecalho(lista(nome, AVISO), colunas); return p;
    };
    const secao = (nome, id, cls = '') => { sumario.push([2, nome, id]); return tit('h3', esc(nome), id, 'lv-secao ' + cls); };
    const nomear = (o, id) => nomes.push({ nome: o.nome, id });

    const FAZ = {
      mapas() {
        capitulo('mapas', 'Mapas e biomas', 'O Reino de Gatundo e as terras por onde os clãs caminham.');
        const { w, h, terr } = D.mapa;
        const mapa = `<svg viewBox="0 0 ${w} ${h}"><image href="app/mapa-reino.webp" width="${w}" height="${h}"/>${D.lugares.filter(l => !l.ehRegiao && l.x != null && l.x !== '').map(l => `<circle cx="${l.x}" cy="${l.y}" r="8"/>`).join('')}${terr.filter(t => L[t.id]).map(t => `<text x="${t.x}" y="${t.y}">${esc(L[t.id].nome.toUpperCase())}</text>`).join('')}</svg>`;
        pg.nova('lv-mapa', mapa + '<h3 id="lv-mapa-reino">Mapa do Reino de Gatundo</h3>'); sumario.push([2, 'Mapa do Reino de Gatundo', 'mapa-reino']);
        const br = pg.nova('lv-mapa lv-br', '<div></div><h3 id="lv-mapa-biomas">Mapa dos biomas</h3>'); sumario.push([2, 'Mapa dos biomas', 'mapa-biomas']);
        window.Mapas.Brasil(br.firstChild, { M, estados: D.estados, modo: 'biomas', abrir() {} });
        br.querySelectorAll('[tabindex]').forEach(e => e.removeAttribute('tabindex')); br.querySelector('.mb-portal')?.remove();
        for (const [id, b] of Object.entries(M.biomas)) {
          const s = M.selos[id], cl = D.clas.filter(c => (c.biomas || []).includes(id)).map(c => c.nome);
          tit('h3', esc(b.nome), 'b-' + id, 'lv-nome').style.setProperty('--c', b.cor);
          if (s) tit('p', `“${esc(s.lema)}”`, '', 'lema');
          texto(b.texto); texto(D.mapa.sentidos?.[id], 'O que se sente'); texto(cl.join(', '), 'Clãs');
          M.rotas.filter(r => r.de === id).forEach(r => texto(r.texto, `${esc(r.nome)}, até ${esc(M.biomas[r.para].nome)}`));
        }
        const uf = Object.entries(D.estados).filter(([u, e]) => M.info[u] && (e.clas?.length || e.texto)).sort((a, b) => M.info[a[0]].nome.localeCompare(M.info[b[0]].nome, 'pt'));
        if (uf.length) { pg.cabecalho(lista('Mapas e biomas', AVISO), 2); secao('Clãs em cada estado', 'estados'); uf.forEach(([u, e]) => { texto(e.clas.join(', '), esc(M.info[u].nome)); texto(e.texto); if (e.animais?.length) texto(e.animais.join(', '), 'Animais'); }); }
      },
      async lugares() {
        capitulo('lugares', 'Lugares', 'Territórios, cidades e ruínas do Reino.', 2);
        const ficha = async l => {
          await respiro(); nomear(l, 'l-' + l.id);
          if (medidas[l.imgs?.[0]]) { const f = cria('img', 'lv-local'); f.src = src(l.imgs[0]); f.alt = l.nome; f.dataset.cola = 1; pg.por(f); }
          tit('h4', esc(l.nome), 'l-' + l.id); const s = lista(l.tipo, M.biomas[l.bioma]?.nome);
          if (s) { const e = par(esc(s), 'sub'); if (l.texto || l.parada || l.quem) e.dataset.cola = 1; }
          texto(l.texto); texto(l.quem, 'Quem vive aqui'); texto(l.parada, 'Parada do bando, quem recebe'); nosJogos(l);
          if (interno) campos(l, [['desc', 'Descrição da pasta'], ['notas', 'Notas']]); segredo(l);
        };
        for (const r of D.lugares.filter(l => l.ehRegiao)) {
          secao(r.nome, 'l-' + r.id); nomear(r, 'l-' + r.id); texto(r.texto); texto(r.quem, 'Quem vive aqui'); segredo(r);
          for (const l of D.lugares.filter(l => l.regiao === r.id && !l.ehRegiao).sort(porNome)) await ficha(l);
        }
        const soltos = D.lugares.filter(l => !l.ehRegiao && !L[l.regiao]).sort(porNome);
        if (soltos.length) { secao('Sem lugar no mapa', 'l-soltos'); for (const l of soltos) await ficha(l); }
      },
      async clas() {
        capitulo('clas', 'Clãs', 'Todo clã tem uma lenda.');
        for (const c of D.clas.filter(c => c.nome !== 'Sem clã')) {
          await respiro(); nomear(c, 'c-' + c.id); sumario.push([2, c.nome, 'c-' + c.id]);
          tit('h3', esc(c.nome), 'c-' + c.id, 'lv-nome').style.setProperty('--c', c.cor);
          const s = lista(c.especie, c.eixo), q = D.personagens.filter(p => doCla(p, c.nome)).map(p => p.nome);
          if (s) tit('p', esc(s), '', 'sub'); if (c.frase) tit('p', `“${esc(c.frase)}”`, '', 'lema');
          texto(c.texto); [['fundador', 'Fundador'], ['especialidade', 'Especialidade'], ['cores', 'Cores']].forEach(([k, n]) => texto(c[k], n));
          texto((c.biomas || []).map(b => M.biomas[b]?.nome).filter(Boolean).join(', '), 'Onde vive');
          q.length ? texto(q.join(', '), 'Personagens') : par('As lendas deste clã ainda não foram reveladas.');
          nosJogos(c);
          if (!interno) continue;
          campos(c, [['notas', 'Notas']]); segredo(c);
          const tr = (D.tribos || []).filter(t => t.cla === c.nome); if (tr.length) tit('h4', 'Tribos');
          tr.forEach(t => { par(`<b>${esc(t.nome)}.</b> ${esc(t.ambiente || '')}`, 'nota'); texto(t.texto, '', 'nota'); campos(t, [['org', 'Organização'], ['habilidades', 'Habilidades'], ['fraquezas', 'Fraquezas'], ['visual', 'Visual']]); });
        }
      },
      async herois() {
        capitulo('herois', 'Heróis e lendas', 'Cada lenda guarda ligações com outras. Comece por um rosto e siga o fio.');
        const viz = {}; for (const l of D.ligacoes) if (P[l.a] && P[l.b]) for (const [eu, o] of [[l.a, l.b], [l.b, l.a]]) (viz[eu] ||= []).push([P[o].nome, l]);
        const grupos = [...D.clas.map(c => [c.nome, D.personagens.filter(p => p.cla === c.nome)]), ['Outras lendas', D.personagens.filter(p => !C[p.cla])]].filter(g => g[1].length);
        for (const [cla, ps] of grupos) {
          let primeiro = true; const cor = C[cla]?.cor || '#9a8aa5';
          for (const p of ps) {
            await respiro(); const img = p.imgs?.[0], lg = medidas[img], grande = lg >= LARGURA_MIN, grupo = primeiro && 'g-' + norm(cla).replace(/ /g, '-'); let folha = null;
            nomear(p, 'p-' + p.id); if (grupo) sumario.push([2, cla, grupo]); primeiro = false;
            const ficha = foto => {
              if (foto) { folha = pg.folha('lv-retrato'); folha.style.setProperty('--foto', op.alt * foto + 'mm'); const f = cria('img', 'lv-foto'); f.src = src(img); f.alt = p.nome; folha.prepend(f); }
              if (grupo) tit('h3', esc(cla), grupo, 'lv-grupo');
              if (lg && !grande) { const f = cria('img', 'lv-mini'); f.src = src(img); f.alt = p.nome; f.dataset.cola = 1; pg.por(f); }
              tit('h3', esc(p.nome), 'p-' + p.id, 'lv-nome').style.setProperty('--c', cor);
              const s = lista(p.titulo || p.epi, p.classe, p.especie, L[p.lugar]?.nome); if (s) tit('p', esc(s), '', 'sub'); if (p.frase) tit('p', `“${esc(p.frase)}”`, '', 'lema');
              if (p.cla2) texto(p.cla2, 'Também faz parte do clã');
              p.texto || (interno && p.historia) ? texto(p.texto || p.historia) : par('A história desta lenda ainda está sendo escrita.');
              if (viz[p.id]) { tit('h4', 'Ligações'); viz[p.id].forEach(([n, l]) => par(`<b>${esc(n)}.</b> ${esc([l.tipo, l.texto].filter(Boolean).join(': '))}`)); }
              const hs = D.trilhas.filter(t => t.passos.some(x => x.pers.includes(p.id))).map(t => t.nome); if (hs.length) texto(hs.join(', '), 'Histórias em que aparece');
              nosJogos(p);
              if (interno) { segredo(p); campos(p, [['unico', 'Poder único'], ['habs', 'Habilidades'], ['poderes', 'Outros poderes']], 'Poderes e habilidades');
                campos(p, [['situ', 'Situação'], ['tribo', 'Tribo'], ['tribo2', 'Tribo no segundo clã'], ['funcao', 'Função'], ['idade', 'Idade'], ['ali', 'Alinhamento'], ['aparencia', 'Aparência'], ['personalidade', 'Personalidade'], ...(p.texto ? [['historia', 'História (nota original)']] : []), ['equip', 'Equipamento'], ['medos', 'Medos e fraquezas'], ['cena', 'Cena inicial'], ['necessidade', 'Necessidade'], ['desejos', 'Desejos'], ['objetivo', 'Objetivo'], ['gancho', 'Gancho'], ['conflitos', 'Conflitos'], ['frases', 'Frases'], ['notas', 'Notas']], 'Bastidores'); }
            };
            if (!grande) { ficha(); continue; }
            // A ficha com retrato tenta caber em uma página: a imagem diminui se faltar espaço e cresce se sobrar
            const antes = pg.total(); let foto;
            for (foto of [.44, .36, .29, .44]) { pg.voltar(antes); ficha(foto); if (folha === corpo.lastElementChild) break; }
            if (folha === corpo.lastElementChild) { const mm = pg.sobra() / (folha.getBoundingClientRect().height / op.alt); folha.style.setProperty('--foto', Math.min(op.alt * .64, op.alt * foto + Math.max(0, mm - 2)) + 'mm'); }
            pg.cabecalho(lista('Heróis e lendas', AVISO));
          }
        }
      },
      historias() {
        capitulo('historias', 'Histórias', 'Cada história é uma trilha no mapa. Siga passo a passo e veja quem cruza o caminho.');
        for (const t of D.trilhas) { secao(t.nome, 't-' + t.id); if (t.resumo) tit('p', esc(t.resumo), '', 'lema');
          t.passos.forEach((s, i) => { tit('h4', `${i + 1}. ${esc(L[s.lugar]?.nome || '')}`); texto(s.texto); const q = s.pers.filter(x => P[x]).map(x => P[x].nome).join(', '); if (q) par(esc(q), 'sub'); }); if (interno) campos(t, [['notas', 'Notas']]); segredo(t); }
      },
      obras() {
        capitulo('obras', 'Jogos e livros', 'Onde encontrar cada lenda de Gatundo.');
        for (const o of D.obras) { secao(o.nome, 'o-' + o.id); nomear(o, 'o-' + o.id); const s = lista(o.tipo, o.ano); if (s) par(esc(s), 'sub'); texto(o.texto); const q = l => l.filter(x => x.aparece?.some(a => a.obra === o.id)).map(x => x.nome).join(', '); texto(q(D.personagens), 'Personagens'); texto(q(D.clas), 'Clãs'); texto(q(D.lugares), 'Lugares'); if (interno) campos(o, [['notas', 'Notas']]); }
      },
      async tempo() {
        capitulo('tempo', 'Linha do tempo', 'Do primeiro portal ao futuro distante.');
        for (const e of D.eras) { secao(e.nome, 'era-' + e.id); tit('p', e.ini ? `Anos ${e.ini} a ${e.fim || '…'}` : 'Sem data', '', 'sub'); texto(e.texto); campos(e, [['notas', 'Notas']]); let arco = '';
          for (const x of D.eventos.filter(x => x.era === e.id)) { await respiro(); if (x.arco && x.arco !== arco) tit('h4', esc(x.arco)); arco = x.arco; par(`<b>${x.ano ? x.ano + '. ' : ''}${esc(x.nome)}.</b> ${esc(x.texto || '')}`); const s = lista(L[x.lugar]?.nome, x.pers.filter(i => P[i]).map(i => P[i].nome).join(', ')); if (s) par(esc(s), 'sub'); segredo(x); } }
      },
      deidades() {
        capitulo('deidades', 'Deidades', 'Louvor, súplica e penalidade.');
        D.deidades.forEach(d => { tit('h3', esc(d.nome), 'd-' + d.id, 'lv-nome'); campos(d, [['deidade', 'Deidade'], ['inspira', 'O que inspira'], ['louvor', 'Louvor'], ['suplica', 'Súplica'], ['penalidade', 'Penalidade'], ['referencia', 'Referência'], ['notas', 'Notas']]); });
      },
      glossario() {
        capitulo('glossario', 'Glossário', 'Palavras, tempo e costumes do Reino.', 2);
        const g = {}; D.glossario.forEach(x => (g[x.tema || 'Outros'] ||= []).push(x));
        for (const [t, v] of Object.entries(g)) { if (Object.keys(g).length > 1) secao(t === 'Glossário' ? 'Palavras' : t, 'gl-' + norm(t).replace(/ /g, '-')); v.forEach(x => { tit('h4', esc(x.nome)); texto(x.texto); if (interno) campos(x, [['onde', 'Onde aparece'], ['notas', 'Notas']]); }); }
      },
      indice() {
        capitulo('indice', 'Índice de nomes', 'Onde encontrar cada personagem, lugar e clã.', 2); let letra = '';
        nomes.sort(porNome).forEach(n => { const l = norm(n.nome)[0].toUpperCase(); if (l !== letra) tit('h4', letra = l); pg.por(cria('div', 'lv-ix', `<a href="#lv-${n.id}">${esc(n.nome)}</a><i></i><span data-pag="${n.id}">000</span>`)); });
      }
    };
    for (const [id] of CAPITULOS) if (op.caps.includes(id) && tem(D, id) && (id !== 'indice' || nomes.length)) { await FAZ[id](); await respiro(); }

    // Capa, rosto, créditos e sumário entram por último, porque dependem do número de cada página
    const fr = Paginador(frente), capa = op.capa && (op.capa === MAPA || medidas[op.capa]) ? `<img src="${src(op.capa)}" alt="">` : '', dono = op.autor ? `<p class="autor">${esc(op.autor)}</p>` : '', selo = AVISO ? `<p class="lv-aviso">${AVISO}</p>` : '';
    fr.nova('lv-capa', `${capa}<div>${selo}<h1>${esc(op.titulo)}</h1><p>${esc(op.sub)}</p>${dono}</div>`);
    if (op.imprimir) fr.nova('lv-vazia');
    fr.nova('lv-rosto', `<div>${selo}<h1>${esc(op.titulo)}</h1><p>${esc(op.sub)}</p>${dono}</div>`);
    const hoje = new Date();
    fr.nova('lv-cred', `<div><p><b>${esc(op.titulo)}</b></p>${op.autor ? `<p>© ${hoje.getFullYear()} ${esc(op.autor)}</p>` : ''}<p>Edição montada pelo Codex do MEOWLEX em ${hoje.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>${op.caps.includes('mapas') ? '<p>Mapa dos estados: svg-maps/brazil, de Victor Cazanave, licença CC BY 4.0, adaptado.</p>' : ''}</div>`);
    fr.cabecalho(lista('Sumário', AVISO)); fr.por(cria('h2', 'lv-sum', 'Sumário'));
    sumario.forEach(([n, nome, id]) => { const e = cria('div', 'lv-ix n' + n, `<a href="#lv-${id}">${esc(nome)}</a><i></i><span data-pag="${id}">000</span>`); if (n === 1) e.dataset.cola = 1; fr.por(e); });
    if (op.imprimir && fr.total() % 2) fr.nova('lv-vazia');

    const pgs = [...caixa.querySelectorAll('.lv-pg')], onde = {};
    pgs.forEach((p, i) => { p.classList.add(i % 2 ? 'par' : 'impar'); if (p.querySelector('.lv-cx')) p.append(cria('div', 'lv-num', String(i + 1))); p.querySelectorAll('[id^="lv-"]').forEach(e => onde[e.id] = i + 1); });
    caixa.querySelectorAll('[data-pag]').forEach(e => e.textContent = onde['lv-' + e.dataset.pag] ?? '');
    await Promise.all([...caixa.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    return pgs.length;
  }

  const MAPA = 'app/mapa-reino.webp';
  const tem = (D, id) => ({ mapas: 1, indice: 1, clas: D.clas.length, lugares: D.lugares.length, herois: D.personagens.length, historias: D.trilhas.length, obras: D.obras?.length, tempo: !D.publico && D.eras?.length, deidades: D.deidades?.length, glossario: D.glossario.length })[id];

  function tela(vista, D) {
    let g = {}; try { g = JSON.parse(localStorage.getItem(CH)) || {}; } catch (e) {}
    const interno = !D.publico, fora = new Set(g.fora || []), aberto = publico, campo = (k, n, html) => `<label>${n}${html}</label>`;
    const opcoes = (l, v) => l.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');
    vista.innerHTML = `<div class="pag lv-tela"><div class="lv-ctl"><h1>Livro</h1><p class="intro">O Codex em páginas, com capa, sumário e índice. Confira abaixo e salve em PDF.</p><form>
      ${campo('titulo', 'Título', `<input name="titulo" value="${esc(g.titulo ?? 'Codex de Gatundo')}">`)}${campo('sub', 'Subtítulo', `<input name="sub" value="${esc(g.sub ?? 'Heróis, clãs e histórias do Reino')}">`)}${campo('autor', 'Autor', `<input name="autor" value="${esc(g.autor ?? '')}" placeholder="Nome que vai na capa">`)}
      ${interno ? campo('edicao', 'Conteúdo', `<select name="edicao">${opcoes([['publico', 'Para os leitores: só o que é público'], ['estudio', 'Do Estúdio: tudo, com segredos e poderes']], 'publico')}</select>`) : ''}
      ${campo('formato', 'Tamanho da página', `<select name="formato">${opcoes(Object.entries(FORMATOS).map(([k, f]) => [k, f[0]]), g.formato || 'livro')}</select>`)}${campo('uso', 'Para', `<select name="uso">${opcoes([['tela', 'Ler na tela'], ['papel', 'Imprimir e encadernar']], g.uso || 'tela')}</select>`)}${campo('capa', 'Imagem da capa', '<select name="capa"></select>')}
      <fieldset><legend>Capítulos</legend></fieldset></form><div class="acoes"><button class="bt" id="lv-pdf" disabled>Salvar em PDF</button><span class="conta" role="status"></span></div><p class="lv-dica">Na janela que abrir, escolha “Salvar como PDF” em Destino.</p></div><style id="lv-papel"></style><div class="lv"></div></div>`;
    const f = vista.querySelector('form'), caixa = vista.querySelector('.lv'), bt = vista.querySelector('#lv-pdf'), st = vista.querySelector('.conta'), fs = f.querySelector('fieldset');
    let vez = 0, dados;
    // Os dados mudam com a edição. A dos leitores passa sempre pelo mesmo filtro que gera o arquivo dos fãs.
    const preparar = () => {
      dados = interno && f.edicao.value === 'publico' ? aberto(D) : D;
      const im = [[MAPA, 'Mapa do Reino'], ...dados.personagens.flatMap(p => (p.imgs || []).map((i, k) => [i, p.nome + (k ? ' ' + (k + 1) : '')]))], ant = f.capa.value || g.capa;
      f.capa.innerHTML = opcoes(im, im.some(i => i[0] === ant) ? ant : (im[1] || im[0])[0]);
      fs.querySelectorAll('label').forEach(l => l.remove()); fs.insertAdjacentHTML('beforeend', CAPITULOS.filter(([id]) => tem(dados, id)).map(([id, n]) => `<label><input type="checkbox" name="cap" value="${id}" ${fora.has(id) ? '' : 'checked'}>${n}</label>`).join(''));
    };
    const refaz = async () => {
      const eu = ++vez, [, larg, alt] = FORMATOS[f.formato.value], v = k => f[k].value.trim(), px = mm => { const n = Math.floor(mm * 96 / 25.4); return n - Math.max(0, n % 8 - 4) + 'px'; }; bt.disabled = true; st.textContent = 'Montando as páginas…';
      const op = { titulo: v('titulo'), sub: v('sub'), autor: v('autor'), capa: f.capa.value, alt, imprimir: f.uso.value === 'papel', caps: [...fs.querySelectorAll('input:checked')].map(i => i.value) };
      try { localStorage.setItem(CH, JSON.stringify({ titulo: op.titulo, sub: op.sub, autor: op.autor, capa: op.capa, formato: f.formato.value, uso: f.uso.value, fora: [...fora] })); } catch (e) {}
      // O Chrome arredonda a folha do PDF em passos de 0,32 px. Estas medidas arredondam para baixo; as outras deixam um fio branco na borda
      vista.querySelector('#lv-papel').textContent = `@page{size:${px(larg)} ${px(alt)};margin:0}`;
      caixa.className = 'lv ' + f.uso.value; caixa.style.cssText = `--w:${px(larg)};--h:${px(alt)}`;
      try { const n = await montar(caixa, dados, op, () => eu === vez && caixa.isConnected); if (eu !== vez) return; st.textContent = n + ' páginas'; bt.disabled = false; }
      catch (e) { if (e.message !== 'cancelado') { st.textContent = 'Não consegui montar o livro: ' + e.message; console.error(e); } }
    };
    f.onsubmit = e => e.preventDefault();
    f.onchange = e => { if (e.target.name === 'cap') e.target.checked ? fora.delete(e.target.value) : fora.add(e.target.value); if (e.target.name === 'edicao') preparar(); refaz(); };
    caixa.onclick = e => { const a = e.target.closest('a[href^="#lv-"]'); if (a) { e.preventDefault(); document.getElementById(decodeURIComponent(a.hash.slice(1)))?.scrollIntoView({ block: 'center' }); } };
    // O navegador usa o título da página como nome do arquivo
    bt.onclick = () => { const t = document.title; document.title = f.titulo.value.trim() + (dados.publico ? '' : ' - Estúdio, não publicar'); window.print(); document.title = t; };
    preparar(); refaz();
  }
  window.Livro = { tela };
})();
