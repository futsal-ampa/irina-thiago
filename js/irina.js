/* Juegos de Irina (3 años): animales, hadas y unicornios */
'use strict';

const Irina = {
  menu() {
    const juegos = [
      ['🐮', 'Animales', () => Irina.animales(), 'animales'],
      ['🫧', 'Burbujas', () => Irina.burbujas(), 'burbujas'],
      ['⭐', 'Sombras', () => Irina.sombras(), 'sombras'],
      ['🍓', 'Merienda', () => Irina.merienda(), 'merienda'],
      ['🎨', 'Pintar', () => Irina.pintar(), null],
    ];
    pantalla('bg-irina',
      barra({ volver: () => Inicio.ver(), nino: 'irina' }),
      el('div', { class: 'menu' },
        juegos.map(([e, t, fn, id]) => toca(el('button', { class: 'tarjeta' },
          el('div', { class: 'emo flota', style: { animationDelay: Math.random() + 's' } }, e), t,
          id ? el('span', { class: 'nivel' }, '★'.repeat((S.irina.niveles[id] || 0) + 1)) : null), () => { Son.toque(); fn(); })),
        toca(el('button', { class: 'tarjeta album' }, el('div', { class: 'emo' }, '📒'), 'Mi álbum'), () => Album.ver('irina'))));
    Voz.di('¡Hola Irina! ¿A qué quieres jugar?');
  },

  /* ---------- 1. Animales del bosque mágico ---------- */
  animales() {
    const ANIM = [
      { e: '🐄', n: 'la vaca', s: 'muuu' }, { e: '🐶', n: 'el perro', s: 'guau guau' }, { e: '🐱', n: 'el gato', s: 'miau' },
      { e: '🐷', n: 'el cerdito', s: 'oinc oinc' }, { e: '🐑', n: 'la oveja', s: 'beee' }, { e: '🐔', n: 'la gallina', s: 'coc co co' },
      { e: '🦆', n: 'el pato', s: 'cua cua' }, { e: '🐴', n: 'el caballo', s: 'iiiiii' }, { e: '🐸', n: 'la rana', s: 'croac' },
      { e: '🦁', n: 'el león', s: 'groaaar' }, { e: '🐘', n: 'el elefante', s: 'prrruuu' }, { e: '🐒', n: 'el mono', s: 'u u a a' },
      { e: '🐍', n: 'la serpiente', s: 'sssss' }, { e: '🦉', n: 'el búho', s: 'uuh uuh' }, { e: '🐝', n: 'la abeja', s: 'bzzzz' },
      { e: '🐭', n: 'el ratón', s: 'iii iii' }, { e: '🐻', n: 'el oso', s: 'grrr' }, { e: '🦄', n: 'el unicornio', s: 'iiiii mágico' },
    ];
    const niv = new Nivel('irina', 'animales', 3);
    const prog = new Progreso(5);
    const zona = el('div', { class: 'juego' });
    pantalla('bg-irina', barra({ volver: () => Irina.menu(), nino: 'irina', progreso: prog }), zona);
    let ultimo = null;
    const ronda = () => {
      const n = [2, 3, 4, 6][niv.n];
      let obj; do { obj = azar(ANIM); } while (obj === ultimo); ultimo = obj;
      const ops = elige(ANIM, n, obj);
      const pregunta = `¿Dónde está ${obj.n}?`;
      zona.replaceChildren(
        el('div', { class: 'globo' }, '🔊 ', pregunta),
        el('div', { class: 'fila' }, ops.map(a => toca(el('button', { class: 'opcion' + (n > 4 ? ' peq' : '') }, a.e), (ev) => {
          const b = ev.currentTarget;
          if (a === obj) {
            zona.style.pointerEvents = 'none';
            bien(b, `¡Muy bien! ${cap(obj.n)} hace ${obj.s}`);
            niv.acierto();
            Juego.t(async () => {
              zona.style.pointerEvents = '';
              if (prog.suma()) { await celebra({ nino: 'irina', figura: obj.e }); prog.reinicia(); }
              ronda();
            }, 2200);
          } else {
            niv.fallo();
            casi(b, `Ese es ${a.n}. Busca ${obj.n}`);
          }
        }))));
      Voz.di(pregunta);
    };
    ronda();
  },

  /* ---------- 2. Burbujas de colores ---------- */
  burbujas() {
    const COL = [
      { n: 'rojo', c: '#ef4444' }, { n: 'azul', c: '#3b82f6' }, { n: 'amarillo', c: '#facc15' },
      { n: 'verde', c: '#22c55e' }, { n: 'rosa', c: '#f472b6' }, { n: 'morado', c: '#a855f7' }, { n: 'naranja', c: '#fb923c' },
    ];
    const niv = new Nivel('irina', 'burbujas', 4);
    const prog = new Progreso(5);
    const arena = el('div', { class: 'arena' });
    const muestra = el('div', { class: 'muestra' });
    const globo = el('div', { class: 'globo', style: { display: 'flex', alignItems: 'center', gap: '2vw' } });
    const zona = el('div', { class: 'juego', style: { justifyContent: 'flex-start' } }, arena);
    const cab = barra({ volver: () => Irina.menu(), nino: 'irina', progreso: prog, extra: globo });
    pantalla('bg-irina', cab, zona);
    let obj, paleta, pausa = false;
    const nuevoColor = () => {
      const nc = 2 + niv.n; // 2..6 colores
      paleta = mezcla(COL).slice(0, nc);
      obj = azar(paleta);
      muestra.style.background = obj.c;
      globo.replaceChildren(muestra, `¡Explota las ${plural(obj.n)}!`);
      Voz.di(`¡Explota las burbujas de color ${obj.n}!`);
    };
    const lanza = () => {
      if (pausa) return;
      const tam = entre(17, 24);
      const esObj = Math.random() < 0.45;
      const col = esObj ? obj : azar(paleta);
      const dur = Math.max(4.2, 8 - niv.n * 0.8) + Math.random() * 1.5;
      const b = el('div', { class: 'burbuja', style: {
        width: `calc(var(--u)*${tam})`, height: `calc(var(--u)*${tam})`, left: entre(2, 82) + '%',
        background: col.c, animationDuration: dur + 's' } });
      b.addEventListener('animationend', () => b.remove());
      toca(b, (ev) => {
        const r = b.getBoundingClientRect(), ar = arena.getBoundingClientRect();
        if (col === obj) {
          Son.pop();
          const x = el('div', { class: 'estallido', style: { left: (r.left - ar.left) + 'px', top: (r.top - ar.top) + 'px' } }, '✨');
          arena.append(x); setTimeout(() => x.remove(), 700);
          b.remove();
          niv.acierto();
          if (prog.suma()) {
            pausa = true;
            Juego.t(async () => { arena.replaceChildren(); await celebra({ nino: 'irina', figura: '🫧' }); prog.reinicia(); pausa = false; nuevoColor(); }, 400);
          } else if (prog.v % 2 === 0) Voz.di(azar(BIEN), { repetible: false });
        } else {
          niv.fallo();
          casi(b, `Esa es de color ${col.n}. Busca el ${obj.n}`);
        }
      });
      arena.append(b);
    };
    nuevoColor();
    Juego.i(lanza, 1100);
    lanza();
  },

  /* ---------- 3. Sombras mágicas (arrastrar o tocar-tocar) ---------- */
  sombras() {
    const FORMAS = [
      { n: 'el círculo', c: '#ef4444', svg: '<circle cx="50" cy="50" r="42"/>' },
      { n: 'el cuadrado', c: '#3b82f6', svg: '<rect x="10" y="10" width="80" height="80" rx="6"/>' },
      { n: 'el triángulo', c: '#22c55e', svg: '<polygon points="50,6 94,90 6,90"/>' },
      { n: 'la estrella', c: '#facc15', svg: '<polygon points="50,4 62,36 96,38 69,59 79,93 50,74 21,93 31,59 4,38 38,36"/>' },
      { n: 'el corazón', c: '#ec4899', svg: '<path d="M50 90 C10 62 2 38 18 20 C32 6 46 14 50 26 C54 14 68 6 82 20 C98 38 90 62 50 90 Z"/>' },
      { n: 'la luna', c: '#a855f7', svg: '<path d="M64 8 A44 44 0 1 0 92 70 A34 34 0 1 1 64 8 Z"/>' },
    ];
    const niv = new Nivel('irina', 'sombras', 3);
    const prog = new Progreso(3);
    const zona = el('div', { class: 'juego' });
    pantalla('bg-irina', barra({ volver: () => Irina.menu(), nino: 'irina', progreso: prog }), zona);
    const svg = (f, color) => `<svg viewBox="0 0 100 100"><g fill="${color}" stroke="#fff" stroke-width="${color === 'none' ? 0 : 4}">${f.svg}</g></svg>`;

    const ronda = () => {
      const n = [2, 3, 4, 5][niv.n];
      const set = mezcla(FORMAS).slice(0, n);
      let elegida = null, quedan = n, fallosRonda = 0;
      const huecos = mezcla(set).map(f => { const h = el('div', { class: 'hueco', html: svg(f, '#000') }); h.dataset.f = f.n; return h; });
      const piezas = mezcla(set).map(f => { const p = el('div', { class: 'pieza', html: svg(f, f.c) }); p.dataset.f = f.n; return p; });
      zona.replaceChildren(el('div', { class: 'fila' }, huecos), el('div', { style: { height: '4vh' } }), el('div', { class: 'fila' }, piezas));
      Voz.di('Lleva cada forma a su sombra');

      const coloca = (p, h) => {
        const f = FORMAS.find(x => x.n === p.dataset.f);
        h.innerHTML = svg(f, f.c); h.style.background = 'rgba(255,255,255,.8)';
        p.style.visibility = 'hidden'; p.classList.add('colocada');
        bien(h, `¡Muy bien! ${cap(f.n)}`);
        if (fallosRonda === 0) niv.acierto();
        if (--quedan === 0) Juego.t(async () => {
          if (prog.suma()) { await celebra({ nino: 'irina', figura: '⭐' }); prog.reinicia(); }
          ronda();
        }, 1500);
      };
      const intenta = (p, h) => {
        if (!h) return false;
        if (h.dataset.f === p.dataset.f && !h.dataset.ok) { h.dataset.ok = 1; coloca(p, h); return true; }
        fallosRonda++; niv.fallo(); casi(h, `Esa sombra no es. Busca la de ${p.dataset.f}`); return false;
      };
      const huecoEn = (x, y) => huecos.find(h => { const r = h.getBoundingClientRect(); const m = r.width * 0.25; return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; });

      piezas.forEach(p => {
        let sx, sy, mov = false;
        p.addEventListener('pointerdown', (e) => {
          e.preventDefault(); p.setPointerCapture(e.pointerId);
          sx = e.clientX; sy = e.clientY; mov = false; p.classList.add('arrastra');
        });
        p.addEventListener('pointermove', (e) => {
          if (!p.hasPointerCapture(e.pointerId)) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.hypot(dx, dy) > 12) mov = true;
          p.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`;
        });
        const suelta = (e) => {
          p.classList.remove('arrastra'); p.style.transform = '';
          if (mov) { const h = huecoEn(e.clientX, e.clientY); if (h) intenta(p, h); }
          else { // modo tocar: selecciona la pieza
            piezas.forEach(q => q.classList.remove('elegida'));
            elegida = p; p.classList.add('elegida'); Son.toque();
            Voz.di(`${cap(p.dataset.f)}. Ahora toca su sombra`, { repetible: false });
          }
        };
        p.addEventListener('pointerup', suelta);
        p.addEventListener('pointercancel', () => { p.classList.remove('arrastra'); p.style.transform = ''; });
      });
      huecos.forEach(h => toca(h, () => { if (elegida && !elegida.classList.contains('colocada')) { if (intenta(elegida, h)) elegida = null; } }));
    };
    ronda();
  },

  /* ---------- 4. Merienda del unicornio (contar) ---------- */
  merienda() {
    const AMIGOS = [['🦄', 'al unicornio'], ['🐰', 'a la conejita'], ['🐻', 'al osito'], ['🐉', 'a la dragona'], ['🐼', 'al panda']];
    const FRUTAS = [['🍓', 'fresa', 'fresas'], ['🍎', 'manzana', 'manzanas'], ['🍌', 'plátano', 'plátanos'], ['🍇', 'uva', 'uvas'], ['🍊', 'naranja', 'naranjas'], ['🍒', 'cereza', 'cerezas']];
    const NUM = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco'];
    const NUMm = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco'];
    const niv = new Nivel('irina', 'merienda', 3);
    const prog = new Progreso(5);
    const zona = el('div', { class: 'juego merienda' });
    pantalla('bg-irina', barra({ volver: () => Irina.menu(), nino: 'irina', progreso: prog }), zona);

    const ronda = () => {
      const max = [2, 3, 4, 5][niv.n];
      const obj = entre(1, max);
      const [amigoE, amigoN] = azar(AMIGOS);
      const [fE, fS, fP] = azar(FRUTAS);
      const masc = /plátano/.test(fS);
      const palabra = obj === 1 ? `${masc ? NUMm[1] : NUM[1]} ${fS}` : `${NUM[obj]} ${fP}`;
      const conBoton = niv.n >= 2;
      let dadas = 0, fin = false;
      const plato = el('div', { class: 'plato' });
      const cesta = el('div', { class: 'cesta' });
      const frase = `Dale ${palabra} ${amigoN}`;
      const comprueba = () => {
        if (fin) return;
        if (dadas === obj) {
          fin = true; niv.acierto();
          const dicho = obj === 1 ? (masc ? 'uno' : 'una') : NUM[obj];
          bien(plato, `¡Ñam ñam! ¡${cap(dicho)}! ¡Muchas gracias!`);
          Juego.t(async () => { if (prog.suma()) { await celebra({ nino: 'irina', figura: amigoE }); prog.reinicia(); } ronda(); }, 2000);
        } else {
          niv.fallo();
          casi(plato, dadas > obj ? `Uy, son muchas. Necesita ${palabra}. Toca el plato para quitar` : `Faltan. Necesita ${palabra}`);
        }
      };
      for (let i = 0; i < Math.max(6, obj + 3); i++) {
        const f = toca(el('button', { class: 'fruta' }, fE), () => {
          if (fin || f.style.visibility === 'hidden') return;
          f.style.visibility = 'hidden'; dadas++;
          const enPlato = toca(el('span', {}, fE), () => { if (fin || !conBoton) return; enPlato.remove(); f.style.visibility = ''; dadas--; Son.toque(); Voz.di(dadas ? String(dadas) : 'cero', { repetible: false }); });
          plato.append(enPlato); Son.nota_musical(dadas);
          Voz.di(dadas === 1 ? (masc ? 'uno' : 'una') : NUM[dadas] || String(dadas), { repetible: false });
          if (!conBoton && dadas === obj) Juego.t(comprueba, 700);
        });
        cesta.append(f);
      }
      zona.replaceChildren(
        el('div', { class: 'globo' }, `🔊 ${frase}`),
        el('div', { class: 'pregunta flota' }, amigoE),
        plato, cesta,
        conBoton ? toca(el('button', { class: 'btn-listo' }, '👍 ¡Listo!'), comprueba) : null);
      Voz.di(frase + (conBoton ? '. Cuando termines, toca listo' : ''));
    };
    ronda();
  },

  /* ---------- 5. Pinta y estampa ---------- */
  pintar() { Pintura.crear({ nino: 'irina', clase: 'bg-irina', volver: () => Irina.menu() }); },
};

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function plural(c) { return ({ rojo: 'rojas', azul: 'azules', amarillo: 'amarillas', verde: 'verdes', rosa: 'rosas', morado: 'moradas', naranja: 'naranjas' })[c] || c; }

/* ---------- Lienzo reutilizable (Irina, Thiago y juntos) ---------- */
const Pintura = {
  COLORES: ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#111827', '#8b5a2b', '#ffffff'],
  SELLOS: ['⭐', '🦄', '🌈', '🦋', '🌸', '🦖', '🚀', '🚂', '❤️', '☀️'],
  /* lados: [{ id, colores... }] — en modo juntos hay dos paletas */
  crear({ nino, clase, volver, juntos = false }) {
    const cv = el('canvas');
    const ctx = cv.getContext('2d');
    const estado = {}; // por lado: { color, sello }
    const trazos = new Map();
    let dibujado = 0;
    const paleta = (lado) => {
      estado[lado] = { color: this.COLORES[lado === 'd' ? 4 : 0], sello: null, grosor: 22 };
      const p = el('div', { class: 'paleta' });
      const pinta = () => p.querySelectorAll('.color').forEach(b => b.classList.toggle('sel', b.dataset.v === (estado[lado].sello || estado[lado].color)));
      this.COLORES.forEach(c => { const b = toca(el('button', { class: 'color', style: { background: c } }), () => { estado[lado].color = c; estado[lado].sello = null; Son.toque(); pinta(); }); b.dataset.v = c; p.append(b); });
      const sello = toca(el('button', { class: 'color', style: { background: '#fef3c7' } }, '⭐'), () => {
        const i = (this.SELLOS.indexOf(estado[lado].sello) + 1) % this.SELLOS.length;
        estado[lado].sello = this.SELLOS[i]; sello.textContent = this.SELLOS[i]; sello.dataset.v = this.SELLOS[i]; Son.toque(); pinta();
      });
      sello.dataset.v = '⭐'; p.append(sello);
      const arco = toca(el('button', { class: 'color', style: { background: 'conic-gradient(red, orange, yellow, lime, cyan, blue, magenta, red)' } }), () => { estado[lado].color = 'arcoiris'; estado[lado].sello = null; arco.dataset.v = 'arcoiris'; Son.toque(); pinta(); });
      arco.dataset.v = 'arcoiris'; p.append(arco);
      Juego.t(pinta, 0);
      return p;
    };
    const borrar = toca(el('button', { class: 'btn-round' }, '🗑️'), () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); Son.pop(); dibujado = 0; });
    const fin = toca(el('button', { class: 'btn-round' }, '🌟'), async () => {
      if (dibujado < 20) { Voz.di('¡Dibuja un poquito más!', { repetible: false }); return; }
      dibujado = 0;
      if (juntos) { await celebra({ texto: '¡Qué dibujo tan bonito habéis hecho juntos!', figura: '🖼️' }); }
      else await celebra({ nino, texto: '¡Qué dibujo tan bonito!', figura: '🖼️' });
    });
    const wrap = el('div', { class: 'lienzo-wrap' }, paleta('i'), cv, juntos ? paleta('d') : null);
    pantalla(clase, barra({ volver, nino: juntos ? null : nino, extra: el('div', { style: { display: 'flex', gap: '2vw' } }, borrar, fin) }), wrap);
    const ajusta = () => {
      const r = cv.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
      const copia = cv.width ? ctx.getImageData(0, 0, cv.width, cv.height) : null;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      if (copia) ctx.putImageData(copia, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      cv._dpr = dpr;
    };
    requestAnimationFrame(ajusta);
    let hue = 0;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv._dpr, (e.clientY - r.top) * cv._dpr]; };
    const ladoDe = (e) => { if (!juntos) return 'i'; const r = cv.getBoundingClientRect(); return (e.clientX - r.left) < r.width / 2 ? 'i' : 'd'; };
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const lado = ladoDe(e), st = estado[lado], [x, y] = pos(e);
      if (st.sello) {
        ctx.font = `${70 * cv._dpr}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(st.sello, x, y); Son.pop(); dibujado += 10; return;
      }
      cv.setPointerCapture(e.pointerId);
      trazos.set(e.pointerId, { x, y, lado });
      ctx.beginPath(); ctx.fillStyle = st.color === 'arcoiris' ? `hsl(${hue},90%,55%)` : st.color;
      ctx.arc(x, y, st.grosor * cv._dpr / 2, 0, Math.PI * 2); ctx.fill();
    });
    cv.addEventListener('pointermove', (e) => {
      const t = trazos.get(e.pointerId); if (!t) return;
      const st = estado[t.lado], [x, y] = pos(e);
      ctx.strokeStyle = st.color === 'arcoiris' ? `hsl(${hue = (hue + 4) % 360},90%,55%)` : st.color;
      ctx.lineWidth = st.grosor * cv._dpr;
      ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(x, y); ctx.stroke();
      t.x = x; t.y = y; dibujado++;
    });
    const suelta = (e) => trazos.delete(e.pointerId);
    cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
    Voz.di(juntos ? '¡A pintar juntos! Cada uno tiene sus colores en su lado' : '¡A pintar! Elige un color y dibuja con el dedo. La estrella de la paleta pone pegatinas');
  },
};
