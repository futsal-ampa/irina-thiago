/* Juegos en equipo: Thiago e Irina a la vez en la misma tablet */
'use strict';

const PLANETAS = ['🪐', '🌍', '🌕', '🔴', '🟣', '🌟', '☀️', '🌈', '💎', '🍭', '🧊', '🌋', '🍄', '🎪', '🫧'];

const Juntos = {
  menu() {
    const juegos = [
      ['🚀', 'Cohete del equipo', () => Juntos.cohete()],
      ['🃏', 'Memoria por turnos', () => Juntos.memoria()],
      ['🎨', 'Pintamos juntos', () => Pintura.crear({ clase: 'bg-juntos', volver: () => Juntos.menu(), juntos: true })],
    ];
    const visitados = S.equipo.planetas;
    pantalla('bg-juntos',
      barra({ volver: () => Inicio.ver(), extra: el('div', { class: 'estrellas' }, '🪐 ', String(visitados)) }),
      el('div', { class: 'menu' }, juegos.map(([e, t, fn]) => toca(el('button', { class: 'tarjeta' },
        el('div', { class: 'emo flota', style: { animationDelay: Math.random() + 's' } }, e), t), () => { Son.toque(); fn(); }))));
    Voz.di('¡Thiago e Irina, el súper equipo! Poned la tablet en medio de los dos');
  },

  /* ---------- 1. Cohete del equipo (pantalla partida) ---------- */
  cohete() {
    const COL = [
      { n: 'rojo', c: '#ef4444' }, { n: 'azul', c: '#3b82f6' }, { n: 'amarillo', c: '#facc15' },
      { n: 'verde', c: '#22c55e' }, { n: 'rosa', c: '#f472b6' }, { n: 'morado', c: '#a855f7' },
    ];
    const ANIM = [['🐶', 'perro'], ['🐱', 'gato'], ['🐄', 'vaca'], ['🐷', 'cerdito'], ['🐸', 'rana'], ['🦆', 'pato']];
    const nI = new Nivel('irina', 'equipo', 2);
    const nT = new Nivel('thiago', 'equipo', 3);
    const META = 10;
    let fuel = 0, ocupado = false;
    const deposito = el('i', { style: { height: '0%' } });
    const cohete = el('div', { class: 'cohete' }, '🚀');
    const destino = el('div', { style: { position: 'absolute', top: 'calc(var(--u)*2)', fontSize: 'calc(var(--u)*9)' } }, PLANETAS[S.equipo.planetas % PLANETAS.length]);
    const centro = el('div', { class: 'centro' }, destino, el('div', { class: 'deposito' }, deposito), cohete);
    const ladoI = el('div', { class: 'lado i' });
    const ladoT = el('div', { class: 'lado t' });
    pantalla('bg-juntos', barra({ volver: () => Juntos.menu() }), el('div', { class: 'partida' }, ladoI, centro, ladoT));

    const pinta = () => { const p = Math.min(100, fuel / META * 100); deposito.style.height = p + '%'; deposito.style.setProperty('--w', p + '%'); };
    const suma = async () => {
      fuel++; pinta();
      if (fuel >= META && !ocupado) {
        ocupado = true;
        Juego.t(async () => {
          Voz.di('¡Tres, dos, uno… despegue!', { repetible: false });
          Juego.t(() => { Son.cohete(); cohete.classList.add('despega'); }, 1800);
          Juego.t(async () => {
            S.equipo.planetas++; guardar();
            ganaEstrella('irina'); ganaEstrella('thiago');
            await celebra({ texto: '¡Habéis llegado a un planeta nuevo! ¡Sois un gran equipo! Cada uno gana una estrella', figura: PLANETAS[(S.equipo.planetas - 1) % PLANETAS.length] });
            fuel = 0; pinta(); cohete.classList.remove('despega'); ocupado = false;
            destino.textContent = PLANETAS[S.equipo.planetas % PLANETAS.length];
            rondaI(); rondaT();
          }, 4000);
        }, 600);
      }
    };

    /* lado de Irina: colores (nivel 0-1) o animales (nivel 2) */
    const rondaI = () => {
      let obj, ops, frase, pinta1;
      if (nI.n < 2) {
        obj = azar(COL); ops = elige(COL, nI.n === 0 ? 2 : 3, obj);
        frase = `Irina, toca el ${obj.n}`;
        pinta1 = (o) => el('button', { class: 'opcion peq', style: { background: o.c, borderRadius: '50%' } }, '');
      } else {
        obj = azar(ANIM); ops = elige(ANIM, 3, obj);
        frase = `Irina, ¿dónde está el ${obj[1]}?`;
        pinta1 = (o) => el('button', { class: 'opcion peq' }, o[0]);
      }
      ladoI.replaceChildren(
        el('div', { class: 'quien' }, '🦄 Irina', toca(el('button', { class: 'btn-round', style: { transform: 'scale(.7)' } }, '🔊'), () => Voz.di(frase, { repetible: false }))),
        el('div', { class: 'fila' }, ops.map(o => toca(pinta1(o), (ev) => {
          if (ocupado) return;
          const b = ev.currentTarget;
          if (o === obj) { bien(b, '¡Bien, Irina!'); nI.acierto(); suma(); ladoI.style.pointerEvents = 'none'; Juego.t(() => { ladoI.style.pointerEvents = ''; if (!ocupado) rondaI(); }, 1500); }
          else { nI.fallo(); casi(b, `Irina, busca el ${Array.isArray(obj) ? obj[1] : obj.n}`); }
        }))));
      Voz.di(frase, { cola: true, repetible: false });
    };

    /* lado de Thiago: números (contar puntos o reconocer cifras) */
    const rondaT = () => {
      const max = [5, 6, 8, 10][nT.n];
      const obj = entre(1, max);
      const modo = nT.n === 0 ? 'cifra' : azar(['cifra', 'contar']);
      const ops = elige(Array.from({ length: max }, (_, i) => i + 1), nT.n === 0 ? 3 : 4, obj);
      const frase = modo === 'cifra' ? `Thiago, toca el ${NUMEROS[obj]}` : `Thiago, ¿cuántas estrellas hay?`;
      const estrellas = modo === 'contar' ? el('div', { style: { fontSize: 'calc(var(--u)*6)', maxWidth: '80%', textAlign: 'center', lineHeight: 1.2 } }, '⭐'.repeat(obj)) : null;
      ladoT.replaceChildren(
        el('div', { class: 'quien' }, '🦖 Thiago', toca(el('button', { class: 'btn-round', style: { transform: 'scale(.7)' } }, '🔊'), () => Voz.di(frase, { repetible: false }))),
        estrellas,
        el('div', { class: 'fila' }, ops.map(o => toca(el('button', { class: 'opcion peq letra' }, String(o)), (ev) => {
          if (ocupado) return;
          const b = ev.currentTarget;
          if (o === obj) { bien(b, '¡Bien, Thiago!'); nT.acierto(); suma(); ladoT.style.pointerEvents = 'none'; Juego.t(() => { ladoT.style.pointerEvents = ''; if (!ocupado) rondaT(); }, 1500); }
          else { nT.fallo(); casi(b, modo === 'cifra' ? `Thiago, ese es el ${NUMEROS[o]}` : 'Thiago, cuenta otra vez despacito'); }
        }))));
      Voz.di(frase, { cola: true, repetible: false });
    };

    Voz.di('¡Vamos a llenar el cohete! Cada acierto echa gasolina. Cuando esté lleno, despegamos', { repetible: false });
    Voz.ultimo = 'Irina toca los colores, Thiago toca los números. ¡Llenad el cohete juntos!';
    pinta(); rondaI(); rondaT();
  },

  /* ---------- 2. Memoria por turnos ---------- */
  memoria() {
    const FIG = [['🦄', 'unicornio'], ['🦖', 'dinosaurio'], ['🚂', 'tren'], ['🐱', 'gatito'], ['🚀', 'cohete'], ['🦋', 'mariposa'], ['🐶', 'perrito'], ['🌈', 'arcoíris']];
    let turno = Math.random() < .5 ? 'irina' : 'thiago';
    const marco = el('div', { class: 'turno' });
    const cartel = el('div', { class: 'cartel-turno' });
    const zona = el('div', { class: 'juego' }, marco);
    pantalla('bg-juntos', barra({ volver: () => Juntos.menu(), extra: cartel }), zona);
    const muestraTurno = (hablar = true) => {
      marco.className = 'turno ' + (turno === 'irina' ? 'i' : 't');
      cartel.textContent = `${NINOS[turno].emo} Turno de ${NINOS[turno].nombre}`;
      cartel.style.background = NINOS[turno].color;
      if (hablar) Voz.di(`Turno de ${NINOS[turno].nombre}`);
    };
    const ronda = () => {
      const pares = 6;
      const figs = mezcla(FIG).slice(0, pares);
      const cartas = mezcla([...figs, ...figs]);
      const cols = 4, filas = 3;
      const tablero = el('div', { class: 'tablero', style: { gridTemplateColumns: `repeat(${cols}, auto)` } });
      tablero.style.setProperty('--c', `min(${Math.floor(76 / cols)}vw, ${Math.floor(62 / filas)}vh, 170px)`);
      let abiertas = [], hechas = 0, bloqueo = false;
      cartas.forEach(f => {
        const c = el('div', { class: 'carta' }, el('div', {}, el('div', { class: 'dorso' }, '⭐'), el('div', { class: 'cara' }, f[0])));
        toca(c, () => {
          if (bloqueo || c.classList.contains('vuelta') || c.classList.contains('hecha')) return;
          c.classList.add('vuelta'); Son.toque(); abiertas.push([c, f]);
          if (abiertas.length < 2) return;
          bloqueo = true;
          const [[c1, f1], [c2, f2]] = abiertas; abiertas = [];
          if (f1 === f2) {
            hechas++;
            Juego.t(() => {
              c1.classList.add('hecha'); c2.classList.add('hecha'); Son.bien();
              Voz.di(`¡Pareja de ${f1[1]}! ¡Bien, ${NINOS[turno].nombre}!`, { repetible: false });
            }, 350);
            if (hechas === pares) {
              Juego.t(async () => {
                ganaEstrella('irina'); ganaEstrella('thiago'); S.equipo.partidas++; guardar();
                await celebra({ texto: '¡Lo habéis conseguido juntos! Cada uno gana una estrella', figura: '🤝' });
                ronda();
              }, 1500);
              return;
            }
          }
          Juego.t(() => {
            if (f1 !== f2) { c1.classList.remove('vuelta'); c2.classList.remove('vuelta'); }
            turno = turno === 'irina' ? 'thiago' : 'irina'; bloqueo = false; muestraTurno();
          }, f1 === f2 ? 2200 : 1300);
        });
        tablero.append(c);
      });
      zona.replaceChildren(marco, tablero);
      muestraTurno(false);
      Voz.di(`¡Memoria en equipo! Cada uno levanta dos cartas y luego le toca al otro. Empieza ${NINOS[turno].nombre}`);
    };
    ronda();
  },
};
