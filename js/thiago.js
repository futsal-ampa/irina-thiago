/* Juegos de Thiago (casi 5 años): trenes, dinosaurios, espacio y superhéroes */
'use strict';

const NUMEROS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

const Thiago = {
  menu() {
    const juegos = [
      ['🚂', 'Tren de números', () => Thiago.tren(), 'tren'],
      ['🦖', 'Memoria dino', () => Thiago.memoria(), 'memoria'],
      ['🚀', 'Cohete de letras', () => Thiago.letras(), 'letras'],
      ['🦸', 'Series de héroes', () => Thiago.series(), 'series'],
      ['🎨', 'Pintar', () => Pintura.crear({ nino: 'thiago', clase: 'bg-thiago', volver: () => Thiago.menu() }), null],
    ];
    pantalla('bg-thiago',
      barra({ volver: () => Inicio.ver(), nino: 'thiago' }),
      el('div', { class: 'menu' },
        juegos.map(([e, t, fn, id]) => toca(el('button', { class: 'tarjeta' },
          el('div', { class: 'emo flota', style: { animationDelay: Math.random() + 's' } }, e), t,
          id ? el('span', { class: 'nivel' }, '★'.repeat((S.thiago.niveles[id] || 0) + 1)) : null), () => { Son.toque(); fn(); })),
        toca(el('button', { class: 'tarjeta album' }, el('div', { class: 'emo' }, '🦸'), 'Mis héroes'), () => Album.ver('thiago'))));
    Voz.di('¡Hola Thiago! ¿A qué jugamos hoy?');
  },

  /* ---------- 1. Tren de los números ---------- */
  tren() {
    const COLS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#84cc16'];
    const niv = new Nivel('thiago', 'tren', 4);
    const prog = new Progreso(3);
    const zona = el('div', { class: 'juego' });
    pantalla('bg-thiago', barra({ volver: () => Thiago.menu(), nino: 'thiago', progreso: prog }), zona);

    const ronda = () => {
      const n = [3, 4, 5, 7, 10][niv.n];
      const atras = niv.n >= 3 && Math.random() < 0.4; // cuenta atrás en niveles altos
      const orden = Array.from({ length: n }, (_, i) => atras ? n - i : i + 1);
      let paso = 0, fallosRonda = 0;
      const huecos = orden.map(() => el('div', { class: 'vagon vacio' }, '0'));
      const via = el('div', { class: 'via' }, el('div', { class: 'loco' }, '🚂'), huecos);
      const patio = el('div', { class: 'patio' + (n >= 7 ? ' muchos' : '') });
      const instr = atras ? `¡Cuenta atrás! Engancha los vagones del ${NUMEROS[n]} al uno` : `Engancha los vagones en orden. Empieza por el uno`;
      mezcla(orden).forEach(num => {
        const v = toca(el('button', { class: 'vagon', style: { background: COLS[(num - 1) % 10] } }, String(num)), () => {
          if (v.dataset.ok) return;
          if (num === orden[paso]) {
            v.dataset.ok = 1; v.style.visibility = 'hidden';
            const h = huecos[paso]; h.className = 'vagon'; h.style.background = COLS[(num - 1) % 10]; h.textContent = num;
            Son.nota_musical(paso); Voz.di(NUMEROS[num], { repetible: false });
            paso++;
            if (paso === n) {
              if (!fallosRonda) niv.acierto();
              Juego.t(() => { Son.tren(); Voz.di('¡Chu chuuu! ¡El tren sale de la estación!', { repetible: false }); via.classList.add('sale'); }, 600);
              Juego.t(async () => { if (prog.suma()) { await celebra({ nino: 'thiago', figura: '🚂' }); prog.reinicia(); } ronda(); }, 3300);
            }
          } else {
            fallosRonda++; niv.fallo();
            casi(v, `Ese es el ${NUMEROS[num]}. Ahora toca el ${NUMEROS[orden[paso]]}`);
          }
        });
        patio.append(v);
      });
      zona.classList.toggle('tren-largo', n >= 7);
      zona.replaceChildren(el('div', { class: 'globo' }, atras ? '🔊 ¡Cuenta atrás!' : '🔊 Engancha en orden: 1, 2, 3…'), via, el('div', { style: { height: n >= 7 ? '1vh' : '3vh' } }), patio);
      Voz.di(instr);
    };
    ronda();
  },

  /* ---------- 2. Memoria de dinosaurios ---------- */
  memoria() {
    const FIG = [['🦖', 'tiranosaurio'], ['🦕', 'diplodocus'], ['🥚', 'huevo de dino'], ['🌋', 'volcán'], ['🦴', 'hueso'], ['🐊', 'cocodrilo'],
      ['🐢', 'tortuga'], ['🦎', 'lagartija'], ['🌴', 'palmera'], ['🐉', 'dragón'], ['☄️', 'meteorito'], ['🦣', 'mamut']];
    const niv = new Nivel('thiago', 'memoria', 3);
    const zona = el('div', { class: 'juego' });
    const contador = el('div', { class: 'globo' });
    pantalla('bg-thiago', barra({ volver: () => Thiago.menu(), nino: 'thiago', extra: contador }), zona);

    const ronda = () => {
      const pares = [3, 4, 6, 8][niv.n];
      const figs = mezcla(FIG).slice(0, pares);
      const cartas = mezcla([...figs, ...figs]);
      const cols = pares <= 3 ? 3 : pares <= 4 ? 4 : pares <= 6 ? 4 : 4;
      const filas = Math.ceil(cartas.length / cols);
      const tam = `min(${Math.floor(78 / cols)}vw, ${Math.floor(74 / filas)}vh, 190px)`;
      let abiertas = [], hechas = 0, intentos = 0, bloqueo = false;
      contador.textContent = '🦖 ¡Busca las parejas!';
      const tablero = el('div', { class: 'tablero', style: { gridTemplateColumns: `repeat(${cols}, auto)`, '--c': tam } });
      tablero.style.setProperty('--c', tam);
      cartas.forEach(f => {
        const c = el('div', { class: 'carta' }, el('div', {}, el('div', { class: 'dorso' }, '🦴'), el('div', { class: 'cara' }, f[0])));
        toca(c, () => {
          if (bloqueo || c.classList.contains('vuelta') || c.classList.contains('hecha')) return;
          c.classList.add('vuelta'); Son.toque(); abiertas.push([c, f]);
          if (abiertas.length === 2) {
            intentos++;
            const [[c1, f1], [c2, f2]] = abiertas;
            if (f1 === f2) {
              Juego.t(() => { c1.classList.add('hecha'); c2.classList.add('hecha'); Son.bien(); Voz.di(`¡Pareja de ${f1[1]}!`, { repetible: false }); }, 350);
              abiertas = []; hechas++;
              if (hechas === pares) {
                const buenas = intentos <= pares * 1.8;
                if (buenas) { niv.acierto(); niv.acierto(); niv.acierto(); } // tablero limpio: sube nivel
                Juego.t(async () => { await celebra({ nino: 'thiago', texto: '¡Has encontrado todas las parejas!', figura: '🦖' }); ronda(); }, 1400);
              }
            } else {
              bloqueo = true;
              Juego.t(() => { c1.classList.remove('vuelta'); c2.classList.remove('vuelta'); abiertas = []; bloqueo = false; }, 1100);
              if (intentos > pares * 3) { niv.fallo(); }
            }
          }
        });
        tablero.append(c);
      });
      zona.replaceChildren(tablero);
      Voz.di(`Busca las parejas de dinosaurios. Hay ${NUMEROS[pares]} parejas`);
    };
    ronda();
  },

  /* ---------- 3. Cohete de las letras ---------- */
  letras() {
    const VOCALES = ['A', 'E', 'I', 'O', 'U'];
    const NOMBRES = [['THIAGO', 'Thiago'], ['IRINA', 'Irina'], ['MAMÁ', 'mamá'], ['PAPÁ', 'papá']];
    const PALABRAS = [['🚂', 'tren', 'T'], ['☀️', 'sol', 'S'], ['🌙', 'luna', 'L'], ['🐒', 'mono', 'M'], ['🦆', 'pato', 'P'], ['🐱', 'gato', 'G'],
      ['🦭', 'foca', 'F'], ['☁️', 'nube', 'N'], ['🐸', 'rana', 'R'], ['🐄', 'vaca', 'V'], ['🎲', 'dado', 'D'], ['🐻', 'oso', 'O'],
      ['🍇', 'uvas', 'U'], ['🐘', 'elefante', 'E'], ['🏝️', 'isla', 'I'], ['🌳', 'árbol', 'A'], ['🔑', 'llave', 'LL'], ['🦖', 'dinosaurio', 'D'], ['🚀', 'cohete', 'C'], ['⭐', 'estrella', 'E']];
    const SON = { A: 'a', E: 'e', I: 'i', O: 'o', U: 'u', T: 'te', S: 'ese', L: 'ele', M: 'eme', P: 'pe', G: 'ge', F: 'efe', N: 'ene', R: 'erre', V: 'uve', D: 'de', C: 'ce', H: 'hache', LL: 'elle', Á: 'a' };
    const TODAS = ['A', 'E', 'I', 'O', 'U', 'T', 'S', 'L', 'M', 'P', 'G', 'F', 'N', 'R', 'V', 'D', 'C'];
    const niv = new Nivel('thiago', 'letras', 3);
    const zona = el('div', { class: 'juego' });
    const cohete = el('div', { class: 'cohete' }, '🚀');
    const cielo = el('div', { class: 'cielo' }, el('div', { class: 'meta' }, '🪐'), cohete);
    const PASOS = 5; let altura = 0;
    const subir = () => { cohete.style.bottom = (altura / PASOS * 88 + 4) + '%'; };
    pantalla('bg-thiago', barra({ volver: () => Thiago.menu(), nino: 'thiago' }), zona, cielo);
    subir();

    const pregunta = () => {
      const n = niv.n;
      let obj, ops, frase, dibujo = null;
      if (n <= 1) {
        obj = azar(VOCALES); ops = elige(VOCALES, n === 0 ? 3 : 5, obj);
        frase = `Toca la ${SON[obj]}`;
      } else if (n === 2) {
        const [mayus, dicho] = azar(NOMBRES);
        const letras = [...new Set(mayus.replace('Á', 'A').split(''))];
        obj = azar(letras);
        ops = elige([...new Set([...letras, ...TODAS])], 4, obj);
        frase = `En ${dicho} está la ${SON[obj]}. ¿Dónde está la ${SON[obj]}?`;
        dibujo = el('div', { class: 'globo', style: { fontSize: 'calc(var(--u)*8)', letterSpacing: '.15em' } }, mayus);
      } else {
        const p = azar(PALABRAS); obj = p[2];
        ops = elige(TODAS.concat(obj === 'LL' ? ['LL'] : []), 3, obj);
        frase = `¿Con qué letra empieza ${p[1]}?`;
        dibujo = el('div', { class: 'pregunta flota' }, p[0]);
      }
      zona.replaceChildren(
        el('div', { class: 'globo' }, '🔊 ', frase),
        dibujo,
        el('div', { class: 'fila' }, ops.map(l => toca(el('button', { class: 'opcion letra' + (ops.length > 4 ? ' peq' : '') }, l), (ev) => {
          const b = ev.currentTarget;
          if (l === obj) {
            zona.style.pointerEvents = 'none';
            bien(b, `¡Sí! ¡La ${SON[obj]}!`); niv.acierto();
            altura++; subir();
            Juego.t(async () => {
              zona.style.pointerEvents = '';
              if (altura >= PASOS) {
                Son.cohete();
                await celebra({ nino: 'thiago', texto: '¡El cohete ha llegado al planeta!', figura: '🪐' });
                altura = 0; subir();
              }
              pregunta();
            }, 1700);
          } else { niv.fallo(); casi(b, `Esa es la ${SON[l] || l}. Busca la ${SON[obj]}`); }
        }))));
      Voz.di(frase);
    };
    pregunta();
  },

  /* ---------- 4. Series de superhéroes ---------- */
  series() {
    const SETS = [['⚡', '🔥', '❄️'], ['🦖', '🌋', '🥚'], ['🚂', '🚃', '🚋'], ['🚀', '⭐', '🌙'], ['🦸', '🛡️', '💥'], ['🔴', '🔵', '🟡'], ['🍎', '🍌', '🍇']];
    const PATRONES = [['A', 'B'], ['A', 'B'], ['A', 'B', 'C'], ['A', 'A', 'B'], ['A', 'B', 'B'], ['A', 'A', 'B', 'B']];
    const niv = new Nivel('thiago', 'series', 3);
    const prog = new Progreso(5);
    const zona = el('div', { class: 'juego' });
    pantalla('bg-thiago', barra({ volver: () => Thiago.menu(), nino: 'thiago', progreso: prog }), zona);
    const ronda = () => {
      const pat = niv.n === 0 ? PATRONES[0] : niv.n === 1 ? azar(PATRONES.slice(0, 3)) : niv.n === 2 ? azar(PATRONES.slice(2, 5)) : azar(PATRONES.slice(2));
      const fig = mezcla(azar(SETS));
      const mapa = { A: fig[0], B: fig[1], C: fig[2] };
      const largo = Math.max(5, pat.length * 2 + (niv.n >= 2 ? 1 : 0));
      const seq = Array.from({ length: largo + 1 }, (_, i) => mapa[pat[i % pat.length]]);
      const obj = seq.pop();
      const ops = mezcla([...new Set([fig[0], fig[1], fig[2]])]);
      zona.replaceChildren(
        el('div', { class: 'globo' }, '🔊 ¿Qué viene después?'),
        el('div', { class: 'serie' }, seq.map(s => el('span', {}, s)), el('span', { class: 'hueco-serie' }, '?')),
        el('div', { class: 'fila' }, ops.map(o => toca(el('button', { class: 'opcion' }, o), (ev) => {
          const b = ev.currentTarget;
          if (o === obj) {
            zona.style.pointerEvents = 'none';
            const h = zona.querySelector('.hueco-serie'); h.textContent = o; h.className = '';
            bien(b); niv.acierto();
            Juego.t(async () => { zona.style.pointerEvents = ''; if (prog.suma()) { await celebra({ nino: 'thiago', figura: '🦸' }); prog.reinicia(); } ronda(); }, 1500);
          } else { niv.fallo(); casi(b, 'Mira bien la fila. ¿Qué se repite?'); }
        }))));
      Voz.di('¿Qué viene después? Mira la fila y elige');
    };
    ronda();
  },
};

/* ---------- Álbum de cromos ---------- */
const Album = {
  ver(nino) {
    const lista = ALBUM[nino];
    const tengo = S[nino].pegatinas;
    const falta = CADA - (S[nino].estrellas % CADA);
    pantalla(NINOS[nino].clase,
      barra({ volver: () => (nino === 'irina' ? Irina.menu() : Thiago.menu()), nino,
        extra: el('div', { class: 'globo' }, `${tengo} / ${lista.length}`) }),
      el('div', { class: 'album-grid' }, lista.map((it, i) => {
        const c = el('div', { class: 'cromo' + (i < tengo ? '' : ' bloq') }, figuraCromo(nino, it), el('div', {}, it.n));
        if (i < tengo) toca(c, () => { Son.pop(); Voz.di(it.n, { repetible: false }); c.classList.remove('bien'); void c.offsetWidth; c.classList.add('bien'); });
        return c;
      })));
    Voz.di(tengo === lista.length ? '¡Tienes el álbum completo! ¡Eres un campeón!'
      : `Tienes ${tengo === 1 ? 'un cromo' : tengo + ' cromos'}. Consigue ${falta === 1 ? 'una estrella más' : falta + ' estrellas más'} para el siguiente`);
  },
};
