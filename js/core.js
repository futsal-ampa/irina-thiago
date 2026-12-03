/* Núcleo: guardado, voz, sonidos, utilidades, premios y descanso */
'use strict';

const NINOS = {
  irina:  { nombre: 'Irina',  emo: '🦄', clase: 'bg-irina',  color: '#c026d3' },
  thiago: { nombre: 'Thiago', emo: '🦖', clase: 'bg-thiago', color: '#2563eb' },
};

/* ---------- guardado ---------- */
const CLAVE = 'aventura-ti-v1';
const BASE = () => ({
  ajustes: { voz: true, sonido: true, descanso: 20 },
  irina:  { estrellas: 0, niveles: {}, pegatinas: 0 },
  thiago: { estrellas: 0, niveles: {}, pegatinas: 0 },
  equipo: { planetas: 0, partidas: 0 },
});
const S = (() => {
  let d;
  try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { d = null; }
  const b = BASE();
  if (!d) return b;
  return { ...b, ...d, ajustes: { ...b.ajustes, ...d.ajustes } };
})();
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} }

/* ---------- utilidades ---------- */
/* replaceChildren ignorando huecos (null/false) */
const _rc = Element.prototype.replaceChildren;
Element.prototype.replaceChildren = function (...k) { return _rc.apply(this, k.flat().filter(x => x != null && x !== false)); };
const $ = (s, r = document) => r.querySelector(s);
function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const h of hijos.flat()) if (h != null && h !== false) e.append(h.nodeType ? h : document.createTextNode(h));
  return e;
}
const azar = (a) => a[Math.floor(Math.random() * a.length)];
const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function mezcla(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function elige(a, n, obligado) {
  const resto = mezcla(a.filter(x => x !== obligado)).slice(0, obligado ? n - 1 : n);
  return mezcla(obligado ? [obligado, ...resto] : resto);
}
const espera = (ms) => new Promise(r => setTimeout(r, ms));
/* toque inmediato (pointerdown) para que respondan los dedos pequeños */
function toca(e, fn) {
  e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); fn(ev); });
  return e;
}

/* ---------- voz ---------- */
const Voz = {
  voz: null,
  init() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      this.voz = vs.find(v => /es[-_]ES/i.test(v.lang) && /female|mujer|monica|helena|google/i.test(v.name))
        || vs.find(v => /es[-_]ES/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
    };
    pick();
    speechSynthesis.onvoiceschanged = pick;
  },
  ultimo: '',
  di(texto, { cola = false, repetible = true } = {}) {
    if (repetible) this.ultimo = texto;
    if (!S.ajustes.voz || !('speechSynthesis' in window)) return;
    if (!cola) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'es-ES'; if (this.voz) u.voice = this.voz;
    u.rate = 0.92; u.pitch = 1.15;
    speechSynthesis.speak(u);
  },
  repite() { if (this.ultimo) this.di(this.ultimo); },
  calla() { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
};

/* ---------- sonidos sintetizados (sin archivos) ---------- */
const Son = {
  ctx: null,
  get c() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  nota(f, t0, dur, tipo = 'sine', vol = 0.18) {
    const c = this.c; if (!c || !S.ajustes.sonido) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, c.currentTime + t0);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  },
  bien() { [660, 880, 1320].forEach((f, i) => this.nota(f, i * 0.08, 0.25, 'triangle')); },
  casi() { this.nota(300, 0, 0.18, 'sine', 0.12); this.nota(240, 0.14, 0.22, 'sine', 0.12); },
  pop() { const c = this.c; if (!c || !S.ajustes.sonido) return; this.nota(entre(500, 900), 0, 0.09, 'square', 0.08); },
  toque() { this.nota(520, 0, 0.07, 'triangle', 0.1); },
  fanfarria() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.nota(f, i * 0.13, 0.3, 'triangle', 0.2)); },
  tren() { for (let i = 0; i < 6; i++) { this.nota(180, i * 0.22, 0.12, 'sawtooth', 0.05); } this.nota(880, 0, 0.5, 'square', 0.06); this.nota(740, 0.05, 0.5, 'square', 0.06); },
  cohete() { const c = this.c; if (!c || !S.ajustes.sonido) return; const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(120, c.currentTime); o.frequency.exponentialRampToValueAtTime(900, c.currentTime + 1.6); g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.8); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 1.9); },
  nota_musical(i) { const esc = [262, 294, 330, 392, 440, 523, 587, 659]; this.nota(esc[i % esc.length], 0, 0.35, 'triangle', 0.15); },
};

/* ---------- frases de ánimo ---------- */
const BIEN = ['¡Muy bien!', '¡Genial!', '¡Bravo!', '¡Fantástico!', '¡Lo has conseguido!', '¡Eres un crack!', '¡Estupendo!', '¡Así se hace!'];
const CASI = ['¡Casi! Prueba otra vez', 'Uy, ese no. ¡Inténtalo de nuevo!', '¡Casi casi! Vuelve a probar'];

/* ---------- niveles adaptativos ---------- */
class Nivel {
  constructor(nino, juego, max) {
    this.nino = nino; this.juego = juego; this.max = max;
    this.racha = 0; this.fallos = 0;
  }
  get n() { return Math.min(this.max, S[this.nino].niveles[this.juego] || 0); }
  set n(v) { S[this.nino].niveles[this.juego] = Math.max(0, Math.min(this.max, v)); guardar(); }
  acierto() { this.fallos = 0; if (++this.racha >= 3) { this.racha = 0; if (this.n < this.max) { this.n = this.n + 1; return 'sube'; } } return null; }
  fallo() { this.racha = 0; if (++this.fallos >= 2) { this.fallos = 0; if (this.n > 0) { this.n = this.n - 1; return 'baja'; } } return null; }
}

/* ---------- pantalla y barra superior ---------- */
function pantalla(clase, ...contenido) {
  const app = $('#app');
  Voz.calla();
  Juego.limpia();
  app.className = clase;
  app.replaceChildren(...contenido);
  return app;
}
function barra({ volver, nino, progreso, extra } = {}) {
  const b = el('div', { class: 'top' });
  if (volver) b.append(toca(el('button', { class: 'btn-round', 'aria-label': 'Volver' }, '⬅️'), () => { Son.toque(); volver(); }));
  b.append(toca(el('button', { class: 'btn-round', 'aria-label': 'Repetir' }, '🔊'), () => Voz.repite()));
  if (progreso) b.append(progreso.el);
  b.append(el('div', { class: 'spacer' }));
  if (extra) b.append(extra);
  if (nino) b.append(el('div', { class: 'estrellas', id: 'cont-estrellas' }, '⭐ ', el('span', {}, String(S[nino].estrellas))));
  return b;
}
class Progreso {
  constructor(total = 5) { this.total = total; this.v = 0; this.el = el('div', { class: 'progreso' }); this.pinta(); }
  pinta() { this.el.replaceChildren(...Array.from({ length: this.total }, (_, i) => el('i', { class: i < this.v ? 'on' : '' }))); }
  suma() { this.v++; this.pinta(); return this.v >= this.total; }
  reinicia() { this.v = 0; this.pinta(); }
}

/* temporizadores del juego activo: se limpian al cambiar de pantalla */
const Juego = {
  timers: new Set(),
  t(fn, ms) { const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms); this.timers.add(id); return id; },
  i(fn, ms) { const id = setInterval(fn, ms); this.timers.add(id); return id; },
  limpia() { for (const id of this.timers) { clearTimeout(id); clearInterval(id); } this.timers.clear(); },
};

/* ---------- feedback ---------- */
function bien(nodo, frase) {
  Son.bien();
  if (nodo) { nodo.classList.remove('bien'); void nodo.offsetWidth; nodo.classList.add('bien'); }
  Voz.di(frase || azar(BIEN), { repetible: false });
}
function casi(nodo, frase) {
  Son.casi();
  if (nodo) { nodo.classList.remove('mal'); void nodo.offsetWidth; nodo.classList.add('mal'); }
  Voz.di(frase || azar(CASI), { repetible: false });
}
function confeti(n = 40) {
  const emos = ['🎉', '⭐', '✨', '🎊', '💫', '🌟'];
  for (let i = 0; i < n; i++) {
    const c = el('div', { class: 'confeti', style: { left: Math.random() * 100 + 'vw', animationDuration: (1.8 + Math.random() * 2) + 's', animationDelay: Math.random() * .6 + 's' } }, azar(emos));
    document.body.append(c);
    setTimeout(() => c.remove(), 4800);
  }
}

/* ---------- estrellas y pegatinas ---------- */
const CADA = 5; // una pegatina cada 5 estrellas
function ganaEstrella(nino) {
  S[nino].estrellas++;
  const nueva = S[nino].estrellas % CADA === 0 && S[nino].pegatinas < ALBUM[nino].length;
  if (nueva) S[nino].pegatinas++;
  guardar();
  const c = $('#cont-estrellas span'); if (c) c.textContent = S[nino].estrellas;
  return nueva ? ALBUM[nino][S[nino].pegatinas - 1] : null;
}
/* Muestra la celebración; devuelve promesa cuando el niño toca para seguir */
function celebra({ nino, texto, figura }) {
  return new Promise((ok) => {
    const ov = $('#overlay');
    Son.fanfarria(); confeti();
    let pegatina = null;
    if (nino) pegatina = ganaEstrella(nino);
    const fig = pegatina ? figuraCromo(nino, pegatina) : (figura || '⭐');
    const frase = pegatina
      ? `${texto || '¡Muy bien!'} ¡Has ganado un cromo nuevo para tu álbum! Es ${pegatina.n}.`
      : (texto || '¡Has ganado una estrella!');
    ov.replaceChildren(
      el('div', { class: 'premio' },
        el('div', { class: 'grande' }, fig),
        el('div', {}, pegatina ? '¡Cromo nuevo!' : '¡Muy bien!'),
        pegatina ? el('div', { style: { fontSize: 'calc(var(--u)*4)', color: '#fde68a' } }, pegatina.n) : null),
      el('div', { class: 'btn-listo', style: { marginTop: '2vh' } }, '▶️ Seguir'));
    ov.hidden = false;
    Voz.di(frase, { repetible: false });
    let listo = false;
    setTimeout(() => { listo = true; }, 900);
    ov.onpointerdown = () => { if (!listo) return; ov.hidden = true; ov.onpointerdown = null; Son.toque(); ok(); };
  });
}

/* ---------- álbumes (personajes originales) ---------- */
const ALBUM = {
  irina: [
    { e: '🦄', n: 'Unicornio Arcoíris', bg: '#fbcfe8' }, { e: '🧚', n: 'Hada Campanita de Luz', bg: '#e9d5ff' },
    { e: '🐰', n: 'Conejita Estrella', bg: '#fce7f3' }, { e: '🦋', n: 'Mariposa Brillante', bg: '#cffafe' },
    { e: '🐱', n: 'Gatita Maga', bg: '#fef3c7' }, { e: '🦉', n: 'Búho Sabio', bg: '#ede9fe' },
    { e: '🐢', n: 'Tortuga Tranquila', bg: '#dcfce7' }, { e: '🦊', n: 'Zorrita Chispa', bg: '#ffedd5' },
    { e: '🐬', n: 'Delfín Burbujas', bg: '#dbeafe' }, { e: '🦩', n: 'Flamenca Bailarina', bg: '#fce7f3' },
    { e: '🐼', n: 'Panda Dormilón', bg: '#f3f4f6' }, { e: '🐞', n: 'Mariquita Lunares', bg: '#fee2e2' },
    { e: '🐧', n: 'Pingüino Patinador', bg: '#e0f2fe' }, { e: '🦔', n: 'Erizo Suavecito', bg: '#fef3c7' },
    { e: '🐸', n: 'Rana Saltarina', bg: '#d9f99d' }, { e: '🐝', n: 'Abejita Miel', bg: '#fef08a' },
    { e: '🐳', n: 'Ballena Cantarina', bg: '#bae6fd' }, { e: '🐥', n: 'Pollito Pío', bg: '#fef9c3' },
    { e: '🐙', n: 'Pulpo Abrazos', bg: '#f5d0fe' }, { e: '🐉', n: 'Dragona Amiga', bg: '#bbf7d0' },
  ],
  thiago: [
    { n: 'Capitán Rayo', c: '#facc15', p: '⚡' }, { n: 'Volcanix', c: '#ef4444', p: '🌋' },
    { n: 'Copo Helado', c: '#67e8f9', p: '❄️' }, { n: 'Tornadín', c: '#a3a3a3', p: '🌪️' },
    { n: 'Cometa Veloz', c: '#f97316', p: '☄️' }, { n: 'Ola Gigante', c: '#3b82f6', p: '🌊' },
    { n: 'Roca Fuerte', c: '#92400e', p: '🪨' }, { n: 'Estrellón', c: '#eab308', p: '🌟' },
    { n: 'Imán Max', c: '#dc2626', p: '🧲' }, { n: 'Turbo Tren', c: '#16a34a', p: '🚂' },
    { n: 'Dino Escudo', c: '#65a30d', p: '🦖' }, { n: 'Luna Ninja', c: '#6366f1', p: '🌙' },
    { n: 'Sol Ardiente', c: '#fb923c', p: '☀️' }, { n: 'Trueno Bum', c: '#7c3aed', p: '🌩️' },
    { n: 'Hoja Veloz', c: '#22c55e', p: '🍃' }, { n: 'Cristalín', c: '#e879f9', p: '💎' },
    { n: 'Rueda Loca', c: '#0ea5e9', p: '🛞' }, { n: 'Burbujón', c: '#06b6d4', p: '🫧' },
    { n: 'Chispa Robot', c: '#64748b', p: '🤖' }, { n: 'Galaxio', c: '#1e1b4b', p: '🪐' },
  ],
};
/* superhéroe original dibujado en SVG */
function heroeSVG(h, idx) {
  const capa = ['#1d4ed8', '#be123c', '#7c3aed', '#047857', '#c2410c'][idx % 5];
  return `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg">
    <path d="M28 52 Q50 40 72 52 L84 104 Q50 96 16 104 Z" fill="${capa}"/>
    <ellipse cx="50" cy="74" rx="22" ry="26" fill="${h.c}" stroke="#111" stroke-width="3"/>
    <circle cx="50" cy="36" r="24" fill="${h.c}" stroke="#111" stroke-width="3"/>
    <path d="M27 32 Q50 22 73 32 L73 42 Q50 34 27 42 Z" fill="#111"/>
    <circle cx="41" cy="37" r="5" fill="#fff"/><circle cx="59" cy="37" r="5" fill="#fff"/>
    <circle cx="42" cy="38" r="2.4" fill="#111"/><circle cx="60" cy="38" r="2.4" fill="#111"/>
    <path d="M42 49 Q50 55 58 49" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="74" r="12" fill="#fff" stroke="#111" stroke-width="2"/>
    <text x="50" y="80" font-size="15" text-anchor="middle">${h.p}</text>
    <ellipse cx="38" cy="100" rx="8" ry="5" fill="#111"/><ellipse cx="62" cy="100" rx="8" ry="5" fill="#111"/>
  </svg>`;
}
function figuraCromo(nino, item) {
  if (nino === 'thiago') return el('div', { class: 'fig', html: heroeSVG(item, ALBUM.thiago.indexOf(item)) });
  return el('div', { class: 'fig', style: { background: item.bg, borderRadius: '50%' } }, item.e);
}

/* ---------- descanso (tiempo de pantalla) ---------- */
const Descanso = {
  seg: 0, activo: false,
  init() {
    setInterval(() => {
      if (document.hidden || this.activo || !S.ajustes.descanso) return;
      this.seg++;
      if (this.seg >= S.ajustes.descanso * 60) this.muestra();
    }, 1000);
  },
  muestra() {
    this.activo = true;
    Voz.di('¡Hora de descansar los ojitos! Vamos a jugar a otra cosa. Pídele a papá o a mamá que abra el candado.', { repetible: false });
    const ov = $('#overlay');
    const candado = botonCandado(() => { this.activo = false; this.seg = 0; ov.hidden = true; });
    ov.replaceChildren(
      el('div', { style: { fontSize: 'calc(var(--u)*30)' }, class: 'flota' }, '🌙'),
      el('div', { style: { fontSize: 'calc(var(--u)*6)' } }, '¡A descansar!'),
      el('div', { style: { fontSize: 'calc(var(--u)*3.5)', opacity: .8 } }, 'Para seguir, un adulto mantiene pulsado el candado 3 segundos'),
      candado);
    ov.onpointerdown = null;
    ov.hidden = false;
  },
};
/* candado: mantener pulsado 3 s */
function botonCandado(alAbrir) {
  const b = el('button', { class: 'btn-round anillo', 'aria-label': 'Zona de padres' }, '🔒',
    el('span', { html: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>' }));
  let t = null;
  const fin = () => { clearTimeout(t); b.classList.remove('cargando'); };
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('cargando'); t = setTimeout(() => { fin(); Son.toque(); alAbrir(); }, 3000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, fin));
  b.addEventListener('contextmenu', e => e.preventDefault());
  return b;
}
