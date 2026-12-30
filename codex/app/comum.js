// Funções usadas pelo Editor e pelo Codex. Normalmente você não precisa mexer aqui.
(() => {
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const K = 611.99 / 39.2;
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const xy = (lon, lat) => [(lon + 73.99) * K + 0.26, 0.26 + (merc(5.27) - merc(lat)) * K * 180 / Math.PI];

  // Nomes curtos ou comuns demais para virar ligação automática
  const COMUNS = new Set(['rainha', 'rei', 'soldado', 'sombra', 'guardiao', 'lady', 'sir', 'general', 'a 3', 'o guardiao', 'rainha escorpiao', 'mil', 'principe', 'imperador', 'imperatriz']);
  const apelidos = e => {
    const l = new Set([e.nome]);
    const curto = e.nome.replace(/[“"].*$/, '').split(/,| o | a | O | A /)[0].trim();
    l.add(curto);
    const m = curto.match(/^(?:Lady|Sir|Rainha|Rei|Imperatriz|General) (.+)$/); if (m) l.add(m[1]);
    (e.apelidos || '').split(/[,;\n]/).forEach(a => a.trim() && l.add(a.trim()));
    return [...l].filter(a => a.length > 3 && !COMUNS.has(norm(a)));
  };
  const re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const LETRA = 'A-Za-zÀ-ÿ';

  // Monta um índice de nomes e encontra quem é citado em um texto
  const indice = D => {
    const mapa = new Map();
    const add = (n, tipo, id) => { if (!mapa.has(n)) mapa.set(n, []); if (!mapa.get(n).some(x => x.id === id)) mapa.get(n).push({ tipo, id }); };
    D.personagens.forEach(p => apelidos(p).forEach(a => add(a, 'p', p.id)));
    D.lugares.forEach(l => l.nome.length > 3 && add(l.nome, 'l', l.id));
    (D.clas || []).forEach(c => c.nome !== 'Sem clã' && add(c.nome, 'c', c.id));
    const nomes = [...mapa.keys()].sort((a, b) => b.length - a.length);
    const rx = nomes.length ? new RegExp(`(?<![${LETRA}])(${nomes.map(re).join('|')})(?![${LETRA}])`, 'g') : null;
    return { mapa, rx };
  };
  const citados = (texto, idx, meu) => {
    const r = [];
    if (!texto || !idx.rx) return r;
    idx.rx.lastIndex = 0;
    for (const m of texto.matchAll(idx.rx)) {
      const alvos = idx.mapa.get(m[1]);
      if (alvos.length > 1 || alvos[0].id === meu) continue; // nome ambíguo ou o próprio personagem
      const ini = Math.max(texto.lastIndexOf('.', m.index - 1), texto.lastIndexOf('\n', m.index - 1)) + 1;
      let fim = texto.slice(m.index).search(/[.\n]/); fim = fim < 0 ? texto.length : m.index + fim + 1;
      r.push({ ...alvos[0], nome: m[1], em: m.index, trecho: texto.slice(ini, fim).trim().slice(0, 220) });
    }
    return r;
  };
  const CAMPOS_TXT = ['texto', 'historia', 'conexoes', 'conflitos', 'gancho', 'objetivo', 'cena', 'personalidade', 'medos', 'necessidade', 'desejos'];

  // Todas as ligações: as escritas por você e as que nascem de citações nos textos
  const ligar = D => {
    const idx = indice(D), pares = new Map(), viz = {};
    const chave = (a, b) => a < b ? a + '|' + b : b + '|' + a;
    const existe = new Set(D.personagens.map(p => p.id));
    for (const l of D.ligacoes || []) {
      if (!existe.has(l.a) || !existe.has(l.b)) continue;
      const k = chave(l.a, l.b);
      if (!pares.has(k)) pares.set(k, { a: l.a, b: l.b, tipo: l.tipo, texto: l.texto, auto: false });
    }
    const lugaresDe = {};
    for (const p of D.personagens) {
      for (const c of CAMPOS_TXT) for (const m of citados(p[c], idx, p.id)) {
        if (m.tipo === 'p') { const k = chave(p.id, m.id); if (!pares.has(k)) pares.set(k, { a: p.id, b: m.id, tipo: 'Citação', texto: m.trecho, auto: true }); }
        if (m.tipo === 'l' && m.id !== p.lugar) (lugaresDe[p.id] ||= {})[m.id] = m.trecho;
      }
    }
    for (const t of D.trilhas || []) for (const s of t.passos) for (let i = 0; i < s.pers.length; i++) for (let j = i + 1; j < s.pers.length; j++) {
      const [a, b] = [s.pers[i], s.pers[j]], k = chave(a, b);
      if (existe.has(a) && existe.has(b) && !pares.has(k)) pares.set(k, { a, b, tipo: 'História', texto: t.nome + ': ' + s.texto, auto: true });
    }
    for (const l of pares.values()) for (const [eu, o] of [[l.a, l.b], [l.b, l.a]]) (viz[eu] ||= []).push({ id: o, tipo: l.tipo, texto: l.texto, auto: l.auto });
    return { idx, pares: [...pares.values()], viz, lugaresDe };
  };

  // Um personagem pode ter dois clãs: o principal (cla) e o segundo (cla2)
  const doCla = (p, nome) => !!nome && (p.cla === nome || p.cla2 === nome);
  // Garante a lista de eixos de governo e inclui nela os que os clãs já usam
  const comEixos = D => {
    D.eixos ||= []; D.obras ||= []; // obras: jogos e livros em que as fichas aparecem
    for (const c of D.clas) if (c.eixo && !D.eixos.some(e => e.nome === c.eixo)) { const b = 'eixo-' + (norm(c.eixo).replace(/ /g, '-').slice(0, 60) || 'novo'); let id = b, n = 2; while (D.eixos.some(e => e.id === id)) id = b + '-' + n++; D.eixos.push({ id, nome: c.eixo, texto: '', notas: '' }); }
    return D;
  };

  // Onde a ficha aparece: [{ obra, nome, texto, imgs }], com a obra já encontrada
  const aparicoes = (D, o) => (o.aparece || []).map(a => ({ ...a, imgs: a.imgs || [], o: (D.obras || []).find(x => x.id === a.obra) })).filter(a => a.o);
  // Todas as imagens que os dados usam, inclusive as de cada jogo
  const imagensDe = D => new Set([...D.personagens, ...D.lugares, ...D.clas, ...D.trilhas, ...(D.obras || [])].flatMap(o => [...(o.imgs || []), ...(o.aparece || []).flatMap(a => a.imgs || [])]));

  // Funções do Codex que o Editor liga e desliga, uma escolha para o Estúdio e outra para os fãs: [código, nome, o que faz, só no Estúdio]
  // Em D.funcoes só importa o que está false: função sem escolha fica ligada.
  const FUNCOES = [
    ['livro', 'Livro em PDF', 'Página "Livro", que monta o Codex em páginas e salva em PDF.'],
    ['brasil', 'Biomas e estados', 'Segundo mapa, com os biomas, os 27 estados e onde vive cada clã.'],
    ['legenda', 'Legenda dos biomas', 'Quadro com as cores dos biomas em cima dos mapas.'],
    ['herois', 'Página Heróis', 'Lista de todos os personagens, com busca e filtro por clã.'],
    ['clas', 'Página Clãs', 'Lista de todos os clãs.'],
    ['historias', 'Histórias', 'Trilhas passo a passo no mapa.'],
    ['tempo', 'Linha do tempo', 'Eras e acontecimentos. Os fãs nunca veem.', true],
    ['teia', 'Teia de ligações', 'Desenho das ligações e a busca do elo entre dois personagens.'],
    ['obras', 'Jogos e livros', 'Página dos jogos e livros, e a parte "Nos jogos e livros" das fichas.'],
    ['glossario', 'Glossário', 'Palavras, tempo e costumes do Reino.'],
    ['busca', 'Busca', 'Campo "Buscar no Codex", no alto da página.'],
    ['descobertas', 'Descobertas', 'Contador de fichas já abertas e a etiqueta "Novo".'],
    ['sorte', 'Sortear uma lenda', 'Botão da tela inicial que abre um personagem ao acaso.'],
    ['links', 'Continue a aventura', 'Links da tela inicial para o Mapa Vivo, os livros e os jogos do site.']
  ];
  const desligadas = f => Object.fromEntries(FUNCOES.filter(([k, , , so]) => !so && f?.[k] === false).map(([k]) => [k, false]));

  const pega = (o, ks) => Object.fromEntries(ks.filter(k => o[k] !== undefined && o[k] !== '').map(k => [k, o[k]]));
  // Só o que está marcado como "Público", e só os campos feitos para o leitor
  const publico = D => {
    const P = D.personagens.filter(p => p.pub), L = D.lugares.filter(l => l.pub), C = D.clas.filter(c => c.pub);
    const ip = new Set(P.map(p => p.id)), il = new Set(L.map(l => l.id)), nc = new Set(C.map(c => c.nome));
    const O = (D.obras || []).filter(o => o.pub), io = new Set(O.map(o => o.id));
    const ap = o => { const l = (o.aparece || []).filter(a => io.has(a.obra)).map(a => ({ ...pega(a, ['obra', 'nome', 'texto']), imgs: a.imgs || [] })); return l.length ? { aparece: l } : {}; };
    const estados = {};
    for (const [uf, e] of Object.entries(D.estados || {})) if (e.pub !== false) estados[uf] = { clas: (e.clas || []).filter(c => nc.has(c)), animais: e.animais || [], texto: e.texto || '' };
    return {
      publico: true, salvo: D.salvo, funcoes: desligadas(D.funcoes?.fas),
      personagens: P.map(p => ({ ...pega(p, ['id', 'nome', 'titulo', 'frase', 'texto', 'especie', 'classe', 'apelidos']), cla: nc.has(p.cla) ? p.cla : '', ...(nc.has(p.cla2) && p.cla2 !== p.cla ? { cla2: p.cla2 } : {}), lugar: il.has(p.lugar) ? p.lugar : '', imgs: p.imgs || [], ...ap(p) })),
      lugares: L.map(l => ({ ...pega(l, ['id', 'nome', 'ehRegiao', 'bioma', 'tipo', 'quem', 'texto', 'parada', 'x', 'y']), regiao: il.has(l.regiao) ? l.regiao : '', imgs: l.imgs || [], ...ap(l) })),
      clas: C.map(c => ({ ...pega(c, ['id', 'nome', 'frase', 'fundador', 'especialidade', 'cores', 'cor', 'especie', 'eixo', 'texto']), biomas: c.biomas || [], imgs: c.imgs || [], ...ap(c) })),
      obras: O.map(o => ({ ...pega(o, ['id', 'nome', 'curto', 'tipo', 'link', 'texto']), ...(o.ano ? { ano: o.ano } : {}), imgs: o.imgs || [] })),
      ligacoes: D.ligacoes.filter(l => l.pub && ip.has(l.a) && ip.has(l.b)).map(l => pega(l, ['a', 'b', 'tipo', 'texto'])),
      trilhas: D.trilhas.filter(t => t.pub).map(t => ({ ...pega(t, ['id', 'nome', 'resumo']), imgs: t.imgs || [], passos: t.passos.filter(s => il.has(s.lugar)).map(s => ({ lugar: s.lugar, texto: s.texto, pers: s.pers.filter(x => ip.has(x)) })) })),
      glossario: D.glossario.filter(g => g.pub).map(g => pega(g, ['id', 'nome', 'tema', 'texto'])),
      deidades: D.deidades.filter(d => d.pub).map(d => pega(d, ['id', 'nome', 'deidade', 'louvor', 'suplica', 'penalidade'])),
      mapa: { ...D.mapa, estradas: D.mapa.estradas.filter(e => il.has(e[0]) && il.has(e[1])), portais: D.mapa.portais.map(p => ({ ...p, perto: il.has(p.perto) ? p.perto : '' })) },
      estados
    };
  };

  // Lê os dois mapas que estão no ar em gatundos.com.br (o Editor usa isto no botão "Ler os mapas do site")
  const SITE = 'https://gatundos.com.br/';
  const lerObjeto = (t, i) => { // recorta um objeto JSON a partir da chave de abertura
    let n = 0, s = false;
    for (let k = i; k < t.length; k++) { const c = t[k]; if (s) { if (c === '\\') k++; else if (c === '"') s = false; } else if (c === '"') s = true; else if (c === '{') n++; else if (c === '}' && !--n) return JSON.parse(t.slice(i, k + 1)); }
    throw new Error('mapa em formato inesperado');
  };
  const mapasDoSite = async (base = window.MAPA_SITE || SITE) => {
    const txt = f => fetch(base + f, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.text(); });
    const [a, b, m, r] = await Promise.all(['mapa-brasil.js', 'lore-dados.js', 'meowlex-dados.js', 'mapa-do-reino'].map(txt));
    const x = new Function(`${a}\n${b}\n${m}\nreturn {estados:MAPA_ESTADOS,info:ESTADOS,contornos:MAPA_BIOMAS,biomas:BIOMAS,cidades:CIDADES,rotas:ROTAS,selos:SELOS}`)();
    const i = r.indexOf('D={"w"'); if (i < 0) throw new Error('mapa-do-reino em formato inesperado');
    return { brasil: x, reino: lerObjeto(r, i + 2) };
  };

  window.Comum = { norm, esc, xy, apelidos, indice, citados, ligar, publico, mapasDoSite, doCla, comEixos, aparicoes, imagensDe, FUNCOES, SITE };
})();
