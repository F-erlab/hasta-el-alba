// Guardado: progreso permanente, código de respaldo y partida en curso.
/* ───────── guardado ───────── */
let guardaOk = true;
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
  pd: '', // personaje elegido mientras se juega el desafío con otro
  vj: 3, // reglas con que se compraron las mejoras (ver ajustaMejoras en 11d-tienda.js)
  her: {}, // herrería: nivel de cada arma
  prov: {}, // provista para la próxima noche
  pago: {}, // lo que se pagó por cada provista, para devolver eso mismo
  noche: 0,
  max: 0,
  best: 0,
  part: 0,
  vict: 0,
  kills: 0,
  son: 1,
  mus: 1,
  vib: 1,
  des: 0,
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
  'dsf'
];
function guardaPartida() {
  if (!G || G.demo || G.fin > 0 || !['juego', 'pausa', 'nivel', 'cofre'].includes(modo)) return;
  const o = { q: D.p, m: G.m.id, hp: G.p.hp };
  for (const k of CAMPOS) if (G[k] !== undefined) o[k] = G[k];
  if (G.jefe) {
    if (G.gano) o.pj = G.t + 3;
    else o.ij = Math.max(0, G.ij - 1);
  }
  if (modo === 'nivel') {
    o.lv--;
    o.xp += Math.round(1 + o.lv * 3.2 + Math.pow(o.lv, 1.8) * 0.9);
  }
  try {
    localStorage.setItem('hasta_el_alba_partida', JSON.stringify(o));
  } catch (e) {}
  guardar();
}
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
function retomar() {
  const o = leePartida();
  if (!o) return menu();
  guarda();
  restauraPers();
  desAct = o.dsf ? reto(o.dsf) : null;
  if (desAct) D.pd = D.p;
  D.p = o.q;
  if (MAPAS[o.m] && !desAct) D.mapa = o.m;
  rutaAct = o.ruta && DEPTOS[o.ruta] ? o.ruta : null;
  nueva();
  for (const k of CAMPOS) if (o[k] !== undefined) G[k] = o[k];
  calc();
  G.p.hp = clamp(o.hp, 1, G.S.vida);
  G.p.inv = 3;
  G.can = G.t + 6;
  modo = 'juego';
  ui.replaceChildren();
  $('#hud').hidden = false;
  pintaItems();
  HU = {};
  ac2 = 0;
  aviso('Seguís donde estabas');
}
