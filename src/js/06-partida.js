// Partida: estado de la partida, aparición de criaturas y jefes, daño y muertes.
/* ───────── partida ───────── */
const SINFIN = 1 / 3; // pasado el amanecer las monedas rinden la tercera parte
let G,
  modo = 'menu';
const mj = k => (desAct ? 0 : clamp(D.mej[k] | 0, 0, MEJ[k].m)); // en el desafío no cuentan
const mv = k => mj(k) * MEJ[k].v; // lo que suma en total esa mejora
function nueva(demo) {
  const c = PERS[D.p];
  G = {
    demo,
    m: MAPAS[D.mapa] || MAPAS.monte,
    hz: [],
    cola: [],
    lento: 0,
    flash: 0,
    t: 0,
    n: demo ? 0 : D.noche,
    p: { x: 0, y: 0, fx: 1, dx: 1, dy: 0, hp: 100, inv: 0, mov: 0 },
    en: [],
    pr: [],
    eb: [],
    ge: [],
    ob: [],
    fu: [],
    fx: [],
    tx: [],
    ef: [],
    w: {},
    cd: {},
    ps: {},
    lv: 1,
    xp: 0,
    kills: 0,
    mon: 0,
    jefe: null,
    ij: 0,
    ev: 0,
    el: 0,
    can: 8,
    spawn: 0,
    racha: 0,
    rt: 0,
    luca: 0,
    tem: 0,
    cam: 1 + mj('cam'),
    rev: mj('rev'),
    pend: 0,
    alba: 0,
    gano: 0,
    ta: 0, // segundo en que amaneció
    fin: 0,
    // encuentros: visitas del almacén, Pombero ya vino, tabaco, calma, manada, gastado y visitante
    al: 0,
    po: 0,
    tab: 0,
    paz: 0,
    man: 0,
    gas: 0,
    gst: 0, // total gastado en el almacén esta noche
    ros: 0, // 1 si lo que te levanta es un rosario comprado
    mg: 0, // mango guardado y petardos de la provista
    pet: 0,
    vis: null,
    xv: 0, // vida máxima de más por la chipa del almacén
    bu: {}, // refuerzos activos: segundos que quedan
    ult: [], // lo que ofreció la última visita
    S: {}
  };
  // Ruta del alba: el departamento fija el escenario, la dificultad y las variantes.
  G.vr = VR0;
  G.mh = 1;
  if (!demo && rutaAct && DEPTOS[rutaAct]) {
    const d = DEPTOS[rutaAct];
    G.ruta = rutaAct;
    G.n = d.dif;
    G.vr = varRuta(rutaAct);
    G.m = MAPAS[d.m];
  }
  // Desafío del día: lugar, dificultad y variantes del día; el personaje ya lo puso irDesafio.
  if (!demo && desAct) {
    G.dsf = desAct.dia;
    G.dsB0 = mejorHoy();
    G.n = desAct.dif;
    G.vr = varDes(desAct);
    G.m = MAPAS[desAct.m];
  }
  G.w[c.arma] = 1;
  G.cd[c.arma] = 0.3;
  if (D.p === 'tomasa') G.w.luci = 2;
  ponMapa(G.m.id);
  calc();
  G.p.hp = G.S.vida;
}
function calc() {
  // Con el ka'i ladrillo activo, todos los objetos cuentan como si estuvieran al máximo.
  const l = k => (G.kai > 0 ? 5 : G.ps[k] || 0),
    p = D.p,
    o = G.S.vida || 0;
  G.S = {
    vida: 100 + (p === 'blas' ? 40 : 0) + mv('vida') + l('chipa') * 18 + G.xv,
    reg: l('chipa') * 0.3 + (p === 'tomasa' ? 0.5 : 0),
    vel: 128 * (1 + l('alpar') * 0.07 + mv('vel') / 100 + (p === 'ramon' ? 0.12 : p === 'blas' ? -0.08 : 0) + (G.bu.alpar ? 0.15 : 0)),
    dano: 1 + l('cana') * 0.09 + mv('fuer') / 100 + (G.bu.cana ? 0.25 : 0),
    cad: 1 - l('terere') * 0.07 - (G.bu.terere ? 0.2 : 0),
    area: 1 + l('ojo') * 0.08,
    arm: l('poncho') + (G.bu.poncho ? 4 : 0),
    im: 58 * (1 + l('iman') * 0.3),
    cri: 0.05 + l('trebol') * 0.06,
    exp: 1 + mv('exp') / 100 + (p === 'tomasa' ? 0.15 : 0),
    suerte: 1 + l('trebol') * 0.2,
    vp: 1 + l('pluma') * 0.12,
    emp: 1 + l('piola') * 0.15
  };
  G.S.exp *= G.vr.xp;
  if (o && G.S.vida > o) G.p.hp += G.S.vida - o;
  if (G.p.hp > G.S.vida) G.p.hp = G.S.vida;
}
const falta = () => Math.round(1 + G.lv * 3.2 + Math.pow(G.lv, 1.8) * 0.9);
const dur = () => {
  const m = G.t / 60;
  return (1 + m * 0.3 + m * m * 0.07) * (1 + G.n * 0.35);
};

/* rejilla espacial */
const CE = Array.from({ length: 4096 }, () => []),
  usadas = [];
const celda = (x, y) => (Math.floor(x / 64) & 63) | ((Math.floor(y / 64) & 63) << 6);
function rejilla() {
  for (const c of usadas) c.length = 0;
  usadas.length = 0;
  for (const e of G.en) {
    const c = CE[celda(e.x, e.y)];
    if (!c.length) usadas.push(c);
    c.push(e);
  }
}
function cerca(x, y, r) {
  const o = [],
    a = Math.floor((x - r - 34) / 64),
    b = Math.floor((x + r + 34) / 64),
    c = Math.floor((y - r - 34) / 64),
    d = Math.floor((y + r + 34) / 64);
  for (let i = a; i <= b; i++)
    for (let j = c; j <= d; j++)
      for (const e of CE[(i & 63) | ((j & 63) << 6)]) {
        if (e.dead || e.int) continue;
        const q = e.x - x,
          s = e.y - y,
          k = r + e.r;
        if (q * q + s * s < k * k) o.push(e);
      }
  return o;
}
function proximos(n, r) {
  const p = G.p,
    o = [];
  for (const e of G.en) {
    if (e.dead || e.int) continue;
    const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
    if (d < r * r) {
      e.d2 = d + (e.t === 'cantaro' ? 9e4 : 0);
      o.push(e);
    }
  }
  return o.sort((a, b) => a.d2 - b.d2).slice(0, n);
}

function crea(t, x, y, o) {
  const b = EN[t],
    fijo = b.jefe || t === 'cantaro' || t === 'seg' || t === 'segm',
    k = fijo ? 1 : dur() * G.vr.hp;
  const e = Object.assign(
    {
      t,
      x,
      y,
      hp: b.hp * k,
      sp: b.sp * rnd(0.9, 1.1) * (fijo ? 1 : G.vr.sp),
      r: b.r,
      dm: b.dm * (1 + G.n * 0.2) * (1 + G.t / 900),
      xp: b.xp,
      kx: 0,
      ky: 0,
      fl: 0,
      f: R() * 9,
      cd: rnd(1, 3),
      es: 0,
      lc: 0,
      sl: 0,
      slk: 1,
      k: 1,
      nm: b.jefe
    },
    o
  );
  e.mx = e.hp;
  G.en.push(e);
  return e;
}
const borde = () => {
  const a = R() * TAU,
    r = hyp(W, H) / 2 / Z + 45;
  return [G.p.x + Math.cos(a) * r, G.p.y + Math.sin(a) * r];
};
function elite() {
  const L = G.m.el,
    t = pick(G.t < 90 ? L[0] : G.t < 240 ? L[1] : L[2]),
    [x, y] = borde(),
    b = EN[t];
  crea(t, x, y, {
    // misma escala que las comunes: dificultad, tiempo y variantes; pegan 20 % más que ellas
    hp: (b.hp * 7 + 90) * dur() * G.vr.hp,
    r: b.r * 1.7,
    k: 1.7,
    el: 1,
    sp: b.sp * 0.8 * G.vr.sp,
    dm: b.dm * 1.2 * (1 + G.n * 0.2) * (1 + G.t / 900),
    xp: b.xp * 8
  });
}
/* Jefes: su vida sale de HPJ y la dificultad. Las variantes de vida y velocidad no los tocan,
   para que cada pelea dure parecido; la manada y las curaciones sí se sienten durante la pelea.
   Vienen de a uno: si el anterior sigue vivo a la hora del siguiente, este espera. */
/* Luisón está pensado como jefe final: donde sale segundo corre y pega menos */
const MANSO = { v: 0.85, dm: 0.7 };
function jefe(t, s) {
  const [x, y] = borde(),
    h = HPJ[s] * (1 + G.n * 0.35) * (G.gano ? dur() / 3 : 1),
    e = crea(t, x, y, { hp: h, slot: s });
  if (t === 'luison' && s < 2 && !G.gano) {
    e.manso = 1;
    e.dm *= MANSO.dm;
    e.sp *= MANSO.v;
  }
  e.cd = 2;
  G.jefe = e;
  e.jf = 1;
  const sg = EN[t].segs;
  if (sg) {
    e.tr = [];
    const n = t === 'mboitui' ? 11 : 9,
      r0 = t === 'mboitui' ? 22 : 20;
    for (let i = 0; i < n; i++) crea(sg, x, y, { cab: e, i: i + 1, r: r0 - i * 1.1, k: 1 - i * 0.055 });
  }
  if (G.pet) toma({ t: 'petardo' });
  aviso(s === 2 && !G.gano ? e.nm + ' salió a buscarte' : 'Se acerca ' + e.nm);
  son('jefe');
  vib([80, 60, 120]);
  G.tem = 0.5;
  G.rojo = 0.5;
}
function peligro(x, y, r, w, l, dm, k) {
  G.hz.push({ x, y, r, w, w0: w, l, dm, k });
}

const EVS = [
    [95, 'banda'],
    [195, 'cerco'],
    [250, 'banda'],
    [345, 'cerco'],
    [405, 'banda'],
    [430, 'cerco']
  ],
  ELS = [60, 120, 205, 255, 330, 390];
function director(dt) {
  const t = G.t,
    vivos = G.en.length;
  const OL = G.m.olas;
  let o = OL[0][1];
  for (const [a, b] of OL) if (t >= a) o = b;
  const tope = Math.min(34 + t * 0.42, 220),
    ritmo = (1.25 + t * 0.0175 + Math.max(0, t - 200) * 0.012) * (G.jefe ? 0.45 : 1) * (1 + G.n * 0.07) * G.vr.rit;
  G.spawn += ritmo * dt * (G.paz > 0 ? 0.3 : 1);
  while (G.spawn > 1) {
    G.spawn--;
    if (vivos > tope) continue;
    let s = 0,
      k;
    for (const q in o) s += o[q];
    s *= R();
    for (const q in o)
      if ((s -= o[q]) < 0) {
        k = q;
        break;
      }
    const [x, y] = borde();
    crea(k || 'anima', x, y);
  }
  const JF = G.m.jefes;
  if (G.ij < 3 && t >= JF[G.ij][0] && !G.jefe && t >= (G.rj || 0)) {
    jefe(JF[G.ij][1], G.ij);
    G.ij++;
  }
  if (G.gano && !G.jefe && t >= G.pj) {
    const i = (R() * 3) | 0;
    jefe(G.m.jefes[i][1], i);
    G.pj = t + 110;
  }
  if (G.ev < EVS.length && t >= EVS[G.ev][0] && !(G.paz > 0)) {
    const q = EVS[G.ev++][1];
    if (q === 'banda') {
      aviso(G.m.tb);
      const a = R() * TAU,
        r = hyp(W, H) / 2 / Z + 60,
        c = Math.cos(a),
        s = Math.sin(a);
      for (let i = 0; i < 34; i++)
        crea(
          G.m.banda,
          G.p.x - c * r - c * rnd(0, 220) - s * rnd(-130, 130),
          G.p.y - s * r - s * rnd(0, 220) + c * rnd(-130, 130),
          { rx: c * 170, ry: s * 170, vida: 7 }
        );
    } else {
      aviso(G.m.tc);
      const r = Math.min(W, H) / 2 / Z + 70;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU;
        crea(G.m.cerco, G.p.x + Math.cos(a) * r, G.p.y + Math.sin(a) * r, { sp: 26 });
      }
    }
  }
  if (G.el < ELS.length && t >= ELS[G.el]) {
    G.el++;
    elite();
  }
  if (G.gano && t >= (G.pe || 0)) {
    G.pe = t + 40;
    elite();
  }
  if (t > G.can) {
    G.can = t + rnd(17, 26);
    const a = R() * TAU,
      r = (Math.min(W, H) / 2 / Z) * rnd(0.75, 1.1);
    crea('cantaro', G.p.x + Math.cos(a) * r, G.p.y + Math.sin(a) * r);
  }
}
function chispas(x, y, c, n, v = 90) {
  if (G.fx.length > 160) n = n >> 2;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      q = rnd(0.3, 1) * v;
    G.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, l: rnd(0.25, 0.55), c, r: rnd(1.4, 3.2) });
  }
}
function texto(x, y, s, c, g) {
  if (G.tx.length < 45 || g) {
    const o = { x: x + rnd(-6, 6), y, s, c, l: 0.7, g };
    G.tx.push(o);
    return o;
  }
}
const COLM = {
  mbopi: '#a487b5',
  anima: '#bfe3e6',
  vibora: '#8fc065',
  jabali: '#8a6150',
  lechuza: '#d7c096',
  tronco: '#8a5a42',
  cria: '#cfc0a2',
  aoao: '#cfc0a2',
  monai: '#4a9583',
  seg: '#4a9583',
  luison: '#6c6c80',
  cantaro: '#b4552f',
  carancho: '#7a5a44',
  remolino: '#c9a66b',
  tatu: '#8a7a64',
  cardon: '#5d8a48',
  mosquito: '#5a4a50',
  sapo: '#5f7f3a',
  yacare: '#3e5a3a',
  calavera: '#eae2cf',
  pora: '#9b8fc4',
  ataud: '#6e4a32',
  jasy: '#ffd75e',
  teju: '#4f6b3a',
  kurupi: '#6b7a4a',
  mboitui: '#3e9a4a',
  segm: '#3e9a4a',
  pombero: '#56463c',
  pirai: '#b5523c',
  jaguarete: '#d9a23f',
  tejui: '#6f9a4a',
  mono: '#7a5a40',
  jagua: '#9a8468'
};
function pega(e, dm, kx = 0, ky = 0) {
  if (e.dead || e.int) return;
  if (e.cab) {
    if (!e.cab.int) pega(e.cab, dm * 0.1);
    e.fl = 0.09;
    return;
  }
  dm *= G.S.dano * rnd(0.88, 1.12);
  if (e.t === 'tatu' && e.es !== 2) dm *= 0.6;
  const cr = R() < G.S.cri;
  if (cr) dm *= 2;
  e.hp -= dm;
  e.fl = 0.09;
  if (!e.jf && e.t !== 'cantaro') {
    const m = e.el || e.t === 'tronco' ? 0.25 : 1;
    e.kx += kx * m * G.S.emp;
    e.ky += ky * m * G.S.emp;
  }
  if (e.t !== 'cantaro') {
    // Golpes seguidos a la misma criatura se suman en un solo número.
    const n = Math.max(1, Math.round(dm)),
      u = e.tn;
    if (!cr && u && u.l > 0.45) {
      u.s += n;
      u.l = 0.7;
      u.y = e.y - e.r * 1.3;
    } else {
      const o = texto(e.x, e.y - e.r * 1.3, n, cr ? '#ffc45e' : '#fff', cr ? 1 : 0);
      if (!cr) e.tn = o;
    }
  }
  son('golpe', 0.05);
  if (e.hp <= 0) mata(e);
}
function gema(x, y, v) {
  if (G.ge.length > 280) {
    const g = pick(G.ge);
    g.v += v;
    return;
  }
  G.ge.push({ x, y, v });
}
function objeto(t, x, y, v) {
  G.ob.push({ t, x, y, v, f: R() * 6 });
}
function mata(e) {
  e.dead = 1;
  chispas(e.x, e.y, COLM[e.t], e.jf ? 60 : e.el ? 24 : 6, e.jf ? 240 : 100);
  if (e.t === 'cantaro') {
    son('muere');
    const q = R();
    if (!G.demo && !G.tab && vienePombero() && R() < 0.12) {
      objeto('tabaco', e.x, e.y);
      return;
    }
    objeto(q < 0.42 ? 'mango' : q < 0.6 ? 'iman' : q < 0.74 ? 'petardo' : 'moneda', e.x, e.y, 8);
    return;
  }
  G.kills++;
  son('muere', 0.05);
  if (!G.demo && !G.intro) {
    const c = D.bes[e.t] || 0;
    D.bes[e.t] = c + 1;
    if (!c && NOM[e.t]) {
      const o = texto(e.x, e.y - e.r - 18, '¡Nueva en el bestiario!', '#ffc45e', 1);
      o.ver = 1; // se dibuja siempre dentro de la pantalla y debajo del marcador
    }
  }
  if (G.ps.rosario) cura(G.ps.rosario * 0.08);
  if (e.t === 'ataud') for (let i = 0; i < 3; i++) crea('calavera', e.x + rnd(-22, 22), e.y + rnd(-22, 22));
  if (e.el) G.ef.push({ t: 'onda', x: e.x, y: e.y, r: e.r * 4, l: 0.35, m: 0.35 });
  const b = e.xp;
  if (b >= 8) {
    const n = e.jf ? 14 : 5;
    for (let i = 0; i < n; i++) gema(e.x + rnd(-30, 30), e.y + rnd(-30, 30), Math.ceil(b / n));
  } else if (b) gema(e.x, e.y, b);
  const q = R() / G.S.suerte;
  if (q < 0.035) objeto('moneda', e.x, e.y, 1 + ((G.t / 150) | 0));
  else if (q < 0.0385) objeto('mango', e.x, e.y);
  else if (q < 0.0395) objeto('iman', e.x, e.y);
  else if (q < 0.0401 && !G.kai && !G.demo && G.t > 30) objeto('kai', e.x, e.y);
  if (e.el) objeto('cofre', e.x, e.y, 1);
  if (e.jf) {
    G.jefe = null;
    G.rj = G.t + 5; // un respiro si el siguiente ya estaba esperando
    G.tem = 0.7;
    son('bomba');
    vib(200);
    G.lento = 1.3;
    G.flash = 0.7;
    G.hz.length = 0;
    G.ef.push({ t: 'onda', x: e.x, y: e.y, r: 460, l: 0.9, m: 0.9 });
    if (!G.demo && e.slot != null && !G.dsf) {
      const id = G.m.id,
        a = D.prog[id] || 0;
      if (e.slot + 1 > a) {
        D.prog[id] = e.slot + 1;
        const nx = ORDEN[ORDEN.indexOf(id) + 1];
        if (e.slot === 1 && nx && !G.ruta) {
          G.abrio = MAPAS[nx].n;
          G.cola.push({ t: G.t + 2.4, s: 'Se abrió un lugar nuevo: ' + G.abrio });
        }
        guardar();
      }
    }
    if (e.slot < 2) aviso(e.nm + ' cayó');
    for (const s of G.en)
      if (s.cab === e) {
        s.dead = 1;
        chispas(s.x, s.y, COLM[s.t], 10);
      }
    G.eb.length = 0;
    objeto('moneda', e.x + 20, e.y, 20);
    if (e.slot === 2 && !G.gano) {
      G.gano = 1;
      G.ta = G.t;
      G.fin = 2.6;
      G.pj = G.t + 110;
      for (const s of G.en)
        if (!s.dead) {
          s.dead = 1;
          chispas(s.x, s.y, COLM[s.t], 3);
        }
      son('gana');
    } else objeto('cofre', e.x, e.y, 3);
  }
}
// revivió esta noche, sea con monedas, con la Promesa o con un rosario
const revivio = () => !!(G.rv || G.ra);
function dana(d) {
  const p = G.p;
  if (p.inv > 0 || G.fin > 0) return;
  d = Math.max(1, d - G.S.arm);
  p.hp -= d;
  p.inv = 0.45;
  G.tem = Math.max(G.tem, 0.25);
  G.rojo = 0.35;
  son('dano');
  vib(35);
  texto(p.x, p.y - 30, '-' + Math.round(d), '#ff7a66', 1);
  chispas(p.x, p.y, '#e2492f', 8);
  mangoGuardado();
  if (p.hp <= 0) {
    if (G.rev > 0) {
      G.rev--;
      G.ra = 1; // también cuenta como revivir para estrellas y logros
      p.hp = G.S.vida * 0.6;
      p.inv = 3;
      aviso(G.ros ? 'Tu rosario te levanta' : 'Tu promesa te levanta');
      G.ros = 0;
      son('evo');
      explota(200, 200);
    } else {
      p.hp = 0;
      perder();
    }
  }
}
function explota(r, d) {
  G.ef.push({ t: 'onda', x: G.p.x, y: G.p.y, r, l: 0.45, m: 0.45 });
  G.tem = 0.4;
  for (const e of cerca(G.p.x, G.p.y, r)) {
    const a = Math.atan2(e.y - G.p.y, e.x - G.p.x);
    pega(e, d, Math.cos(a) * 420, Math.sin(a) * 420);
  }
}
