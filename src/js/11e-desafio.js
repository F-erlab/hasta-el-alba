// Desafío del día: la misma noche para todos, sin mejoras ni herrería, con su propio top.
/* ───────── desafío del día ─────────
   El día va por la hora de Paraguay (UTC-3). De la fecha salen el lugar, el personaje
   y las variantes, así que todos los teléfonos arman el mismo desafío sin preguntar a nadie.
   D.dsf = { d: día del mejor, b: mejor tiempo, k: bajas de ese, u: último día premiado,
             r: racha de días seguidos, rm: racha más larga, s: lo último que se mandó al top } */
const DES_DIF = 1, // dificultad, como la noche 2
  DES_PREMIO = 60, // monedas del día
  DES_MIN = 60, // segundos que hay que aguantar para cobrar y sumar racha
  // cada 3 días seguidos, un premio de racha que crece: 100, 150, 200, 250 y después 300 siempre
  bonoRacha = r => (r > 0 && r % 3 === 0 ? Math.min(50 + (50 * r) / 3, 300) : 0),
  proxBono = r => (Math.floor(r / 3) + 1) * 3; // el próximo día de racha con premio
let desAct = null; // desafío de la partida actual (null: no es desafío)
const DIA = 864e5;
let desfase = 0; // diferencia entre la hora de la página publicada y la del teléfono
const hoyPY = () => new Date(Date.now() + desfase - 3 * 36e5).toISOString().slice(0, 10);
const otroDia = (dia, n) => new Date(Date.parse(dia) + n * DIA).toISOString().slice(0, 10);
/* Con internet, la hora sale de la respuesta de la propia página: cambiar el reloj del teléfono no
   adelanta el desafío. Sin internet vale el reloj, y un día ya cobrado o anterior no paga de nuevo. */
async function verHora() {
  if (!/^http/.test(location.protocol) || navigator.onLine === false) return;
  try {
    const antes = hoyPY(),
      r = await fetch('manifest.webmanifest?h=' + Date.now(), { method: 'HEAD', cache: 'no-store' }),
      d = Date.parse(r.headers.get('date'));
    if (!r.ok || !(d > 0)) return;
    const x = d - Date.now();
    desfase = Math.abs(x) < 12e4 ? 0 : x;
    corrigeDias();
    if (hoyPY() !== antes && modo === 'menu' && $('#menu') && !$('.hoja-fondo')) menu();
  } catch (e) {}
}
// días cobrados "en el futuro": la racha vuelve a empezar y hoy cuenta como cobrado
function corrigeDias() {
  const s = D.dsf,
    hoy = hoyPY();
  if (s.d > hoy) Object.assign(s, { d: hoy, b: 0, k: 0 });
  if (!(s.u > hoy)) return;
  s.u = hoy;
  s.r = 0;
  guardar();
}
function semilla(s) {
  let a = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 3432918353);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const baraja = (l, r) => {
  const b = [...l];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (r() * (i + 1)) | 0;
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
/* los lugares van en tandas de nueve días: pasan todos, sin repetir dos días seguidos */
function lugarDia(dia) {
  const n = Math.round(Date.parse(dia) / DIA),
    c = Math.floor(n / ORDEN.length),
    tanda = c => baraja(ORDEN, semilla('lugares' + c)),
    l = tanda(c);
  if (l[0] === tanda(c - 1)[ORDEN.length - 1]) [l[0], l[1]] = [l[1], l[0]];
  return l[n - c * ORDEN.length];
}
function reto(dia) {
  const r = semilla('alba' + dia),
    toma = l => l[(r() * l.length) | 0],
    vs = Object.keys(VARS),
    vr = [toma(vs)];
  if (r() < 0.4) vr.push(toma(vs.filter(v => v !== vr[0])));
  return { dia, m: lugarDia(dia), p: toma(Object.keys(PERS)), vr, dif: DES_DIF };
}
function varDes(o) {
  const v = { ...VR0 };
  for (const x of o.vr) for (const k in VARS[x]) if (k in v) v[k] *= VARS[x][k];
  return v;
}
const dsf = () => D.dsf;
const mejorHoy = () => (dsf().d === hoyPY() ? dsf().b | 0 : 0);
const jugoHoy = () => dsf().u === hoyPY();
// la racha que sigue viva: si el último día jugado no es hoy ni ayer, ya se cortó
const rachaHoy = () => (dsf().u === hoyPY() || dsf().u === otroDia(hoyPY(), -1) ? dsf().r | 0 : 0);
/* la racha arriba en el menú: la llama se apaga si hoy todavía no se jugó */
const chipRacha = () => {
  const r = rachaHoy(),
    hoy = jugoHoy();
  return h(
    'button',
    { cl: 'racha' + (hoy ? '' : ' fria'), on: desafio, 'aria-label': `Racha del desafío: ${r} días` + (hoy ? '' : ', hoy sin jugar') },
    dibujo('fuego', 22),
    String(r)
  );
};
// el personaje del desafío se presta: el elegido vuelve al salir
function restauraPers() {
  if (D.pd && PERS[D.pd]) D.p = D.pd;
  D.pd = '';
}
const irDesafio = () => alEmpezar(saleDesafio);
function saleDesafio() {
  const o = reto(hoyPY());
  restauraPers();
  D.pd = D.p;
  D.p = o.p;
  desAct = o;
  rutaAct = null;
  guardar();
  empezar();
}
/* al terminar la partida: anota el mejor del día y da el premio la primera vez */
function cuentaDesafio() {
  const s = dsf(),
    dia = G.dsf,
    t = G.t | 0;
  if (!s.d || dia > s.d) Object.assign(s, { d: dia, b: 0, k: 0 });
  G.dsRec = t > (G.dsB0 | 0) && G.dsB0 > 0; // G.dsB0: el mejor del día cuando empezó esta partida
  if (dia === s.d && t > s.b) Object.assign(s, { b: t, k: G.kills });
  G.dsCorto = t < DES_MIN && !(s.u >= dia);
  if (t >= DES_MIN && !(s.u >= dia)) {
    s.r = s.u === otroDia(dia, -1) ? (s.r | 0) + 1 : 1;
    s.rm = Math.max(s.rm | 0, s.r);
    s.u = dia;
    const b = bonoRacha(s.r),
      m = DES_PREMIO + b;
    D.mon += m;
    D.gan += m;
    G.dsPremio = DES_PREMIO;
    G.dsBono = b;
  }
}
const textoVars = o => o.vr.map(v => VARS[v].n).join(' y ');
/* lo que se ve al final de una partida del desafío */
function bloqueDes() {
  const s = dsf();
  return h(
    'div',
    { cl: 'premio' },
    h(
      'p',
      { cl: 'mon' },
      G.dsRec ? `¡Nuevo récord del día! ${fmt(s.b)}` : `Tu mejor de hoy: ${fmt(s.d === G.dsf ? s.b : G.t)}`
    ),
    G.dsPremio
      ? h('p', { cl: 'mon' }, `Premio del día: +${G.dsPremio} monedas`)
      : null,
    G.dsBono ? h('p', { cl: 'mon' }, `¡Racha de ${s.r} días! +${G.dsBono} monedas`) : null,
    G.dsCorto ? h('p', { cl: 'nota' }, 'Aguantá al menos 1 minuto para cobrar el premio del día y sumar racha.') : null,
    G.dsPremio && !G.dsBono
      ? h('p', { cl: 'nota' }, `Racha: ${s.r} ${s.r > 1 ? 'días' : 'día'}. A los ${proxBono(s.r)} días ganás +${bonoRacha(proxBono(s.r))}.`)
      : null,
    miApodo() ? null : h('p', { cl: 'nota' }, 'Elegí un apodo en el Top para aparecer en el top del día.')
  );
}
const botonesDes = () => h('div', { cl: 'dos' }, bt('Top de hoy', () => top10('hoy')), bt('Menú', menu));
/* pantalla del desafío, desde Jugar o el menú */
function desafio() {
  restauraPers();
  const o = reto(hoyPY()),
    p = PERS[o.p],
    m = MAPAS[o.m],
    b = mejorHoy(),
    r = rachaHoy(),
    sigue = jugoHoy() ? r : r + 1, // el día de racha que cuenta hoy
    meta = bonoRacha(sigue) && !jugoHoy() ? sigue : proxBono(sigue);
  pant([
    cab('Desafío del día'),
    h('div', { cl: 'des-cab' }, vistaMapa(o.m), h('div', {}, h('h3', {}, m.n), h('p', {}, 'Con ' + p.n + ', ' + p.o.toLowerCase())), cara(o.p)),
    h(
      'ul',
      { cl: 'des-reglas' },
      o.vr.map(v => h('li', {}, h('b', {}, VARS[v].n + ': '), VARS[v].d)),
      h('li', {}, h('b', {}, 'Todos iguales: '), 'sin mejoras, sin herrería y sin provista. En el almacén pagás solo con lo que juntes esa noche.'),
      h('li', {}, h('b', {}, 'Puntaje: '), 'lo que aguantes. Podés intentar todas las veces que quieras: vale el mejor. Desde 1 minuto cobrás el premio del día y sumás racha.')
    ),
    h(
      'p',
      { cl: 'des-estado' },
      jugoHoy()
        ? `Tu mejor de hoy: ${fmt(b)}`
        : `Premio de hoy, desde 1 minuto: +${DES_PREMIO + bonoRacha(sigue)} monedas` + (bonoRacha(sigue) ? ' con la racha' : '')
    ),
    pistaRacha(r, sigue, meta),
    h('p', { cl: 'nota' }, 'Mañana hay otro. Cambia a la medianoche de Paraguay.'),
    h('div', { cl: 'pie' }, bt('Jugar el desafío', irDesafio, 'pr'), NUBE.url ? bt('Top de hoy', () => top10('hoy')) : null)
  ]);
}
/* la racha en la pantalla del desafío: tres casillas por tanda, la última con su premio */
function pistaRacha(r, sigue, meta) {
  const ini = meta - 3;
  return h(
    'div',
    { cl: 'des-racha' },
    h('p', {}, dibujo('fuego', 20), h('b', {}, `Racha: ${r} ${r === 1 ? 'día' : 'días'}`), h('span', {}, `Día ${meta}: +${bonoRacha(meta)}`)),
    h(
      'div',
      { cl: 'casillas' },
      [1, 2, 3].map(i => h('i', { cl: ini + i <= r ? 'si' : ini + i === sigue && !jugoHoy() ? 'hoy' : '' }, String(ini + i)))
    )
  );
}
/* carta en Jugar */
function cartaDesafio() {
  const o = reto(hoyPY());
  return h(
    'button',
    { cl: 'carta modo', on: desafio },
    vistaMapa(o.m),
    h(
      'div',
      {},
      h('h3', {}, 'Desafío del día'),
      h('p', {}, `${MAPAS[o.m].n} con ${PERS[o.p].n}. ${textoVars(o)}.`),
      h('b', {}, jugoHoy() ? 'Tu mejor de hoy: ' + fmt(mejorHoy()) : 'Todavía no lo jugaste hoy')
    )
  );
}
