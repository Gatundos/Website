// Codex: a parte que fãs, jogadores e o Estúdio exploram.
(() => {
  const D = window.MEOWLEX || window.MEOWLEX_PUBLICO, { norm, esc, ligar, citados, SITE } = window.Comum, M = window.MAPA_BASE;
  const $ = s => document.querySelector(s), vista = $('#vista'), painel = $('#painel'), principal = $('main');
  if (!D) { vista.innerHTML = '<div class="pag"><h1>Ainda não há dados</h1><p class="intro">Abra o Editor, conecte a pasta e salve uma vez. Depois, recarregue esta página.</p></div>'; return; }
  const interno = !D.publico, idx = c => Object.fromEntries(D[c].map(x => [x.id, x]));
  const P = idx('personagens'), L = idx('lugares'), T = idx('trilhas'), C = Object.fromEntries(D.clas.map(c => [c.nome, c])), CI = idx('clas');
  const R = ligar(D);
  if (interno) $('#marca-estudio').hidden = false;
  // Linha do tempo: só existe na visão do Estúdio
  const ERAS = interno ? D.eras || [] : [], EV = ERAS.flatMap(e => (D.eventos || []).filter(x => x.era === e.id)), EI = Object.fromEntries(EV.map(e => [e.id, e])), ERA = Object.fromEntries(ERAS.map(e => [e.id, e]));
  if (ERAS.length) $('.topo nav a[href="#historias"]').insertAdjacentHTML('afterend', '<a href="#tempo">Linha do tempo</a>');
  if (window.Livro) $('.topo nav').insertAdjacentHTML('beforeend', '<a href="#livro">Livro</a>');
  const anos = e => e.ini ? `Anos ${e.ini} a ${e.fim || '…'}` : 'Sem data';

  // ---- memória do explorador
  const CH = 'meowlex-descobertas';
  let visto = new Set(); try { visto = new Set(JSON.parse(localStorage.getItem(CH)) || []); } catch (e) {}
  const tudo = [...D.personagens.map(p => 'p/' + p.id), ...D.lugares.map(l => 'l/' + l.id), ...D.clas.map(c => 'c/' + c.id), ...D.trilhas.map(t => 't/' + t.id), ...Object.keys(M.biomas).map(b => 'b/' + b)];
  const conta = () => $('#descobertas').textContent = `${tudo.filter(x => visto.has(x)).length} de ${tudo.length} descobertas`;
  const descobrir = h => { if (tudo.includes(h) && !visto.has(h)) { visto.add(h); try { localStorage.setItem(CH, JSON.stringify([...visto])); } catch (e) {} conta(); } };

  // ---- peças
  const cor = p => C[p.cla]?.cor || '#9a8aa5';
  const src = i => encodeURI(i).replace(/#/g, '%23');
  const ini = n => esc(n.replace(/^(Lady|Sir|Rainha|Rei|O|A) /, '')[0]);
  const av = p => p.imgs?.[0] ? `<img class="av" style="--c:${cor(p)}" src="${src(p.imgs[0])}" alt="" loading="lazy">` : `<span class="av" style="--c:${cor(p)}">${ini(p.nome)}</span>`;
  const sub = p => p.titulo || p.epi || p.classe || p.especie || p.funcao || p.cla;
  const carta = p => `<a class="carta" style="--c:${cor(p)}" href="#p/${p.id}">${p.imgs?.[0] ? `<img class="foto" src="${src(p.imgs[0])}" alt="${esc(p.nome)}" loading="lazy">` : `<span class="foto sem">${ini(p.nome)}</span>`}${visto.has('p/' + p.id) ? '' : '<span class="novo">Novo</span>'}<div class="l"><b>${esc(p.nome)}</b><small>${esc(sub(p))}</small></div></a>`;
  const linha = (p, t) => `<li><a href="#p/${p.id}">${av(p)}<span><b>${esc(p.nome)}</b><small>${esc(t ?? sub(p))}</small></span></a></li>`;
  const chipCla = n => C[n] ? `<a class="chip" style="--c:${C[n].cor}" href="#c/${C[n].id}"><i></i>${esc(n)}</a>` : '';
  const chipLugar = (id, pre = '') => L[id] ? `<a class="chip" href="#l/${id}">${pre}${esc(L[id].nome)}</a>` : '';
  // Transforma nomes citados no texto em links
  const rico = (t, eu) => { if (!t) return ''; let r = '', i = 0; const ja = new Set(); for (const m of citados(t, R.idx, eu)) { if (ja.has(m.id) || m.em < i) continue; ja.add(m.id); const h = m.tipo === 'c' ? 'c/' + m.id : m.tipo + '/' + m.id; r += esc(t.slice(i, m.em)) + `<a href="#${h}">${esc(m.nome)}</a>`; i = m.em + m.nome.length; } return (r + esc(t.slice(i))).replace(/\n+/g, '</p><p>'); };
  const dl = (o, cs, tit = 'Bastidores') => { const r = cs.filter(([k]) => o[k]).map(([k, n]) => `<dt>${n}</dt><dd>${esc(o[k])}</dd>`).join(''); return interno && r ? `<div class="interno"><h3>${tit} (só no Estúdio)</h3><dl>${r}</dl></div>` : ''; };
  const editar = h => interno ? `<a class="bt sec" href="1 - Editar.html#${h}">Editar</a>` : '';
  const seg = o => interno && o.seg ? `<div class="segredo"><b>Só para os livros.</b> ${esc(o.seg)}</div>` : '';
  const capa = (o, cls = '') => { if (!o.imgs?.length) return ''; return `<img class="capa ${cls}" id="capa" src="${src(o.imgs[0])}" alt="${esc(o.nome)}">${o.imgs.length > 1 ? `<div class="minis">${o.imgs.map((i, k) => `<button aria-label="Imagem ${k + 1}" aria-pressed="${!k}" data-img="${src(i)}"><img src="${src(i)}" alt=""></button>`).join('')}</div>` : ''}`; };
  const comPers = id => D.trilhas.filter(t => t.passos.some(s => s.pers.includes(id)));
  const evLista = l => l.length ? `<div class="interno"><h3>Na linha do tempo (só no Estúdio)</h3><ul class="evs">${l.map(e => `<li><a href="#e/${e.id}"><small>${esc(ERA[e.era].nome)}${e.ano ? ', ano ' + e.ano : ''}</small>${esc(e.nome)}</a></li>`).join('')}</ul></div>` : '';
  const histChips = ts => ts.length ? `<h3>Histórias</h3><div class="chips">${ts.map(t => `<a class="chip" href="#t/${t.id}/0">${esc(t.nome)}</a>`).join('')}</div>` : '';

  // ---- fichas do painel
  const F = {
    e(id) { const e = EI[id]; if (!e) return; const i = EV.indexOf(e), a = EV[i - 1], b = EV[i + 1];
      return `<div class="miolo"><h2>${esc(e.nome)}</h2><p class="titulo">${esc([ERA[e.era].nome, e.ano ? 'ano ' + e.ano : 'sem ano definido'].join(' · '))}</p><div class="chips">${e.arco ? `<span class="chip">${esc(e.arco)}</span>` : ''}${e.tipo ? `<span class="chip">${esc(e.tipo)}</span>` : ''}${chipLugar(e.lugar)}</div><div class="txt"><p>${rico(e.texto) || 'Ainda sem descrição.'}</p></div>
      ${e.pers.some(x => P[x]) ? `<h3>Quem participa</h3><ul class="elos">${e.pers.filter(x => P[x]).map(x => linha(P[x])).join('')}</ul>` : ''}<div class="acoes">${a ? `<a class="bt sec" href="#e/${a.id}">Antes</a>` : ''}${b ? `<a class="bt" href="#e/${b.id}">Depois</a>` : ''}${editar('e/' + id)}</div>${seg(e)}${dl(e, [['notas', 'Notas'], ['fonte', 'De onde vem']])}</div>`; },
    p(id) { const p = P[id]; if (!p) return; const v = (R.viz[id] || []).filter(x => P[x.id]).sort((a, b) => a.auto - b.auto);
      const lg = Object.keys(R.lugaresDe[id] || {}).filter(x => L[x]);
      return capa(p) + `<div class="miolo"><h2>${esc(p.nome)}</h2><p class="titulo">${esc([p.titulo || p.epi, p.classe].filter(Boolean).join(' · '))}</p>
      <div class="chips">${chipCla(p.cla)}${chipLugar(p.lugar)}${lg.map(x => chipLugar(x)).join('')}</div>${p.frase ? `<p class="lema">“${esc(p.frase)}”</p>` : ''}
      <div class="txt"><p>${rico(p.texto || (interno ? p.historia : ''), id) || 'A história desta lenda ainda está sendo escrita.'}</p></div>
      <div class="acoes">${p.lugar && L[p.lugar] ? `<a class="bt" href="#mapa/p/${id}">Ver no mapa</a>` : ''}${v.length ? `<a class="bt sec" href="#teia/p/${id}">Ver na teia</a>` : ''}${editar('p/' + id)}</div>
      ${v.length ? `<h3>Ligações</h3><ul class="elos">${v.map(x => linha(P[x.id], (x.tipo === 'Citação' ? '' : x.tipo + ': ') + x.texto)).join('')}</ul>` : ''}${histChips(comPers(id))}${evLista(EV.filter(e => e.pers.includes(id)))}${seg(p)}
      ${dl(p, [['unico', 'Poder único'], ['habs', 'Habilidades'], ['poderes', 'Outros poderes']], 'Poderes e habilidades')}${dl(p, [['situ', 'Situação'], ['tribo', 'Tribo'], ['funcao', 'Função'], ['especie', 'Espécie'], ['idade', 'Idade'], ['ali', 'Alinhamento'], ['aparencia', 'Aparência'], ['personalidade', 'Personalidade'], ...(p.texto ? [['historia', 'História (nota original)']] : []), ['equip', 'Equipamento'], ['medos', 'Medos e fraquezas'], ['cena', 'Cena inicial'], ['necessidade', 'Necessidade'], ['desejos', 'Desejos'], ['objetivo', 'Objetivo'], ['gancho', 'Gancho'], ['conflitos', 'Conflitos'], ['frases', 'Frases'], ['notas', 'Notas']])}</div>`; },
    l(id) { const l = L[id]; if (!l) return; const q = D.personagens.filter(p => p.lugar === id), filhos = D.lugares.filter(x => x.regiao === id);
      const dentro = new Set(filhos.map(x => x.id)), q2 = l.ehRegiao ? D.personagens.filter(p => dentro.has(p.lugar)) : [];
      const est = [...new Set(D.mapa.estradas.filter(e => e[0] === id || e[1] === id).map(e => e[0] === id ? e[1] : e[0]))].filter(x => L[x]);
      const por = D.mapa.portais.find(p => p.perto === id), cl = l.quem ? D.clas.filter(c => l.quem.includes(c.nome)) : [];
      const cit = Object.entries(R.lugaresDe).filter(([a, o]) => o[id] && P[a]).map(([a]) => P[a]);
      return capa(l, 'lugar-capa') + `<div class="miolo"><h2>${esc(l.nome)}</h2><p class="titulo">${esc([l.tipo, L[l.regiao]?.nome].filter(Boolean).join(' · '))}</p>
      <div class="chips">${chipLugar(l.regiao)}${l.bioma ? `<a class="chip" style="--c:${M.biomas[l.bioma].cor}" href="#b/${l.bioma}"><i></i>${esc(M.biomas[l.bioma].nome)}</a>` : ''}</div>
      <div class="txt"><p>${rico(l.texto, id) || (l.ehRegiao ? '' : 'Os cartógrafos ainda não voltaram de lá com a descrição.')}</p>${l.bioma && D.mapa.sentidos?.[l.bioma] ? `<p><b>O que se sente.</b> ${esc(D.mapa.sentidos[l.bioma])}</p>` : ''}</div>
      ${l.quem ? `<p><b>Quem vive aqui.</b> ${esc(l.quem)}</p><div class="chips">${cl.map(c => chipCla(c.nome)).join('')}</div>` : ''}${l.parada ? `<p><b>Parada do bando.</b> Quem recebe: ${esc(l.parada)}.</p>` : ''}${por ? `<p><b>Portal por perto.</b> ${esc(por.nome)}.</p>` : ''}
      <div class="acoes">${l.x != null ? `<a class="bt" href="#mapa/l/${id}">Centralizar no mapa</a>` : ''}${editar('l/' + id)}</div>
      ${q.length || q2.length ? `<h3>Quem você encontra</h3><ul class="elos">${[...q, ...q2].map(p => linha(p)).join('')}</ul>` : ''}${cit.length ? `<h3>Citado na história de</h3><ul class="elos">${cit.map(p => linha(p, R.lugaresDe[p.id][id])).join('')}</ul>` : ''}
      ${est.length ? `<h3>Estradas</h3><div class="chips">${est.map(x => chipLugar(x)).join('')}</div>` : ''}${filhos.length ? `<h3>Lugares</h3><div class="chips">${filhos.map(x => chipLugar(x.id)).join('')}</div>` : ''}
      ${histChips(D.trilhas.filter(t => t.passos.some(s => s.lugar === id)))}${evLista(EV.filter(e => e.lugar === id))}${seg(l)}${dl(l, [['desc', 'Descrição da pasta'], ['pos', 'Posição no mapa'], ['notas', 'Notas']])}</div>`; },
    c(id) { const c = CI[id]; if (!c) return; const q = D.personagens.filter(p => p.cla === c.nome).sort((a, b) => !!b.imgs?.length - !!a.imgs?.length), lg = D.lugares.filter(l => l.quem?.includes(c.nome)), tr = (D.tribos || []).filter(t => t.cla === c.nome);
      return capa(c) + `<div class="miolo"><h2>${esc(c.nome)}</h2><p class="titulo">${esc([c.especie, c.eixo].filter(Boolean).join(' · '))}</p>${c.frase ? `<p class="lema">“${esc(c.frase)}”</p>` : ''}<div class="txt"><p>${rico(c.texto, id)}</p></div>
      ${[['fundador', 'Fundador'], ['especialidade', 'Especialidade'], ['cores', 'Cores']].filter(([k]) => c[k]).map(([k, n]) => `<p><b>${n}.</b> ${esc(c[k])}</p>`).join('')}
      <div class="chips">${c.biomas.map(b => `<a class="chip" style="--c:${M.biomas[b].cor}" href="#b/${b}"><i></i>${esc(M.biomas[b].nome)}</a>`).join('')}</div>
      <div class="acoes">${c.biomas.length ? `<a class="bt" href="#brasil/cla/${id}">Onde vive</a>` : ''}${editar('c/' + id)}</div>${lg.length ? `<h3>Territórios</h3><div class="chips">${lg.map(l => chipLugar(l.id)).join('')}</div>` : ''}
      ${q.length ? `<h3>Personagens</h3><ul class="elos">${q.slice(0, 40).map(p => linha(p)).join('')}</ul>${q.length > 40 ? `<p><a class="bt sec" href="#herois/${id}">Ver os ${q.length}</a></p>` : ''}` : '<p>As lendas deste clã ainda não foram reveladas.</p>'}
      ${tr.length ? `<div class="interno"><h3>Tribos (só no Estúdio)</h3><dl>${tr.map(t => `<dt>${esc(t.nome)}</dt><dd>${esc([t.ambiente, t.texto].filter(Boolean).join('\n'))}</dd>`).join('')}</dl></div>` : ''}${dl(c, [['notas', 'Notas']])}</div>`; },
    b(id) { const b = M.biomas[id]; if (!b) return; const s = M.selos[id], cl = D.clas.filter(c => c.biomas.includes(id)), lg = D.lugares.filter(l => l.bioma === id), ro = M.rotas.filter(r => r.de === id || r.para === id);
      return `<div class="miolo">${s ? `<img src="${SITE + s.imagem}" alt="${esc(s.nome)}" width="150" height="150" style="border-radius:50%;display:block;margin-bottom:14px" onerror="this.remove()">` : ''}<h2>${esc(b.nome)}</h2>${s ? `<p class="titulo">${esc(s.nome)}</p><p class="lema">“${esc(s.lema)}”</p>` : ''}<p>${esc(b.texto)}</p>${D.mapa.sentidos?.[id] ? `<p><b>O que se sente.</b> ${esc(D.mapa.sentidos[id])}</p>` : ''}
      <h3>Cartas Ativas</h3><div class="chips">${b.cartas.map(c => `<span class="chip">${esc(c.nome)}</span>`).join('')}</div>${cl.length ? `<h3>Clãs</h3><div class="chips">${cl.map(c => chipCla(c.nome)).join('')}</div>` : ''}
      ${lg.length ? `<h3>No Reino de Gatundo</h3><div class="chips">${lg.map(l => chipLugar(l.id)).join('')}</div>` : ''}${ro.map(r => `<h3>${esc(r.nome)}</h3><p>${esc(r.texto)}</p><div class="chips"><a class="chip" href="#b/${r.de === id ? r.para : r.de}">Seguir até ${esc(M.biomas[r.de === id ? r.para : r.de].nome)}</a></div>`).join('')}</div>`; },
    uf(id) { const i = M.info[id], e = D.estados[id] || { clas: [], animais: [] }; if (!i) return;
      return `<div class="miolo"><h2>${esc(i.nome)}</h2><div class="chips">${i.biomas.map(b => `<a class="chip" style="--c:${M.biomas[b].cor}" href="#b/${b}"><i></i>${esc(M.biomas[b].nome)}</a>`).join('')}</div><p>${esc(e.texto || '')}</p><h3>Clãs que passam por aqui</h3><div class="chips">${e.clas.map(chipCla).join('') || 'Ninguém contou ainda.'}</div>${e.animais?.length ? `<h3>Animais</h3><p>${esc(e.animais.join(', '))}</p>` : ''}<div class="acoes">${editar('uf/' + id)}</div></div>`; },
    t(id, n = 0) { const t = T[id]; if (!t) return; n = Math.max(0, Math.min(t.passos.length - 1, +n || 0)); const s = t.passos[n];
      return capa(t, 'lugar-capa') + `<div class="miolo"><h2>${esc(t.nome)}</h2><p class="titulo">${esc(t.resumo)}</p><div class="passo" aria-label="Passo ${n + 1} de ${t.passos.length}">${t.passos.map((_, i) => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</div>
      <div class="chips">${chipLugar(s.lugar)}</div><div class="txt"><p style="font-size:18px">${rico(s.texto)}</p></div><ul class="elos">${s.pers.filter(x => P[x]).map(x => linha(P[x])).join('')}</ul>
      <div class="acoes">${n ? `<a class="bt sec" href="#t/${id}/${n - 1}">Voltar</a>` : ''}${n < t.passos.length - 1 ? `<a class="bt" href="#t/${id}/${n + 1}">Seguir a trilha</a>` : `<a class="bt" href="#historias">Escolher outra história</a>`}${editar('t/' + id)}</div></div>`; }
  };
  const boas = () => `<div class="miolo"><h2>Bem-vindo ao Reino</h2><p>Toque em um ponto do mapa. Os pontos vermelhos têm personagens, e os azuis são portais.</p><div class="acoes"><button class="bt" id="sorte">Sortear uma lenda</button></div>
    ${D.trilhas.length ? `<h3>Siga uma história</h3><ul class="elos">${D.trilhas.map(t => { const p = P[t.passos.flatMap(s => s.pers)[0]]; return `<li><a href="#t/${t.id}/0">${p ? av(p) : '<span class="av">?</span>'}<span><b>${esc(t.nome)}</b><small>${esc(t.resumo)}</small></span></a></li>`; }).join('')}</ul>` : ''}
    <h3>Continue a aventura</h3><div class="links"><a href="${SITE}mapa-do-reino">Viajar com o bando no Mapa Vivo</a><a href="${SITE}livros.html">Livros e contos</a><a href="${SITE}jogos.html">Jogos</a></div></div>`;

  // ---- vistas
  let atual = '', reino = null, modoBr = '';
  const retrato = (g, id, r) => { const p = P[id], { el } = window.Mapas; if (!p) return; const c = 'cp' + Math.random().toString(36).slice(2); el('circle', { r: r + 3, fill: cor(p) }, g); if (p.imgs?.[0]) { el('circle', { r }, el('clipPath', { id: c }, g)); el('image', { href: src(p.imgs[0]), x: -r, y: -r, width: 2 * r, height: 2 * r, preserveAspectRatio: 'xMidYMin slice', 'clip-path': `url(#${c})` }, g); } else { el('circle', { r, fill: '#fbf0dc' }, g); const t = el('text', { y: r * .32, 'text-anchor': 'middle', style: `font:700 ${r * .9}px Cinzel,serif;fill:#8f1127;stroke:none` }, g); t.textContent = p.nome[0]; } g.style.cursor = 'pointer'; g.onclick = () => location.hash = 'p/' + id; };
  const trocaMapa = a => `<div class="sobre"><a href="#mapa" ${a ? '' : 'aria-current="true"'}>Reino de Gatundo</a><a href="#brasil" ${a ? 'aria-current="true"' : ''}>Biomas e estados</a>`;
  const V = {
    mapa() { vista.className = 'vista fixa'; vista.innerHTML = '<div id="m"></div>' + trocaMapa(0) + '</div>'; reino = window.Mapas.Reino($('#m'), { D, img: 'app/mapa-reino.webp', abrir: id => location.hash = 'l/' + id, coberto: () => innerWidth <= 900 && !principal.classList.contains('so') ? painel.offsetHeight / vista.offsetHeight : 0 }); },
    brasil(modo = 'biomas', cla = '') { vista.className = 'vista fixa'; const des = () => { modoBr = modo; vista.innerHTML = '<div class="bras" id="b"></div>' + trocaMapa(1) + `<button data-m="biomas" aria-pressed="${modo === 'biomas'}">Biomas</button><button data-m="estados" aria-pressed="${modo === 'estados'}">Estados</button><select aria-label="Onde vive cada clã"><option value="">Onde vive cada clã</option>${D.clas.filter(c => Object.values(D.estados).some(e => e.clas.includes(c.nome))).map(c => `<option ${c.nome === cla ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></div>`;
        window.Mapas.Brasil($('#b'), { M, estados: D.estados, modo, cla, abrir: h => location.hash = h }); vista.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { modo = b.dataset.m; cla = ''; des(); }); vista.querySelector('select').onchange = e => { cla = e.target.value; modo = 'estados'; des(); }; }; des(); },
    herois(cid = '') { vista.className = 'vista'; vista.innerHTML = `<div class="pag"><h1>Heróis e lendas</h1><p class="intro">Cada lenda guarda ligações com outras. Comece por um rosto e siga o fio.</p><div class="filtros"><input type="search" placeholder="Buscar por nome" aria-label="Buscar por nome"><select aria-label="Clã"><option value="">Todos os clãs</option>${D.clas.filter(c => D.personagens.some(p => p.cla === c.nome)).map(c => `<option value="${esc(c.nome)}" ${c.id === cid ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select><span class="conta"></span></div><div class="porcla"></div></div>`;
      const [q, s, n, g] = ['input', 'select', '.conta', '.porcla'].map(x => vista.querySelector(x)); const f = () => { const r = D.personagens.filter(p => (!s.value || p.cla === s.value) && norm(p.nome + ' ' + (p.epi || '') + ' ' + (p.titulo || '')).includes(norm(q.value))).sort((a, b) => !!b.imgs?.length - !!a.imgs?.length || !!b.texto - !!a.texto); n.textContent = r.length === 1 ? '1 personagem' : r.length + ' personagens'; const gs = s.value || q.value ? [['', r]] : D.clas.map(c => [c.nome, r.filter(p => p.cla === c.nome)]).filter(x => x[1].length); g.innerHTML = gs.map(([c, l]) => `${c ? `<h2 class="gcla" style="--c:${C[c].cor}">${esc(c)} <small>${l.length}</small></h2>` : ''}<div class="grade">${l.map(carta).join('')}</div>`).join(''); }; q.oninput = s.onchange = f; f(); },
    clas() { vista.className = 'vista'; vista.innerHTML = `<div class="pag"><h1>Clãs de Gatundo</h1><p class="intro">Todo clã tem uma lenda.</p><div class="grade clas">${D.clas.filter(c => c.nome !== 'Sem clã').map(c => { const n = D.personagens.filter(p => p.cla === c.nome).length; return `<a class="carta" style="--c:${c.cor}" href="#c/${c.id}"><div class="l"><b>${esc(c.nome)}</b><small>${esc(c.frase || [c.especie, c.eixo].filter(Boolean).join(' · '))}</small>${n ? `<small>${n} ${n > 1 ? 'personagens' : 'personagem'}</small>` : ''}</div></a>`; }).join('')}</div></div>`; },
    historias() { vista.className = 'vista'; vista.innerHTML = `<div class="pag"><h1>Histórias</h1><p class="intro">Cada história é uma trilha no mapa. Siga passo a passo e veja quem cruza o caminho.</p><div class="grade hist">${D.trilhas.map(t => { const ps = [...new Set(t.passos.flatMap(s => s.pers))].filter(x => P[x]); return `<a class="carta" href="#t/${t.id}/0">${ps.length ? `<div class="avs">${ps.slice(0, 6).map(x => av(P[x])).join('')}</div>` : ''}<div class="l"><b>${esc(t.nome)}</b><small>${esc(t.resumo)}</small><small>${t.passos.length} ${t.passos.length > 1 ? 'passos' : 'passo'}</small></div></a>`; }).join('')}</div></div>`; },
    glossario() { const g = {}; [...D.glossario].forEach(x => (g[x.tema || 'Outros'] ||= []).push(x)); vista.className = 'vista'; vista.innerHTML = `<div class="pag"><h1>Glossário</h1><p class="intro">Palavras, tempo e costumes do Reino.</p><div class="gl">${Object.entries(g).map(([t, v]) => `<h2>${esc(t)}</h2>` + v.map(x => `<div><b>${esc(x.nome)}</b><p>${esc(x.texto)}</p></div>`).join('')).join('')}</div></div>`; },
    teia() { teia(); },
    livro() { vista.className = 'vista'; window.Livro.tela(vista, D); },
    tempo(pid = '') { vista.className = 'vista'; if (!ERAS.length) { location.hash = 'mapa'; return; }
      const qs = [...new Set(EV.flatMap(e => e.pers))].filter(x => P[x]).sort((a, b) => P[a].nome.localeCompare(P[b].nome, 'pt')), cs = [...new Set(qs.map(x => P[x].cla))].sort();
      vista.innerHTML = `<div class="pag tempo"><h1>Linha do tempo</h1><p class="intro">Do primeiro portal ao futuro distante. Escolha um personagem para ver só o caminho dele.</p>
      <div class="fita" role="group" aria-label="Ir para uma era">${ERAS.map((e, i) => `<button data-era="${e.id}" style="flex:${Math.max(95, (e.fim - e.ini) || 0)} 1 0;--h:${i}"><b>${esc(e.nome)}</b><small>${e.ini ? e.ini + '–' + (e.fim || '…') : 'sem data'}</small></button>`).join('')}</div>
      <div class="filtros"><input type="search" placeholder="Buscar acontecimento" aria-label="Buscar acontecimento"><select aria-label="Personagem"><option value="">Todos os personagens</option>${qs.map(x => `<option value="${x}" ${x === pid ? 'selected' : ''}>${esc(P[x].nome)}</option>`).join('')}</select><select aria-label="Clã"><option value="">Todos os clãs</option>${cs.map(c => `<option>${esc(c)}</option>`).join('')}</select><select aria-label="Tipo"><option value="">Todos os tipos</option>${[...new Set(EV.map(e => e.tipo).filter(Boolean))].map(t => `<option>${esc(t)}</option>`).join('')}</select><span class="conta" role="status"></span></div><div id="lt"></div></div>`;
      const [q, sp, sc, st, lt, ct] = ['input', 'select[aria-label=Personagem]', 'select[aria-label=Clã]', 'select[aria-label=Tipo]', '#lt', '.conta'].map(x => vista.querySelector(x));
      const f = () => { const n = norm(q.value), r = EV.filter(e => (!n || norm(e.nome + ' ' + e.texto + ' ' + e.arco).includes(n)) && (!sp.value || e.pers.includes(sp.value)) && (!sc.value || e.pers.some(x => P[x]?.cla === sc.value)) && (!st.value || e.tipo === st.value)); ct.textContent = r.length === 1 ? '1 acontecimento' : r.length + ' acontecimentos';
        lt.innerHTML = ERAS.map(e => { const l = r.filter(x => x.era === e.id); if (!l.length && r.length < EV.length) return ''; let arco = null; return `<section class="era" id="era-${e.id}"><header><h2>${esc(e.nome)}</h2><span>${anos(e)}</span></header><p>${esc(e.texto)}</p><ol>${l.map(x => { const m = x.arco !== arco && x.arco; arco = x.arco; return (m ? `<li class="arco"><h3>${esc(m)}</h3></li>` : '') + `<li class="ev${x.ano ? ' com' : ''}"><span class="ano">${x.ano || ''}</span><a href="#e/${x.id}"><b>${esc(x.nome)}</b>${x.texto ? `<span>${esc(x.texto.length > 170 ? x.texto.slice(0, 165).replace(/\s\S*$/, '') + '…' : x.texto)}</span>` : ''}${x.lugar || x.pers.length ? `<span class="pe">${x.pers.filter(i => P[i]).slice(0, 7).map(i => av(P[i])).join('')}${L[x.lugar] ? `<em>${esc(L[x.lugar].nome)}</em>` : ''}</span>` : ''}</a></li>`; }).join('') || '<li class="ev"><span class="ano"></span><p>Nenhum acontecimento escrito ainda.</p></li>'}</ol></section>`; }).join('') || '<p>Nada com esses filtros. Tire um deles para ver mais.</p>'; };
      q.oninput = sp.onchange = sc.onchange = st.onchange = f; f(); vista.querySelector('.fita').onclick = e => { const b = e.target.closest('button'); if (b) document.getElementById('era-' + b.dataset.era)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
  };

  // ---- teia de ligações
  let nos = null, caminhoTeia = null;
  function teia() {
    vista.className = 'vista fixa';
    const { el } = window.Mapas, ids = Object.keys(R.viz).filter(i => P[i]), pares = R.pares.filter(p => P[p.a] && P[p.b]);
    if (!nos) { nos = {}; const cl = [...new Set(ids.map(i => P[i].cla))]; ids.forEach((id, i) => { const a = cl.indexOf(P[id].cla) / cl.length * 6.283; nos[id] = { x: Math.cos(a) * 420 + Math.cos(i * 2.4) * 110, y: Math.sin(a) * 300 + Math.sin(i * 2.4) * 110, vx: 0, vy: 0 }; });
      for (let t = 0; t < 420; t++) { const f = 1 - t / 420; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = nos[ids[i]], b = nos[ids[j]], dx = a.x - b.x || .1, dy = a.y - b.y || .1, d2 = dx * dx + dy * dy + 40, k = 9000 / d2, d = Math.sqrt(d2); a.vx += dx / d * k; a.vy += dy / d * k; b.vx -= dx / d * k; b.vy -= dy / d * k; }
        for (const p of pares) { const a = nos[p.a], b = nos[p.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - 105) * .045; a.vx += dx / d * k; a.vy += dy / d * k; b.vx -= dx / d * k; b.vy -= dy / d * k; }
        for (const id of ids) { const n = nos[id]; n.vx -= n.x * .012; n.vy -= n.y * .018; n.x += Math.max(-22, Math.min(22, n.vx)) * f; n.y += Math.max(-22, Math.min(22, n.vy)) * f; n.vx *= .55; n.vy *= .55; } } }
    vista.innerHTML = `<div class="teia"></div><div class="leg"><span><i style="background:#f0a951"></i>Família</span><span><i style="background:#7fc3b1"></i>Mestre e aprendiz</span><span><i style="background:#ff7d86"></i>Rivalidade</span><span><i style="background:#ffffff80"></i>Outras ligações</span></div><div class="mr-zoom"><button aria-label="Aproximar">+</button><button aria-label="Afastar">−</button></div>`;
    const cx = vista.querySelector('.teia'), svg = el('svg', { 'aria-label': 'Teia de ligações entre personagens' }, cx), xs = ids.map(i => nos[i].x), ys = ids.map(i => nos[i].y);
    let vb = [Math.min(...xs) - 70, Math.min(...ys) - 70, Math.max(...xs) - Math.min(...xs) + 140, Math.max(...ys) - Math.min(...ys) + 160]; const ap = () => svg.setAttribute('viewBox', vb.join(' ')); ap();
    const T_ = t => t === 'Família' ? 'F' : t === 'Mestre e aprendiz' ? 'M' : /Rival|Inimiz/.test(t) ? 'R' : '', kk = (a, b) => [a, b].sort().join('|'), cam = new Set(); (caminhoTeia || []).forEach((x, i, v) => i && cam.add(kk(x, v[i - 1])));
    for (const p of pares) { const l = el('line', { x1: nos[p.a].x, y1: nos[p.a].y, x2: nos[p.b].x, y2: nos[p.b].y, class: T_(p.tipo) + (cam.has(kk(p.a, p.b)) ? ' caminho' : '') }, svg); l.dataset.p = p.a + '|' + p.b; }
    for (const id of ids) { const g = el('g', { class: 'no', transform: `translate(${nos[id].x},${nos[id].y})`, tabindex: 0, role: 'button', 'aria-label': P[id].nome }, svg); g.dataset.id = id; retrato(g, id, 19); el('text', { y: 38 }, g).textContent = P[id].nome.split(/[,“]/)[0]; g.onkeydown = e => e.key === 'Enter' && (location.hash = 'p/' + id); }
    let ar = null, mv = 0; const z = (f, x = .5, y = .5) => { vb = [vb[0] + vb[2] * x * (1 - f), vb[1] + vb[3] * y * (1 - f), vb[2] * f, vb[3] * f]; ap(); };
    svg.onpointerdown = e => { ar = [e.clientX, e.clientY]; mv = 0; }; svg.onpointermove = e => { if (!ar) return; const k = Math.max(vb[2] / svg.clientWidth, vb[3] / svg.clientHeight); mv += Math.abs(e.clientX - ar[0]) + Math.abs(e.clientY - ar[1]); vb[0] -= (e.clientX - ar[0]) * k; vb[1] -= (e.clientY - ar[1]) * k; ar = [e.clientX, e.clientY]; ap(); }; svg.onpointerup = svg.onpointerleave = () => ar = null; svg.addEventListener('click', e => { if (mv > 8) { e.stopPropagation(); mv = 0; } }, true);
    svg.onwheel = e => { e.preventDefault(); const r = svg.getBoundingClientRect(); z(Math.exp(e.deltaY * .0013), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    const [m, n] = vista.querySelectorAll('.mr-zoom button'); m.onclick = () => z(.72); n.onclick = () => z(1.4);
  }
  const focaTeia = ids => { const s = new Set(ids); vista.querySelectorAll('.no').forEach(g => g.classList.toggle('apagado', s.size > 0 && !s.has(g.dataset.id))); vista.querySelectorAll('.teia line').forEach(l => { const [a, b] = l.dataset.p.split('|'); l.classList.toggle('apagado', s.size > 0 && !(s.has(a) && s.has(b))); }); };
  const elo = (a, b) => { const an = { [a]: null }, q = [a]; while (q.length && !(b in an)) { const u = q.shift(); for (const v of R.viz[u] || []) if (P[v.id] && !(v.id in an)) { an[v.id] = [u, v]; q.push(v.id); } } if (!(b in an)) return null; const r = []; let k = b; while (an[k]) { r.unshift({ id: k, v: an[k][1], de: an[k][0] }); k = an[k][0]; } return r; };
  const painelTeia = () => { const o = Object.keys(R.viz).filter(i => P[i]).sort((a, b) => P[a].nome.localeCompare(P[b].nome, 'pt')), op = s => o.map(i => `<option value="${i}" ${i === s ? 'selected' : ''}>${esc(P[i].nome)}</option>`).join('');
    painel.innerHTML = `<div class="miolo"><h2>Qual é o elo?</h2><p>Escolha duas lendas e descubra o caminho que as une.</p><div class="elo"><select aria-label="Primeira lenda">${op('MIA-014')}</select><select aria-label="Segunda lenda">${op('CER-001')}</select></div><div class="acoes"><button class="bt">Descobrir o elo</button></div><div id="res"></div></div>`;
    const [x, y] = painel.querySelectorAll('select'); painel.querySelector('.bt').onclick = () => { const r = elo(x.value, y.value), s = $('#res'); if (x.value === y.value) { s.innerHTML = '<p>Escolha duas lendas diferentes.</p>'; return; } if (!r) { caminhoTeia = null; teia(); focaTeia([x.value, y.value]); s.innerHTML = '<p>Ainda não há caminho entre os dois. Uma boa história para escrever.</p>'; return; } caminhoTeia = [x.value, ...r.map(k => k.id)]; teia(); focaTeia(caminhoTeia); s.innerHTML = `<h3>${r.length === 1 ? 'Ligação direta' : r.length + ' passos'}</h3><ul class="elos">${linha(P[x.value])}${r.map(k => linha(P[k.id], (k.v.tipo === 'Citação' ? '' : k.v.tipo + ' com ' + P[k.de].nome + '. ') + k.v.texto)).join('')}</ul>`; }; };

  // ---- navegação
  const abre = (html, h) => { principal.classList.remove('so'); painel.innerHTML = `<button class="fechar" aria-label="Fechar">×</button>` + html; painel.scrollTop = 0; painel.querySelector('.fechar').onclick = () => location.hash = atual; if (h) descobrir(h); };
  painel.addEventListener('click', e => { const b = e.target.closest('[data-img]'); if (b) { $('#capa').src = b.dataset.img; painel.querySelectorAll('[data-img]').forEach(x => x.setAttribute('aria-pressed', x === b)); } if (e.target.id === 'sorte') { const c = D.personagens.filter(p => p.texto), n = c.filter(p => !visto.has('p/' + p.id)), v = n.length ? n : c; location.hash = 'p/' + v[Math.floor(Math.random() * v.length)].id; } });
  const ver = (v, ...a) => { if (atual !== v || a.length) { vista.scrollTop = 0; V[v](...a); } atual = v; document.querySelectorAll('.topo nav a').forEach(x => { const on = x.hash === '#' + v || (v === 'brasil' && x.hash === '#mapa'); on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); }); };
  const rota = () => {
    const [a, b, c] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (V[a]) {
      if (a !== 'teia') caminhoTeia = null;
      if (a === 'mapa') { ver('mapa'); reino.trilha(null); if (b && F[b]?.(c)) { abre(F[b](c), b + '/' + c); reino.irLugar(b === 'p' ? P[c].lugar : c); } else { reino.marcar(null); abre(boas()); painel.querySelector('.fechar').remove(); if (innerWidth < 900) principal.classList.toggle('so', location.hash === '#mapa'); } }
      else if (a === 'brasil') { b === 'cla' ? ver('brasil', 'estados', CI[c]?.nome || '') : ver('brasil', 'biomas'); b === 'cla' ? abre(F.c(c), 'c/' + c) : principal.classList.add('so'); }
      else if (a === 'teia') { ver('teia'); if (b === 'p' && P[c]) { abre(F.p(c), 'p/' + c); focaTeia([c, ...(R.viz[c] || []).map(x => x.id)]); } else { focaTeia([]); principal.classList.remove('so'); painelTeia(); } }
      else { b ? ver(a, b) : ver(a); principal.classList.add('so'); }
      return;
    }
    const h = F[a]?.(b, c); if (!h) { location.hash = 'mapa'; return; }
    if (a === 't') { ver('mapa'); abre(h, 't/' + b); reino.trilha(T[b], Math.min(+c || 0, T[b].passos.length - 1), retrato); return; }
    if (a === 'uf' || a === 'b') { const q = a === 'uf' ? 'estados' : 'biomas'; if (atual !== 'brasil' || modoBr !== q) ver('brasil', q); vista.querySelectorAll('[data-uf]').forEach(f => f.classList.toggle('sel', a === 'uf' && f.dataset.uf === b)); }
    else if (a !== 'e' && (!atual || (a === 'l' && atual !== 'mapa'))) ver('mapa');
    if (a === 'e' && atual !== 'tempo') ver('tempo');
    abre(h, a + '/' + b);
    vista.querySelectorAll('.ev.sel').forEach(x => x.classList.remove('sel')); if (a === 'e') { const x = vista.querySelector(`a[href="#e/${b}"]`)?.parentNode; x?.classList.add('sel'); x?.scrollIntoView({ block: 'nearest' }); }
    if (atual === 'mapa') { reino.trilha(null); const l = a === 'l' ? b : a === 'p' ? P[b].lugar : ''; l ? reino.irLugar(l, L[l]?.ehRegiao ? 1.7 : 2.6) : reino.marcar(null); }
    if (atual === 'teia' && a === 'p') focaTeia([b, ...(R.viz[b] || []).map(x => x.id)]);
  };
  addEventListener('hashchange', rota);

  // ---- busca
  const q = $('#q'), ach = $('#achados');
  const itens = [...D.personagens.map(p => ['p/' + p.id, p.nome, p.cla || 'Personagem', norm(p.nome + ' ' + (p.epi || '') + ' ' + (p.titulo || ''))]), ...D.lugares.map(l => ['l/' + l.id, l.nome, L[l.regiao]?.nome || 'Lugar', norm(l.nome)]), ...D.clas.map(c => ['c/' + c.id, c.nome, 'Clã', norm(c.nome)]), ...D.trilhas.map(t => ['t/' + t.id + '/0', t.nome, 'História', norm(t.nome)]), ...EV.map(e => ['e/' + e.id, e.nome, 'Linha do tempo', norm(e.nome)]), ...Object.entries(M.info).map(([u, i]) => ['uf/' + u, i.nome, 'Estado', norm(i.nome)])];
  q.oninput = () => { const n = norm(q.value); ach.hidden = !n; if (n) ach.innerHTML = itens.filter(i => i[3].includes(n)).sort((a, b) => a[3].indexOf(n) - b[3].indexOf(n)).slice(0, 14).map(i => `<a href="#${i[0]}">${esc(i[1])}<span>${esc(i[2])}</span></a>`).join('') || '<p style="padding:6px 12px;margin:0">Nada com esse nome no Codex.</p>'; };
  q.onkeydown = e => { if (e.key === 'Enter') ach.querySelector('a')?.click(); if (e.key === 'Escape') ach.hidden = true; };
  ach.onclick = () => { ach.hidden = true; q.value = ''; }; document.addEventListener('click', e => { if (!e.target.closest('.busca')) ach.hidden = true; });
  $('#descobertas').onclick = () => location.hash = 'herois';
  conta(); rota();
})();
