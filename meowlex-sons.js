// Sons ambientes do mapa vivo, gerados no próprio navegador (sem arquivos de áudio).
// Só tocam depois que o visitante clica em "Ativar sons".
const SonsDoReino = (() => {
  let ctx = null, mestre = null, ruidoBranco = null, ruidoMarrom = null;
  let cenaAtual = null, nomeAtual = null, ligado = false;

  const iniciar = () => {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createGain();
    mestre.gain.value = 0.55;
    mestre.connect(ctx.destination);
    const n = ctx.sampleRate * 3;
    ruidoBranco = ctx.createBuffer(1, n, ctx.sampleRate);
    ruidoMarrom = ctx.createBuffer(1, n, ctx.sampleRate);
    const b = ruidoBranco.getChannelData(0), m = ruidoMarrom.getChannelData(0);
    let ultimo = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b[i] = w;
      ultimo = (ultimo + 0.02 * w) / 1.02;
      m[i] = ultimo * 3.5;
    }
  };

  // ---------- peças ----------
  const fonteRuido = (cena, marrom) => {
    const s = ctx.createBufferSource();
    s.buffer = marrom ? ruidoMarrom : ruidoBranco;
    s.loop = true;
    s.start();
    cena.fontes.push(s);
    return s;
  };
  const filtro = (tipo, freq, q = 0.7) => { const f = ctx.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q; return f; };
  const ganho = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const lfo = (cena, freq, alvo, profundidade) => {
    const o = ctx.createOscillator(), g = ganho(profundidade);
    o.frequency.value = freq;
    o.connect(g).connect(alvo);
    o.start();
    cena.fontes.push(o);
  };
  const ligar = (...nos) => { for (let i = 0; i < nos.length - 1; i++) nos[i].connect(nos[i + 1]); return nos[nos.length - 1]; };

  // Eventos curtos e aleatórios (pássaros, gotas, sapos, galope)
  const repetir = (cena, minS, maxS, fn) => {
    const passo = () => {
      if (!cena.viva) return;
      fn(ctx.currentTime);
      cena.timers.push(setTimeout(passo, (minS + Math.random() * (maxS - minS)) * 1000));
    };
    cena.timers.push(setTimeout(passo, Math.random() * 600));
  };
  const bip = (cena, t, f1, f2, dur, vol, tipo = 'sine', saidaFiltro) => {
    const o = ctx.createOscillator(), g = ganho(0);
    o.type = tipo;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    if (saidaFiltro) g.connect(saidaFiltro); else g.connect(cena.saida);
    o.start(t);
    o.stop(t + dur + 0.05);
  };
  const passaro = (cena, t, base = 2600, vol = 0.05) => {
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const f = base + Math.random() * 1200;
      bip(cena, t + i * 0.14, f, f * 1.45, 0.1, vol);
    }
  };
  const batida = (cena, t, vol) => {
    bip(cena, t, 110, 45, 0.12, vol);
    const s = ctx.createBufferSource(), f = filtro('lowpass', 380), g = ganho(0);
    s.buffer = ruidoBranco;
    g.gain.setValueAtTime(vol * 0.6, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    ligar(s, f, g, cena.saida);
    s.start(t, Math.random() * 2, 0.1);
  };

  // ---------- paisagens ----------
  const cenas = {
    amazonia(c) {   // chuva e pássaros
      ligar(fonteRuido(c), filtro('highpass', 900), filtro('lowpass', 7000), ganho(0.11), c.saida);
      ligar(fonteRuido(c, true), filtro('lowpass', 500), ganho(0.12), c.saida);
      repetir(c, 0.5, 1.8, t => passaro(c, t));
    },
    cerrado(c) {    // brisa leve e cigarras
      const g = ganho(0.08);
      ligar(fonteRuido(c, true), filtro('lowpass', 450), g, c.saida);
      lfo(c, 0.08, g.gain, 0.05);
      const o = ctx.createOscillator(), bp = filtro('bandpass', 4300, 9), cig = ganho(0.012);
      o.type = 'square'; o.frequency.value = 4300; o.start(); c.fontes.push(o);
      ligar(o, bp, cig, c.saida);
      lfo(c, 17, cig.gain, 0.01);
    },
    caatinga(c) {   // vento seco
      const bp = filtro('bandpass', 800, 1.1), g = ganho(0.16);
      ligar(fonteRuido(c), bp, g, c.saida);
      lfo(c, 0.13, bp.frequency, 450);
      lfo(c, 0.07, g.gain, 0.09);
    },
    'mata-atlantica'(c) {   // garoa, gotas e pássaros distantes
      ligar(fonteRuido(c), filtro('highpass', 2500), ganho(0.045), c.saida);
      repetir(c, 0.15, 0.7, t => bip(c, t, 1300 + Math.random() * 700, 600, 0.09, 0.05));
      repetir(c, 2, 4.5, t => passaro(c, t, 1800, 0.03));
    },
    pantanal(c) {   // água e sapos
      const g = ganho(0.14);
      ligar(fonteRuido(c, true), filtro('lowpass', 380), g, c.saida);
      lfo(c, 0.3, g.gain, 0.07);
      const lp = filtro('lowpass', 900);
      lp.connect(c.saida);
      repetir(c, 0.5, 1.6, t => { for (let i = 0; i < 3; i++) bip(c, t + i * 0.07, 150, 120, 0.06, 0.05, 'sawtooth', lp); });
    },
    pampa(c) {      // vento e galope
      const g = ganho(0.07);
      ligar(fonteRuido(c, true), filtro('lowpass', 700), g, c.saida);
      lfo(c, 0.1, g.gain, 0.04);
      repetir(c, 0.85, 0.95, t => { batida(c, t, 0.22); batida(c, t + 0.13, 0.16); batida(c, t + 0.26, 0.2); });
    },
    oceano(c) {     // ondas
      const g = ganho(0.17);
      ligar(fonteRuido(c, true), filtro('lowpass', 650), g, c.saida);
      lfo(c, 0.11, g.gain, 0.14);
      ligar(fonteRuido(c), filtro('bandpass', 1500, 0.5), ganho(0.015), c.saida);
      repetir(c, 5, 10, t => passaro(c, t, 1500, 0.02));
    },
  };

  const parar = cena => {
    if (!cena) return;
    cena.viva = false;
    cena.timers.forEach(clearTimeout);
    const t = ctx.currentTime;
    cena.saida.gain.cancelScheduledValues(t);
    cena.saida.gain.setValueAtTime(cena.saida.gain.value, t);
    cena.saida.gain.linearRampToValueAtTime(0, t + 0.8);
    setTimeout(() => { cena.fontes.forEach(f => { try { f.stop(); } catch (e) {} }); cena.saida.disconnect(); }, 1000);
  };

  // Troca de paisagem com transição suave. nome = código do bioma, "oceano" ou null.
  const tocar = nome => {
    nomeAtual = nome;
    if (!ligado || !ctx) return;
    if (cenaAtual && cenaAtual.nome === nome) return;
    parar(cenaAtual);
    cenaAtual = null;
    if (!nome || !cenas[nome]) return;
    const c = { nome, viva: true, fontes: [], timers: [], saida: ganho(0) };
    c.saida.connect(mestre);
    cenas[nome](c);
    c.saida.gain.linearRampToValueAtTime(1, ctx.currentTime + 1);
    cenaAtual = c;
  };

  const alternar = () => {
    ligado = !ligado;
    if (ligado) {
      iniciar();
      if (ctx.state === 'suspended') ctx.resume();
      const n = nomeAtual; nomeAtual = null; tocar(n);
    } else if (ctx) {
      parar(cenaAtual); cenaAtual = null;
    }
    return ligado;
  };

  return { tocar, alternar, ligado: () => ligado, disponivel: !!(window.AudioContext || window.webkitAudioContext) };
})();
