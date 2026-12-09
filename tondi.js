/* TONDI VERDI DEL PROGRAMMA: toccandoli si animano, con un suono a tema.
   Chiesa: dondola come una campana, spuntano due campanelle, «din-don».
   Albero: si piega nel vento e cadono foglie, fruscio.
   Nota: saltella e volano note musicali, piccola melodia.
   Torta: la candelina si accende e salgono bollicine, «cin cin».
   Quando un tondo entra nello schermo la prima volta fa un saltello (invito a toccarlo).
   Non fa parte della caccia al tesoro: niente contatori.
   Con «riduci movimento»: solo il suono, niente movimenti.
   Usa il motore audio del sito (getAudioContext + masterGain in index.html). */
(function () {
  
  const css = `
  .tondo-prog { cursor:pointer; -webkit-tap-highlight-color:transparent; position:relative; }
  .tondo-prog.interactive-element, .tondo-prog.interactive-element:hover { filter:none !important; }
  .tondo-prog:focus-visible { outline:2px solid #4c6f4e; outline-offset:3px; }
  .tondo-prog svg, .tondo-prog svg path { transform-box: fill-box; }
  .tp-part { position:absolute; pointer-events:none; z-index:40; will-change:transform,opacity; }
  .tp-nota { font-family:'Cormorant Garamond',serif; font-weight:700; color:#3d583e; line-height:1; text-shadow:0 0 4px rgba(252,250,245,.9); }
  body.night-mode .tp-nota { color:#c5d8c5; }
  .tp-bolla { border-radius:50%; border:2px solid rgba(190,150,70,.95); background:rgba(255,250,235,.55); }
  body.night-mode .tp-bolla { border-color:rgba(246,217,139,.85); background:rgba(255,250,235,.15); }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- SUONI (stesso motore del sito: getAudioContext + masterGain) ----------
  // Ogni suono e' una funzione (ctx, uscita, t0): cosi' si puo' anche "registrare".
  const SUONI = {
    chiesa(ctx, out, t0) { // din-don di campanella
      [[783.99, 0], [587.33, 0.42]].forEach(([f, d]) => {
        [[1, .5, 1.6], [2, .22, 1.0], [2.4, .12, .7], [3, .09, .5], [4.2, .05, .3], [.5, .1, 1.8]].forEach(([r, a, dur]) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + d;
          o.type = 'sine'; o.frequency.setValueAtTime(f * r, t);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a * 0.22, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
        });
      });
    },
    albero(ctx, out, t0) { // fruscio di foglie, due folate
      const len = 1.4, n = Math.floor(ctx.sampleRate * len);
      const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(); s.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2;
      f.frequency.setValueAtTime(600, t0); f.frequency.exponentialRampToValueAtTime(1500, t0 + .35);
      f.frequency.exponentialRampToValueAtTime(700, t0 + .7); f.frequency.exponentialRampToValueAtTime(1300, t0 + 1);
      f.frequency.exponentialRampToValueAtTime(450, t0 + 1.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.22, t0 + .25);
      g.gain.linearRampToValueAtTime(0.08, t0 + .65); g.gain.linearRampToValueAtTime(0.16, t0 + .95);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
      s.connect(f); f.connect(g); g.connect(out); s.start(t0); s.stop(t0 + len);
    },
    musica(ctx, out, t0) { // piccola frase allegra (sol-do-mi-sol)
      [[392, 0, .18], [523.25, .14, .18], [659.25, .28, .18], [783.99, .42, .5]].forEach(([f, d, dur]) => {
        const t = t0 + d;
        [['triangle', 1, .16], ['sine', 2, .04]].forEach(([tipo, r, a]) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = tipo; o.frequency.setValueAtTime(f * r, t);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
        });
      });
    },
    torta(ctx, out, t0) { // cin cin di bicchieri + bollicine
      [0, 0.16].forEach((d, k) => {
        const t = t0 + d;
        [[2637, .12, .9], [3951, .07, .6], [5274, .04, .4], [6644, .025, .25]].forEach(([f, a, dur]) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(f * (k ? 1.06 : 1), t);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
        });
      });
      for (let i = 0; i < 14; i++) { // bollicine: piccoli "plip" acuti
        const t = t0 + 0.35 + Math.random() * 1.1, f = 1800 + Math.random() * 1600;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + .04);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.025, t + .004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + .05);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + .08);
      }
    }
  };
  function suona(tema) {
    try {
      const ctx = getAudioContext(); // eslint-disable-line no-undef
      SUONI[tema](ctx, masterGain, ctx.currentTime + 0.01); // eslint-disable-line no-undef
    } catch (e) {}
  }

  // ---------- trova i 4 tondi ----------
  const tondi = Array.from(document.querySelectorAll('[data-tondo]'));
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function centroPagina(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY, r: r.width / 2 };
  }
  function parte(cls, html, x, y, w, h) {
    const p = document.createElement('div');
    p.className = 'tp-part ' + cls;
    if (html) p.innerHTML = html;
    p.style.cssText += `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;`;
    document.body.appendChild(p);
    return p;
  }
  const via = (p, a) => { a.onfinish = () => p.remove(); };

  // ---------- movimento del disegno (A e B) ----------
  const MOSSA = {
    chiesa(svg) { // dondola come una campana appesa in alto
      svg.style.transformOrigin = '50% 5%';
      svg.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(20deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(11deg)' },
        { transform: 'rotate(-7deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 1700, easing: 'ease-in-out' });
    },
    albero(svg) { // si piega nel vento
      svg.style.transformOrigin = '50% 92%';
      svg.animate([{ transform: 'rotate(0) skewX(0)' }, { transform: 'rotate(-11deg) skewX(4deg)' }, { transform: 'rotate(8deg) skewX(-3deg)' },
        { transform: 'rotate(-6deg) skewX(2deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0) skewX(0)' }], { duration: 1600, easing: 'ease-in-out' });
    },
    musica(svg) { // saltella a tempo con le note
      svg.style.transformOrigin = '50% 100%';
      const k = [];
      [0, .14, .28, .42].forEach((t, i) => {
        k.push({ offset: t / .9, transform: 'translateY(0) scale(1.08,.9) rotate(0)' });
        k.push({ offset: (t + .07) / .9, transform: `translateY(-5px) scale(.95,1.08) rotate(${i % 2 ? 8 : -8}deg)` });
      });
      k.push({ offset: 1, transform: 'translateY(0) scale(1) rotate(0)' });
      svg.animate(k, { duration: 900, easing: 'ease-out' });
    },
    torta(svg) { // la candelina si accende e tremola
      const paths = svg.querySelectorAll('path');
      const fiamma = paths[paths.length - 1];
      fiamma.style.transformOrigin = '50% 100%';
      fiamma.animate([
        { transform: 'scale(1)', fill: 'currentColor', stroke: 'currentColor' },
        { transform: 'scale(2.6)', fill: '#f6c453', stroke: '#f6c453', offset: .15 },
        { transform: 'scale(2.1,2.4) rotate(-6deg)', fill: '#f9a94b', stroke: '#f9a94b', offset: .3 },
        { transform: 'scale(2.5,2.2) rotate(5deg)', fill: '#f6c453', stroke: '#f6c453', offset: .45 },
        { transform: 'scale(2.1,2.5) rotate(-4deg)', fill: '#f9a94b', stroke: '#f9a94b', offset: .6 },
        { transform: 'scale(2.4) rotate(3deg)', fill: '#f6c453', stroke: '#f6c453', offset: .75 },
        { transform: 'scale(1)', fill: 'currentColor', stroke: 'currentColor' }], { duration: 2000, easing: 'ease-in-out' });
      svg.style.transformOrigin = '50% 100%';
      svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: .12 }, { transform: 'scale(1)', offset: .3 }, { transform: 'scale(1)' }], { duration: 2000 });
    }
  };

  // ---------- cose che escono dal tondo (B) ----------
  const CAMPANA = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 3c-3.3 0-5 2.6-5 6v4l-2 3h14l-2-3V9c0-3.4-1.7-6-5-6z" fill="#fcfaf5" stroke="#5e8760" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="18.5" r="1.8" fill="#c8a85f"/><path d="M12 1v2" stroke="#5e8760" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const FOGLIA = c => `<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 1C5 5 4 11 10 19c6-8 5-14 0-18z" fill="${c}"/><path d="M10 4v14" stroke="rgba(255,255,255,.5)" stroke-width="1"/></svg>`;
  const ESCE = {
    chiesa(el) {
      const c = centroPagina(el);
      [-1, 1].forEach((lato, i) => {
        const p = parte('', CAMPANA, c.x + lato * (c.r + 20), c.y - c.r - 10, 32, 32);
        p.style.transformOrigin = '50% 0';
        via(p, p.animate([
          { opacity: 0, transform: `translate(${-lato * 14}px,14px) scale(.2) rotate(0)` },
          { opacity: 1, transform: `translate(0,0) scale(1) rotate(${lato * 22}deg)`, offset: .2 },
          { transform: `rotate(${-lato * 18}deg)`, offset: .4 },
          { transform: `rotate(${lato * 12}deg)`, offset: .6 },
          { opacity: 1, transform: `rotate(${-lato * 6}deg)`, offset: .8 },
          { opacity: 0, transform: 'translateY(-6px) rotate(0) scale(.9)' }], { duration: 1800, delay: i * 120, easing: 'ease-in-out', fill: 'backwards' }));
      });
    },
    albero(el) {
      const c = centroPagina(el), colori = ['#5e8760', '#7ea47f', '#4c6f4e', '#9dbf9e', '#5e8760', '#7ea47f', '#3d583e', '#9dbf9e', '#5e8760'];
      colori.forEach((col, i) => {
        const sx = (Math.random() - .5) * c.r * 1.6, w = 17 + Math.random() * 7;
        const p = parte('', FOGLIA(col), c.x + sx, c.y - c.r * .3, w, w);
        const dx = (Math.random() - .5) * 120, dy = 90 + Math.random() * 70, rot = (Math.random() - .5) * 400;
        via(p, p.animate([
          { opacity: 0, transform: 'translate(0,0) rotate(0)' },
          { opacity: 1, transform: `translate(${dx * .3 + 12}px,${dy * .25}px) rotate(${rot * .3}deg)`, offset: .2 },
          { transform: `translate(${dx * .6 - 12}px,${dy * .55}px) rotate(${rot * .6}deg)`, offset: .55 },
          { opacity: 0, transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)` }], { duration: 2000 + Math.random() * 500, delay: i * 70, easing: 'ease-in-out', fill: 'backwards' }));
      });
    },
    musica(el) {
      const c = centroPagina(el), segni = ['♪', '♫', '♪', '♬', '♩'];
      segni.forEach((s, i) => {
        const size = 28 + Math.random() * 10;
        const p = parte('tp-nota', s, c.x + (i - 2) * 9, c.y - c.r * .5, size, size);
        p.style.fontSize = size + 'px'; p.style.textAlign = 'center';
        const dx = (i - 2) * 30 + (Math.random() - .5) * 12, dy = -(90 + Math.random() * 50);
        via(p, p.animate([
          { opacity: 0, transform: 'translate(0,0) scale(.4) rotate(0)' },
          { opacity: 1, transform: `translate(${dx * .3 + 6}px,${dy * .3}px) scale(1) rotate(-10deg)`, offset: .25 },
          { transform: `translate(${dx * .65 - 6}px,${dy * .65}px) rotate(10deg)`, offset: .6 },
          { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.9) rotate(-6deg)` }], { duration: 1700, delay: i * 140, easing: 'ease-out', fill: 'backwards' }));
      });
    },
    torta(el) {
      const c = centroPagina(el);
      for (let i = 0; i < 14; i++) {
        const w = 8 + Math.random() * 9;
        const p = parte('tp-bolla', '', c.x + (Math.random() - .5) * c.r * 1.2, c.y - c.r * .6, w, w);
        const dx = (Math.random() - .5) * 60, dy = -(80 + Math.random() * 80);
        via(p, p.animate([
          { opacity: 0, transform: 'translate(0,0) scale(.3)' },
          { opacity: 1, transform: `translate(${dx * .3 + 5}px,${dy * .3}px) scale(1)`, offset: .25 },
          { transform: `translate(${dx * .6 - 5}px,${dy * .6}px)`, offset: .6 },
          { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(1.2)` }], { duration: 1500 + Math.random() * 600, delay: 250 + i * 90, easing: 'ease-out', fill: 'backwards' }));
      }
    }
  };

  // ---------- collegamento ----------
  tondi.forEach((el) => {
    const tema = el.getAttribute('data-tondo');
    if (!SUONI[tema]) return;
    el.classList.add('tondo-prog', 'interactive-element'); // interactive-element = niente petali al tocco
    let ultimo = 0;
    const vai = () => {
      const ora = Date.now();
      if (ora - ultimo < 700) return; // niente raffiche
      ultimo = ora;
      const svg = el.querySelector('svg');
      suona(tema);
      if (reduce()) return;
      MOSSA[tema](svg);
      ESCE[tema](el);
    };
    el.addEventListener('click', vai);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
  });

  // ---------- invito: saltello quando il tondo entra nello schermo ----------
  if ('IntersectionObserver' in window && !reduce()) {
    const io = new IntersectionObserver(ee => ee.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)', offset: .3 }, { transform: 'translateY(0)', offset: .55 },
        { transform: 'translateY(-3px)', offset: .75 }, { transform: 'translateY(0)' }], { duration: 700, delay: 300, easing: 'ease-out' });
    }), { threshold: 1, rootMargin: '0px 0px -25% 0px' });
    tondi.forEach(t => io.observe(t));
  }
})();
