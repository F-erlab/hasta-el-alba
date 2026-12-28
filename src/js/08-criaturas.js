// Criaturas: comportamiento de cada criatura y de cada jefe.
function embiste(e, dt, d, a, o) {
  /* carga con aviso previo */
  if (e.es === 1) {
    e.cd -= dt;
    if (e.cd <= 0) {
      e.es = 2;
      e.cd = o.du;
      son('tajo');
    }
    return [0, 0];
  }
  if (e.es === 2) {
    e.cd -= dt;
    if (e.cd <= 0) {
      e.rep = (e.rep || 0) + 1;
      if (e.rep < (o.n || 1)) {
        e.es = 1;
        e.cd = o.av * 0.7;
        e.an = a;
      } else {
        e.rep = 0;
        e.es = 0;
        e.cd = o.cd;
      }
    }
    return [Math.cos(e.an) * o.v, Math.sin(e.an) * o.v];
  }
  e.cd -= dt;
  if (e.cd <= 0 && d < o.r) {
    e.es = 1;
    e.cd = o.av;
    e.an = a;
    return [0, 0];
  }
  return null;
}
function enemigos(dt) {
  const p = G.p,
    lej = hyp(W, H) / 2 / Z + 190;
  for (const e of G.en) {
    if (e.dead) continue;
    e.f += dt;
    if (e.fl > 0) e.fl -= dt;
    if (e.t === 'cantaro') {
      if (hyp(e.x - p.x, e.y - p.y) > lej * 1.6) e.dead = 1;
      else if (hyp(e.x - p.x, e.y - p.y) < e.r + 14) mata(e);
      continue;
    }
    if (e.cab) {
      e.int = e.cab.int;
      const q = e.cab.tr[Math.min(e.i * 7, e.cab.tr.length - 1)];
      if (q) {
        e.x = q[0];
        e.y = q[1];
      }
      if (!e.int && hyp(e.x - p.x, e.y - p.y) < e.r + 9) dana(e.dm);
      continue;
    }
    const dx = p.x - e.x,
      dy = p.y - e.y,
      d = hyp(dx, dy) || 1,
      a = Math.atan2(dy, dx);
    let vx = (dx / d) * e.sp,
      vy = (dy / d) * e.sp,
      m;
    if (e.at > 0) {
      e.at -= dt;
      vx = vy = 0;
    } else if (G.paz > 0 && !e.jf) {
      // el Pombero las espanta: se alejan hasta salir de la vista y no lastiman
      const k = d < lej - 110 ? -1.5 : 0;
      vx *= k;
      vy *= k;
      e.es = 0;
      e.int = 0;
      if (e.rx && (e.vida -= dt) < 0) e.dead = 1;
    } else if (e.rx) {
      vx = e.rx;
      vy = e.ry;
      if ((e.vida -= dt) < 0) e.dead = 1;
    } else if (d > lej) {
      [e.x, e.y] = borde();
      if (e.tr) e.tr.length = 0;
      continue;
    } else
      switch (e.t) {
        case 'vibora': {
          const s = Math.sin(e.f * 5) * 0.9;
          [vx, vy] = [vx - vy * s, vy + vx * s];
          break;
        }
        case 'mbopi':
          vy += Math.sin(e.f * 7) * 26;
          break;
        case 'jabali':
          m = embiste(e, dt, d, a, { v: 270, r: 200, av: 0.8, du: 0.65, cd: 3 });
          break;
        case 'lechuza':
          if (d < 150) {
            vx *= -0.7;
            vy *= -0.7;
          } else if (d < 210) {
            const q = vx;
            vx = -vy * 0.7;
            vy = q * 0.7;
          }
          if ((e.cd -= dt) < 0 && d < 300) {
            e.cd = 3.2;
            bala(e.x, e.y, a, 135, e.dm);
          }
          break;
        case 'carancho':
          m = embiste(e, dt, d, a, { v: 300, r: 170, av: 0.35, du: 0.45, cd: 2.6 });
          vy += Math.sin(e.f * 7) * 20;
          break;
        case 'tatu':
          m = embiste(e, dt, d, a, { v: 270, r: 230, av: 0.45, du: 0.9, cd: 3.4 });
          break;
        case 'yacare':
          m = embiste(e, dt, d, a, { v: 250, r: 190, av: 0.55, du: 0.7, cd: 3.2 });
          break;
        case 'remolino': {
          const w = Math.sin(e.f * 1.3) * 1.8;
          [vx, vy] = [vx - vy * w, vy + vx * w];
          const q = hyp(vx, vy) / e.sp || 1; // q = 0 si la criatura está justo encima del jugador
          vx /= q;
          vy /= q;
          break;
        }
        case 'cardon':
          if ((e.cd -= dt) < 0 && d < 360) {
            e.cd = 3.6;
            const o = (e.f | 0) % 2 ? TAU / 8 : 0;
            for (let i = 0; i < 4; i++) bala(e.x, e.y, o + (i * TAU) / 4, 125, e.dm * 0.6, '#b9e07a');
          }
          break;
        case 'mosquito':
          vx += Math.cos(e.f * 9) * 40;
          vy += Math.sin(e.f * 11) * 40;
          break;
        case 'pirai': {
          // avanza a tirones, como si saltara fuera del agua
          const q = 0.35 + Math.max(0, Math.sin(e.f * 4.5)) * 2.2;
          vx *= q;
          vy *= q;
          break;
        }
        case 'jaguarete':
          m = embiste(e, dt, d, a, { v: 360, r: 240, av: 0.5, du: 0.45, cd: 2.4 });
          break;
        case 'tejui': {
          // corre en zigzag, se frena a mirar y vuelve a correr
          if (e.f % 1.4 < 0.5) vx = vy = 0;
          else {
            const s = Math.sin(e.f * 8) * 0.5;
            [vx, vy] = [(vx - vy * s) * 1.6, (vy + vx * s) * 1.6];
          }
          break;
        }
        case 'jagua':
          m = embiste(e, dt, d, a, { v: 300, r: 150, av: 0.35, du: 0.35, cd: 1.8 });
          break;
        case 'mono':
          // mantiene distancia y tira piedras
          if (d < 140) {
            vx *= -0.8;
            vy *= -0.8;
          } else if (d < 220) {
            const q = vx;
            vx = -vy * 0.6;
            vy = q * 0.6;
          }
          if ((e.cd -= dt) < 0 && d < 320) {
            e.cd = 2.6;
            bala(e.x, e.y, a, 170, e.dm, '#9a8a7a');
          }
          break;
        case 'sapo': {
          const q = Math.max(0, Math.sin(e.f * 3.2)) * 2.4;
          vx *= q;
          vy *= q;
          break;
        }
        case 'pora':
          e.int = e.f % 4.6 > 3.3;
          e.gr = (e.gr ?? rnd(2, 6)) - dt;
          if (e.gr < 0) {
            e.gr = rnd(6, 9);
            if (!e.int && d < 170 && !(p.des > 0) && !(G.gcd > G.t)) {
              G.gcd = G.t + 3;
              p.des = 1.3;
              texto(e.x, e.y - 36, '¡Aaay!', '#e8e4f0', 1);
              son('jefe', 0.8);
              G.ef.push({ t: 'grito', x: e.x, y: e.y, r: 170, l: 0.45, m: 0.45 });
            }
          }
          break;
        case 'jasy': {
          const f = e.hp < e.mx / 2;
          if (e.es === 3) {
            vx = vy = 0;
            e.cd -= dt;
            e.int = 1;
            if (e.cd <= 0) {
              const b = R() * TAU;
              e.x = p.x + Math.cos(b) * 170;
              e.y = p.y + Math.sin(b) * 170;
              e.es = 0;
              e.int = 0;
              e.cd = f ? 3.2 : 4.4;
              const n = f ? 14 : 10;
              for (let i = 0; i < n; i++) bala(e.x, e.y, (i / n) * TAU + e.f, 135, e.dm * 0.6, '#ffd75e');
              chispas(e.x, e.y, '#ffd75e', 22, 170);
              son('toma');
              const q = Math.atan2(p.y - e.y, p.x - e.x);
              if (NUEVO.jefes) dejaBaston(e);
              for (const s of [-0.6, 0.6])
                G.eb.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(q + s) * 115,
                  vy: Math.sin(q + s) * 115,
                  l: 4.5,
                  dm: e.dm * 0.6,
                  hm: 1,
                  r: 7
                });
            }
          } else {
            e.cd -= dt;
            if (e.cd < 0) {
              e.es = 3;
              e.cd = 0.45;
              son('jefe', 0.5);
            }
          }
          e.su = (e.su || 6) - dt;
          if (e.su < 0) {
            e.su = 9;
            for (let i = 0; i < 3; i++) crea(G.m.cerco, e.x + rnd(-70, 70), e.y + rnd(-70, 70));
          }
          break;
        }
        case 'teju': {
          if (e.can > G.t) {
            vx = vy = 0;
            break;
          }
          if (NUEVO.jefes && cueva(e, dt, d)) {
            vx = vy = 0;
            break;
          }
          const cz = NUEVO.jefes ? cabezas(e, dt, d) : 0;
          if (cz) {
            vx *= cz > 1 ? 0.5 : 0;
            vy *= cz > 1 ? 0.5 : 0;
            break;
          }
          const f = e.hp < e.mx / 2;
          if (f) {
            vx *= 1.35;
            vy *= 1.35;
          }
          e.cd -= dt;
          const ab = abanico(e, a);
          if (ab) {
            e.cd = f ? 2.2 : 3;
            for (let i = -3; i <= 3; i++) bala(e.x, e.y, ab[0] + i * 0.17, 175, e.dm * 0.6, '#ff8a30');
            son('rayo');
          }
          e.su = (e.su || 4) - dt;
          if (e.su < 0) {
            e.su = f ? 3.2 : 4.6;
            for (let i = 0; i < (f ? 4 : 3); i++)
              peligro(
                p.x + (i ? rnd(-90, 90) : 0),
                p.y + (i ? rnd(-90, 90) : 0),
                44,
                1.1,
                2.6,
                e.dm * 0.5,
                'fuego'
              );
          }
          break;
        }
        case 'kurupi': {
          if (NUEVO.jefes) raices(e, dt);
          const f = e.hp < e.mx / 2;
          if (e.es === 1) {
            vx = vy = 0;
            e.cd -= dt;
            if (e.cd <= 0) {
              e.es = 0;
              e.cd = f ? 2 : 3;
              G.eb.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(e.an) * 430,
                vy: Math.sin(e.an) * 430,
                l: 1.1,
                dm: e.dm * 0.5,
                lz: e,
                r: 10
              });
              son('tajo');
            }
          } else {
            e.cd -= dt;
            if (e.cd < 0 && d < 360) {
              e.es = 1;
              e.cd = 0.7;
              e.an = a;
            }
          }
          e.su = (e.su || 6) - dt;
          if (e.su < 0) {
            e.su = 9;
            for (let i = 0; i < 5; i++) crea(G.m.cerco, e.x + rnd(-60, 60), e.y + rnd(-60, 60));
          }
          break;
        }
        case 'mboitui': {
          const f = e.hp < e.mx / 2;
          if (e.dv > 0) {
            e.dv -= dt;
            e.int = 1;
            vx *= 1.5;
            vy *= 1.5;
            if (e.dv <= 0) {
              peligro(p.x, p.y, 78, 0.95, 0.2, e.dm * 1.2, 'agua');
              e.em = { x: p.x, y: p.y, t: 0.95 };
            }
          } else if (e.em) {
            vx = vy = 0;
            e.em.t -= dt;
            if (e.em.t <= 0) {
              e.x = e.em.x;
              e.y = e.em.y;
              e.em = null;
              e.int = 0;
              e.tr = Array.from({ length: 80 }, () => [e.x, e.y]);
              const n = f ? 20 : 14;
              if (NUEVO.jefes) marea(e);
              else for (let i = 0; i < n; i++) bala(e.x, e.y, (i / n) * TAU, 130, e.dm * 0.6, '#7fd3e0');
              chispas(e.x, e.y, '#9fe6f2', 30, 220);
              G.tem = 0.45;
              son('bomba');
            }
          } else {
            const s = d < 130 ? 1.6 : Math.sin(e.f * 1.1) * 1.1 + 0.5;
            [vx, vy] = [vx - vy * s, vy + vx * s];
            const q = hyp(vx, vy) / e.sp || 1; // q = 0 si la criatura está justo encima del jugador
            vx /= q;
            vy /= q;
            e.cd -= dt;
            if (e.cd < 0) {
              e.cd = f ? 1.2 : 1.7;
              for (let i = -2; i <= 2; i++) bala(e.x, e.y, a + i * 0.2, 170, e.dm * 0.6, '#9be07f');
              son('tiro');
            }
            e.zb = (e.zb ?? 6) - dt;
            if (e.zb < 0) {
              e.zb = f ? 5 : 7;
              e.dv = 2;
              son('jefe');
            }
            e.su = (e.su || 5) - dt;
            if (e.su < 0) {
              e.su = 8;
              for (let i = 0; i < 3; i++) crea('sapo', e.x + rnd(-60, 60), e.y + rnd(-60, 60));
            }
          }
          if (!e.em) {
            e.tt = (e.tt || 0) - dt;
            if (e.tt <= 0) {
              e.tt = 0.028;
              e.tr.unshift([e.x, e.y]);
              if (e.tr.length > 80) e.tr.pop();
            }
          }
          break;
        }
        case 'pombero': {
          if (NUEVO.jefes) {
            [vx, vy] = pomberoX(e, dt, d, a);
            break;
          }
          const f = e.hp < e.mx / 2;
          e.iv = (e.iv ?? 5) - dt;
          if (e.int) {
            vx *= 1.7;
            vy *= 1.7;
            [vx, vy] = [vx * 0.5 - vy * 0.8, vy * 0.5 + vx * 0.8];
            if (e.iv <= 0) {
              e.int = 0;
              const k = hyp(p.dx, p.dy) || 1;
              e.x = p.x - (p.dx / k) * 130;
              e.y = p.y - (p.dy / k) * 130;
              e.es = 1;
              e.cd = 0.5;
              e.an = Math.atan2(p.y - e.y, p.x - e.x);
              e.iv = f ? 4.5 : 6;
              if (f) for (let i = 0; i < 12; i++) bala(e.x, e.y, (i / 12) * TAU, 130, e.dm * 0.5, '#c9a0ff');
              son('jefe');
            }
          } else if (e.es === 0 && e.iv <= 0) {
            e.int = 1;
            e.iv = 2.4;
            chispas(e.x, e.y, '#56463c', 18, 140);
            son('tajo');
          }
          if (!e.int) m = embiste(e, dt, d, a, { v: 440, r: 0, av: 0.5, du: 0.55, cd: 1, n: f ? 2 : 1 });
          e.su = (e.su || 8) - dt;
          if (e.su < 0 && !e.int) {
            e.su = 9;
            texto(e.x, e.y - 44, '¡fiii!', '#e8dcc0', 1);
            for (let i = 0; i < 8; i++) crea('mbopi', e.x + rnd(-80, 80), e.y + rnd(-80, 80));
          }
          break;
        }
        case 'aoao':
          m = embiste(e, dt, d, a, {
            v: 370,
            r: 330,
            av: 0.65,
            du: 0.62,
            cd: 2.8,
            n: e.hp < e.mx / 2 ? 3 : 2
          });
          e.su = (e.su || 4) - dt;
          if (e.su < 0) {
            e.su = 7;
            for (let i = 0; i < 6; i++) crea('cria', e.x + rnd(-50, 50), e.y + rnd(-50, 50));
          }
          break;
        case 'monai': {
          if (NUEVO.jefes) antenas(e, dt, d);
          const s = d < 130 ? 1.6 : Math.sin(e.f * 1.1) * 1.1 + 0.5;
          [vx, vy] = [vx - vy * s, vy + vx * s];
          const q = hyp(vx, vy) / e.sp || 1; // q = 0 si la criatura está justo encima del jugador
          vx /= q;
          vy /= q;
          e.cd -= dt;
          if (e.cd < 0) {
            const f = e.hp < e.mx / 2;
            e.nt = (e.nt || 0) + 1;
            if (e.nt % 3 === 0) {
              for (let i = 0; i < (f ? 18 : 13); i++)
                bala(e.x, e.y, (i / (f ? 18 : 13)) * TAU, 115, e.dm * 0.7);
              e.cd = 2;
            } else {
              for (let i = -1; i < 2; i++) bala(e.x, e.y, a + i * 0.26, 165, e.dm * 0.7);
              e.cd = f ? 1 : 1.4;
            }
            son('tiro');
          }
          e.tt = (e.tt || 0) - dt;
          if (e.tt <= 0) {
            e.tt = 0.028;
            e.tr.unshift([e.x, e.y]);
            if (e.tr.length > 80) e.tr.pop();
          }
          break;
        }
        case 'luison': {
          if (NUEVO.jefes && (m = cazaLuison(e, dt, d, a))) break;
          const f = e.hp < e.mx * 0.5;
          m = embiste(e, dt, d, a, {
            v: (f ? 480 : 420) * (e.manso ? MANSO.v : 1),
            r: 400,
            av: f ? 0.45 : 0.6,
            du: 0.55,
            cd: f ? 2 : 2.8,
            n: f ? 4 : 3
          });
          e.su = (e.su || 3) - dt;
          if (e.su < 0 && e.es === 0) {
            e.su = f ? 4 : 5.5;
            son('jefe');
            for (let i = 0; i < (f ? 20 : 14); i++)
              bala(e.x, e.y, (i / (f ? 20 : 14)) * TAU + e.f, 125, e.dm * 0.6);
            for (let i = 0; i < 4; i++) crea('anima', e.x + rnd(-70, 70), e.y + rnd(-70, 70));
          }
        }
      }
    if (m) [vx, vy] = m;
    const sl = (e.sl > G.t ? (e.jf ? Math.max(0.7, e.slk) : e.slk) : 1) * frenoLugar(e);
    e.x += (vx * sl + e.kx) * dt;
    e.y += (vy * sl + e.ky) * dt;
    if (enLugar('ruinas')) terrenoCriatura(e, dt);
    const fr = Math.pow(0.0015, dt);
    e.kx *= fr;
    e.ky *= fr;
    if (!e.rx && !e.jf)
      for (const o of CE[celda(e.x, e.y)]) {
        if (o === e || o.dead || o.t === 'cantaro' || o.cab) continue;
        const qx = e.x - o.x,
          qy = e.y - o.y,
          q = qx * qx + qy * qy,
          k = (e.r + o.r) * 0.82;
        if (q < k * k && q > 0.01) {
          const s = Math.sqrt(q),
            u = ((k - s) / s) * 0.18;
          e.x += qx * u;
          e.y += qy * u;
        }
      }
    if (e.es !== 2) e.mi = dx < 0 ? -1 : 1;
    else e.mi = vx < 0 ? -1 : 1;
    if (d < e.r + 9 && !e.int && !(G.paz > 0 && !e.jf) && !(e.at > 0) && !e.cv && !(e.can > G.t)) dana(e.dm);
  }
}
