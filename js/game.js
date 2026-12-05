/* Dentinho Feliz — jogo educativo de escovação (HTML/CSS/JS puro, sem servidor). */
(function () {
  'use strict';

  // ---------------------------------------------------------------- utilidades
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, attrs = {}, ...filhos) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const f of filhos.flat()) if (f != null) el.append(f.nodeType ? f : document.createTextNode(f));
    return el;
  };
  const embaralhar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const guardar = {
    ler(k, padrao) { try { const v = localStorage.getItem('dentinho:' + k); return v == null ? padrao : JSON.parse(v); } catch (e) { return padrao; } },
    gravar(k, v) { try { localStorage.setItem('dentinho:' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  };

  // ---------------------------------------------------------------- artes
  const SVGS = {
    agua: '<svg viewBox="0 0 100 100"><path d="M24 14h52l-7 76H31z" fill="#fff" stroke="#2B2B2B" stroke-width="5" stroke-linejoin="round"/><path d="M28 40h44l-4 47H32z" fill="#8fd6f5"/><circle cx="42" cy="58" r="3.5" fill="#2B2B2B"/><circle cx="58" cy="58" r="3.5" fill="#2B2B2B"/><path d="M44 67q6 6 12 0" fill="none" stroke="#2B2B2B" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="64" r="4" fill="#f7a8bd"/><circle cx="63" cy="64" r="4" fill="#f7a8bd"/></svg>',
    chupeta: '<svg viewBox="0 0 100 100"><circle cx="50" cy="26" r="15" fill="none" stroke="#2B2B2B" stroke-width="12"/><circle cx="50" cy="26" r="15" fill="none" stroke="#7fc8f0" stroke-width="7"/><ellipse cx="50" cy="52" rx="38" ry="15" fill="#7fc8f0" stroke="#2B2B2B" stroke-width="5"/><path d="M38 64q12 34 24 0z" fill="#ffe7a8" stroke="#2B2B2B" stroke-width="5" stroke-linejoin="round"/><circle cx="35" cy="50" r="3.5" fill="#2B2B2B"/><circle cx="65" cy="50" r="3.5" fill="#2B2B2B"/></svg>',
    caixinha: '<svg viewBox="0 0 100 100"><rect x="14" y="40" width="72" height="50" rx="8" fill="#C9A7E8" stroke="#2B2B2B" stroke-width="5"/><rect x="8" y="28" width="84" height="18" rx="6" fill="#b48ad9" stroke="#2B2B2B" stroke-width="5"/><rect x="44" y="28" width="12" height="62" fill="#EDBA3C" stroke="#2B2B2B" stroke-width="4"/><path d="M50 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#EDBA3C" stroke="#2B2B2B" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="66" r="3.5" fill="#2B2B2B"/><circle cx="70" cy="66" r="3.5" fill="#2B2B2B"/><path d="M26 76q4 4 8 0M66 76q4 4 8 0" stroke="#f08aa8" stroke-width="3" fill="none"/></svg>',
  };
  const DENTE_PATH = 'M50 8C34 2 14 6 12 28c-2 18 6 30 10 46 3 13 6 20 13 20 8 0 8-22 15-22s7 22 15 22c7 0 10-7 13-20 4-16 12-28 10-46C86 6 66 2 50 8z';

  /** Cria a figurinha de uma arte; se o arquivo não existir, usa o desenho ou emoji de reserva. */
  function fig(nome) {
    const a = window.ARTES[nome] || { emoji: '❓', alt: nome };
    const reserva = () => {
      if (a.svg && SVGS[a.svg]) { const d = h('div', { class: 'fig-svg', role: 'img', 'aria-label': a.alt }); d.innerHTML = SVGS[a.svg]; return d; }
      return h('div', { class: 'fig-emoji', role: 'img', 'aria-label': a.alt }, a.emoji);
    };
    if (!a.src || falhas.has(a.src)) return reserva();
    const img = h('img', { class: 'fig', src: a.src, alt: a.alt, draggable: 'false' });
    img.addEventListener('error', () => { falhas.add(a.src); img.replaceWith(reserva()); });
    return img;
  }
  const falhas = new Set();

  // ---------------------------------------------------------------- som
  let audioCtx = null;
  const ctx = () => { if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); return audioCtx; };
  function nota(freq, ini, dur, tipo = 'sine', vol = 0.18) {
    const c = ctx(); if (!c || !estado.som) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + ini);
    g.gain.linearRampToValueAtTime(vol, c.currentTime + ini + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + ini + dur);
    o.connect(g).connect(c.destination); o.start(c.currentTime + ini); o.stop(c.currentTime + ini + dur + 0.05);
  }
  const som = {
    plim() { nota(880, 0, 0.18, 'triangle'); nota(1320, 0.08, 0.3, 'triangle'); },
    oops() { nota(330, 0, 0.18, 'square', 0.07); nota(250, 0.12, 0.25, 'square', 0.07); },
    pop() { nota(600, 0, 0.08, 'sine', 0.2); nota(900, 0.03, 0.08, 'sine', 0.12); },
    festa() { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, 0.35, 'triangle')); },
    esfrega() {
      const c = ctx(); if (!c || !estado.som) return;
      const n = c.sampleRate * 0.08, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = 0.08;
      s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start();
    },
  };

  // ---------------------------------------------------------------- narração
  let vozPt = null;
  function escolherVoz() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    vozPt = vs.find((v) => /pt[-_]BR/i.test(v.lang) && /female|feminina|luciana|francisca|google/i.test(v.name))
      || vs.find((v) => /pt[-_]BR/i.test(v.lang)) || vs.find((v) => /^pt/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { escolherVoz(); speechSynthesis.onvoiceschanged = escolherVoz; }
  let audioNarr = null, timerBalao = null;
  function falar(texto, chave) {
    const canto = $('#fada-canto');
    $('#balao').textContent = texto;
    canto.classList.add('com-balao', 'falando');
    clearTimeout(timerBalao);
    const fim = () => { canto.classList.remove('falando'); clearTimeout(timerBalao); timerBalao = setTimeout(() => canto.classList.remove('com-balao'), 4500); };
    if (audioNarr) { audioNarr.pause(); audioNarr = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    estado.ultimaFala = [texto, chave];
    if (!estado.som || !estado.voz) { timerBalao = setTimeout(fim, 2500 + texto.length * 40); return; }
    const arq = chave && window.NARRACAO && window.NARRACAO[chave];
    if (arq) {
      audioNarr = new Audio(arq); audioNarr.onended = fim;
      audioNarr.play().catch(() => tts(texto, fim));
      return;
    }
    tts(texto, fim);
  }
  function tts(texto, fim) {
    if (!('speechSynthesis' in window)) { setTimeout(fim, 2500 + texto.length * 40); return; }
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = guiaAtual ? GUIAS[guiaAtual].tom : 1.25; if (vozPt) u.voice = vozPt;
    u.onend = fim; u.onerror = fim;
    speechSynthesis.speak(u);
    setTimeout(() => { if (!speechSynthesis.speaking) fim(); }, 1500 + texto.length * 90);
  }

  // ---------------------------------------------------------------- guias (dentistas)
  // A dentista e o dentista revezam como guias: um em cada página (e a cada etapa do Escovar Junto).
  // Na capa e no fim aparecem os dois juntos.
  const GUIAS = {
    menina: { arte: 'dentista-menina', tom: 1.3, nome: 'a dentista' },
    menino: { arte: 'dentista-menino', tom: 0.95, nome: 'o dentista' },
  };
  let guiaAtual = null;
  function trocarGuia(qual) {
    if (qual === guiaAtual) return;
    guiaAtual = qual;
    const b = $('#fada-btn');
    b.replaceChildren(fig(GUIAS[qual].arte));
    b.setAttribute('aria-label', 'Ouvir ' + GUIAS[qual].nome + ' de novo');
    animar(b, 'troca-guia');
  }

  // ---------------------------------------------------------------- estado
  const estado = {
    tela: 0,
    estrelas: 0,
    feitas: new Set(),
    som: guardar.ler('som', true),
    voz: guardar.ler('voz', true),
    chupeta: guardar.ler('chupeta', true),
    album: guardar.ler('album', 0),
    ultimaFala: null,
    limpar: null,
    dica: null,
  };

  // ---------------------------------------------------------------- feedback
  function brilhos(x, y, n = 8, simbolos = ['✨', '⭐', '✨', '💫']) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n, r = 60 + Math.random() * 50;
      const s = h('div', { class: 'brilho', style: `left:${x - 14}px;top:${y - 14}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px` }, simbolos[i % simbolos.length]);
      document.body.append(s); setTimeout(() => s.remove(), 950);
    }
  }
  function centro(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function ganharEstrela(el) {
    estado.estrelas++;
    const t = $('#estrelas-total'); t.querySelector('span').textContent = estado.estrelas;
    t.classList.remove('pula'); void t.offsetWidth; t.classList.add('pula');
    if (el) { const [x, y] = centro(el); brilhos(x, y); }
    som.plim();
  }
  function animar(el, classe) { if (!el) return; el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); setTimeout(() => el.classList.remove(classe), 600); }

  // mãozinha de dica após 8 s sem toque
  let timerDica = null, maoEl = null;
  function tirarMao() { if (maoEl) { maoEl.remove(); maoEl = null; } }
  function agendarDica() {
    clearTimeout(timerDica); tirarMao();
    if (!estado.dica) return;
    timerDica = setTimeout(() => {
      const d = estado.dica; if (!d) return;
      const alvo = typeof d.alvo === 'function' ? d.alvo() : d.alvo;
      if (!alvo || !alvo.isConnected) return;
      const [x, y] = centro(alvo);
      let mx = 0, my = -20;
      if (d.para) { const destino = d.para(); if (destino) { const [x2, y2] = centro(destino); mx = x2 - x; my = y2 - y; } }
      maoEl = h('div', { class: 'mao-dica', style: `left:${x - 10}px;top:${y}px;--mx:${mx}px;--my:${my}px` }, '👆');
      document.body.append(maoEl);
      if (d.fala) falar(d.fala);
      agendarDica.repetir = setTimeout(agendarDica, 9000);
    }, 8000);
  }
  document.addEventListener('pointerdown', () => { clearTimeout(agendarDica.repetir); agendarDica(); }, true);

  // ---------------------------------------------------------------- arrastar
  /** Torna "peca" arrastável. aoSoltar(alvo) devolve true se aceitou. */
  function arrastavel(peca, alvos, aoSoltar) {
    let ox = 0, oy = 0, ativo = false, sobre = null, marcador = null;
    peca.addEventListener('pointerdown', (e) => {
      if (peca.classList.contains('encaixada')) return;
      e.preventDefault(); ctx();
      const r = peca.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top;
      marcador = h('div', { style: `width:${r.width}px;height:${r.height}px;flex:none` });
      peca.after(marcador);
      peca.classList.remove('voltando');
      peca.classList.add('arrastando');
      peca.style.left = r.left + 'px'; peca.style.top = r.top + 'px';
      peca.style.width = r.width + 'px'; peca.style.height = r.height + 'px';
      peca.setPointerCapture(e.pointerId); ativo = true; som.pop();
    });
    peca.addEventListener('pointermove', (e) => {
      if (!ativo) return;
      peca.style.left = e.clientX - ox + 'px'; peca.style.top = e.clientY - oy + 'px';
      const novo = alvos.find((a) => { const r = a.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }) || null;
      if (novo !== sobre) { if (sobre) sobre.classList.remove('sobre'); sobre = novo; if (sobre) sobre.classList.add('sobre'); }
    });
    const soltar = () => {
      if (!ativo) return; ativo = false;
      if (sobre) sobre.classList.remove('sobre');
      const alvo = sobre; sobre = null;
      if (alvo && aoSoltar(alvo, peca)) {
        peca.classList.add('encaixada');
        setTimeout(() => { peca.remove(); marcador && marcador.remove(); }, 400);
        return;
      }
      // volta para o lugar
      const r = marcador.getBoundingClientRect(), p = peca.getBoundingClientRect();
      peca.classList.add('voltando');
      peca.style.transform = `translate(${r.left - p.left}px, ${r.top - p.top}px)`;
      setTimeout(() => {
        peca.classList.remove('arrastando', 'voltando');
        peca.style.cssText = ''; marcador.replaceWith(peca); marcador = null;
        if (alvo) animar(peca, 'recusada');
      }, 360);
    };
    peca.addEventListener('pointerup', soltar);
    peca.addEventListener('pointercancel', soltar);
  }

  // ---------------------------------------------------------------- telas
  function botaoProxima(rotulo = 'Próxima página ▶') {
    if ($('#proxima')) return;
    const b = h('button', { class: 'btn-grande rosa', id: 'proxima', onclick: () => avancar() }, rotulo);
    $('#palco').append(b);
    estado.dica = { alvo: b, fala: 'Toque em próxima página!' };
    agendarDica();
  }
  function concluir(rotulo) {
    estado.feitas.add(estado.tela);
    desenharArcada();
    botaoProxima(rotulo);
  }

  const TELAS = [
    // 1. Capa
    {
      id: 'capa', nome: 'Capa', cor: 'capa', montar(t) {
        t.style.backgroundImage = `url("${window.FUNDO_CAPA}")`;
        const dente = h('div', { class: 'capa-dente' }, fig('dente-feliz'));
        for (let i = 0; i < 7; i++) dente.append(h('span', { class: 'glitter', style: `left:${10 + Math.random() * 75}%;top:${5 + Math.random() * 80}%;animation-delay:${(i * 0.23).toFixed(2)}s` }, i % 2 ? '✨' : '⭐'));
        let comecou = false;
        const comecar = () => {
          if (comecou) return; comecou = true;
          ctx(); const [x, y] = centro(dente); brilhos(x, y, 12); som.festa();
          estado.feitas.add(0); desenharArcada();
          setTimeout(() => irPara(1), 700);
        };
        // Toda a área do Dentinho e dos dentistas começa o jogo.
        const palco = h('button', { class: 'capa-linha', 'aria-label': 'Começar o jogo', onclick: comecar },
          dente, h('div', { class: 'capa-dentistas' }, fig('dentistas')));
        const btnComecar = h('button', { class: 'btn-grande rosa btn-comecar', onclick: comecar }, '▶ Começar');
        t.append(h('div', { class: 'capa-caixa' },
          h('h1', { class: 'capa-nome' }, 'Dentinho Feliz'),
          palco,
          btnComecar,
          h('div', { class: 'capa-extras' },
            h('button', { class: 'btn-discreto', onclick: () => abrirPais() }, '👪 Pais e professores'),
            h('button', { class: 'btn-discreto', onclick: () => abrirEscovarJunto() }, '🪥 Escovar Junto (prévia)'))));
        falar('Oi! Nós somos os dentistas do Dentinho Feliz! Toque em Começar!', 'capa');
        estado.dica = { alvo: btnComecar, fala: 'Toque em Começar!' };
      },
    },
    // 2. Vamos descobrir
    {
      id: 'descobrir', nome: 'Vamos descobrir!', cor: 'rosa', montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Vamos descobrir!'));
        const tipos = embaralhar(['feliz', 'triste', 'feliz', 'triste', 'feliz', 'triste']);
        const variante = { feliz: ['dente-feliz', 'dente-brilhando', 'dente-acenando'], triste: ['dente-triste', 'dente-dor', 'dente-carie'] }, usados = { feliz: 0, triste: 0 };
        let abertos = 0;
        const grade = h('div', { class: 'grade-dentes' });
        tipos.forEach((tipo) => {
          const b = h('button', { class: 'dente-surpresa', 'aria-label': 'Dentinho escondido' }, h('span', { class: 'interrog' }, '?'));
          b.addEventListener('click', () => {
            if (b.classList.contains('aberto')) { animar(b, tipo === 'feliz' ? 'feliz-pulo' : 'careta'); return; }
            b.classList.add('aberto', tipo); b.innerHTML = '';
            b.append(fig(variante[tipo][usados[tipo]++ % 3]), h('span', { class: 'rotulo' }, tipo === 'feliz' ? 'feliz' : 'triste'));
            if (tipo === 'feliz') { animar(b, 'feliz-pulo'); som.plim(); falar('Esse dentinho está feliz!'); }
            else { animar(b, 'careta'); som.oops(); falar('Ih, esse dentinho está triste...'); }
            abertos++;
            if (abertos === tipos.length) {
              ganharEstrela(grade);
              setTimeout(() => {
                falar('Alguns dentinhos ficam tristes e outros ficam felizes. Vamos descobrir por quê!', 'descobrir-fim');
                concluir();
              }, 900);
            } else estado.dica = { alvo: () => grade.querySelector('.dente-surpresa:not(.aberto)'), fala: 'Toque nos dentinhos!' };
          });
          grade.append(b);
        });
        t.append(h('div', { class: 'area' }, grade));
        falar('Por que os dentinhos ficam tristes? E por que ficam felizes? Toque nos dentinhos para descobrir!', 'descobrir');
        estado.dica = { alvo: () => grade.querySelector('.dente-surpresa:not(.aberto)'), fala: 'Toque nos dentinhos!' };
      },
    },
    // 3. Hora do Lanche
    {
      id: 'lanche', nome: 'Hora do Lanche', cor: 'menta', montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Hora do Lanche'));
        const comidas = [
          { n: 'maca', bom: true, f: 'Maçã deixa o dentinho feliz!' },
          { n: 'cenoura', bom: true, f: 'Cenoura deixa o dentinho feliz!' },
          { n: 'banana', bom: true, f: 'Banana deixa o dentinho feliz!' },
          { n: 'travesso-pirulito', bom: false, f: 'Pirulito deixa o dentinho triste.' },
          { n: 'travesso-refri', bom: false, f: 'Refrigerante deixa o dentinho triste.' },
          { n: 'travesso-chocolate', bom: false, f: 'Muito chocolate deixa o dentinho triste.' },
        ];
        const mkAlvo = (nome, rot) => { const c = h('span', { class: 'contador' }, rot); return h('div', { class: 'alvo', 'data-tipo': nome }, fig(nome === 'feliz' ? 'dente-feliz' : 'dente-triste'), c); };
        const feliz = mkAlvo('feliz', 'feliz'), triste = mkAlvo('triste', 'triste');
        const bandeja = h('div', { class: 'bandeja' });
        let certos = 0;
        const posicoes = { feliz: 0, triste: 0 };
        embaralhar(comidas).forEach((c) => {
          const p = h('button', { class: 'peca', 'aria-label': window.ARTES[c.n].alt }, fig(c.n));
          p.dataset.bom = c.bom;
          arrastavel(p, [feliz, triste], (alvo) => {
            const ok = (alvo === feliz) === c.bom;
            if (!ok) {
              som.oops(); animar(alvo.firstChild, 'careta');
              falar(c.bom ? 'Hum, essa comida deixa o dentinho feliz! Leve para o Dentinho de coroa.' : 'Ops! Essa comida deixa o dentinho triste. Leve para o Dentinho triste.');
              return false;
            }
            const k = alvo === feliz ? 'feliz' : 'triste', i = posicoes[k]++;
            const ang = (-150 + i * 60) * Math.PI / 180;
            alvo.append(h('div', { class: 'no-alvo', style: `left:${31 + Math.cos(ang) * 58}%;top:${31 + Math.sin(ang) * 58}%` }, fig(c.n)));
            animar(alvo.firstChild, c.bom ? 'feliz-pulo' : 'careta');
            ganharEstrela(alvo); falar(c.f);
            if (++certos === comidas.length) setTimeout(() => { falar('Doce e refrigerante deixam o dentinho triste. Fruta e legume deixam feliz!', 'lanche-fim'); concluir(); }, 1200);
            return true;
          });
          bandeja.append(p);
        });
        t.append(h('div', { class: 'area' }, h('div', { class: 'mesa' }, h('div', { class: 'alvos' }, feliz, triste), bandeja)));
        falar('Hora do lanche! Arraste as comidas que deixam o dentinho feliz para o Dentinho de coroa. E as que deixam triste, para o Dentinho triste.', 'lanche');
        estado.dica = {
          alvo: () => bandeja.querySelector('.peca:not(.encaixada)'),
          para: () => { const p = bandeja.querySelector('.peca:not(.encaixada)'); return p && (p.dataset.bom === 'true' ? feliz : triste); },
          fala: 'Arraste a comida até um dentinho!',
        };
      },
    },
    // 4. Amigos e Inimigos
    {
      id: 'amigos', nome: 'Amigos e Inimigos', cor: 'amarelo', montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Amigos e Inimigos'));
        const itens = [
          { n: 'escova', amigo: true, f: 'A escova é amiga do dentinho!' },
          { n: 'pasta', amigo: true, f: 'A pasta de dente é amiga!' },
          { n: 'fio-dental', amigo: true, f: 'O fio dental é amigo!' },
          { n: 'agua', amigo: true, f: 'Beber água é amigo do dentinho!' },
          Math.random() < 0.5 ? { n: 'dentista-menina', amigo: true, f: 'A dentista é amiga do sorriso!' } : { n: 'dentista-menino', amigo: true, f: 'O dentista é amigo do sorriso!' },
          { n: 'travesso-bala', amigo: false },
          { n: 'travesso-refri', amigo: false },
        ];
        const aquario = h('div', { class: 'aquario' });
        const coletor = h('div', { class: 'coletor', 'aria-label': 'Amigos encontrados' });
        const retrato = t.clientHeight > t.clientWidth;
        const cols = retrato ? 2 : 4, lins = 8 / cols;
        const lugares = embaralhar([...Array(8)].map((_, k) => [(k % cols) * (100 / cols) + 2 + Math.random() * (retrato ? 18 : 8), Math.floor(k / cols) * (100 / lins) + Math.random() * 6])).slice(0, itens.length);
        let achados = 0;
        const totalAmigos = itens.filter((i) => i.amigo).length;
        embaralhar(itens).forEach((it, k) => {
          const [x, y] = lugares[k];
          const b = h('button', {
            class: 'bolha', 'aria-label': window.ARTES[it.n].alt,
            style: `left:min(${x}%, calc(100% - max(86px, var(--u) * 20)));top:min(${y}%, calc(100% - max(86px, var(--u) * 20) - 70px));--t:${(3 + Math.random() * 3).toFixed(1)}s;--bx:${Math.round(Math.random() * 40 - 20)}px;--by:${Math.round(-10 - Math.random() * 30)}px;animation-delay:-${(Math.random() * 3).toFixed(1)}s`,
          }, fig(it.n));
          b.dataset.amigo = it.amigo;
          b.addEventListener('click', () => {
            if (b.classList.contains('estoura')) return;
            if (!it.amigo) { som.oops(); animar(b, 'careta'); falar('Esse é inimigo! Ele chama o Bichinho da Cárie. Procure os amigos!'); return; }
            b.classList.add('estoura'); ganharEstrela(b); falar(it.f);
            coletor.append(h('div', { class: 'mini' }, fig(it.n)));
            setTimeout(() => b.remove(), 360);
            if (++achados === totalAmigos) {
              aquario.querySelectorAll('.bolha').forEach((x) => setTimeout(() => x.classList.add('estoura'), 600));
              setTimeout(() => { falar('Os amigos protegem o sorriso. Os inimigos trazem o Bichinho da Cárie!', 'amigos-fim'); concluir(); }, 1200);
            }
          });
          aquario.append(b);
        });
        aquario.append(coletor);
        t.append(h('div', { class: 'area' }, aquario));
        falar('Toque só nos amigos do dentinho!', 'amigos');
        estado.dica = { alvo: () => aquario.querySelector('.bolha[data-amigo="true"]:not(.estoura)'), fala: 'Toque nos amigos do dentinho!' };
      },
    },
    // 5. Xô, Bichinho da Cárie!
    {
      id: 'escovar', nome: 'Xô, Bichinho!', cor: 'rosa', montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Xô, Bichinho da Cárie!'));
        const pia = h('div', { class: 'pia' });
        const base = h('div', { class: 'base' }, fig('dente-triste'));
        const final = h('div', { class: 'base-final' }, fig('dente-brilhando'));
        const cv = h('canvas', { width: 400, height: 400 });
        const g = cv.getContext('2d', { willReadFrequently: true });
        // manchas de sujeira sobre o dente
        const manchas = [];
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
          manchas.push([200 + Math.cos(a) * r * 105, 225 + Math.sin(a) * r * 110, 22 + Math.random() * 26]);
        }
        manchas.forEach(([x, y, r], i) => {
          g.fillStyle = i % 3 === 0 ? 'rgba(206,170,60,.92)' : i % 3 === 1 ? 'rgba(150,104,52,.9)' : 'rgba(120,150,70,.85)';
          g.beginPath();
          for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, rr = r * (0.75 + Math.random() * 0.4); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
          g.closePath(); g.fill();
        });
        const contar = () => { const d = g.getImageData(0, 0, 400, 400).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) n++; return n; };
        const total = contar();
        const bichos = [[95, 120], [235, 95], [165, 250]].map(([x, y]) => {
          const b = h('div', { class: 'bicho', style: `left:${x / 4}%;top:${y / 4}%;--fx:${x > 150 ? 300 : -300}px;--fy:-200px` }, fig('bichinho'));
          b.dataset.x = x + 50; b.dataset.y = y + 50; b.dataset.hits = 0; return b;
        });
        pia.append(base, final, cv, ...bichos);
        const barra = h('div', { class: 'barra-limpeza', 'aria-label': 'Quanto já limpou' }, h('div'));
        t.append(h('div', { class: 'area', style: 'flex-direction:column' }, pia, barra));
        const cursor = h('div', { class: 'cursor-escova', style: 'display:none' }, fig('escova'));
        document.body.append(cursor);
        let ativo = false, ult = null, terminou = false, ultConta = 0, ultSom = 0, nEsp = 0;
        const paraCanvas = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 400 / r.width, (e.clientY - r.top) * 400 / r.height]; };
        const moverCursor = (e) => { cursor.style.display = ''; cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; };
        const esfregar = (e) => {
          const [x, y] = paraCanvas(e);
          g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 58;
          g.beginPath(); g.moveTo(...(ult || [x, y])); g.lineTo(x, y); g.stroke(); ult = [x, y];
          if (++nEsp % 3 === 0) {
            const s = 14 + Math.random() * 22;
            const es = h('div', { class: 'espuma', style: `left:${e.clientX - s / 2 + (Math.random() * 40 - 20)}px;top:${e.clientY - s / 2 + (Math.random() * 30 - 15)}px;width:${s}px;height:${s}px` });
            document.body.append(es); setTimeout(() => es.remove(), 1100);
          }
          const agora = performance.now();
          if (agora - ultSom > 120) { som.esfrega(); ultSom = agora; }
          bichos.forEach((b) => {
            if (b.classList.contains('foge')) return;
            if (Math.hypot(x - b.dataset.x, y - b.dataset.y) < 70) { b.dataset.hits = +b.dataset.hits + 1; if (+b.dataset.hits > 14) fugir(b); }
          });
          if (agora - ultConta > 250) { ultConta = agora; checar(); }
        };
        const fugir = (b) => { if (b.classList.contains('foge')) return; b.classList.add('foge'); som.pop(); falar('Xô, Bichinho!'); };
        const checar = () => {
          const limpo = 1 - contar() / total;
          barra.firstChild.style.width = Math.min(100, Math.round(limpo / 0.9 * 100)) + '%';
          if (limpo > 0.9 && !terminou) {
            terminou = true; bichos.forEach(fugir);
            g.clearRect(0, 0, 400, 400); barra.firstChild.style.width = '100%';
            base.style.opacity = 0; final.style.opacity = 1;
            const [cx, cy] = centro(pia); brilhos(cx, cy, 14); som.festa(); ganharEstrela(pia); animar(pia, 'feliz-pulo');
            cursor.remove();
            setTimeout(() => { falar('Uau! Dentinho limpinho e brilhando! O Bichinho da Cárie foi embora.', 'escovar-fim'); concluir(); }, 900);
          }
        };
        pia.addEventListener('pointerdown', (e) => { if (terminou) return; e.preventDefault(); ctx(); pia.setPointerCapture(e.pointerId); ativo = true; ult = null; moverCursor(e); esfregar(e); });
        pia.addEventListener('pointermove', (e) => { if (terminou) return; moverCursor(e); if (ativo) esfregar(e); });
        const parar = (e) => { ativo = false; ult = null; if (e.pointerType !== 'mouse') cursor.style.display = 'none'; checar(); };
        pia.addEventListener('pointerup', parar); pia.addEventListener('pointercancel', parar);
        pia.addEventListener('pointerleave', () => { if (!ativo) cursor.style.display = 'none'; });
        falar('O Bichinho da Cárie sujou o dentinho! Esfregue a escova em cima, embaixo e dos ladinhos!', 'escovar');
        estado.dica = { alvo: pia, fala: 'Esfregue o dedo no dentinho para escovar!' };
        return () => cursor.remove();
      },
    },
    // 6. Joinha ou não?
    {
      id: 'joinha', nome: 'Joinha ou Não?', cor: 'menta', montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Joinha ou Não?'));
        const cenas = [
          { figs: ['escova', 'pasta'], txt: 'Escovar os dentes', certo: true, f: 'Isso! Escovar os dentes deixa o dentinho feliz.' },
          { figs: ['fio-dental'], txt: 'Passar fio dental', certo: true, f: 'Muito bem! O fio dental limpa entre os dentinhos.' },
          { figs: ['dentista', 'dente-acenando'], txt: 'Ir ao dentista', certo: true, f: 'Isso! O dentista cuida do seu sorriso.' },
          { figs: ['bala', 'lua'], txt: 'Comer bala antes de dormir', certo: false, f: 'Isso mesmo! Depois de escovar, só água até amanhã.' },
          { figs: ['dedo'], txt: 'Chupar o dedo', certo: false, f: 'Isso! Chupar o dedo entorta os dentinhos.' },
        ];
        const pontos = h('div', { class: 'pontinhos' }, cenas.map(() => h('i')));
        const palco = h('div', { style: 'display:flex;flex-direction:column;align-items:center' });
        let i = 0, travado = false, cartao;
        const mostrar = () => {
          const c = cenas[i];
          cartao = h('div', { class: 'cartao-cena' }, h('div', { class: 'cena-figs' }, c.figs.map((n) => h('div', {}, fig(n)))), h('div', { class: 'cena-texto' }, c.txt));
          palco.replaceChildren(cartao, h('div', { class: 'botoes-joinha' }, bSim, bNao));
          falar(c.txt + '. Joinha ou não?');
          travado = false;
        };
        const responder = (sim, btn) => {
          if (travado) return;
          const c = cenas[i];
          if (sim !== c.certo) {
            som.oops(); animar(cartao, 'careta');
            falar(c.certo ? 'Hum, pense de novo! Isso deixa o dentinho feliz.' : 'Hum, pense de novo! Isso deixa o dentinho triste.');
            return;
          }
          travado = true; ganharEstrela(btn); falar(c.f);
          pontos.children[i].classList.add('ok');
          setTimeout(() => {
            if (++i < cenas.length) mostrar();
            else { palco.replaceChildren(h('div', { class: 'cartao-cena' }, h('div', { class: 'cena-figs' }, h('div', {}, fig('dente-feliz'))), h('div', { class: 'cena-texto' }, 'Você acertou tudo!'))); falar('Muito bem! Você sabe o que faz o dentinho feliz.', 'joinha-fim'); concluir(); }
          }, 2200);
        };
        const bSim = h('button', { class: 'btn-joinha sim', 'aria-label': 'Joinha', onclick: () => responder(true, bSim) }, '👍', h('small', {}, 'joinha'));
        const bNao = h('button', { class: 'btn-joinha nao', 'aria-label': 'Não', onclick: () => responder(false, bNao) }, '✋', h('small', {}, 'não'));
        t.append(h('div', { class: 'area', style: 'flex-direction:column' }, palco, pontos));
        mostrar();
        estado.dica = { alvo: () => (cenas[i] && cenas[i].certo ? bSim : bNao), fala: 'Toque no joinha se for bom para o dentinho, ou no não.' };
      },
    },
    // 7. Tchau, Chupeta (opcional)
    {
      id: 'chupeta', nome: 'Tchau, Chupeta', cor: 'amarelo', opcional: true, montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Tchau, Chupeta!'));
        const caixa = h('div', { class: 'alvo', style: 'border-style:solid' }, fig('caixinha'));
        const peca = h('button', { class: 'peca', 'aria-label': 'Chupeta', style: 'width:calc(var(--toque) * 1.4);height:calc(var(--toque) * 1.4)' }, fig('chupeta'));
        arrastavel(peca, [caixa], () => {
          animar(caixa, 'feliz-pulo'); ganharEstrela(caixa); som.festa();
          setTimeout(() => { caixa.replaceChildren(fig('caixinha-aberta'), h('div', { class: 'no-alvo', style: 'left:31%;top:-18%;width:40%;height:40%' }, fig('estrela'))); animar(caixa, 'feliz-pulo'); falar('A Fada guardou a chupeta e te deu uma estrela! Crianças grandes deixam a chupeta e o dedo para trás.', 'chupeta-fim'); concluir(); }, 500);
          return true;
        });
        t.append(h('div', { class: 'area' }, h('div', { class: 'mesa' }, h('div', { class: 'alvos' }, caixa), h('div', { class: 'bandeja' }, peca))));
        t.append(h('button', { class: 'btn-grande', style: 'position:absolute;left:16px;top:12px;font-size:18px;min-height:48px;padding:4px 16px', onclick: () => avancar() }, 'pular ⏭'));
        falar('Crianças grandes dão tchau para a chupeta! Coloque a chupeta na caixinha da Fada.', 'chupeta');
        estado.dica = { alvo: peca, para: () => caixa, fala: 'Arraste a chupeta para a caixinha!' };
      },
    },
    // 8. Kit do Dentinho
    {
      id: 'kit', nome: 'Kit do Dentinho', cor: 'rosa', montar(t) {
        t.append(h('h2', { class: 'titulo' }, 'Kit do Dentinho'));
        const dentro = h('div', { class: 'dentro' });
        const bolso = h('div', { class: 'bolsinho', 'aria-label': 'Bolsinho' }, dentro);
        const itens = [
          { n: 'escova', ok: true, f: 'A escova vai no kit!' },
          { n: 'pasta', ok: true, f: 'A pasta vai no kit!' },
          { n: 'fio-dental', ok: true, f: 'O fio dental vai no kit!' },
          { n: 'travesso-chocolate', ok: false },
        ];
        const bandeja = h('div', { class: 'bandeja' });
        let n = 0;
        embaralhar(itens).forEach((it) => {
          const p = h('button', { class: 'peca', 'aria-label': window.ARTES[it.n].alt }, fig(it.n));
          p.dataset.ok = it.ok;
          arrastavel(p, [bolso], () => {
            if (!it.ok) { som.oops(); animar(bolso, 'careta'); falar('Chocolate não faz parte do kit do dentinho!'); return false; }
            dentro.append(h('div', {}, fig(it.n))); ganharEstrela(bolso); falar(it.f); animar(bolso, 'feliz-pulo');
            if (++n === 3) {
              setTimeout(() => {
                const choc = bandeja.querySelector('.peca'); if (choc) choc.classList.add('encaixada');
                falar('Com esse kit, seu sorriso fica sempre feliz!', 'kit-fim'); concluir();
              }, 1000);
            }
            return true;
          });
          bandeja.append(p);
        });
        t.append(h('div', { class: 'area' }, h('div', { class: 'mesa' }, h('div', { class: 'alvos' }, bolso), bandeja)));
        falar('Vamos montar o kit do dentinho! Arraste a escova, a pasta e o fio dental para o bolsinho.', 'kit');
        estado.dica = { alvo: () => bandeja.querySelector('.peca[data-ok="true"]:not(.encaixada)'), para: () => bolso, fala: 'Arraste para o bolsinho!' };
      },
    },
    // 9. Fim e recompensa
    {
      id: 'fim', nome: 'Fim', cor: 'menta', montar(t) {
        const FIGURINHAS = ['dente-feliz', 'dentista-menina', 'dentista-menino', 'fada', 'escova', 'pasta', 'fio-dental', 'maca', 'cenoura', 'estrela'];
        estado.feitas.add(8); desenharArcada();
        const nova = Math.min(estado.album, FIGURINHAS.length - 1);
        estado.album = Math.min(estado.album + 1, FIGURINHAS.length); guardar.gravar('album', estado.album);
        const album = h('div', { class: 'album' }, FIGURINHAS.map((n, i) => h('div', { class: 'slot' + (i < estado.album ? ' cheio' : '') + (i === nova ? ' novo' : '') }, fig(n))));
        t.append(h('h2', { class: 'titulo' }, 'Fim!'));
        t.append(h('div', { class: 'area' }, h('div', { class: 'certificado' },
          h('div', { class: 'selo-dentistas' }, fig('dentistas')),
          h('h2', {}, 'Guardião do Sorriso'),
          h('p', {}, `Você ganhou ${estado.estrelas} estrelas e uma figurinha nova!`),
          album,
          h('p', {}, '🪥 Escove os dentes 2 vezes por dia!'),
          h('div', { class: 'fim-botoes' },
            h('button', { class: 'btn-grande verde', onclick: () => novoJogo() }, '🔁 Jogar de novo'),
            h('button', { class: 'btn-grande amarelo', onclick: () => abrirEscovarJunto() }, '🪥 Escovar Junto')))));
        setTimeout(() => { const [x, y] = centro(t); brilhos(x, y, 16); som.festa(); }, 500);
        falar('Parabéns! Nós, os dentistas, te damos o título de Guardião do Sorriso! Escove os dentes de verdade, duas vezes por dia.', 'fim');
        estado.dica = null;
      },
    },
  ];

  // ---------------------------------------------------------------- Escovar Junto
  const ZONAS = [
    { z: 'frente', txt: 'Dentes da frente', f: 'Escove os dentes da frente, fazendo bolinhas!' },
    { z: 'cima', txt: 'Dentes de cima', f: 'Agora os dentes de cima, por fora e por dentro!' },
    { z: 'baixo', txt: 'Dentes de baixo', f: 'Agora os dentes de baixo, por fora e por dentro!' },
    { z: 'lado1', txt: 'De um ladinho', f: 'Agora os dentes de um ladinho, lá no fundo!' },
    { z: 'lado2', txt: 'Do outro ladinho', f: 'Agora do outro ladinho!' },
    { z: 'lingua', txt: 'A língua', f: 'Para terminar, escove a língua, bem de leve!' },
  ];
  function bocaSVG() {
    let dentes = '';
    for (let i = 0; i < 6; i++) {
      const lado = i < 2 ? 'lado1' : i > 3 ? 'lado2' : 'frente', x = 58 + i * 31;
      dentes += `<rect class="zona" data-z="cima ${lado}" x="${x}" y="40" width="28" height="36" rx="9"/>`;
      dentes += `<rect class="zona" data-z="baixo ${lado}" x="${x}" y="124" width="28" height="36" rx="9"/>`;
    }
    return `<svg viewBox="0 0 300 200" role="img" aria-label="Boca com os dentes"><ellipse cx="150" cy="100" rx="146" ry="96" fill="#D7263D" stroke="#2B2B2B" stroke-width="5"/><ellipse cx="150" cy="100" rx="122" ry="74" fill="#7a1f33"/><ellipse class="zona" data-z="lingua" cx="150" cy="118" rx="62" ry="26" style="fill:#f28aa5"/>${dentes}</svg>`;
  }
  let musica = null;
  function tocarMusica() {
    const c = ctx(); if (!c) return;
    const mel = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587];
    const bx = [131, 175, 196, 175];
    let passo = 0, prox = c.currentTime + 0.05;
    const id = setInterval(() => {
      while (prox < c.currentTime + 0.3) {
        if (estado.som) {
          const t0 = prox - c.currentTime;
          nota(mel[passo % mel.length], t0, 0.22, 'triangle', 0.07);
          if (passo % 4 === 0) nota(bx[(passo / 4) % bx.length], t0, 0.5, 'sine', 0.12);
        }
        passo++; prox += 0.25;
      }
    }, 100);
    musica = () => clearInterval(id);
  }
  function abrirEscovarJunto() {
    fecharCamada();
    trocarTela({ id: 'escovar-junto', cor: 'amarelo', montar: montarEJ }, -1);
  }
  function montarEJ(t) {
    t.append(h('h2', { class: 'titulo' }, 'Escovar Junto'));
    const DUR = 120, CIRC = 2 * Math.PI * 45;
    const anel = h('div', { class: 'relogio' });
    anel.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#2B2B2B" stroke-width="4"/><circle id="ej-arco" cx="50" cy="50" r="45" fill="none" stroke="#5cbf7a" stroke-width="9" stroke-dasharray="${CIRC}" stroke-dashoffset="0" stroke-linecap="round"/></svg><div class="num">2:00</div>`;
    const boca = h('div', { class: 'boca' }); boca.innerHTML = bocaSVG();
    const instr = h('div', { class: 'ej-instrucao' }, 'Pegue sua escova e a pasta!');
    const btn = h('button', { class: 'btn-grande verde' }, '▶ Começar');
    t.append(h('div', { class: 'area' }, h('div', { class: 'ej' },
      h('div', { class: 'ej-linha' }, anel, h('div', { class: 'ej-dente' }, fig('dente-feliz')), boca), instr, btn)));
    let ini = 0, id = null, zonaAtual = -1, pausado = false, restante = DUR;
    const marcar = (zi) => boca.querySelectorAll('.zona').forEach((z) => z.classList.toggle('ativa', zi >= 0 && z.dataset.z.split(' ').includes(ZONAS[zi].z)));
    const tique = () => {
      const passou = (performance.now() - ini) / 1000, falta = Math.max(0, restante - passou);
      const total = DUR - falta;
      const s = Math.ceil(falta);
      anel.querySelector('.num').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      $('#ej-arco').setAttribute('stroke-dashoffset', String(CIRC * (total / DUR)));
      const zi = Math.min(ZONAS.length - 1, Math.floor(total / (DUR / ZONAS.length)));
      if (zi !== zonaAtual) { zonaAtual = zi; marcar(zi); instr.textContent = ZONAS[zi].txt; trocarGuia(zi % 2 ? 'menino' : 'menina'); falar(ZONAS[zi].f, 'ej-' + ZONAS[zi].z); }
      if (falta <= 0) {
        clearInterval(id); id = null; musica && musica(); musica = null; marcar(-1);
        instr.textContent = 'Dentes limpinhos! 🎉'; som.festa(); ganharEstrela(instr);
        falar('Muito bem! Dois minutos de escovação. Seus dentes estão limpinhos!', 'ej-fim');
        btn.textContent = '🔁 De novo'; btn.onclick = () => abrirEscovarJunto();
      }
    };
    btn.onclick = () => {
      ctx();
      if (id) { // pausar
        restante -= (performance.now() - ini) / 1000; clearInterval(id); id = null; musica && musica(); musica = null;
        pausado = true; btn.textContent = '▶ Continuar'; falar('Pausado.'); return;
      }
      ini = performance.now(); id = setInterval(tique, 250); tocarMusica(); tique();
      btn.textContent = '⏸ Pausar';
      if (pausado) falar(ZONAS[zonaAtual].f);
    };
    falar('Vamos escovar juntos por dois minutos! Pegue sua escova com um pouquinho de pasta e toque em começar.', 'ej');
    estado.dica = null;
    return () => { clearInterval(id); musica && musica(); musica = null; };
  }

  // ---------------------------------------------------------------- navegação
  function telaVisivel(i) { return !(TELAS[i] && TELAS[i].opcional && !estado.chupeta); }
  function avancar() {
    let i = estado.tela + 1;
    while (i < TELAS.length && !telaVisivel(i)) { estado.feitas.add(i); i++; }
    irPara(Math.min(i, TELAS.length - 1));
  }
  function irPara(i) { trocarTela(TELAS[i], i); }
  function trocarTela(def, i) {
    if (estado.limpar) { try { estado.limpar(); } catch (e) { } estado.limpar = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    tirarMao(); clearTimeout(timerDica); clearTimeout(agendarDica.repetir);
    const p = $('#proxima'); if (p) p.remove();
    const palco = $('#palco'), velha = palco.querySelector('.tela:not(.saindo)');
    if (velha) { velha.classList.add('saindo'); setTimeout(() => velha.remove(), 560); som.pop(); }
    estado.tela = i;
    const t = h('section', { class: `tela ${def.cor} entrando`, 'data-tela': def.id });
    palco.append(t);
    estado.dica = null;
    trocarGuia(Math.abs(i) % 2 ? 'menino' : 'menina');
    document.body.classList.toggle('guias-juntos', def.id === 'capa' || def.id === 'fim');
    document.body.dataset.telaAtual = def.id;
    estado.limpar = def.montar(t) || null;
    desenharArcada();
    agendarDica();
  }
  function novoJogo() { estado.estrelas = 0; estado.feitas.clear(); $('#estrelas-total span').textContent = '0'; irPara(0); }

  function desenharArcada() {
    const arc = $('#arcada');
    if (!arc.children.length) {
      TELAS.forEach((tl, i) => arc.append(h('div', { class: 'dentinho-prog', title: tl.nome }, h('span'))));
      arc.querySelectorAll('.dentinho-prog span').forEach((s) => { s.outerHTML = `<svg viewBox="0 0 100 100"><path d="${DENTE_PATH}"/></svg>`; });
    }
    [...arc.children].forEach((d, i) => {
      d.classList.toggle('feito', estado.feitas.has(i));
      d.classList.toggle('atual', i === estado.tela);
      d.style.display = telaVisivel(i) ? '' : 'none';
    });
  }

  // ---------------------------------------------------------------- painéis
  function abrirCamada(...conteudo) {
    const c = $('#camada');
    c.replaceChildren(h('div', { class: 'painel', role: 'dialog', 'aria-modal': 'true' },
      h('button', { class: 'btn-icone fechar', 'aria-label': 'Fechar', onclick: fecharCamada }, '✖'), ...conteudo));
    c.classList.add('aberta');
  }
  function fecharCamada() { $('#camada').classList.remove('aberta'); }
  $('#camada').addEventListener('click', (e) => { if (e.target.id === 'camada') fecharCamada(); });

  function abrirIndice() {
    abrirCamada(h('h2', {}, 'Páginas'),
      h('div', { class: 'indice-grade' },
        TELAS.map((tl, i) => telaVisivel(i) ? h('button', { onclick: () => { fecharCamada(); irPara(i); } }, h('b', {}, String(i + 1)), tl.nome) : null),
        h('button', { onclick: () => abrirEscovarJunto() }, h('b', {}, '🪥'), 'Escovar Junto'),
        h('button', { onclick: () => abrirPais() }, h('b', {}, '👪'), 'Pais e professores')));
  }
  function abrirPais() {
    const caixa = (rot, chave, aoMudar) => h('label', {}, h('input', { type: 'checkbox', checked: estado[chave], onchange: (e) => { estado[chave] = e.target.checked; guardar.gravar(chave, estado[chave]); aoMudar && aoMudar(); } }), rot);
    const C = window.CREDITOS || {};
    abrirCamada(
      h('h2', {}, 'Para pais e professores'),
      h('p', { style: 'font-size:18px;margin-top:0' }, 'O Dentinho Feliz ensina, brincando, os cuidados com os dentes. Leva de 5 a 7 minutos e não tem tela de derrota. Depois do jogo, use o modo Escovar Junto na hora de escovar de verdade.'),
      h('ul', {},
        h('li', {}, 'Escovar pelo menos 2 vezes ao dia, uma delas antes de dormir, por cerca de 2 minutos.'),
        h('li', {}, 'Pasta com flúor: um grão de arroz até 3 anos e um grão de ervilha de 3 a 6 anos.'),
        h('li', {}, 'Um adulto ajuda ou supervisiona a escovação enquanto a criança for pequena.'),
        h('li', {}, 'Fio dental quando os dentes já encostam um no outro.'),
        h('li', {}, 'Trocar a escova a cada 3 meses ou quando as cerdas abrirem.'),
        h('li', {}, 'Consulta ao dentista a cada 6 meses.'),
        h('li', {}, 'Evitar doces entre as refeições e beliscar à noite depois de escovar.')),
      h('h2', { style: 'font-size:22px' }, 'Ajustes'),
      caixa('Narração dos dentistas (voz)', 'voz'),
      caixa('Mostrar a página "Tchau, Chupeta"', 'chupeta', desenharArcada),
      h('p', { class: 'creditos' },
        'Baseado no livro sensorial de ', [C.autora, C.turma].filter(Boolean).join(' · '), '. ', C.desenvolvimento ? C.desenvolvimento + '. ' : '',
        'Este jogo não coleta nenhum dado pessoal e não tem anúncios nem links externos.'));
  }

  // ---------------------------------------------------------------- início
  function montarFada() {
    trocarGuia('menina');
    $('#fada-btn').addEventListener('click', () => { if (estado.ultimaFala) falar(...estado.ultimaFala); });
  }
  function atualizarSom() { const b = $('#btn-som'); b.textContent = estado.som ? '🔊' : '🔇'; b.setAttribute('aria-label', estado.som ? 'Som ligado' : 'Som desligado'); }
  $('#btn-som').addEventListener('click', () => { estado.som = !estado.som; guardar.gravar('som', estado.som); atualizarSom(); if (!estado.som && 'speechSynthesis' in window) speechSynthesis.cancel(); });
  $('#btn-inicio').addEventListener('click', () => { fecharCamada(); irPara(0); });
  $('#btn-indice').addEventListener('click', abrirIndice);
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  atualizarSom(); montarFada();
  const inicial = TELAS.findIndex((t) => '#' + t.id === location.hash);
  if (location.hash === '#escovar-junto') abrirEscovarJunto(); else irPara(Math.max(0, inicial));
  window.__dentinho = { irPara, abrirEscovarJunto, estado };
})();
