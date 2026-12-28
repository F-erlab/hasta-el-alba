// Cuadro: lo que avanza en cada cuadro: movimiento, proyectiles, peligros y recolección.
/* avance de cada cuadro */
const IN = { x: 0, y: 0, kx: 0, ky: 0, j: null },
  TE = {};
const vivo = a => a.l > 0;
/* saca lo que ya no va sin crear otra lista: son nueve por paso y juntaban basura */
function deja(l, f) {
  let n = 0;
  for (let i = 0; i < l.length; i++) if (f(l[i])) l[n++] = l[i];
  l.length = n;
}
function paso1(dt) {
  const p = G.p;
  G.t += dt;
  if (G.cola.length && G.t >= G.cola[0].t) aviso(G.cola.shift().s);
  if (G.fin > 0) {
    G.fin -= dt;
    G.alba = Math.min(1, G.alba + dt / 2.2);
    if (G.fin <= 0) {
      victoria();
      return;
    }
  } else if (G.gano && G.alba > 0) G.alba = Math.max(0, G.alba - dt / 4);
  if (G.kai > 0 && (G.kai -= dt) <= 0) {
    G.kai = 0;
    calc();
    pintaItems();
    aviso("Se terminó el ka'i");
  }
  let ix = IN.x,
    iy = IN.y;
  const kx = (TE.d || TE.arrowright ? 1 : 0) - (TE.a || TE.arrowleft ? 1 : 0),
    ky = (TE.s || TE.arrowdown ? 1 : 0) - (TE.w || TE.arrowup ? 1 : 0);
  if (kx || ky) {
    const q = hyp(kx, ky);
    ix = kx / q;
    iy = ky / q;
  }
  if (p.des > 0) {
    p.des -= dt;
    const a = Math.sin(G.t * 5) * 1.3,
      c = Math.cos(a),
      s = Math.sin(a);
    [ix, iy] = [(ix * c - iy * s) * 0.75, (ix * s + iy * c) * 0.75];
  }
  const im = hyp(ix, iy);
  if (im > 0.01) {
    const kv = pasoJugador(dt);
    p.x += ix * G.S.vel * kv * dt;
    p.y += iy * G.S.vel * kv * dt;
    p.dx = ix / im;
    p.dy = iy / im;
    if (Math.abs(ix) > 0.1) p.fx = ix < 0 ? -1 : 1;
    p.mov += dt * 11;
  } else p.mov = 0;
  if (p.inv > 0) p.inv -= dt;
  if (p.tir > 0) {
    p.tir -= dt;
    const e = p.tirE;
    if (e && !e.dead) {
      const dx = e.x - p.x,
        dy = e.y - p.y,
        d = hyp(dx, dy) || 1;
      if (d > e.r + 34) {
        p.x += (dx / d) * 560 * dt;
        p.y += (dy / d) * 560 * dt;
      }
    }
  }
  cura(G.S.reg * dt);
  if (G.p.hp < G.S.vida * G.mh) G.mh = Math.max(0, G.p.hp / G.S.vida);
  rejilla();
  if (G.fin <= 0 && !G.intro) director(dt);
  armas(dt);
  for (const q of G.pr) {
    q.l -= dt;
    if (q.t === 'tr') {
      trompo(q, dt);
      continue;
    }
    if (q.t === 'gu') {
      q.tt += dt;
      const u = Math.min(1, q.tt / q.du);
      q.x = q.sx + (q.tx - q.sx) * u;
      q.y = q.sy + (q.ty - q.sy) * u;
      if (u >= 1) {
        q.l = 0;
        salpica(q);
      }
      continue;
    }
    if (q.t === 'bo') {
      q.g += dt * 16;
      q.v -= dt * 640;
      if (q.v > 0) {
        q.x += q.ax * q.v * dt;
        q.y += q.ay * q.v * dt;
      } else {
        if (!q.vu) {
          q.vu = 1;
          q.h.clear();
        }
        const dx = p.x - q.x,
          dy = p.y - q.y,
          d = hyp(dx, dy) || 1;
        q.x += (dx / d) * -q.v * dt;
        q.y += (dy / d) * -q.v * dt;
        if (d < 20) q.l = 0;
      }
    } else {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    }
    for (const e of cerca(q.x, q.y, q.r)) {
      if (q.h.has(e)) continue;
      q.h.add(e);
      const v = q.t === 'bo' ? [0, 0] : [q.vx * 0.28, q.vy * 0.28];
      pega(e, q.dm, v[0], v[1]);
      if (--q.pi <= 0) {
        q.l = 0;
        break;
      }
    }
  }
  for (const f of G.fu) {
    f.l -= dt;
    f.tk -= dt;
    if (f.k) {
      for (const e of cerca(f.x, f.y, f.r * 0.95))
        frena(e, f.k === 'tela' ? (f.ev ? 0.06 : 0.25) : 0.45, 0.25);
      if (f.k === 'agua' && hyp(f.x - G.p.x, f.y - G.p.y) < f.r) cura(dt * 4);
    }
    if (f.tk <= 0) {
      f.tk = 0.35;
      for (const e of cerca(f.x, f.y, f.r * 0.9)) pega(e, f.dm);
    }
    if (!f.k && f.ev && R() < dt * 3) {
      const a = R() * TAU;
      G.pr.push({
        t: 'br',
        x: f.x,
        y: f.y,
        vx: Math.cos(a) * 190,
        vy: Math.sin(a) * 190,
        l: 0.8,
        dm: f.dm * 1.5,
        pi: 2,
        r: 6,
        h: new Set()
      });
    }
  }
  enemigos(dt);
  if (modo !== 'juego' && !TEST) return;
  for (const b of G.eb) {
    if (b.hm) {
      const q = Math.atan2(p.y - b.y, p.x - b.x),
        c = Math.atan2(b.vy, b.vx),
        d = Math.atan2(Math.sin(q - c), Math.cos(q - c)),
        n = c + clamp(d, -2.2 * dt, 2.2 * dt),
        v = hyp(b.vx, b.vy);
      b.vx = Math.cos(n) * v;
      b.vy = Math.sin(n) * v;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.l -= dt;
    if (b.lz && b.lz.dead) b.l = 0;
    if (hyp(b.x - p.x, b.y - p.y) < (b.r || 8) + 6) {
      b.l = 0;
      dana(b.dm);
      if (b.lz && !b.lz.dead) {
        p.tir = 0.55;
        p.tirE = b.lz;
      }
    }
  }
  for (const h of G.hz) {
    if (h.w > 0) h.w -= dt;
    else {
      h.l -= dt;
      if (hyp(h.x - p.x, h.y - p.y) < h.r + 6) dana(h.dm);
    }
  }
  pasoX(dt);
  if (modo !== 'juego' && !TEST) return;
  deja(G.hz, h => h.w > 0 || h.l > 0);
  if (G.rt > 0 && (G.rt -= dt) <= 0) G.racha = 0;
  for (const g of G.ge) {
    const dx = p.x - g.x,
      dy = p.y - g.y,
      d = hyp(dx, dy);
    if (g.im || d < G.S.im) {
      g.im = (g.im || 120) + dt * 900;
      g.x += (dx / d) * Math.min(g.im * dt, d);
      g.y += (dy / d) * Math.min(g.im * dt, d);
      if (d < 16) {
        g.v0 = 1;
        G.xp += g.v * G.S.exp;
        G.racha++;
        G.rt = 0.6;
        son('gema', 0.035);
      }
    }
  }
  for (const o of G.ob) {
    o.f += dt;
    const dx = p.x - o.x,
      dy = p.y - o.y,
      d = hyp(dx, dy);
    if (d < G.S.im && o.t !== 'cofre') {
      o.x += (dx / d) * 260 * dt;
      o.y += (dy / d) * 260 * dt;
    }
    if (d < 22) {
      o.z = 1;
      toma(o);
    }
  }
  for (const f of G.fx) {
    f.l -= dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 0.95;
    f.vy *= 0.95;
  }
  for (const t of G.tx) {
    t.l -= dt;
    t.y -= 34 * dt;
  }
  for (const e of G.ef) e.l -= dt;
  deja(G.pr, vivo);
  deja(G.fu, vivo);
  deja(G.eb, vivo);
  deja(G.fx, vivo);
  deja(G.tx, vivo);
  deja(G.ef, vivo);
  deja(G.en, e => !e.dead);
  deja(G.ge, g => !g.v0);
  deja(G.ob, o => !o.z);
  if (G.tem > 0) G.tem -= dt;
  if (G.rojo > 0) G.rojo -= dt;
  if (G.flash > 0) G.flash -= dt;
  if (G.fin <= 0 && modo === 'juego') {
    if (G.cofre) {
      const n = Math.min(3, G.cofre); // de a tres cartas; lo que sobra se abre después
      G.cofre -= n;
      abreCofre(n);
    } else if (G.xp >= falta()) {
      G.xp -= falta();
      G.lv++;
      subeNivel();
    }
    if (modo === 'juego' && G.intro) introPaso(dt);
    else if (modo === 'juego' && !G.demo) {
      encuentros(dt);
      logrosVivo(dt);
    }
  }
}
function toma(o) {
  son('toma');
  if (o.t === 'mango') {
    cura(35);
    texto(G.p.x, G.p.y - 30, '+35', '#9fe08f', 1);
  } else if (o.t === 'iman') {
    for (const g of G.ge) g.im = g.im || 200;
  } else if (o.t === 'petardo') {
    son('bomba');
    vib(60);
    explota(Math.max(W, H) / 2 / Z, (90 * dur()) / Math.sqrt(dur()));
  } else if (o.t === 'moneda') {
    const v = o.v * (1 + mv('mon') / 100) * (1 + G.n * 0.3) * G.vr.mon * (G.ta ? SINFIN : 1);
    G.mon += v;
    texto(G.p.x, G.p.y - 30, '+' + Math.round(v), '#ffc45e', 1);
  } else if (o.t === 'kai') {
    G.kai = KAI;
    calc();
    pintaItems();
    son('evo');
    vib([40, 30, 80]);
    aviso("¡Ka'i ladrillo! Potenciador");
    if (!D.des) G.flash = 0.35;
    chispas(G.p.x, G.p.y, '#ffc45e', 30, 220);
  } else if (o.t === 'tabaco') {
    G.tab++;
    texto(G.p.x, G.p.y - 30, 'Tabaco', '#e0b070', 1);
  } else {
    G.cofre = (G.cofre || 0) + o.v; // si se juntan dos a la vez, se suman
    anotaEnc('cof');
  }
}
