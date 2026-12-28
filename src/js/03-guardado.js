// Guardado: progreso permanente, código de respaldo y partida en curso.
/* ───────── guardado ───────── */
let guardaOk = true,
  partidaOk = true; // si la última escritura de la noche salió bien
const BASE = () => ({
  bes: {},
  prog: {},
  ruta: {},
  rutaSel: 'central',
  mapa: 'monte',
  mon: 0,
  gan: 0, // monedas ganadas en total, aunque se gasten
  top: null, // identidad en el top de jugadores (11c-top.js)
  pers: ['jacinta'],
  p: 'jacinta',
  mej: {},
  lg: {}, // logros ganados (11f-logros.js)
  lc: {}, // lo que hace falta anotar para algunos logros
  dsf: {}, // desafío del día (11e-desafio.js)
  enc: {}, // encargos del día (11h-encargos.js)
  pd: '', // personaje elegido mientras se juega el desafío con otro
  vj: 3, // reglas con que se compraron las mejoras (ver ajustaMejoras en 11d-tienda.js)
  her: {}, // herrería: nivel de cada arma
  prov: {}, // provista para la próxima noche
  pago: {}, // lo que se pagó por cada provista, para devolver eso mismo
  noche: 0,
  max: 0,
  best: 0,
  part: 0,
  intro: 0, // 1 si ya hizo o salteó la introducción
  vict: 0,
  kills: 0,
  son: 1,
  mus: 1,
  vib: 1,
  txt: 0, // tamaño de texto: 0 normal, 1 grande, 2 muy grande
  des: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0,
  tem: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1
});
let D = BASE();
try {
  const s = localStorage.getItem('hasta_el_alba');
  if (s) {
    const o = JSON.parse(s);
    D = Object.assign(D, o);
    D.vj = o.vj || 1;
    // progreso anterior al top: se cuentan las monedas que tenía
    if (!('gan' in o)) D.gan = D.mon;
  }
  localStorage.setItem('hea_t', '1');
} catch (e) {
  guardaOk = false;
}
if (location.protocol === 'content:') guardaOk = false;
function guardar() {
  try {
    localStorage.setItem('hasta_el_alba', JSON.stringify(D));
  } catch (e) {
    guardaOk = false;
  }
}
const codigo = () => 'ALBA-' + btoa(JSON.stringify(D));
function cargarCodigo(s) {
  const o = JSON.parse(
    atob(
      s
        .trim()
        .replace(/^ALBA-/, '')
        .replace(/\s/g, '')
    )
  );
  if (typeof o.mon !== 'number' || !Array.isArray(o.pers)) throw 0;
  const b = BASE();
  for (const k in b) if (k in o && typeof o[k] === typeof b[k]) b[k] = o[k];
  b.pers = b.pers.filter(p => PERS[p]);
  if (!b.pers.includes('jacinta')) b.pers.push('jacinta');
  // pd: el elegido mientras se juega el desafío con otro personaje
  if (!PERS[b.pd]) b.pd = '';
  if (b.pd && !b.pers.includes(b.pd)) b.pd = 'jacinta';
  if (!b.pd && !b.pers.includes(b.p)) b.p = 'jacinta';
  for (const k of ['lg', 'lc', 'dsf']) if (!b[k] || Array.isArray(b[k])) b[k] = {};
  if (![b.enc, b.enc && b.enc.v, b.enc && b.enc.c].every(x => x && typeof x === 'object' && !Array.isArray(x)) || !/^\d{4}-\d\d-\d\d$/.test(b.enc.d)) b.enc = {};
  b.txt = clamp(b.txt | 0, 0, 2);
  b.max = clamp(b.max | 0, 0, 4);
  if (!MAPAS[b.mapa]) b.mapa = 'monte';
  b.noche = clamp(b.noche | 0, 0, b.max);
  if (!('gan' in o)) b.gan = b.mon;
  const t = b.top;
  if (!t || ![t.i, t.c, t.a].every(x => typeof x === 'string') || !/^[\w%.~-]*$/.test(t.a)) b.top = D.top;
  b.vj = o.vj || 1;
  ajustaMejoras(b);
  limpiaTienda(b);
  D = b;
  guardar();
}

/* partida en curso: se guarda sola y se puede retomar */
const CAMPOS = [
  't',
  'n',
  'w',
  'ps',
  'lv',
  'xp',
  'kills',
  'mon',
  'ij',
  'ev',
  'el',
  'cam',
  'rev',
  'gano',
  'ta',
  'pj',
  'pe',
  'cob',
  'ck',
  'cp',
  'bo',
  'rv',
  'ruta',
  'mh',
  'al',
  'po',
  'tab',
  'paz',
  'man',
  'gas',
  'gst',
  'ros',
  'mg',
  'pet',
  'xv',
  'bu',
  'ult',
  'cofre',
  'dsf',
  'ra',
  'rj',
  'kai',
  'cd',
  'can',
  'spawn',
  'manS',
  'gcd',
  'cola',
  'abrio',
  'x' // lo propio de lugares y jefes (08b)
];
/* Foto de la escena: criaturas, jefe, semillas, objetos, balas y zonas, para seguir donde se dejó.
   Solo datos simples: lo que apunta a otra criatura se guarda por su lugar en la lista.
   Los tiros del jugador no se guardan: duran un instante. */
const NEUTRO = { kx: 0, ky: 0, fl: 0, es: 0, lc: 0, sl: 0, slk: 1, k: 1, f: 0, cd: 0 },
  NOVA = ['nm', 'tn', 'd2', 'fl', 'cab', 'lz'],
  corto = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
function plano(e) {
  const o = {};
  for (const k in e) {
    const v = e[k];
    if (v == null || NOVA.includes(k) || v === NEUTRO[k]) continue;
    if (k === 'tr') o.tr = v.map(q => q.map(Math.round));
    else if (typeof v !== 'object') o[k] = corto(v);
    else if (k === 'em') o.em = { ...v };
  }
  return o;
}
function fotoEscena() {
  const en = G.en.filter(e => !e.dead),
    lugar = new Map(en.map((e, i) => [e, i]));
  return {
    p: { x: corto(G.p.x), y: corto(G.p.y), fx: G.p.fx, dx: G.p.dx, dy: G.p.dy, inv: corto(Math.max(0, G.p.inv)), des: corto(G.p.des || 0) },
    en: en.map(e => (e.cab ? { ...plano(e), c: lugar.get(e.cab) } : plano(e))),
    j: G.jefe ? lugar.get(G.jefe) : -1,
    ge: G.ge.filter(g => !g.v0).map(plano),
    ob: G.ob.filter(o => !o.z).map(plano),
    fu: G.fu.map(plano),
    hz: G.hz.map(plano),
    eb: G.eb.map(b => (b.lz ? { ...plano(b), c: lugar.get(b.lz) } : plano(b))),
    vis: G.vis ? { ...G.vis } : null
  };
}
function ponEscena(o) {
  const esta = q => q && Number.isFinite(q.x) && Number.isFinite(q.y),
    lista = l => (Array.isArray(l) ? l.filter(esta).map(q => ({ ...q })) : []);
  if (!esta(o.p)) return;
  Object.assign(G.p, o.p);
  const en = (Array.isArray(o.en) ? o.en : []).map(e => (esta(e) && EN[e.t] ? { ...NEUTRO, ...e, nm: EN[e.t].jefe } : null));
  for (const e of en)
    if (e && e.c != null) {
      e.cab = en[e.c];
      delete e.c;
      if (!e.cab) e.dead = 1; // un tramo de víbora sin cabeza no se queda
    }
  G.jefe = en[o.j] || null;
  G.en = en.filter(e => e && !e.dead);
  for (const e of G.en) if (EN[e.t].segs && !e.tr) e.tr = [];
  G.ge = lista(o.ge);
  G.ob = lista(o.ob).filter(q => IS[q.t]);
  G.fu = lista(o.fu);
  G.hz = lista(o.hz);
  G.eb = lista(o.eb).filter(b => b.c == null || en[b.c]);
  for (const b of G.eb)
    if (b.c != null) {
      b.lz = en[b.c];
      delete b.c;
    }
  G.vis = esta(o.vis) && SP[o.vis.t] ? o.vis : null;
}
// devuelve true solo si la noche quedó escrita; si falla, la guardada anterior no se toca
function guardaPartida() {
  if (!G || G.demo || G.intro || G.fin > 0 || !['juego', 'pausa', 'nivel', 'cofre'].includes(modo)) return false;
  const o = { q: D.p, m: G.m.id, hp: G.p.hp, esc: fotoEscena() };
  for (const k of CAMPOS) if (G[k] !== undefined) o[k] = G[k];
  if (modo === 'nivel') {
    // vuelve a la misma elección, con las mismas cartas
    o.lv--;
    o.xp += Math.round(1 + o.lv * 3.2 + Math.pow(o.lv, 1.8) * 0.9);
    o.ops = G.ops;
  }
  try {
    localStorage.setItem('hasta_el_alba_partida', JSON.stringify(o));
    partidaOk = true;
  } catch (e) {
    // se avisa una vez, no cada 4 segundos
    if (partidaOk) aviso('No se pudo guardar la noche');
    partidaOk = false;
  }
  guardar();
  return partidaOk;
}
const dondeGuardada = o => (o.dsf ? 'Desafío del día' : o.ruta && DEPTOS[o.ruta] ? DEPTOS[o.ruta].n : (MAPAS[o.m] || MAPAS.monte).n);
function borraPartida() {
  try {
    localStorage.removeItem('hasta_el_alba_partida');
  } catch (e) {}
}
function leePartida() {
  try {
    const o = JSON.parse(localStorage.getItem('hasta_el_alba_partida'));
    return o && PERS[o.q] && o.w ? o : null;
  } catch (e) {
    return null;
  }
}
/* arma en G la partida guardada, sin empezar a jugarla */
function carga(o) {
  restauraPers();
  desAct = o.dsf ? reto(o.dsf) : null;
  if (desAct) D.pd = D.p;
  D.p = o.q;
  if (MAPAS[o.m] && !desAct) D.mapa = o.m;
  rutaAct = o.ruta && DEPTOS[o.ruta] ? o.ruta : null;
  nueva();
  for (const k of CAMPOS) if (o[k] !== undefined) G[k] = o[k];
  G.x = Object.assign(nuevoX(), o.x); // las noches guardadas antes no lo traen
  calc();
  G.p.hp = clamp(o.hp, 1, G.S.vida);
  if (o.esc) ponEscena(o.esc);
  else G.can = G.t + 6; // guardada antes de la versión 49: sin escena
  if (Array.isArray(o.ops) && o.ops.length && o.ops.every(q => q && (q.x || (q.a ? ARMAS[q.k] : PASIVOS[q.k])))) G.opsG = o.ops;
}
function retomar() {
  const o = leePartida();
  if (!o) return menu();
  guarda();
  carga(o);
  G.p.inv = Math.max(G.p.inv, o.esc ? 2 : 3);
  fijaZoom(1);
  diceIntro('');
  modo = 'juego';
  ui.replaceChildren();
  $('#hud').hidden = false;
  pintaItems();
  HU = {};
  ac2 = 0;
  aviso('Seguís donde estabas');
}
/* cierra la guardada como si se abandonara: se cobra lo juntado. Lo elegido en el menú no cambia. */
function cierraGuardada() {
  const o = leePartida();
  if (!o) return;
  restauraPers();
  const p = D.p,
    m = D.mapa;
  carga(o);
  cuentas();
  restauraPers();
  D.p = p;
  D.mapa = m;
  rutaAct = desAct = null;
  guardar();
}
/* antes de empezar otra noche: si hay una guardada, se pregunta */
function alEmpezar(f) {
  const o = leePartida();
  if (!o) return f();
  pant([
    h('h2', {}, 'Tenés una noche guardada'),
    h('p', {}, `${dondeGuardada(o)} con ${PERS[o.q].n}: ${fmt(o.t)}, nivel ${o.lv}.`),
    h('p', { cl: 'nota' }, 'Si empezás otra, esa se termina y cobrás las monedas que juntaste.'),
    bt('Continuar la guardada', retomar, 'pr'),
    bt('Terminarla y empezar otra', () => {
      cierraGuardada();
      f();
    }),
    bt('Volver al menú', menu)
  ]);
}
