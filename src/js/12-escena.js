// Escena: dibujo de la escena en cada cuadro.
/* ───────── dibujo de la escena ───────── */
const hash = (x, y) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
};
let pat;
function esc(id, x, y, k, mi, rot, fl, sy = 1) {
  const s = red(SP[fl ? id + '!' : id], dpr * Z * Math.abs(k));
  cx.save();
  cx.translate(x, y);
  if (rot) cx.rotate(rot);
  cx.scale(k * mi, k * sy);
  cx.drawImage(s, -s.w / 2, -s.h / 2, s.w, s.h);
  cx.restore();
}
const FUENTE_G = '800 17px sans-serif-condensed,"Arial Narrow",sans-serif',
  FUENTE_C = '700 12px sans-serif-condensed,"Arial Narrow",sans-serif';
/* balas enemigas pre-dibujadas, una por color */
const BALAS = new Map();
const balaS = c => {
  let s = BALAS.get(c);
  if (!s) {
    s = lienzo(18, 18, 4, g => {
      ov(g, 9, 9, 8.5, 8.5, '#3a0d0acc');
      ov(g, 9, 9, 6.2, 6.2, c);
      ov(g, 8, 8, 2.6, 2.6, '#ffe1c9');
    });
    BALAS.set(c, s);
  }
  return s;
};
const halo = (s, x, y, r, a) => {
  cx.globalAlpha = a;
  cx.drawImage(s, x - r, y - r, r * 2, r * 2);
};
let ultDib = 0;
function dibuja(now) {
  ultDib = now;
  const p = G.p,
    t = now / 1000;
  let ox = p.x,
    oy = p.y + (modo === 'menu' ? 0 : 0);
  if (G.tem > 0 && D.tem) {
    ox += rnd(-1, 1) * G.tem * 14;
    oy += rnd(-1, 1) * G.tem * 14;
  }
  const s = dpr * Z,
    vw = W / 2 / Z,
    vh = H / 2 / Z;
  cx.setTransform(s, 0, 0, s, (W / 2 - ox * Z) * dpr, (H / 2 - oy * Z) * dpr);
  pat = pat || cx.createPattern(suelo, 'repeat');
  cx.fillStyle = pat;
  cx.fillRect(ox - vw - 4, oy - vh - 4, vw * 2 + 8, vh * 2 + 8);
  const lu = CON_ALGO.find(enLugar) || ''; // lugar con algo propio
  if (lu) sueloLugar(ox - vw, oy - vh, ox + vw, oy + vh, t);
  for (let i = Math.floor((ox - vw - 40) / 92); i <= (ox + vw + 40) / 92; i++)
    for (let j = Math.floor((oy - vh - 40) / 92); j <= (oy + vh + 40) / 92; j++) {
      const q = hash(i, j),
        u = q % 11;
      if (u > 7 || (lu === 'ruinas' && (u === 5 || u === 6)) || (lu === 'chaco' && u > 3)) continue;
      const d = DECO[[0, 0, 0, 1, 1, 2, 3, 4][u]];
      cx.drawImage(red(d, dpr * Z), i * 92 + ((q >> 8) % 52) - 20, j * 92 + ((q >> 16) % 52) - 20, 40, 40);
    }
  cx.globalCompositeOperation = 'lighter';
  const tit = 1 + Math.sin(t * 9) * 0.012 + Math.sin(t * 23) * 0.008;
  halo(LUZ, p.x, p.y, 210 * tit, 0.3 * (1 - G.alba) * (1 - 0.85 * G.x.oscK));
  if (G.w.farol) {
    const L = G.kai > 0 ? 6 : G.w.farol,
      r = ARMAS.farol.lv[L - 1].ar * G.S.area;
    halo(LUZ, p.x, p.y, r * 1.25, 0.42);
    cx.globalAlpha = 0.35;
    cx.strokeStyle = '#ffd37a';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(p.x, p.y, r, 0, TAU);
    cx.stroke();
  }
  prepCalma();
  for (const f of G.fu) if (!f.k) halo(LUZF, f.x, f.y, f.r * 1.5, 0.6 * f.sv * f.sv * Math.min(1, f.l * 2));
  if (G.kai > 0) {
    // Aura dorada del ka'i ladrillo y anillo con el tiempo que queda.
    const pu = D.des ? 1 : 1 + Math.sin(t * 10) * 0.06;
    halo(LUZ, p.x, p.y, 95 * pu, 0.45);
    cx.globalAlpha = 0.9;
    cx.strokeStyle = '#ffd37a';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.arc(p.x, p.y - 4, 34, -Math.PI / 2, -Math.PI / 2 + TAU * (G.kai / KAI));
    cx.stroke();
  }
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  noche(1);
  for (const f of G.fu) {
    const k = Math.min(1, f.l * 2, (f.m - f.l) * 6);
    if (f.k) {
      charco(f, k * f.sv, t);
      continue;
    }
    cx.globalAlpha = 0.5 * k;
    cx.fillStyle = '#ff6a24';
    cx.beginPath();
    cx.ellipse(f.x, f.y, f.r, f.r * 0.72, 0, 0, TAU);
    cx.fill();
    cx.globalAlpha = k;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + f.f,
        r = f.r * (i % 2 ? 0.72 : 0.34),
        hh = ((13 + Math.sin(t * 12 + i * 2) * 4) * f.r) / 44,
        x = f.x + Math.cos(a) * r,
        y = f.y + Math.sin(a) * r * 0.7;
      cx.fillStyle = i % 2 ? '#ff9b3d' : '#ffd566';
      cx.beginPath();
      cx.moveTo(x - 5, y);
      cx.quadraticCurveTo(x - 5, y - hh * 0.6, x, y - hh);
      cx.quadraticCurveTo(x + 5, y - hh * 0.6, x + 5, y);
      cx.fill();
    }
  }
  cx.globalAlpha = 1;
  peligros(t);
  if (lu === 'chaco') franjas();
  jefesSuelo(t);
  const vis = (o, m = 60) => Math.abs(o.x - ox) < vw + m && Math.abs(o.y - oy) < vh + m;
  for (const g of G.ge)
    if (vis(g)) {
      const r = g.v > 9 ? 6.5 : g.v > 3 ? 5.4 : g.v > 1 ? 4.6 : 3.9;
      cx.fillStyle = g.v > 9 ? '#ff8f5a' : g.v > 3 ? '#ffd75e' : g.v > 1 ? '#7fd3e0' : '#9be07f';
      cx.beginPath();
      cx.moveTo(g.x, g.y - r * 1.4);
      cx.quadraticCurveTo(g.x + r * 1.3, g.y, g.x, g.y + r);
      cx.quadraticCurveTo(g.x - r * 1.3, g.y, g.x, g.y - r * 1.4);
      cx.fill();
    }
  /* objetos: primero todos los halos, después los íconos */
  const tamOb = o => (o.t === 'cofre' ? 38 : o.t === 'moneda' ? 19 : o.t === 'kai' ? 32 : 28);
  cx.globalCompositeOperation = 'lighter';
  for (const o of G.ob) if (vis(o)) halo(LUZ, o.x, o.y + Math.sin(o.f * 4) * 2.5, tamOb(o) * 1.1, 0.5);
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  for (const o of G.ob)
    if (vis(o)) {
      const k = tamOb(o),
        y = o.y + Math.sin(o.f * 4) * 2.5;
      cx.drawImage(red(IS[o.t], (dpr * Z * k) / 48), o.x - k / 2, y - k / 2, k, k);
    }
  if (G.vis && vis(G.vis, 90)) {
    const v = G.vis,
      al = v.t === 'almacen';
    ov(cx, v.x, v.y + (al ? 36 : 27), al ? 50 : 17, al ? 11 : 6, '#0006');
    cx.globalCompositeOperation = 'lighter';
    halo(LUZ, v.x, v.y, al ? 120 : 55, 0.55);
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = 'source-over';
    esc(v.t, v.x, v.y - (al ? 8 : Math.abs(Math.sin(v.f * 9)) * 3), al ? 1 : 0.75, v.mi || 1);
  }
  avisosEmb(t);
  G.en.sort((a, b) => a.y - b.y);
  /* sombras de todas las criaturas en un solo trazo */
  cx.fillStyle = '#0005';
  cx.beginPath();
  for (const e of G.en) {
    if (!vis(e, 90)) continue;
    const sx = e.x,
      sy = e.y + e.r * (e.t === 'mbopi' || e.t === 'carancho' || e.t === 'mosquito' ? 1.9 : 1.05);
    cx.moveTo(sx + e.r * 0.9, sy);
    cx.ellipse(sx, sy, e.r * 0.9, e.r * 0.35, 0, 0, TAU);
  }
  cx.fill();
  /* halos de las élites en una sola pasada */
  cx.globalCompositeOperation = 'lighter';
  for (const e of G.en) if (e.el && vis(e, 90)) halo(LUZR, e.x, e.y, e.r * 2.6, 0.55);
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  let pj = false;
  columnasVisibles(ox - vw, oy - vh, ox + vw, oy + vh);
  for (const e of G.en) {
    if (!pj && e.y > p.y) {
      columnasHasta(p.y);
      jugador(t);
      pj = true;
    }
    if (!vis(e, 90)) continue;
    if (colsVis.length) columnasHasta(e.y);
    let id = e.t,
      ro = 0,
      sy = 1,
      tx = 0,
      dy = 0;
    if (((id === 'mboitui' || e.cv === 2) && e.int) || (e.cab && e.cab.int)) {
      if (!e.cab && !e.cv) {
        cx.globalAlpha = 0.55;
        ov(cx, e.x, e.y + 6, 34, 15, '#06181c');
        cx.globalAlpha = 1;
      }
      continue;
    }
    if (id === 'mbopi' || id === 'carancho') id += ((e.f * 9) | 0) % 2;
    else if (id === 'anima' || id === 'pora') {
      sy = 1 + Math.sin(e.f * 4) * 0.06;
      cx.globalAlpha = 0.88;
    } else if (id === 'tatu' && e.es === 2) {
      id = 'tatub';
      ro = e.f * 14 * (e.mi || 1);
    } else if (id === 'sapo') dy = -Math.max(0, Math.sin(e.f * 3.2)) * 9;
    else if (id === 'pirai') {
      dy = -Math.max(0, Math.sin(e.f * 4.5)) * 7;
      ro = Math.sin(e.f * 4.5) * 0.3;
    } else if (id === 'tejui') ro = e.f % 1.4 < 0.5 ? 0 : Math.sin(e.f * 16) * 0.15;
    else if (id === 'remolino') {
      sy = 1 + Math.sin(e.f * 8) * 0.08;
      e.mi = Math.sin(e.f * 6) > 0 ? 1 : -1;
    } else if (id === 'ataud') {
      ro = Math.sin(e.f * 6) * 0.1;
      dy = -Math.abs(Math.sin(e.f * 4)) * 4;
    } else if (id === 'mosquito') dy = Math.sin(e.f * 20) * 2;
    else if (id === 'seg' || id === 'segm' || id === 'cantaro') {
      // sin animación
    } else if (id === 'tronco' || id === 'cardon') ro = Math.sin(e.f * 4) * 0.08;
    else if (id === 'vibora') sy = 1 + Math.sin(e.f * 10) * 0.14;
    else ro = Math.sin(e.f * 9) * 0.06;
    if (e.int) cx.globalAlpha = e.t === 'jasy' ? clamp(e.cd / 0.45, 0.05, 1) : e.t === 'pora' ? 0.18 : 0.07;
    if (e.es === 1) tx = rnd(-2, 2);
    if (e.cv) [sy, dy] = asomaX(e);
    esc(id, e.x + tx, e.y + dy, e.k, e.mi || 1, ro, e.fl > 0 && !D.des && destella(e), sy);
    cx.globalAlpha = 1;
    if (e.el) {
      cx.fillStyle = '#0009';
      cx.fillRect(e.x - 20, e.y - e.r * 1.9, 40, 5);
      cx.fillStyle = '#e2592b';
      cx.fillRect(e.x - 20, e.y - e.r * 1.9, 40 * Math.max(0, e.hp / e.mx), 5);
    }
  }
  if (!pj) {
    columnasHasta(p.y);
    jugador(t);
  }
  columnasHasta(1e9);
  jefesAlto(t);
  if (lu === 'selva') {
    copasLugar(ox - vw, oy - vh, ox + vw, oy + vh);
    avisosEmb(t);
  }
  if (G.lu && G.w.luci) {
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < G.lu.length; i += 2) {
      halo(LUZV, G.lu[i], G.lu[i + 1], 24, evoluciones() > 1 ? 0.45 : 0.75);
    }
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < G.lu.length; i += 2) ov(cx, G.lu[i], G.lu[i + 1], 4.6, 4.6, '#f6ffd0');
  }
  for (const q of G.pr) {
    if (q.t === 'tr') {
      const k = q.bl ? 34 : 26,
        ro = Math.sin(q.g * 0.7) * (q.bl ? 0.12 : 0.25);
      if (q.bl) {
        // remolino del trompo bailarín
        cx.strokeStyle = '#e6c58e';
        cx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          cx.globalAlpha = 0.18 + i * 0.08;
          cx.beginPath();
          cx.arc(q.x, q.y + 6, q.ar * (0.35 + i * 0.3), -q.g * 0.5 + i * 2, -q.g * 0.5 + i * 2 + 1.7);
          cx.stroke();
        }
        cx.globalAlpha = 1;
      }
      ov(cx, q.x, q.y + k * 0.44, k * 0.3, k * 0.1, '#0006');
      cx.save();
      cx.translate(q.x, q.y);
      cx.rotate(ro);
      cx.drawImage(red(IS.trompo, (dpr * Z * k) / 48), -k / 2, -k / 2, k, k);
      cx.strokeStyle = '#fff9';
      cx.lineWidth = 1.4;
      cx.beginPath();
      cx.ellipse(0, -k * 0.08, k * 0.3, k * 0.09, 0, q.g % TAU, (q.g % TAU) + 1.5);
      cx.stroke();
      cx.restore();
    } else if (q.t === 'bo') {
      cx.save();
      cx.translate(q.x, q.y);
      cx.rotate(q.g);
      cx.drawImage(IS.bole, -q.r * 1.25, -q.r * 1.25, q.r * 2.5, q.r * 2.5);
      cx.restore();
    } else if (q.t === 'fl') {
      cx.save();
      cx.translate(q.x, q.y);
      cx.rotate(Math.atan2(q.vy, q.vx));
      cx.strokeStyle = q.ev ? '#ffb347' : '#e6d3b0';
      cx.lineWidth = 2.6;
      cx.beginPath();
      cx.moveTo(-14, 0);
      cx.lineTo(8, 0);
      cx.stroke();
      cx.fillStyle = q.ev ? '#ff6a24' : '#cfdadd';
      cx.beginPath();
      cx.moveTo(13, 0);
      cx.lineTo(6, -4);
      cx.lineTo(6, 4);
      cx.fill();
      cx.fillStyle = '#d9402c';
      cx.fillRect(-15, -3, 5, 6);
      cx.restore();
    } else if (q.t === 'gu') {
      const u = Math.min(1, q.tt / q.du),
        hh = Math.sin(Math.PI * u) * 46;
      ov(cx, q.x, q.y, 6, 2.5, '#0006');
      ov(cx, q.x, q.y - hh, 6, 7, '#7fd3e0');
      ov(cx, q.x - 1.5, q.y - hh - 2, 2, 2.4, '#e8fbff');
    } else if (q.t === 'br') ov(cx, q.x, q.y, 4, 4, '#ffb347');
    else {
      ov(cx, q.x - q.vx * 0.02, q.y - q.vy * 0.02, 3.6, 3.6, '#ffffff55');
      ov(cx, q.x, q.y, 5, 5, '#dfe7e8');
    }
  }
  /* halos de flechas de fuego y de balas especiales en una sola pasada */
  cx.globalCompositeOperation = 'lighter';
  for (const q of G.pr) if (q.t === 'fl' && q.ev) halo(LUZF, q.x, q.y, 22, 0.7);
  for (const b of G.eb) if (b.hm && vis(b, 30)) halo(LUZ, b.x, b.y, 30, 0.9);
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  const sb = dpr * Z;
  for (const b of G.eb) {
    if (b.lz) {
      soga(b.lz, b.x, b.y);
      continue;
    }
    if (!vis(b, 30)) continue;
    if (b.hm) {
      cx.save();
      cx.translate(b.x, b.y);
      cx.rotate(t * 5);
      cx.fillStyle = '#ffe27a';
      cx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU,
          s = i % 2 ? 4 : 10;
        cx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      }
      cx.fill();
      cx.restore();
      ov(cx, b.x, b.y, 2.6, 2.6, '#fff');
      continue;
    }
    cx.drawImage(red(balaS(b.c || '#ff5d45'), sb), b.x - 9, b.y - 9, 18, 18);
  }
  if (p.tir > 0 && p.tirE && !p.tirE.dead) soga(p.tirE, p.x, p.y - 2);
  for (const e of G.ef) {
    const k = e.l / e.m;
    cx.globalAlpha = k;
    if (e.t === 'arco') {
      const q = 1 - k,
        a = e.ev ? Math.PI : 1.2;
      cx.strokeStyle = e.ev ? '#ffe09a' : '#eef6f6';
      for (let i = 0; i < 3; i++) {
        cx.lineWidth = e.ar * 0.2 * (1 - i * 0.28);
        cx.globalAlpha = k * (0.28 + i * 0.22);
        cx.beginPath();
        cx.arc(p.x, p.y, e.ar * (0.82 + q * 0.1), e.a - a + q * 0.5, e.a + a * Math.min(1, 0.2 + q * 2.2));
        cx.stroke();
      }
    } else if (e.t === 'rayo') {
      cx.globalCompositeOperation = 'lighter';
      if (!D.des) halo(LUZ, e.x, e.y, e.ar * 1.5, k * 0.8);
      cx.globalAlpha = k;
      cx.globalCompositeOperation = 'source-over';
      for (const [c, w] of [
        ['#ffe066', 7],
        ['#fff', 2.6]
      ]) {
        cx.strokeStyle = c;
        cx.lineWidth = w;
        cx.beginPath();
        cx.moveTo(e.x, e.y);
        e.pt.forEach((d, i) => cx.lineTo(e.x + d * (i + 1) * 0.5, e.y - (i + 1) * 62));
        cx.stroke();
      }
    } else if (e.t === 'onda') {
      cx.strokeStyle = '#ffd37a';
      cx.lineWidth = 14 * k;
      cx.beginPath();
      cx.arc(e.x, e.y, e.r * (1 - k * k), 0, TAU);
      cx.stroke();
    } else if (e.t === 'grito') {
      cx.strokeStyle = '#e8e4f0';
      for (let i = 0; i < 3; i++) {
        cx.lineWidth = 3 * k;
        cx.beginPath();
        cx.arc(e.x, e.y, e.r * (1 - k) * (0.5 + i * 0.25), 0, TAU);
        cx.stroke();
      }
    } else if (e.t === 'agua') {
      cx.strokeStyle = '#9fe6f2';
      cx.lineWidth = 6 * k;
      cx.beginPath();
      cx.ellipse(e.x, e.y, e.r * (1.1 - k * 0.6), e.r * (1.1 - k * 0.6) * 0.75, 0, 0, TAU);
      cx.stroke();
    } else if (e.t === 'ondita' || e.t === 'polvo') {
      cx.globalAlpha = k * 0.7;
      cx.strokeStyle = e.t === 'polvo' ? '#e6c58e' : '#cfeef2';
      cx.lineWidth = e.t === 'polvo' ? 5 * k : 1.8;
      cx.beginPath();
      cx.ellipse(e.x, e.y, 5 + e.r * (1 - k), (5 + e.r * (1 - k)) * 0.5, 0, 0, TAU);
      cx.stroke();
    } else if (e.t === 'sube') {
      cx.globalCompositeOperation = 'lighter';
      halo(LUZ, p.x, p.y, 170 * (1.2 - k), k * 0.7);
      cx.globalCompositeOperation = 'source-over';
      cx.globalAlpha = k;
      cx.strokeStyle = '#ffd37a';
      for (let i = 0; i < 2; i++) {
        cx.lineWidth = 5 * k;
        cx.beginPath();
        cx.arc(p.x, p.y, (1 - k) * (110 + i * 60) + 10, 0, TAU);
        cx.stroke();
      }
    }
  }
  cx.globalAlpha = 1;
  for (const f of G.fx) {
    cx.globalAlpha = Math.min(1, f.l * 4);
    cx.fillStyle = f.c;
    cx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
  }
  cx.globalAlpha = 1;
  encima(t);
  noche(0.45);
  if (G.x.oscK > 0.01) {
    noche(G.x.oscK * 0.85);
    ojosPombero(t);
  }
  cx.textAlign = 'center';
  cx.lineWidth = 3;
  cx.strokeStyle = '#000a';
  let fuente = '';
  for (const x of G.tx) {
    if (sobreVos(x)) continue;
    cx.globalAlpha = Math.min(1, x.l * 3);
    const f = x.g ? FUENTE_G : FUENTE_C;
    if (f !== fuente) cx.font = fuente = f;
    cx.strokeText(x.s, x.x, x.y);
    cx.fillStyle = x.c;
    cx.fillText(x.s, x.x, x.y);
  }
  cx.globalAlpha = 1;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (modo === 'menu') {
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const x = (Math.sin(t * 0.13 + i * 2.4) * 0.5 + 0.5) * W,
        y = (Math.sin(t * 0.17 + i * 1.7) * 0.5 + 0.5) * H;
      halo(LUZV, x, y, 16, (Math.sin(t * 1.6 + i * 1.9) * 0.5 + 0.5) * 0.8);
    }
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = 'source-over';
  }
  if (G.alba > 0) {
    cx.globalAlpha = G.alba * 0.3;
    cx.fillStyle = '#ffb27a';
    cx.fillRect(0, 0, W, H);
    cx.globalAlpha = 1;
  }
  if (G.flash > 0 && !D.des) {
    cx.globalAlpha = Math.min(0.55, G.flash) * (D.tem ? 1 : 0.4);
    cx.fillStyle = '#fff3d6';
    cx.fillRect(0, 0, W, H);
    cx.globalAlpha = 1;
  }
  if (G.rojo > 0) {
    cx.globalAlpha = Math.max(0, G.rojo) * (D.des ? 0.5 : 1);
    cx.strokeStyle = '#e2382a';
    cx.lineWidth = 26;
    cx.strokeRect(0, 0, W, H);
    cx.globalAlpha = 1;
  }
  if (modo === 'juego') {
    const fl = (o, c) => {
      const dx = (o.x - ox) * Z,
        dy = (o.y - oy) * Z;
      if (Math.abs(dx) < W / 2 && Math.abs(dy) < H / 2) return;
      const k = Math.min((W / 2 - 26) / Math.abs(dx || 1), (H / 2 - 90) / Math.abs(dy || 1)),
        a = Math.atan2(dy, dx);
      cx.save();
      cx.translate(W / 2 + dx * k, H / 2 + dy * k);
      cx.rotate(a);
      cx.fillStyle = c;
      cx.beginPath();
      cx.moveTo(13, 0);
      cx.lineTo(-9, -10);
      cx.lineTo(-4, 0);
      cx.lineTo(-9, 10);
      cx.fill();
      cx.restore();
    };
    if (G.jefe && !G.jefe.int) fl(G.jefe, '#ff5d45');
    if (G.vis) fl(G.vis, '#9fe08f');
    for (const o of G.ob) if (o.t === 'cofre') fl(o, '#ffc45e');
    if (G.jefe && G.jefe.cv === 2) fl({ x: G.jefe.cx, y: G.jefe.cy }, '#ff5d45');
    if (G.x.bas) fl(G.x.bas, '#ffe27a');
    if (G.x.pin && G.x.pin.cd <= 0) fl(G.x.pin, '#9fe08f');
    if (lu === 'selva' && p.hp < G.S.vida * 0.5) {
      const l = claroCerca(p.x, p.y, 1);
      if (l && l.d > l.c.r) fl(l.c, '#cfe89a');
    }
    const j = IN.j;
    if (j) {
      cx.globalAlpha = 0.28;
      cx.lineWidth = 3;
      cx.strokeStyle = '#f4e8d0';
      cx.beginPath();
      cx.arc(j.x, j.y, RJ, 0, TAU);
      cx.stroke();
      cx.globalAlpha = 0.5;
      ov(cx, j.x + IN.kx, j.y + IN.ky, 22, 22, '#f4e8d0');
      cx.globalAlpha = 1;
    }
  }
}
function avisosEmb(t) {
  /* avisos de embestida */
  for (const e of G.en)
    if (e.es === 1 && !e.dead) {
      const l = e.jf ? 250 : 150;
      cx.globalAlpha = D.des ? 0.45 : 0.35 + 0.2 * Math.sin(t * 30);
      cx.strokeStyle = '#ff5a3c';
      cx.lineWidth = e.r * 1.2;
      cx.lineCap = 'round';
      cx.beginPath();
      cx.moveTo(e.x, e.y);
      cx.lineTo(e.x + Math.cos(e.an) * l, e.y + Math.sin(e.an) * l);
      cx.stroke();
    }
  cx.globalAlpha = 1;
}
function llamas(f, k, t) {
  cx.globalAlpha = 0.5 * k;
  cx.fillStyle = '#ff6a24';
  cx.beginPath();
  cx.ellipse(f.x, f.y, f.r, f.r * 0.72, 0, 0, TAU);
  cx.fill();
  cx.globalAlpha = k;
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + f.f,
      r = f.r * (i % 2 ? 0.72 : 0.34),
      hh = ((13 + Math.sin(t * 12 + i * 2) * 4) * f.r) / 44,
      x = f.x + Math.cos(a) * r,
      y = f.y + Math.sin(a) * r * 0.7;
    cx.fillStyle = i % 2 ? '#ff9b3d' : '#ffd566';
    cx.beginPath();
    cx.moveTo(x - 5, y);
    cx.quadraticCurveTo(x - 5, y - hh * 0.6, x, y - hh);
    cx.quadraticCurveTo(x + 5, y - hh * 0.6, x + 5, y);
    cx.fill();
  }
  cx.globalAlpha = 1;
}
function charco(f, k, t) {
  if (f.k === 'agua') {
    cx.globalAlpha = 0.42 * k;
    cx.fillStyle = '#7fd3e0';
    cx.beginPath();
    cx.ellipse(f.x, f.y, f.r, f.r * 0.72, 0, 0, TAU);
    cx.fill();
    cx.globalAlpha = 0.7 * k;
    cx.strokeStyle = '#d8f6ff';
    cx.lineWidth = 1.6;
    const q = (t * 0.8 + f.f) % 1;
    cx.beginPath();
    cx.ellipse(f.x, f.y, f.r * q, f.r * 0.72 * q, 0, 0, TAU);
    cx.stroke();
  } else {
    cx.globalAlpha = 0.75 * k;
    cx.strokeStyle = f.ev ? '#ffe9b0' : '#f4e8d0';
    cx.lineWidth = f.ev ? 2 : 1.4;
    cx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + f.f;
      cx.moveTo(f.x, f.y);
      cx.lineTo(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * 0.75);
    }
    cx.stroke();
    for (const s of [0.35, 0.65, 0.95]) {
      cx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * TAU + f.f,
          q = f.r * s * (i % 2 ? 0.9 : 1);
        cx[i ? 'lineTo' : 'moveTo'](f.x + Math.cos(a) * q, f.y + Math.sin(a) * q * 0.75);
      }
      cx.stroke();
    }
    ov(cx, f.x, f.y, f.r * 0.12, f.r * 0.09, f.ev ? '#d9402c' : '#ffc45e');
  }
  cx.globalAlpha = 1;
}
function peligros(t) {
  for (const h of G.hz) {
    if (h.w > 0) {
      const q = D.des ? 0.7 : 0.5 + 0.5 * Math.sin(t * 20),
        u = 1 - h.w / h.w0;
      cx.globalAlpha = 0.16 + 0.12 * q;
      cx.fillStyle = '#ff4a30';
      cx.beginPath();
      cx.ellipse(h.x, h.y, h.r, h.r * 0.75, 0, 0, TAU);
      cx.fill();
      cx.globalAlpha = 0.8;
      cx.strokeStyle = '#ff6a4a';
      cx.lineWidth = 2.5;
      cx.stroke();
      cx.globalAlpha = 0.55;
      cx.beginPath();
      cx.ellipse(h.x, h.y, h.r * u, h.r * 0.75 * u, 0, 0, TAU);
      cx.stroke();
    } else if (h.k === 'tumba' || h.k === 'raiz') zonaX(h, t);
    else if (h.k === 'agua') {
      cx.globalAlpha = 0.7 * Math.min(1, h.l * 5);
      cx.fillStyle = '#9fe6f2';
      cx.beginPath();
      cx.ellipse(h.x, h.y, h.r, h.r * 0.75, 0, 0, TAU);
      cx.fill();
    } else llamas({ x: h.x, y: h.y, r: h.r, f: h.x * 0.1 }, Math.min(1, h.l * 2, (0.4 - h.w) * 6 + 1), t);
  }
  cx.globalAlpha = 1;
}
function soga(e, x2, y2) {
  const x1 = e.x + 11 * (e.mi || 1),
    y1 = e.y + 14,
    mx = (x1 + x2) / 2 + (y2 - y1) * 0.12,
    my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
  for (const [c, w] of [
    ['#4f5c34', 5.5],
    ['#93a36a', 3.5]
  ]) {
    cx.strokeStyle = c;
    cx.lineWidth = w;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(x1, y1);
    cx.quadraticCurveTo(mx, my, x2, y2);
    cx.stroke();
  }
  ov(cx, x2, y2, 3.4, 3.4, '#93a36a');
}
function noche(k) {
  const p = 1 - G.alba;
  if (p <= 0) return;
  cx.save();
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.globalAlpha = k * p;
  cx.drawImage(sombra, 0, 0, W, H);
  cx.restore();
}
function jugador(t) {
  const p = G.p,
    b = p.mov ? Math.abs(Math.sin(p.mov)) * 3.5 : 0;
  cx.fillStyle = '#0006';
  cx.beginPath();
  cx.ellipse(p.x, p.y + 18, 12, 4.5, 0, 0, TAU);
  cx.fill();
  if (p.inv > 0 && modo === 'juego') {
    // sin destellos: transparencia fija y un anillo en vez del parpadeo
    if (D.des) {
      cx.strokeStyle = '#f4e8d0';
      cx.lineWidth = 1.5;
      cx.beginPath();
      cx.arc(p.x, p.y - 4, 26, 0, TAU);
      cx.globalAlpha = 0.6;
      cx.stroke();
      cx.globalAlpha = 0.7;
    } else if (((t * 18) | 0) % 2) cx.globalAlpha = 0.45;
  }
  esc(
    D.p,
    p.x,
    p.y - 4 - b,
    modo === 'menu' ? 1.5 : 1,
    p.fx,
    p.mov ? Math.sin(p.mov) * 0.07 : 0,
    0,
    p.mov ? 1 : 1 + Math.sin(t * 2.5) * 0.02
  );
  cx.globalAlpha = 1;
  agarre(t);
  if (p.des > 0)
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * 2.1;
      ov(cx, p.x + Math.cos(a) * 11, p.y - 36 + Math.sin(a) * 3.5, 2.2, 2.2, '#d8d0f0');
    }
  if (modo !== 'menu') {
    const k = clamp(p.hp / G.S.vida, 0, 1);
    cx.fillStyle = '#000a';
    cx.fillRect(p.x - 19, p.y + 25, 38, 6);
    cx.fillStyle = k > 0.5 ? '#7fbf7a' : k > 0.25 ? '#ffc45e' : '#ff5d45';
    cx.fillRect(p.x - 18, p.y + 26, 36 * k, 4);
  }
}
