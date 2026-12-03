/* Pantalla de inicio, zona de padres y arranque */
'use strict';

const Inicio = {
  primera: true,
  ver() {
    const puerta = (cls, emo, txt, fn) => toca(el('button', { class: 'puerta ' + cls }, el('div', { class: 'emo flota' }, emo), txt), () => {
      Son.toque(); pantallaCompleta(); fn();
    });
    pantalla('bg-home',
      el('div', { class: 'candado' }, botonCandado(() => Padres.ver())),
      el('div', { class: 'home' },
        el('h1', { class: 'titulo' }, 'La Aventura de', el('br'), 'Thiago e Irina'),
        el('div', { class: 'puertas' },
          puerta('p-irina', '🦄', 'Irina', () => Irina.menu()),
          puerta('p-thiago', '🦖', 'Thiago', () => Thiago.menu()),
          puerta('p-juntos', '🤝', 'Juntos', () => Juntos.menu()))));
    if (!this.primera) Voz.di('¿Quién va a jugar?');
    this.primera = false;
  },
};

function pantallaCompleta() {
  const d = document.documentElement;
  if (document.fullscreenElement || window.matchMedia('(display-mode: fullscreen)').matches) return;
  if (d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}

const Padres = {
  ver() {
    const rest = S.ajustes.descanso;
    const opc = (valor, actual, txt, fn) => el('button', { class: valor === actual ? 'sel' : '', onclick: fn }, txt);
    const nombresJuego = { animales: 'Animales', burbujas: 'Burbujas', sombras: 'Sombras', merienda: 'Merienda', tren: 'Tren de números', memoria: 'Memoria dino', letras: 'Cohete de letras', series: 'Series de héroes', equipo: 'Cohete del equipo' };
    const tabla = (nino) => el('table', {},
      el('tr', {}, el('th', {}, 'Juego'), el('th', {}, 'Nivel')),
      Object.entries(S[nino].niveles).map(([k, v]) => el('tr', {}, el('td', {}, nombresJuego[k] || k), el('td', {}, `${v + 1}`))));
    let confirmar = false;
    const reset = el('button', { class: 'peligro', onclick: () => {
      if (!confirmar) { confirmar = true; reset.textContent = '¿Seguro? Pulsa otra vez para borrar todo'; return; }
      localStorage.removeItem(CLAVE); location.reload();
    } }, 'Borrar progreso');
    pantalla('bg-noche',
      barra({ volver: () => Inicio.ver() }),
      el('div', { class: 'padres' },
        el('h1', { style: { margin: '0 0 6px' } }, '🔒 Zona de padres'),
        el('p', {}, `Irina: ⭐ ${S.irina.estrellas} estrellas, ${S.irina.pegatinas}/20 cromos · Thiago: ⭐ ${S.thiago.estrellas} estrellas, ${S.thiago.pegatinas}/20 héroes · Equipo: 🪐 ${S.equipo.planetas} planetas`),
        el('h2', {}, 'Aviso de descanso'),
        el('p', {}, 'Tras este tiempo de juego aparece una luna y la app se para hasta que un adulto mantiene pulsado el candado 3 segundos.'),
        el('div', { class: 'opciones' },
          [0, 15, 20, 30, 45].map(m => opc(m, rest, m ? `${m} min` : 'Sin aviso', () => { S.ajustes.descanso = m; Descanso.seg = 0; guardar(); Padres.ver(); }))),
        el('h2', {}, 'Voz y sonidos'),
        el('div', { class: 'opciones' },
          opc(true, S.ajustes.voz, '🗣️ Voz activada', () => { S.ajustes.voz = !S.ajustes.voz; guardar(); Padres.ver(); }),
          opc(true, S.ajustes.sonido, '🎵 Sonidos activados', () => { S.ajustes.sonido = !S.ajustes.sonido; guardar(); Padres.ver(); }),
          el('button', { onclick: () => Voz.di('Hola Thiago, hola Irina. ¡Vamos a jugar!') }, '▶️ Probar voz')),
        el('p', { style: { opacity: .75 } }, Voz.voz ? `Voz en uso: ${Voz.voz.name} (${Voz.voz.lang})` :
          'No se ha encontrado una voz en español. En Android: Ajustes › Sistema › Idioma › Salida de texto a voz › Servicios de voz de Google › instala Español (España).'),
        el('h2', {}, 'Niveles (se ajustan solos)'),
        el('p', {}, 'Suben tras 3 aciertos seguidos y bajan tras 2 fallos seguidos. No hace falta tocar nada.'),
        el('div', { style: { display: 'flex', gap: '40px', flexWrap: 'wrap' } },
          el('div', {}, el('b', {}, '🦄 Irina'), tabla('irina')), el('div', {}, el('b', {}, '🦖 Thiago'), tabla('thiago'))),
        el('h2', {}, 'Consejos'),
        el('ul', {},
          el('li', {}, 'Jugad con ellos de vez en cuando: preguntadles qué han aprendido y repetidlo fuera de la tablet (contar escalones, buscar colores en la calle…).'),
          el('li', {}, 'Para que la tablet no salga de la app: Ajustes › Seguridad › Fijar aplicación (o «Fijar pantalla»).'),
          el('li', {}, 'Los juegos de «Juntos» funcionan mejor con la tablet en horizontal entre los dos.')),
        el('h2', {}, 'Progreso'),
        el('div', { class: 'opciones' }, reset),
        el('p', { style: { opacity: .6, marginTop: '30px' } }, 'La Aventura de Thiago e Irina · v1 · Funciona sin internet una vez instalada.')));
    Voz.calla();
  },
};

/* arranque */
Voz.init();
Descanso.init();
Inicio.ver();
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
