// Armas: cómo dispara cada arma.
/* armas */
const DISPARA = {
  honda(s, ev) {
    const b = proximos(s.n, 360),
      p = G.p;
    if (!b.length) return 0.12;
    son('tiro');
    for (let i = 0; i < s.n; i++) {
      const e = b[i % b.length],
        a = Math.atan2(e.y - p.y, e.x - p.x) + (i >= b.length ? rnd(-0.28, 0.28) : 0);
      G.pr.push({
        t: 'pi',
        x: p.x,
        y: p.y - 6,
        vx: Math.cos(a) * (ev ? 470 : 400) * G.S.vp,
        vy: Math.sin(a) * (ev ? 470 : 400) * G.S.vp,
        l: 1.1,
        dm: s.dm,
        pi: s.pi,
        r: 6,
        h: new Set()
      });
    }
  },
  machete(s, ev) {
    const p = G.p,
      ar = s.ar * G.S.area,
      b = proximos(1, ar * 1.7)[0],
      a = b ? Math.atan2(b.y - p.y, b.x - p.x) : Math.atan2(p.dy, p.dx);
    son('tajo');
    let g = 0;
    for (const e of cerca(p.x, p.y, ar)) {
      const q = Math.atan2(e.y - p.y, e.x - p.x);
      let d = Math.abs(q - a) % TAU;
      if (d > Math.PI) d = TAU - d;
      if (ev || d < 1.2 || (s.n > 1 && d > Math.PI - 1.2) || hyp(e.x - p.x, e.y - p.y) < e.r + 12) {
        pega(e, s.dm, Math.cos(q) * 260, Math.sin(q) * 260);
        g++;
      }
    }
    if (ev && g) cura(Math.min(g * 0.5, 4));
    G.ef.push({ t: 'arco', a, ar, ev, l: 0.2, m: 0.2, d: 1 });
    if (s.n > 1) G.ef.push({ t: 'arco', a: a + Math.PI, ar, l: 0.2, m: 0.2, d: 1 });
  },
  rayo(s) {
    const v = G.en.filter(
      e =>
        !e.dead &&
        !e.int &&
        !e.cab &&
        e.t !== 'cantaro' &&
        Math.abs(e.x - G.p.x) < W / 2 / Z + 10 &&
        Math.abs(e.y - G.p.y) < H / 2 / Z + 10
    );
    if (!v.length) return 0.3;
    son('rayo');
    for (let i = 0; i < s.n; i++) {
      const e = pick(v),
        x = e.x + rnd(-8, 8),
        y = e.y,
        ar = s.ar * G.S.area,
        pt = [];
      for (let j = 0; j < 7; j++) pt.push(rnd(-11, 11));
      G.ef.push({ t: 'rayo', x, y, ar, pt, l: 0.26, m: 0.26 });
      for (const q of cerca(x, y, ar)) pega(q, s.dm);
    }
  },
  fogata(s, ev) {
    for (let i = 0; i < s.n; i++) {
      const b = proximos(12, 230),
        e = b.length && R() < 0.75 ? pick(b) : null,
        a = R() * TAU;
      G.fu.push({
        x: e ? e.x : G.p.x + Math.cos(a) * rnd(30, 120),
        y: e ? e.y : G.p.y + Math.sin(a) * rnd(30, 120),
        r: s.ar * G.S.area,
        dm: s.dm,
        l: s.du,
        m: s.du,
        tk: 0,
        ev,
        f: R() * 9
      });
    }
  },
  bole(s, ev) {
    const p = G.p,
      b = proximos(1, 320)[0],
      a0 = ev ? R() * TAU : b ? Math.atan2(b.y - p.y, b.x - p.x) : Math.atan2(p.dy, p.dx);
    son('tajo');
    for (let i = 0; i < s.n; i++) {
      const a = a0 + (ev ? (i / s.n) * TAU : (i - (s.n - 1) / 2) * 0.55);
      G.pr.push({
        t: 'bo',
        x: p.x,
        y: p.y,
        ax: Math.cos(a),
        ay: Math.sin(a),
        v: 430 * G.S.vp,
        l: 4,
        dm: s.dm,
        pi: 999,
        r: s.ar * G.S.area,
        h: new Set(),
        g: 0
      });
    }
  },
  arco(s, ev) {
    const p = G.p,
      v = G.en
        .filter(e => !e.dead && !e.int && !e.cab && e.t !== 'cantaro' && hyp(e.x - p.x, e.y - p.y) < 480)
        .sort((a, b) => b.hp - a.hp);
    if (!v.length) return 0.15;
    son('tiro');
    for (let i = 0; i < s.n; i++) {
      const e = ev ? v[0] : v[i % v.length],
        a =
          Math.atan2(e.y - p.y, e.x - p.x) +
          (ev ? (i - (s.n - 1) / 2) * 0.16 : i >= v.length ? rnd(-0.15, 0.15) : 0),
        sp = 640 * G.S.vp;
      G.pr.push({
        t: 'fl',
        ev,
        x: p.x,
        y: p.y - 6,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        l: 1.1,
        dm: s.dm,
        pi: s.pi,
        r: 7,
        h: new Set()
      });
    }
  },
  guampa(s, ev) {
    const p = G.p,
      b = proximos(14, 300);
    son('tajo');
    for (let i = 0; i < s.n; i++) {
      const e = b.length ? pick(b) : null,
        a = R() * TAU;
      G.pr.push({
        t: 'gu',
        sx: p.x,
        sy: p.y - 6,
        x: p.x,
        y: p.y,
        tx: e ? e.x : p.x + Math.cos(a) * rnd(60, 140),
        ty: e ? e.y : p.y + Math.sin(a) * rnd(60, 140),
        tt: 0,
        du: 0.5 / G.S.vp,
        l: 5,
        dm: s.dm,
        ar: s.ar * G.S.area,
        ev,
        h: new Set()
      });
    }
  },
  nandu(s, ev) {
    const b = proximos(16, 260);
    for (let i = 0; i < s.n; i++) {
      const e = b.length ? pick(b) : null,
        a = R() * TAU;
      G.fu.push({
        k: 'tela',
        x: e ? e.x : G.p.x + Math.cos(a) * rnd(40, 120),
        y: e ? e.y : G.p.y + Math.sin(a) * rnd(40, 120),
        r: s.ar * G.S.area,
        dm: s.dm,
        l: s.du,
        m: s.du,
        tk: 0,
        ev,
        f: R() * 9
      });
    }
  },
  trompo(s, ev) {
    const p = G.p,
      e = proximos(1, 340)[0];
    if (!e) return 0.15;
    son('tiro');
    G.pr.push({
      t: 'tr',
      x: p.x,
      y: p.y - 4,
      tg: e,
      ul: null,
      v: 520 * G.S.vp,
      rb: s.rb,
      dm: s.dm,
      r: 12,
      l: 7,
      g: 0,
      ev,
      ar: (s.ar || 0) * G.S.area,
      du: s.du || 0
    });
  }
};
/* Trompo: busca la criatura más cercana que no sea la última que golpeó. */
function proxTrompo(q, r) {
  let m = null,
    md = r * r;
  for (const e of cerca(q.x, q.y, r)) {
    if (e === q.ul || e.t === 'cantaro') continue;
    const d = (e.x - q.x) ** 2 + (e.y - q.y) ** 2;
    if (d < md) {
      md = d;
      m = e;
    }
  }
  return m;
}
function trompo(q, dt) {
  q.g += dt * 22;
  if (q.bl) {
    // Trompo bailarín: se queda girando, atrae y daña a las criaturas cercanas.
    q.bt -= dt;
    q.tk = (q.tk || 0) - dt;
    const pega1 = q.tk <= 0;
    if (pega1) q.tk = 0.3;
    for (const e of cerca(q.x, q.y, q.ar)) {
      const dx = q.x - e.x,
        dy = q.y - e.y,
        d = hyp(dx, dy) || 1;
      if (!e.jf && !e.cab && d > 8) {
        e.x += (dx / d) * 120 * dt;
        e.y += (dy / d) * 120 * dt;
      }
      if (pega1) pega(e, q.dm * 0.35);
    }
    if (q.bt <= 0) q.l = 0;
    return;
  }
  const e = q.tg;
  if (!e || e.dead || e.int) {
    q.tg = proxTrompo(q, 260);
    if (!q.tg) termina(q);
    return;
  }
  const dx = e.x - q.x,
    dy = e.y - q.y,
    d = hyp(dx, dy) || 1;
  if (d < e.r + q.r) {
    pega(e, q.dm, (dx / d) * 160, (dy / d) * 160);
    chispas(q.x, q.y, '#e6c58e', 4, 90);
    q.ul = e;
    if (--q.rb <= 0) return termina(q);
    q.tg = proxTrompo(q, 230);
    if (!q.tg) termina(q);
    return;
  }
  const v = Math.min(d, q.v * dt);
  q.x += (dx / d) * v;
  q.y += (dy / d) * v;
}
function termina(q) {
  if (q.ev && !q.bl) {
    q.bl = 1;
    q.bt = q.du;
    q.l = q.du + 0.1;
    son('tajo');
  } else if (!q.bl) {
    q.l = 0;
    chispas(q.x, q.y, '#c9a26a', 6, 70);
  }
}
function salpica(q) {
  son('golpe');
  G.ef.push({ t: 'agua', x: q.tx, y: q.ty, r: q.ar, l: 0.35, m: 0.35 });
  chispas(q.tx, q.ty, '#9fe6f2', 8, 120);
  for (const e of cerca(q.tx, q.ty, q.ar)) {
    frena(e, 0.45, 1.6);
    pega(e, q.dm);
  }
  if (q.ev)
    G.fu.push({
      k: 'agua',
      x: q.tx,
      y: q.ty,
      r: q.ar * 1.1,
      dm: q.dm * 0.3,
      l: 3,
      m: 3,
      tk: 0,
      ev: 1,
      f: R() * 9
    });
}
function frena(e, k, d) {
  if (e.sl > G.t) e.slk = Math.min(e.slk, k);
  else e.slk = k;
  e.sl = Math.max(e.sl, G.t + d);
}
const cura = n => {
  G.p.hp = Math.min(G.S.vida, G.p.hp + n * G.vr.cur);
};
function armas(dt) {
  const p = G.p;
  for (const k in G.w) {
    const L = G.kai > 0 ? 6 : G.w[k],
      s0 = ARMAS[k].lv[L - 1],
      s = D.her[k] ? { ...s0, dm: s0.dm * filo(k) } : s0, // lo afilado en la herrería
      ev = L > 5;
    if (k === 'luci') {
      G.luca += dt * (ev ? 3 : 2.5);
      const ar = s.ar * G.S.area;
      G.lu = [];
      for (let i = 0; i < s.n; i++) {
        const ex = ev && i % 2,
          a = (ex ? -G.luca * 0.8 : G.luca) + (i / s.n) * TAU,
          r = ex ? ar * 1.5 : ar,
          x = p.x + Math.cos(a) * r,
          y = p.y + Math.sin(a) * r;
        G.lu.push(x, y);
        for (const e of cerca(x, y, 11))
          if (e.lc < G.t) {
            e.lc = G.t + 0.38;
            pega(e, s.dm, Math.cos(a) * 120, Math.sin(a) * 120);
          }
      }
      continue;
    }
    G.cd[k] = (G.cd[k] || 0) - dt;
    if (G.cd[k] > 0) continue;
    if (k === 'farol') {
      G.cd[k] = 0.45 * G.S.cad;
      const b = cerca(p.x, p.y, s.ar * G.S.area);
      for (const e of b) {
        const a = Math.atan2(e.y - p.y, e.x - p.x);
        if (ev) frena(e, 0.5, 0.6);
        pega(e, s.dm, Math.cos(a) * 45, Math.sin(a) * 45);
      }
      if (ev && b.length) cura(0.6);
      continue;
    }
    G.cd[k] = DISPARA[k](s, ev) || s.cd * G.S.cad;
  }
}
const bala = (x, y, a, v, dm, c) =>
  G.eb.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 5, dm, c });
