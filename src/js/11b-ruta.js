// Ruta del alba: una noche por departamento de Paraguay. Ganar uno abre sus vecinos.
/* ───────── ruta del alba ───────── */

/* Variantes: multiplican vida (hp) y velocidad (sp) de las criaturas, ritmo de
   aparición (rit), monedas (mon), experiencia (xp) y curación (cur). */
const VR0 = { hp: 1, sp: 1, rit: 1, mon: 1, xp: 1, cur: 1 };
const VARS = {
  horda: { n: 'En manada', d: 'Aparecen 40 % más criaturas y sueltan 30 % más monedas.', rit: 1.4, mon: 1.3 },
  duras: { n: 'Cuero duro', d: 'Las criaturas, también las que brillan, tienen 35 % más vida y dan 30 % más experiencia. A los jefes no les cambia.', hp: 1.35, xp: 1.3 },
  rapidas: { n: 'Patas ligeras', d: 'Las criaturas corren 18 % más rápido. Los jefes, igual que siempre.', sp: 1.18 },
  seca: { n: 'Sin descanso', d: 'Toda curación rinde la mitad: mangos, chipa y rosario.', cur: 0.5 },
  rica: { n: 'Tierra rica', d: 'El doble de monedas, pero aparecen 25 % más criaturas.', mon: 2, rit: 1.25 }
};
const RETOS = {
  mitad: () => 'Nunca bajar de la mitad de la vida',
  kills: d => `Vencer ${d.k} criaturas`,
  evo: d => (d.e > 1 ? `Evolucionar ${d.e} armas` : 'Evolucionar un arma'),
  pers: d => `Ganar con ${PERS[d.p].n}`
};
/* dif: dificultad (como las noches 1 a 5);
   m: escenario; vr: variantes; re: reto de la tercera estrella; v: departamentos vecinos. */
const DEPTOS = {
  central: { n: 'Central', dif: 0, m: 'ciudad', vr: [], re: 'mitad', v: ['asuncion', 'cordillera', 'paraguari', 'neembucu', 'hayes'] },
  cordillera: { n: 'Cordillera', dif: 0.4, m: 'ypa', vr: [], re: 'evo', e: 1, v: ['central', 'paraguari', 'guaira', 'caaguazu', 'sanpedro'] },
  paraguari: { n: 'Paraguarí', dif: 0.4, m: 'cerros', vr: ['rapidas'], re: 'pers', p: 'ramon', v: ['central', 'cordillera', 'guaira', 'caazapa', 'misiones', 'neembucu'] },
  neembucu: { n: 'Ñeembucú', dif: 0.9, m: 'esteros', vr: ['horda'], re: 'kills', k: 1500, v: ['central', 'paraguari', 'misiones'] },
  guaira: { n: 'Guairá', dif: 0.9, m: 'cemen', vr: ['duras'], re: 'mitad', v: ['cordillera', 'paraguari', 'caaguazu', 'caazapa'] },
  misiones: { n: 'Misiones', dif: 1.3, m: 'ruinas', vr: ['seca'], re: 'pers', p: 'tomasa', v: ['paraguari', 'neembucu', 'caazapa', 'itapua'] },
  caazapa: { n: 'Caazapá', dif: 1.3, m: 'monte', vr: ['rica'], re: 'evo', e: 1, v: ['guaira', 'paraguari', 'misiones', 'caaguazu', 'altoparana', 'itapua'] },
  caaguazu: { n: 'Caaguazú', dif: 1.5, m: 'selva', vr: ['horda'], re: 'kills', k: 1800, v: ['cordillera', 'guaira', 'caazapa', 'altoparana', 'canindeyu', 'sanpedro'] },
  itapua: { n: 'Itapúa', dif: 1.9, m: 'ruinas', vr: ['rapidas'], re: 'pers', p: 'blas', v: ['misiones', 'caazapa', 'altoparana'] },
  sanpedro: { n: 'San Pedro', dif: 1.9, m: 'monte', vr: ['duras'], re: 'evo', e: 2, v: ['cordillera', 'caaguazu', 'canindeyu', 'amambay', 'concepcion', 'hayes'] },
  altoparana: { n: 'Alto Paraná', dif: 2.3, m: 'selva', vr: ['rica'], re: 'kills', k: 2000, v: ['caaguazu', 'caazapa', 'itapua', 'canindeyu'] },
  canindeyu: { n: 'Canindeyú', dif: 2.5, m: 'selva', vr: ['seca'], re: 'mitad', v: ['caaguazu', 'sanpedro', 'altoparana', 'amambay'] },
  hayes: { n: 'Presidente Hayes', dif: 2.6, m: 'esteros', vr: ['rapidas'], re: 'pers', p: 'ramon', v: ['asuncion', 'central', 'sanpedro', 'concepcion', 'boqueron', 'altoparaguay'] },
  concepcion: { n: 'Concepción', dif: 2.9, m: 'cerros', vr: ['horda'], re: 'evo', e: 2, v: ['sanpedro', 'amambay', 'hayes', 'altoparaguay'] },
  amambay: { n: 'Amambay', dif: 3.1, m: 'cerros', vr: ['duras'], re: 'kills', k: 2200, v: ['concepcion', 'sanpedro', 'canindeyu'] },
  altoparaguay: { n: 'Alto Paraguay', dif: 3.5, m: 'chaco', vr: ['seca'], re: 'pers', p: 'tomasa', v: ['hayes', 'concepcion', 'boqueron'] },
  boqueron: { n: 'Boquerón', dif: 3.9, m: 'chaco', vr: ['duras', 'rapidas'], re: 'mitad', v: ['hayes', 'altoparaguay'] },
  asuncion: { n: 'Asunción', dif: 4.5, m: 'ciudad', vr: ['horda', 'duras'], re: 'evo', e: 3, req: 30, v: ['central', 'hayes'] }
};
const RUTA0 = 'central',
  NDEP = Object.keys(DEPTOS).length;
let rutaAct = null; // departamento de la partida actual (null: noche libre)

/* estrellas: bit 1 amaneció, bit 2 sin revivir, bit 4 reto cumplido */
const estrellas = id => {
  const b = D.ruta[id] || 0;
  return (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1);
};
const totalEst = () => Object.keys(DEPTOS).reduce((s, k) => s + estrellas(k), 0);
const rutaAbierta = id =>
  id === RUTA0 || (DEPTOS[id].v.some(v => D.ruta[v] & 1) && (!DEPTOS[id].req || totalEst() >= DEPTOS[id].req));
function varRuta(id) {
  const o = { ...VR0 };
  for (const v of DEPTOS[id].vr) for (const k in VARS[v]) if (k in o) o[k] *= VARS[v][k];
  return o;
}
function cumpleReto(d) {
  if (d.re === 'mitad') return G.mh >= 0.5;
  if (d.re === 'kills') return G.kills >= d.k;
  if (d.re === 'evo') return Object.values(G.w).filter(l => l > 5).length >= d.e;
  if (d.re === 'pers') return D.p === d.p;
  return false;
}
const pelRuta = d => clamp(Math.round(d.dif) + 1, 1, 5);
const irRuta = id => alEmpezar(() => saleRuta(id));
function saleRuta(id) {
  rutaAct = id;
  desAct = null;
  D.rutaSel = id;
  guardar();
  empezar();
}
/* Al amanecer en un departamento: suma estrellas, monedas por las nuevas y abre vecinos. */
function premioRuta() {
  const id = G.ruta,
    d = DEPTOS[id],
    antes = Object.keys(DEPTOS).filter(rutaAbierta),
    viejo = D.ruta[id] || 0,
    b = 1 | (revivio() ? 0 : 2) | (cumpleReto(d) ? 4 : 0),
    nuevas = b & ~viejo,
    n = (nuevas & 1) + ((nuevas >> 1) & 1) + ((nuevas >> 2) & 1),
    m = Math.round(n * 60 * (1 + G.n * 0.3));
  D.ruta[id] = viejo | b;
  G.mon += m;
  const abre = Object.keys(DEPTOS).filter(k => rutaAbierta(k) && !antes.includes(k)),
    fila = (ok, t) => h('li', { cl: ok ? 'si' : '' }, (ok ? '★ ' : '☆ ') + t);
  return h(
    'div',
    { cl: 'premio' },
    h(
      'ul',
      { cl: 'metas' },
      fila(b & 1, 'Amaneció en ' + d.n),
      fila(b & 2, 'Sin revivir'),
      fila(b & 4, RETOS[d.re](d))
    ),
    h(
      'p',
      { cl: 'mon' },
      n ? `${n === 1 ? 'Una estrella nueva' : n + ' estrellas nuevas'}: +${m} monedas.` : 'No sumaste estrellas nuevas acá.'
    ),
    abre.length ? h('p', { cl: 'mon' }, 'Se abrió: ' + abre.map(k => DEPTOS[k].n).join(', ') + '.') : null
  );
}

/* Contornos de los departamentos, trazados de un mapa de referencia (x, y alternados). */
const RW = 560,
  RH = 598;
const POLI = {
  boqueron: [56,63,185,106,186,114,200,151,192,157,186,165,184,203,211,205,219,208,215,215,200,224,199,229,194,233,182,256,180,265,181,287,177,296,176,304,168,307,144,310,134,320,132,332,128,333,121,329,115,328,108,319,105,311,82,299,76,291,72,291,68,288,66,283,51,271,49,263,33,241,35,237,24,231,14,222,11,222,6,211,8,210,10,212,12,210,35,131,34,96],
  altoparaguay: [181,6,241,6,300,45,300,66,301,67,303,65,305,67,302,70,304,81,311,87,310,98,311,101,314,102,320,109,318,112,318,120,322,124,322,128,320,130,321,142,318,147,320,152,313,164,316,167,314,172,317,175,317,178,314,181,315,193,311,201,312,203,309,206,309,216,312,219,315,219,318,225,316,228,292,221,285,214,265,215,233,213,211,204,185,203,187,165,188,162,201,151,187,114,187,107,168,99,57,62,68,31,142,18],
  hayes: [220,208,233,214,265,216,285,215,292,222,317,230,318,238,321,244,315,244,311,249,321,259,319,263,322,268,320,270,330,277,332,281,341,289,339,294,344,301,342,308,345,314,354,321,352,323,354,325,353,329,349,333,353,336,354,341,357,344,356,345,361,347,359,352,364,358,366,364,365,371,367,374,363,383,366,387,364,392,359,395,356,401,357,407,345,417,339,417,335,426,331,427,329,430,325,430,322,424,314,417,310,418,293,408,286,412,277,401,267,400,255,396,242,386,222,376,211,365,203,361,199,355,178,341,172,343,159,343,143,338,140,334,133,333,135,320,144,311,168,308,177,304,178,296,182,287,181,265,183,256,195,233,200,229,201,224,215,216,219,212],
  concepcion: [311,204,314,206,331,204,335,210,338,209,349,212,357,212,359,210,361,212,371,214,380,214,382,218,385,214,387,214,391,228,391,243,395,253,391,259,393,261,401,261,407,253,410,253,417,247,419,249,427,276,424,278,423,284,417,289,417,292,415,292,411,297,406,297,404,299,381,297,367,301,359,301,356,303,349,303,345,301,340,294,342,289,330,276,321,270,323,268,320,263,322,259,312,249,315,245,321,245,322,242,319,238,317,229,319,225,316,219,310,216],
  amambay: [409,202,412,202,414,208,425,217,431,218,437,216,443,219,447,218,454,226,455,237,462,242,460,258,463,259,460,260,461,268,467,279,468,286,466,291,469,294,469,298,468,300,464,300,462,304,451,314,450,321,444,326,437,325,438,316,441,312,441,306,437,305,434,306,431,311,428,310,428,306,433,303,431,292,427,289,418,292,418,289,424,284,424,280,428,276,419,247,417,246,410,252,407,252,401,260,392,259,396,253,392,243,392,228,388,214,391,212,394,214,396,213,400,210,404,203],
  sanpedro: [425,290,430,292,432,298,432,303,427,306,427,310,431,312,434,307,440,306,440,312,437,316,437,326,432,330,435,341,428,347,425,356,428,364,433,367,436,374,440,378,440,382,448,391,433,397,429,403,426,402,420,393,415,401,408,406,407,410,402,410,391,402,374,410,366,410,363,407,358,407,357,401,360,395,365,392,367,387,364,384,368,375,366,371,367,364,364,356,360,352,362,347,357,345,358,344,355,341,354,336,350,333,354,329,355,325,353,323,355,321,352,317,346,314,343,304,345,302,349,304,356,304,359,302,367,302,381,298,404,300,406,298,411,298,415,293],
  canindeyu: [464,301,467,301,468,311,473,317,474,334,478,338,489,340,494,337,498,338,505,336,508,332,519,328,524,324,539,332,544,339,554,343,551,343,545,349,546,355,550,360,549,364,552,365,548,367,548,371,545,372,544,376,548,379,546,382,549,386,548,387,537,386,528,388,520,384,511,386,507,378,496,378,495,374,489,371,480,378,471,380,450,390,441,382,441,378,437,374,436,370,429,364,426,354,429,347,436,341,433,330,437,327,444,327,447,323,449,323,452,319,452,314,463,304],
  cordillera: [389,403,395,405,403,411,403,417,395,438,395,442,387,447,390,454,382,455,377,453,377,447,369,447,362,440,361,435,355,434,352,430,353,428,344,418,357,408,363,408,366,411,374,411],
  caaguazu: [477,379,480,379,481,381,478,407,482,413,488,414,499,423,498,425,502,429,501,430,503,433,501,435,496,431,490,431,484,424,477,425,474,423,472,426,475,427,476,436,470,447,463,455,457,453,447,454,441,449,432,449,430,451,423,451,419,449,411,450,409,454,404,454,397,458,393,458,390,455,391,452,388,447,396,442,396,438,403,421,404,411,408,410,409,406,416,401,420,394,425,402,429,404,433,398,443,395],
  altoparana: [488,372,493,373,496,379,507,379,508,384,511,387,520,385,528,389,537,387,547,389,544,390,543,393,545,396,544,397,542,395,540,399,543,402,540,402,538,407,542,411,537,415,542,420,539,422,541,425,535,429,537,432,533,435,534,438,527,441,528,447,533,451,529,453,529,456,526,459,529,469,527,472,528,477,524,481,524,491,526,493,525,497,517,497,507,493,498,498,489,493,483,493,481,489,485,486,478,479,473,479,466,473,467,467,471,464,471,458,476,453,475,449,471,446,477,436,476,427,478,425,484,425,490,432,496,432,501,436,504,433,502,430,503,429,499,425,500,423,488,413,482,412,479,407,479,397,482,383,481,378],
  guaira: [418,450,423,452,441,450,447,455,459,455,458,460,453,460,451,465,438,469,427,479,422,476,417,476,402,488,401,493,396,493,393,487,393,478,397,473,394,460,401,456,409,455,411,451],
  paraguari: [357,441,363,441,371,449,377,448,376,453,378,455,390,456,394,459,394,469,396,473,392,478,392,487,396,494,387,507,386,513,382,517,376,514,372,509,373,508,368,505,360,513,360,517,355,522,349,523,344,518,339,518,333,515,333,512,328,509,327,506,330,501,337,499,344,489,341,479,350,472,347,468,346,459,350,456,353,449,357,445],
  caazapa: [471,447,474,449,475,453,470,458,470,464,466,467,465,473,473,480,478,480,484,486,483,487,468,495,463,495,460,499,456,499,443,517,438,516,432,518,429,521,429,525,424,530,419,530,404,535,397,533,393,526,384,522,383,517,387,513,388,507,396,495,402,493,402,490,406,485,410,484,417,477,422,477,427,480,438,470,451,466,453,461,457,462,460,457,465,455],
  misiones: [368,506,372,508,371,509,376,515,383,518,383,522,385,524,393,527,397,534,402,558,400,560,396,560,391,566,393,576,399,582,399,585,392,587,392,592,391,588,388,589,379,582,374,584,372,586,373,588,371,586,364,588,352,583,362,566,361,554,345,550,336,538,331,526,333,516,339,519,344,519,349,524,355,523,361,517,361,513],
  itapua: [479,489,483,494,489,494,498,499,507,494,517,498,524,498,522,512,516,518,517,523,515,528,512,530,508,529,506,531,506,535,494,543,495,545,492,550,482,549,476,551,473,559,468,560,465,565,466,570,464,576,459,578,454,584,446,582,442,576,430,574,415,583,400,585,400,582,394,576,394,570,392,568,396,561,400,561,403,558,398,534,407,536,415,532,424,531,430,525,430,521,432,519,438,517,443,518,456,500,460,500,463,496,468,496],
  neembucu: [318,464,322,464,327,469,332,470,340,479,343,488,337,498,328,502,326,508,332,512,330,526,340,546,347,552,360,554,361,566,351,583,340,583,342,582,339,580,337,581,312,572,290,572,286,574,276,573,268,575,268,569,264,565,265,560,275,551,275,546,283,542,284,537,291,531,291,525,295,522,292,517,293,508,296,503,296,494,302,487,307,486,313,481,312,477,314,471,318,468],
  central: [339,418,343,418,352,428,352,432,355,435,361,436,362,439,356,441,356,445,352,449,349,456,345,459,346,468,349,472,341,478,332,469,329,469,324,464,319,463,321,460,317,459,333,448,335,440,339,435,336,427],
  asuncion: [334,427,336,428,338,435,333,441,328,435,324,435,323,433,326,433,326,431,329,431]
};
const CENTRO = { boqueron: [110, 192], altoparaguay: [221, 101], hayes: [265, 316], concepcion: [365, 256], amambay: [432, 257], sanpedro: [396, 350], canindeyu: [488, 354], cordillera: [377, 426], caaguazu: [443, 423], altoparana: [505, 437], guaira: [420, 466], paraguari: [365, 484], caazapa: [431, 497], misiones: [370, 548], itapua: [456, 538], neembucu: [315, 535], central: [341, 449], asuncion: [332, 434] };
/* Mapa de Paraguay: cada departamento con su contorno. Los cerrados quedan oscuros, los abiertos
   en verde y los ganados en dorado, más intenso con más estrellas. El elegido brilla y lleva su
   nombre y sus estrellas en el medio. */
let CAMINOS;
const caminos = () =>
  CAMINOS ||
  (CAMINOS = Object.fromEntries(
    Object.keys(POLI).map(k => {
      const a = POLI[k],
        p = new Path2D();
      p.moveTo(a[0], a[1]);
      for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]);
      p.closePath();
      return [k, p];
    })
  ));
const TONO = ['#2b5a4e', '#6e5a28', '#8c6d2a', '#b08530'],
  TONO_SEL = ['#3f8a76', '#a07e34', '#bb8f38', '#d9a443'];
function dibujaRuta(c, sel) {
  const q = Math.min(2, devicePixelRatio || 1),
    g = c.getContext('2d'),
    P = caminos();
  c.width = RW * q;
  c.height = RH * q;
  g.setTransform(q, 0, 0, q, 0, 0);
  g.lineJoin = 'round';
  for (const k in P) {
    g.fillStyle = rutaAbierta(k) ? TONO[estrellas(k)] : '#1d3337';
    g.fill(P[k]);
    g.strokeStyle = '#4a6f76';
    g.lineWidth = 1.5;
    g.stroke(P[k]);
  }
  // el elegido: brillo alrededor, más claro y con borde dorado
  const p = P[sel];
  if (p) {
    g.save();
    g.shadowColor = '#ffc45e';
    g.shadowBlur = 24;
    g.fillStyle = rutaAbierta(sel) ? TONO_SEL[estrellas(sel)] : '#2f4a50';
    g.fill(p);
    g.restore();
    g.strokeStyle = '#ffe09a';
    g.lineWidth = 3;
    g.stroke(p);
  }
  // Asunción es muy chica: un sol la marca
  const [ax, ay] = CENTRO.asuncion;
  // (dibujado y no con un símbolo de texto, que en algunos teléfonos sale como emoji)
  const sol = rutaAbierta('asuncion') ? '#ffc45e' : '#6f8f95';
  ov(g, ax, ay, 12, 12, '#0b1518');
  g.strokeStyle = sel === 'asuncion' ? '#ffe09a' : sol;
  g.lineWidth = 1.5;
  g.stroke();
  ov(g, ax, ay, 4.2, 4.2, sol);
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8,
      en = (r, b) => [ax + Math.cos(a + b) * r, ay + Math.sin(a + b) * r];
    g.moveTo(...en(5.4, -0.3));
    g.lineTo(...en(9.6, 0));
    g.lineTo(...en(5.4, 0.3));
  }
  g.fill();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // nombre y estrellas en el medio del elegido
  const d = DEPTOS[sel];
  if (!d) return;
  const e = estrellas(sel),
    ok = rutaAbierta(sel);
  g.font = '800 21px sans-serif';
  const w = Math.max(g.measureText(d.n).width, 66) + 18,
    a = POLI[sel],
    xs = a.filter((_, i) => !(i % 2)),
    ys = a.filter((_, i) => i % 2),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    [mx, my] = CENTRO[sel],
    // en el medio si entra; si el departamento es chico, arriba (o abajo) con una línea que lo señala
    entra = Math.max(...xs) - Math.min(...xs) > w + 10 && y1 - y0 > 60,
    cy0 = entra ? my : y0 - 34 > 28 ? y0 - 34 : y1 + 34,
    cx = clamp(mx, w / 2 + 3, RW - w / 2 - 3),
    cy = clamp(cy0, 28, RH - 28);
  if (!entra) {
    g.strokeStyle = '#ffe09a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx, cy + (cy < my ? 25 : -25));
    g.lineTo(mx, my);
    g.stroke();
  }
  g.fillStyle = '#0b1518d0';
  g.beginPath();
  g.roundRect ? g.roundRect(cx - w / 2, cy - 25, w, 50, 10) : g.rect(cx - w / 2, cy - 25, w, 50);
  g.fill();
  g.fillStyle = '#f4e8d0';
  g.fillText(d.n, cx, cy - 9);
  g.font = '19px sans-serif';
  if (ok)
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i < e ? '#ffc45e' : '#a9bdbb66';
      g.fillText('★', cx - 20 + i * 20, cy + 13);
    }
  else {
    g.font = '600 14px sans-serif';
    g.fillStyle = '#a9bdbb';
    g.fillText('cerrado', cx, cy + 13);
  }
}
/* qué departamento se tocó: Asunción primero (es chiquita), después el contorno,
   y si no, el centro más cercano */
function tocado(x, y) {
  const [ax, ay] = CENTRO.asuncion;
  if ((x - ax) ** 2 + (y - ay) ** 2 < 16 * 16) return 'asuncion';
  const g = document.createElement('canvas').getContext('2d'),
    P = caminos();
  for (const k in P) if (g.isPointInPath(P[k], x, y)) return k;
  let mejor = null,
    md = 40 * 40;
  for (const k in CENTRO) {
    const q = (CENTRO[k][0] - x) ** 2 + (CENTRO[k][1] - y) ** 2;
    if (q < md) {
      md = q;
      mejor = k;
    }
  }
  return mejor;
}
/* recorre los departamentos abiertos, del más fácil al más difícil */
function pasa(k) {
  const l = Object.keys(DEPTOS)
      .filter(rutaAbierta)
      .sort((a, b) => DEPTOS[a].dif - DEPTOS[b].dif),
    i = l.indexOf(D.rutaSel),
    n = i < 0 ? 0 : (i + k + l.length) % l.length;
  D.rutaSel = l[n];
  guardar();
  ruta(1);
}
function ruta(keep) {
  restauraPers();
  const y0 = keep && $('.pant') ? $('.pant').scrollTop : 0;
  if (!DEPTOS[D.rutaSel]) D.rutaSel = RUTA0;
  const id = D.rutaSel,
    d = DEPTOS[id],
    ok = rutaAbierta(id),
    e = D.ruta[id] || 0,
    tot = totalEst(),
    c = h('canvas', { cl: 'ruta-mapa', role: 'img', 'aria-label': 'Mapa de Paraguay. Elegido: ' + d.n });
  dibujaRuta(c, id);
  c.addEventListener('click', ev => {
    const b = c.getBoundingClientRect(),
      mejor = tocado(((ev.clientX - b.left) / b.width) * RW, ((ev.clientY - b.top) / b.height) * RH);
    if (mejor && mejor !== D.rutaSel) {
      audioOn();
      son('boton');
      D.rutaSel = mejor;
      guardar();
      ruta(1);
    }
  });
  const fila = (on, t) => h('li', { cl: on ? 'si' : '' }, (on ? '★ ' : '☆ ') + t),
    vecGanado = d.v.some(v => D.ruta[v] & 1),
    bloqueo = !ok
      ? d.req && vecGanado
        ? `Juntá ${d.req} estrellas para abrirlo: tenés ${tot}.`
        : d.req
          ? `Ganá en ${d.v.map(v => DEPTOS[v].n).join(' o ')} y juntá ${d.req} estrellas para abrirlo.`
          : 'Ganá en un departamento vecino para abrirlo.'
      : null,
    duenos = Object.keys(PERS).filter(k => D.pers.includes(k));
  pant([
    cab('Ruta del alba'),
    h('p', {}, `★ ${tot} de ${NDEP * 3} · Ganá en un departamento para abrir sus vecinos. Tocá uno para elegirlo.`),
    c,
    h(
      'div',
      { cl: 'pasa' },
      h('button', { cl: 'bt', 'aria-label': 'Departamento anterior', on: () => pasa(-1) }, '‹'),
      h('b', {}, d.n),
      h('button', { cl: 'bt', 'aria-label': 'Departamento siguiente', on: () => pasa(1) }, '›')
    ),
    h(
      'div',
      { cl: 'carta ruta-info' + (ok ? ' sel' : '') },
      vistaMapa(d.m),
      h(
        'div',
        {},
        h('h3', {}, d.n),
        h('p', {}, `${MAPAS[d.m].n} · peligro ${pelRuta(d)} de 5`),
        ...(d.vr.length
          ? d.vr.map(v => h('small', {}, `${VARS[v].n}: ${VARS[v].d}`))
          : [h('small', {}, 'Sin sorpresas: la noche de siempre.')])
      )
    ),
    h('ul', { cl: 'metas' }, fila(e & 1, 'Llegar al amanecer'), fila(e & 2, 'Sin revivir'), fila(e & 4, RETOS[d.re](d))),
    bloqueo ? h('p', { cl: 'nota' }, bloqueo) : null,
    h('h3', {}, 'Personaje'),
    h(
      'div',
      { cl: 'pers-ruta' },
      duenos.map(k =>
        h(
          'button',
          {
            cl: D.p === k ? 'sel' : '',
            'aria-label': PERS[k].n,
            on() {
              D.p = k;
              guardar();
              ruta(1);
            }
          },
          cara(k),
          h('span', {}, PERS[k].n)
        )
      )
    ),
    d.re === 'pers' && !D.pers.includes(d.p)
      ? h('p', { cl: 'nota' }, `Para la tercera estrella necesitás a ${PERS[d.p].n}: se compra en Noche libre.`)
      : null,
    filaProv(ruta),
    h('div', { cl: 'pie' }, h('button', { cl: 'bt pr', disabled: !ok, on: () => irRuta(id) }, ok ? 'Salir a ' + d.n : 'Todavía cerrado'))
  ]);
  if (y0) $('.pant').scrollTop = y0;
}
