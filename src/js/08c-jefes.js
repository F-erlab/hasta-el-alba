// Jefes: la mecánica propia de cada uno y sus avisos.
/* Pombero: apaga la luz, camina en zigzag y aparece entre dos sombras. Devuelve la velocidad del cuadro. */
function pomberoX(e, dt, d, a) {
  const f = e.hp < e.mx / 2,
    p = G.p;
  let v = [0, 0];
  e.iv = (e.iv ?? 5) - dt;
  if (e.int) {
    const q = a + 1.25 * (Math.sin(e.f * 5) > 0 ? 1 : -1);
    v = [Math.cos(q) * e.sp * 1.9, Math.sin(q) * e.sp * 1.9];
    if (e.iv <= 0) {
      const b = R() * TAU,
        en = i => [p.x + Math.cos(b + (i * TAU) / 3) * 170, p.y + Math.sin(b + (i * TAU) / 3) * 170];
      [e.x, e.y] = en(0);
      G.x.sil = [1, 2].map(i => ({ x: en(i)[0], y: en(i)[1], l: 0.9 }));
      e.int = 0;
      e.es = 1;
      e.cd = 0.9;
      e.an = Math.atan2(p.y - e.y, p.x - e.x);
      e.iv = f ? 5.5 : 7;
      if (f) for (let i = 0; i < 12; i++) bala(e.x, e.y, (i / 12) * TAU, 130, e.dm * 0.5, '#c9a0ff');
      son('silbo');
      return [0, 0];
    }
  } else {
    if (e.es === 0 && e.iv <= 0) {
      e.int = 1;
      e.iv = 2.4;
      chispas(e.x, e.y, '#56463c', 18, 140);
      aviso('Se apagó el farol');
      son('tajo');
      return v;
    }
    // a la vista no viene derecho: rodea y cambia de lado
    const q = a + (Math.sin(e.f * 0.9) > 0 ? 0.9 : -0.9);
    v = embiste(e, dt, d, a, { v: 440, r: 0, av: 0.55, du: 0.55, cd: 0.6, n: f ? 3 : 2 }) || [Math.cos(q) * e.sp, Math.sin(q) * e.sp];
  }
  e.su = (e.su || 8) - dt;
  if (e.su < 0 && !e.int) {
    e.su = 9;
    texto(e.x, e.y - 44, '¡fiii!', '#e8dcc0', 1);
    for (let i = 0; i < 8; i++) crea('mbopi', e.x + rnd(-80, 80), e.y + rnd(-80, 80));
  }
  return v;
}
/* Luisón: aúlla (1), corre doblando de a poco (2) y queda cansado (3) */
function cazaLuison(e, dt, d, a) {
  const f = e.hp < e.mx / 2;
  if (!e.cf) {
    if (e.es !== 0) return null;
    e.cz = (e.cz ?? 7) - dt;
    if (e.cz > 0 || d > 420) return null;
    e.cf = 1;
    e.ct = 1.1;
    aviso('Luisón sale de cacería');
    son('jefe');
    return [0, 0];
  }
  e.ct -= dt;
  if (e.cf === 1) {
    e.an = a;
    if (e.ct <= 0) {
      e.cf = 2;
      e.ct = f ? 3.4 : 2.8;
    }
    return [0, 0];
  }
  if (e.cf === 2) {
    const q = Math.atan2(Math.sin(a - e.an), Math.cos(a - e.an));
    e.an += clamp(q, -1.1 * dt, 1.1 * dt);
    if (e.ct <= 0) {
      e.cf = 3;
      e.ct = 1.6;
      e.vul = G.t + 1.6;
      texto(e.x, e.y - e.r - 24, 'Cansado', '#ffe09a', 1);
    }
    const v = 152 * (e.manso ? MANSO.v : 1);
    return [Math.cos(e.an) * v, Math.sin(e.an) * v];
  }
  if (e.ct <= 0) {
    e.cf = 0;
    e.cz = f ? 9 : 12;
  }
  return [0, 0];
}
/* Kurupi: una zona donde estás y cuatro alrededor, con lugar para salir entre medio */
function raices(e, dt) {
  e.ra = (e.ra ?? 5) - dt;
  if (e.ra > 0) return;
  e.ra = e.hp < e.mx / 2 ? 6.5 : 8.5;
  const p = G.p,
    b = R() * TAU,
    dm = e.dm * 0.55;
  peligro(p.x, p.y, 42, 1.3, 3, dm, 'raiz');
  for (let i = 0; i < 4; i++) peligro(p.x + Math.cos(b + (i * TAU) / 4) * 116, p.y + Math.sin(b + (i * TAU) / 4) * 116, 38, 1.3, 3, dm, 'raiz');
  son('golpe');
}
/* Moñái: avisa con las antenas (1) y después atrae y se lleva semillas (2) */
function antenas(e, dt, d) {
  if (!e.hip) {
    e.hc = (e.hc ?? 6) - dt;
    if (e.hc <= 0 && d < 430) {
      e.hip = 1;
      e.ht = 1.2;
      aviso('Moñái te llama: alejate');
      son('silbo');
    }
    return;
  }
  e.cd = Math.max(e.cd, 0.6);
  e.ht -= dt;
  if (e.hip === 2) {
    const p = G.p;
    if (d > 80 && d < 430) {
      p.x += ((e.x - p.x) / d) * 64 * dt;
      p.y += ((e.y - p.y) / d) * 64 * dt;
    }
    for (const g of G.ge) {
      if (g.im || g.v0) continue;
      const dx = e.x - g.x,
        dy = e.y - g.y,
        q = hyp(dx, dy);
      if (q > 330) continue;
      if (q < e.r) {
        g.v0 = 1;
        e.rob = (e.rob || 0) + g.v;
      } else {
        g.x += (dx / q) * 240 * dt;
        g.y += (dy / q) * 240 * dt;
      }
    }
  }
  if (e.ht > 0) return;
  if (e.hip === 1) {
    e.hip = 2;
    e.ht = 2;
  } else {
    e.hip = 0;
    e.hc = 9;
  }
}
/* Jasy Jateré: cada dos apariciones suelta el bastón cerca tuyo, del lado contrario a él */
function dejaBaston(e) {
  e.nb = (e.nb || 0) + 1;
  if (e.nb % 2 === 0 || G.x.bas) return;
  const p = G.p,
    a = Math.atan2(p.y - e.y, p.x - e.x) + rnd(-0.5, 0.5);
  G.x.bas = { x: p.x + Math.cos(a) * 125, y: p.y + Math.sin(a) * 125, l: 6.5 };
  aviso('Se le cayó el bastón');
}
/* Teju Jagua: siete líneas parejas; avisan (1) y después queman girando despacio (2).
   Devuelve 1 si está quieto y 2 si avanza a medio paso. Después de soplar queda cansado (e.can): es el momento de acercarse. */
const L_CABEZA = 290,
  T_SOPLO = 1,
  T_CANSA = 2,
  T_ABANICO = 0.6;
/* El abanico de siete bolas se marca antes en el suelo, con la dirección ya fija: de cerca alcanza para salir de costado. */
function abanico(e, a) {
  if (!NUEVO.jefes) return e.cd < 0 ? [a] : null;
  if (!e.av && e.cd < T_ABANICO) {
    e.av = 1;
    e.aa = a;
  }
  if (e.cd >= 0) return null;
  e.av = 0;
  return [e.aa];
}
/* si otra cosa corta el aviso, después empieza de nuevo entero */
function cortaAbanico(e) {
  e.av = 0;
  e.cd = Math.max(e.cd, T_ABANICO + 0.05);
}
const enAbanico = (e, x, y, m) => {
  const q = Math.atan2(y - e.y, x - e.x) - e.aa,
    d = hyp(x - e.x, y - e.y);
  return d < 260 && Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 0.51 + Math.min(0.5, m / d);
};
function cabezas(e, dt, d) {
  if (!e.sf) {
    e.sc = (e.sc ?? 6) - dt;
    if (e.sc > 0 || d > 260 || e.cv) return 0;
    e.sf = 1;
    e.st = 1.5;
    cortaAbanico(e);
    e.sa = R() * TAU;
    e.sg = R() < 0.5 ? 1 : -1;
    aviso('Soplan las siete cabezas');
    son('jefe');
    return 1;
  }
  e.st -= dt;
  if (e.sf === 1) {
    if (e.st <= 0) {
      e.sf = 2;
      e.st = T_SOPLO;
      e.vul = G.t + T_SOPLO + T_CANSA; // al soplar baja la guardia y después descansa
      son('rayo');
    }
    return 1;
  }
  e.sa += e.sg * 0.2 * dt;
  const a = Math.atan2(G.p.y - e.y, G.p.x - e.x) - e.sa,
    paso = TAU / 7,
    q = a - Math.round(a / paso) * paso;
  if (d < L_CABEZA && Math.abs(Math.sin(q)) * d < 15) dana(e.dm * 0.6);
  if (e.st <= 0) {
    e.sf = 0;
    e.sc = e.hp < e.mx / 2 ? 9 : 12;
    // cansado: no camina, no ataca y tocarlo no lastima
    e.can = G.t + T_CANSA;
    if (!(G.paz > T_CANSA)) G.x.pzt = 1; // es por Teju, no por el Pombero
    G.paz = Math.max(G.paz || 0, T_CANSA); // las demás se apartan, como con el tabaco: deja el camino libre
    e.cd = Math.max(e.cd, 1.2);
    e.su = Math.max(e.su || 0, 1);
    if (!e.cq) aviso('Teju Jagua se cansó: acercate');
    e.cq = 1;
  }
  return 2;
}
/* Teju Jagua cuida cuevas: si te quedás lejos entre ataques, se hunde (1), va por abajo (2) y sale cerca (3).
   El círculo muestra dónde sale durante 1,2 s. Salir no lastima y tarda un momento en volver a atacar. */
const D_CUEVA = 185,
  T_CUEVA = 1.2;
function cueva(e, dt, d) {
  const p = G.p;
  if (!e.cv) {
    if (e.sf) return false;
    e.vc = (e.vc ?? 5) - dt;
    e.lj = Math.max(0, (e.lj || 0) + (d > 260 ? dt : -dt));
    if (e.vc > 0 || e.lj < 1.6) return false;
    e.cv = 1;
    e.ct = 0.45;
    cortaAbanico(e);
    if (!e.cn) aviso('Teju Jagua se mete en su cueva');
    e.cn = 1;
    son('golpe');
    return true;
  }
  e.ct -= dt;
  if (e.ct > 0) return true;
  if (e.cv === 1) {
    // de costado a donde vas, para no salirte de frente
    const a = (p.mov ? Math.atan2(p.dy, p.dx) : R() * TAU) + rnd(0.7, 1.2) * (R() < 0.5 ? 1 : -1);
    e.cv = 2;
    e.ct = T_CUEVA;
    e.int = 1;
    e.cx = p.x + Math.cos(a) * D_CUEVA;
    e.cy = p.y + Math.sin(a) * D_CUEVA;
  } else if (e.cv === 2) {
    e.cv = 3;
    e.ct = 0.5;
    e.int = 0;
    e.x = e.cx;
    e.y = e.cy;
    e.cd = Math.max(e.cd, 1.2);
    e.su = Math.max(e.su || 0, 1.6);
    e.sc = Math.max(e.sc ?? 6, 2.5);
    chispas(e.x, e.y, '#8a6a48', 26, 170);
    G.ef.push({ t: 'polvo', x: e.x, y: e.y, r: 90, l: 0.5, m: 0.5 });
    son('bomba');
  } else {
    e.cv = e.lj = 0;
    e.vc = 8;
  }
  return true;
}
/* cuánto asoma al hundirse o salir: estirado vertical y cuánto baja */
function asomaX(e) {
  const k = e.cv === 1 ? clamp(e.ct / 0.45, 0.05, 1) : clamp((0.5 - e.ct) / 0.3, 0.05, 1);
  return [k, (1 - k) * e.r * 0.9];
}
function hoyoX(x, y, r, k) {
  cx.globalAlpha = k;
  ov(cx, x, y + 14, r * 1.12, r * 0.6, '#6a4c30');
  ov(cx, x, y + 16, r * 0.94, r * 0.46, '#120b07');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3;
    ov(cx, x + Math.cos(a) * r * 1.12, y + 14 + Math.sin(a) * r * 0.58, 6 + (i % 3) * 2, 4 + (i % 2) * 2, i % 2 ? '#8a6a48' : '#5a3f28');
  }
  cx.globalAlpha = 1;
}
function cuevaDib(j, t) {
  if (j.cv !== 2) return hoyoX(j.x, j.y, j.r, clamp(j.ct * 4, 0, 1));
  const u = 1 - j.ct / T_CUEVA;
  hoyoX(j.cx, j.cy, j.r * (0.5 + 0.5 * u), 0.35 + 0.65 * u);
  cx.globalAlpha = 0.18;
  ov(cx, j.cx, j.cy + 10, j.r + 22, (j.r + 22) * 0.75, '#ff4a30');
  cx.globalAlpha = 0.95;
  cx.strokeStyle = '#ff8a5a';
  cx.lineWidth = 4;
  cx.beginPath();
  cx.arc(j.cx, j.cy + 6, j.r + 24, -Math.PI / 2, -Math.PI / 2 + TAU * u);
  cx.stroke();
  cx.globalAlpha = 1;
}
/* Mbói Tu'i: la ola se abre desde donde sale, con dos huecos; uno queda cerca tuyo */
const HUECO = 0.6;
function marea(e) {
  G.x.ola = { x: e.x, y: e.y, r: 40, w: 0.9, g: Math.atan2(G.p.y - e.y, G.p.x - e.x) + rnd(0.5, 0.95) * (R() < 0.5 ? 1 : -1), dm: e.dm * 0.6, z: 0 };
}
const enHueco = (o, a) => Math.abs(Math.sin(a - o.g)) < Math.sin(HUECO); // sirve para los dos huecos, que están enfrentados

function pasoJefes(dt) {
  const x = G.x,
    p = G.p,
    j = G.jefe && !G.jefe.dead ? G.jefe : null;
  x.oscK = clamp(x.oscK + (j && j.t === 'pombero' && j.int && NUEVO.jefes ? 3 : -2.4) * dt, 0, 1);
  if (x.sil.length) {
    for (const s of x.sil) if ((s.l -= dt) <= 0) chispas(s.x, s.y, '#56463c', 10, 90);
    deja(x.sil, vivo);
  }
  if (!j) {
    x.pin = x.bas = x.ola = null;
    return;
  }
  // el pindó: Ao Ao no puede con él
  if (NUEVO.jefes && j.t === 'aoao') {
    if (!x.pin || hyp(x.pin.x - p.x, x.pin.y - p.y) > 620) {
      const a = Math.atan2(p.y - j.y, p.x - j.x) + rnd(-0.6, 0.6);
      const nuevo = !x.pin;
      x.pin = { x: p.x + Math.cos(a) * 150, y: p.y + Math.sin(a) * 150, cd: x.pin ? x.pin.cd : 0 };
      if (nuevo) G.cola.push({ t: G.t + 2.2, s: 'Buscá el pindó: Ao Ao le teme' });
    }
    const q = x.pin;
    if (q.cd > 0) q.cd -= dt;
    else if (hyp(p.x - q.x, p.y - q.y) < 52 && j.es > 0 && hyp(j.x - q.x, j.y - q.y) < 190) {
      q.cd = 9;
      aturde(j, 2.4);
      chispas(q.x, q.y - 60, '#8fc065', 24, 150);
      son('evo');
    }
  } else x.pin = null;
  if (x.bas) {
    x.bas.l -= dt;
    if (hyp(p.x - x.bas.x, p.y - x.bas.y) < 26) {
      x.bas = null;
      if (j.t === 'jasy') {
        j.int = 0;
        aturde(j, 3);
        aviso('¡Tenés el bastón!');
        son('evo');
        vib(50);
      }
    } else if (x.bas.l <= 0) x.bas = null;
  }
  const o = x.ola;
  if (o) {
    if (o.w > 0) o.w -= dt;
    else {
      o.r += 135 * dt;
      const d = hyp(p.x - o.x, p.y - o.y);
      if (!o.z && Math.abs(d - o.r) < 13) {
        // el que está en el hueco cuando pasa la ola, la pasó
        if (!enHueco(o, Math.atan2(p.y - o.y, p.x - o.x))) dana(o.dm);
        if (Math.abs(d - o.r) < 6) o.z = 1;
      }
      if (o.r > 360) x.ola = null;
    }
  }
}
/* al caer un jefe */
function caeJefe(e) {
  if (e.rob) {
    const n = 10;
    for (let i = 0; i < n; i++) gema(e.x + rnd(-50, 50), e.y + rnd(-50, 50), Math.ceil((e.rob * 1.25) / n));
    texto(e.x, e.y - 60, 'Devolvió tus semillas', '#9be07f', 1);
  }
  Object.assign(G.x, { pin: null, bas: null, ola: null, sil: [] });
}

/* ───────── dibujo ───────── */
let PINDO, BASTON;
function figurasJefes() {
  if (PINDO) return;
  PINDO = lienzo(110, 130, 3, g => {
    ov(g, 55, 122, 20, 5.5, '#0006');
    pa(g, 'M49 122Q53 80 52 42H58Q60 82 62 122Z', '#7a6248');
    li(g, 'M51 108H61M51 94H60M52 80H60M52 66H59', '#4f3d2c', 1.6);
    g.lineCap = 'round';
    for (const [x, y, c] of [[-46, 6, 1], [-40, -18, 0], [-18, -34, 1], [10, -36, 0], [34, -24, 1], [46, 2, 0], [30, 20, 1], [-28, 22, 0]]) {
      const col = c ? '#5f8f45' : '#46743a';
      li(g, `M55 42Q${55 + x * 0.55} ${40 + y * 1.1 - 10} ${55 + x} ${44 + y}`, col, 5);
      li(g, `M55 42Q${55 + x * 0.55} ${40 + y * 1.1 - 10} ${55 + x} ${44 + y}`, '#8fc065', 1.5);
    }
  });
  BASTON = lienzo(40, 54, 3, g => {
    li(g, 'M20 50V20', '#8a5a2a', 5);
    li(g, 'M20 50V20', '#ffd75e', 2.6);
    li(g, 'M20 21Q20 7 30 9Q37 12 32 19', '#ffd75e', 4);
    ov(g, 20, 21, 3.4, 3.4, '#fff3c0');
  });
}
/* lo que va en el suelo, debajo de las criaturas */
function jefesSuelo(t) {
  const x = G.x,
    j = G.jefe;
  figurasJefes();
  const o = x.ola;
  if (o) {
    const an = c => {
      cx.beginPath();
      for (const s of [0, Math.PI]) {
        cx.moveTo(o.x + Math.cos(o.g + s + HUECO) * o.r, o.y + Math.sin(o.g + s + HUECO) * o.r);
        cx.arc(o.x, o.y, o.r, o.g + s + HUECO, o.g + s + Math.PI - HUECO);
      }
      cx.strokeStyle = c;
      cx.stroke();
    };
    // los huecos se ven desde antes, en verde
    cx.globalAlpha = 0.2;
    cx.fillStyle = '#9fe08f';
    for (const s of [0, Math.PI]) {
      cx.beginPath();
      cx.moveTo(o.x, o.y);
      cx.arc(o.x, o.y, 330, o.g + s - HUECO, o.g + s + HUECO);
      cx.fill();
    }
    if (o.w > 0) {
      cx.globalAlpha = 0.8;
      cx.lineWidth = 3;
      an('#ff6a4a');
    } else {
      cx.globalAlpha = 0.9 * clamp((370 - o.r) / 60, 0, 1);
      cx.lineWidth = 20;
      an('#2f8fa8');
      cx.lineWidth = 7;
      an('#d8f6ff');
    }
    cx.globalAlpha = 1;
  }
  if (x.pin) {
    const q = x.pin,
      ok = q.cd <= 0;
    cx.globalAlpha = ok ? 0.8 : 0.25;
    cx.strokeStyle = ok ? '#9fe08f' : '#a9bdbb';
    cx.lineWidth = 3;
    cx.setLineDash([10, 7]);
    cx.beginPath();
    cx.ellipse(q.x, q.y, 52, 40, 0, 0, TAU);
    cx.stroke();
    cx.setLineDash([]);
    cx.globalAlpha = 1;
  }
  if (!j || j.dead) return;
  if (j.cv) cuevaDib(j, t);
  if (j.av) {
    const u = clamp(1 - j.cd / T_ABANICO, 0, 1);
    cx.beginPath();
    cx.moveTo(j.x, j.y);
    cx.arc(j.x, j.y, 240, j.aa - 0.56, j.aa + 0.56);
    cx.closePath();
    cx.globalAlpha = 0.12 + 0.16 * u;
    cx.fillStyle = '#ff4a30';
    cx.fill();
    cx.globalAlpha = 0.85;
    cx.strokeStyle = '#ff8a5a';
    cx.lineWidth = 3;
    cx.stroke();
  }
  if (j.can > G.t) {
    // verde, como el pindó: es seguro y conviene ir
    const k = (j.can - G.t) / T_CANSA;
    cx.globalAlpha = 0.12;
    ov(cx, j.x, j.y, 118, 96, '#9fe08f');
    cx.globalAlpha = 0.9;
    cx.strokeStyle = '#9fe08f';
    cx.lineWidth = 4;
    cx.beginPath();
    cx.ellipse(j.x, j.y, 118, 96, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k);
    cx.stroke();
    cx.globalAlpha = 1;
  }
  if (j.sf) {
    cx.lineCap = 'butt';
    for (let i = 0; i < 7; i++) {
      const a = j.sa + (i / 7) * TAU,
        l = (w, c, al) => {
          cx.globalAlpha = al;
          cx.strokeStyle = c;
          cx.lineWidth = w;
          cx.beginPath();
          cx.moveTo(j.x + Math.cos(a) * j.r * 0.8, j.y + Math.sin(a) * j.r * 0.8);
          cx.lineTo(j.x + Math.cos(a) * L_CABEZA, j.y + Math.sin(a) * L_CABEZA);
          cx.stroke();
        };
      if (j.sf === 1) {
        l(28, '#ff4a30', 0.2);
        l(3, '#ff8a5a', 0.85);
      } else {
        l(30, '#ff6a24', 0.6);
        l(17, '#ffb347', 0.8);
        l(6, '#fff0b0', 0.95);
      }
    }
    cx.globalAlpha = 1;
  }
  if (j.hip) {
    const n = 4;
    for (let i = 0; i < n; i++) {
      const q = D.des ? (i + 0.5) / n : (i / n + 1 - ((t * 0.7) % 1)) % 1; // los anillos se cierran hacia él
      cx.globalAlpha = (j.hip === 1 ? 0.4 : 0.65) * (1 - q * 0.6);
      cx.strokeStyle = ['#7fe0c8', '#c9a0ff', '#ffd75e', '#7fd3e0'][i];
      cx.lineWidth = 4;
      cx.beginPath();
      cx.arc(j.x, j.y, 40 + q * 300, 0, TAU);
      cx.stroke();
    }
    cx.globalAlpha = 1;
  }
  if (j.t === 'luison' && j.cf) {
    if (j.cf === 1) {
      const u = 1 - j.ct / 1.1;
      cx.globalAlpha = 0.85;
      cx.strokeStyle = '#ff5a3c';
      cx.lineWidth = 4;
      cx.beginPath();
      cx.arc(j.x, j.y, 60, -Math.PI / 2, -Math.PI / 2 + TAU * u);
      cx.stroke();
    } else if (j.cf === 2) {
      // flecha corta hacia donde va: muestra que dobla de a poco
      cx.globalAlpha = 0.4;
      cx.strokeStyle = '#ff5a3c';
      cx.lineWidth = 24;
      cx.lineCap = 'round';
      cx.beginPath();
      cx.moveTo(j.x, j.y);
      cx.lineTo(j.x + Math.cos(j.an) * 120, j.y + Math.sin(j.an) * 120);
      cx.stroke();
    }
    cx.globalAlpha = 1;
  }
}
/* lo que va por encima */
function jefesAlto(t) {
  const x = G.x,
    j = G.jefe;
  for (const s of x.sil) {
    cx.globalAlpha = 0.5 * Math.min(1, s.l * 3);
    cx.drawImage(red(SP.pombero, dpr * Z), s.x - SP.pombero.w / 2, s.y - SP.pombero.h / 2, SP.pombero.w, SP.pombero.h);
  }
  cx.globalAlpha = 1;
  if (x.pin) {
    const q = x.pin,
      tapa = G.p.y < q.y && hyp(G.p.x - q.x, G.p.y - q.y) < 90;
    cx.globalAlpha = (q.cd > 0 ? 0.45 : 1) * (tapa ? 0.6 : 1);
    cx.drawImage(red(PINDO, dpr * Z), q.x - 55, q.y - 118, 110, 130);
    cx.globalAlpha = 1;
  }
  if (x.bas) {
    const b = x.bas,
      y = b.y + (D.des ? 0 : Math.sin(t * 4) * 3);
    cx.globalCompositeOperation = 'lighter';
    halo(LUZ, b.x, b.y, 62, 0.9);
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = 'source-over';
    cx.drawImage(red(BASTON, dpr * Z), b.x - 20, y - 34, 40, 54);
    cx.strokeStyle = '#ffd75e';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.arc(b.x, b.y, 32, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(b.l / 6.5, 0, 1));
    cx.stroke();
  }
  if (!j || j.dead) return;
  if (j.at > 0 || (j.cf === 3 && j.t === 'luison'))
    for (let i = 0; i < 4; i++) {
      const a = (D.des ? 0 : t * 4) + (i / 4) * TAU;
      ov(cx, j.x + Math.cos(a) * j.r * 0.8, j.y - j.r - 14 + Math.sin(a) * 6, 3.4, 3.4, '#ffe09a');
    }
}
/* se dibuja después de oscurecer: los ojos del Pombero se ven siempre */
function ojosPombero(t) {
  const j = G.jefe;
  if (!NUEVO.jefes || !j || j.dead || j.t !== 'pombero' || !j.int) return;
  cx.globalCompositeOperation = 'lighter';
  halo(LUZR, j.x, j.y - 8, 34, 0.8);
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  for (const s of [-6, 6]) ov(cx, j.x + s, j.y - 8, 3.2, 3.2, '#ff8a5a');
}
/* los avisos de Teju se repiten por encima de los efectos (los llama encima(), en 12b) */
function avisosTeju() {
  const j = G.jefe;
  if (j && !j.dead && j.av) {
    cx.globalAlpha = 0.8;
    cx.strokeStyle = '#ff8a5a';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.moveTo(j.x + Math.cos(j.aa - 0.56) * 240, j.y + Math.sin(j.aa - 0.56) * 240);
    cx.lineTo(j.x, j.y);
    cx.lineTo(j.x + Math.cos(j.aa + 0.56) * 240, j.y + Math.sin(j.aa + 0.56) * 240);
    cx.stroke();
  }
  if (j && !j.dead && j.sf === 1) {
    cx.globalAlpha = 0.85;
    cx.strokeStyle = '#ff8a5a';
    cx.lineWidth = 3;
    cx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = j.sa + (i / 7) * TAU;
      cx.moveTo(j.x + Math.cos(a) * j.r, j.y + Math.sin(a) * j.r);
      cx.lineTo(j.x + Math.cos(a) * L_CABEZA, j.y + Math.sin(a) * L_CABEZA);
    }
    cx.stroke();
  }
}
