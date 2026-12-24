// Figuras: dibujo de personajes, criaturas, íconos y suelo de cada lugar.
/* ───────── dibujo de figuras ───────── */
const lienzo = (w, h, k, f) => {
  const c = document.createElement('canvas');
  c.width = w * k;
  c.height = h * k;
  const g = c.getContext('2d');
  g.scale(k, k);
  g.lineCap = g.lineJoin = 'round';
  f(g);
  c.w = w;
  c.h = h;
  return c;
};
const ov = (g, x, y, a, b, c, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const pa = (g, s, c) => {
  g.fillStyle = c;
  g.fill(new Path2D(s));
};
const li = (g, s, c, w) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke(new Path2D(s));
};
const ojo = (g, x, y, r, c) => {
  g.save();
  g.shadowColor = c;
  g.shadowBlur = 10;
  ov(g, x, y, r, r, c);
  g.restore();
};
const SP = {};
function figura(id, w, h, f) {
  const a = lienzo(w, h, 3, f),
    b = lienzo(w, h, 3, g => {
      g.drawImage(a, 0, 0, w, h);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
    });
  SP[id] = a;
  SP[id + '!'] = b;
}
/* Personajes: cada uno con su cuerpo, su cabeza (centrada en 0,0) y su herramienta.
   Todos miran a la derecha y pisan a la misma altura. */
const PIEL = { jacinta: '#c98d5f', ramon: '#b97a4c', tomasa: '#c08a60', blas: '#cb8f62' };
const CUERPO = {
  jacinta(g, piel) {
    ov(g, 22, 53, 3.8, 2.6, '#2b1a12');
    ov(g, 30, 53, 3.8, 2.6, '#2b1a12');
    li(g, 'M20 29.5L15.5 36.5', '#f4ead2', 4.4);
    ov(g, 15, 38, 2.1, 2.1, piel);
    // pollera y blusa bordada
    pa(g, 'M19.5 36H32.5Q38 44 39 50Q26 54.5 13 50Q14 44 19.5 36Z', '#c8452f');
    li(g, 'M14 46.6Q26 51 38 46.6', '#f1d9a0', 1.8);
    li(g, 'M22 38L20 45M30 38L32 45', '#8d2a1d', 1.2);
    pa(g, 'M18.5 28Q26 24.5 33.5 28L32.8 37H19.2Z', '#f4ead2');
    pa(g, 'M19 35H33V38H19Z', '#8d2a1d');
    for (const y of [29.5, 32]) for (const x of [23.5, 28.5]) ov(g, x, y, 0.9, 0.9, '#c8452f');
    li(g, 'M32 29.5L40 31', '#f4ead2', 4.4);
    // farol
    li(g, 'M42 31V34', '#333', 1.4);
    g.save();
    g.shadowColor = '#ffb03a';
    g.shadowBlur = 14;
    pa(g, 'M38 35H46L45.2 43H38.8Z', '#ffd37a');
    g.restore();
    li(g, 'M38 35H46M38.8 43H45.2M42 35V43', '#4a3420', 1.5);
    ov(g, 41.5, 31, 2.2, 2.2, piel);
  },
  ramon(g, piel) {
    // bombacha y botas
    pa(g, 'M19.5 39H32.5L34 49H27.6L26 44L24.4 49H18Z', '#dccb9f');
    pa(g, 'M18.5 47H24.6V54.5H17Z', '#3a2216');
    pa(g, 'M27.4 47H33.5L35 54.5H27.4Z', '#3a2216');
    // camisa, faja y pañuelo
    li(g, 'M20 29.5L14.5 34.5L18 39', '#33718a', 4.2);
    pa(g, 'M18.5 28Q26 24.5 33.5 28L32.8 41H19.2Z', '#33718a');
    li(g, 'M26 31V38', '#1f4b5e', 1.2);
    pa(g, 'M18.8 37.5H33.2V41.2H18.8Z', '#b4452c');
    pa(g, 'M20 40L23 40L22 46L19.8 45Z', '#b4452c');
    li(g, 'M32 29.5L38.5 28L39.5 22', '#33718a', 4.2);
    pa(g, 'M20.5 26H31.5L26 33Z', '#c8452f');
    // boleadora
    li(g, 'M40 20Q44 12 49 11M40 20Q47 18 49 23M40 20Q38 12 41 6', '#d8c49a', 1.3);
    for (const [x, y] of [[49, 11], [49, 23], [41, 6]]) {
      ov(g, x, y, 2.9, 2.9, '#7a4a2c');
      ov(g, x - 0.8, y - 0.9, 0.9, 0.9, '#b98355');
    }
    ov(g, 40, 20.5, 2.3, 2.3, piel);
  },
  tomasa(g, piel) {
    // pollera larga y delantal
    pa(g, 'M18 36H34Q39 46 39 52.5Q26 56.5 13 52.5Q13 46 18 36Z', '#54402f');
    pa(g, 'M21 38H31L32.5 51.5Q26 53 19.5 51.5Z', '#ecdcb4');
    // rebozo
    li(g, 'M34 33L40.5 37', '#5d8a4a', 4.6);
    pa(g, 'M14.5 41Q14 28 26 25.5Q38 28 37.5 41L26 46Z', '#5d8a4a');
    li(g, 'M15.5 38.5L26 43L36.5 38.5', '#ecdcb4', 1.5);
    li(g, 'M26 29V42', '#3b5d2f', 1.2);
    // canasta de yuyos
    pa(g, 'M8 42H19L17.5 50H9.5Z', '#a8763c');
    li(g, 'M8.6 45H18.4', '#70491f', 1.2);
    ov(g, 10, 40.5, 2.4, 3.6, '#7fbf7a', -0.5);
    ov(g, 14, 39, 2.4, 4, '#5f9e56');
    ov(g, 17.4, 40.5, 2.2, 3.4, '#8fd088', 0.5);
    ov(g, 14, 36, 1.5, 1.5, '#f2c9e0');
    // bastón
    li(g, 'M41 54L41 35Q41 30 45 31.5', '#6b4226', 2.2);
    ov(g, 41, 37, 2.1, 2.1, piel);
  },
  blas(g, piel) {
    pa(g, 'M16.5 41H35.5L37 49H28L26 45L24 49H15Z', '#4a4038');
    pa(g, 'M15 47.5H24V54.5H13.5Z', '#2b1a12');
    pa(g, 'M28 47.5H37L38.5 54.5H28Z', '#2b1a12');
    li(g, 'M14.5 31L9.5 38.5L11 42', piel, 6);
    // camisa, tiradores y cinto
    pa(g, 'M12.5 30Q16 25.5 26 25.5Q36 25.5 39.5 30L36.5 42.5H15.5Z', '#b98a2c');
    li(g, 'M19 26.5L20 41M33 26.5L32 41', '#6f4f17', 2.4);
    pa(g, 'M15.5 39.8H36.5V43H15.5Z', '#3a2216');
    pa(g, 'M24 39.6H28V43.2H24Z', '#d8b36b');
    li(g, 'M38 31L43 34', piel, 6);
    // machete
    pa(g, 'M41.4 30H45.6Q47.5 21 50.2 13Q50.6 8 46.6 7.5Q42 16 41.4 30Z', '#aeb9be');
    pa(g, 'M45.6 30Q47.5 21 50.2 13Q50.5 10 49 8.6Q45.6 18 44 30Z', '#eef3f5');
    li(g, 'M43.4 30.5L42.6 38.5', '#6b4226', 3);
    li(g, 'M40.6 30.2H46.4', '#3a2216', 1.8);
    ov(g, 43, 34, 3, 3, piel);
  }
};
const ojitos = g => {
  ov(g, -2.7, 0.8, 1.15, 1.6, '#22120a');
  ov(g, 2.7, 0.8, 1.15, 1.6, '#22120a');
};
const CABEZA = {
  jacinta(g, piel) {
    const pelo = '#4d2c1b';
    for (const l of [-1, 1]) {
      li(g, `M${6 * l} 2Q${10 * l} 8 ${8.5 * l} 14`, pelo, 3.8);
      ov(g, 8.5 * l, 14, 2, 1.6, '#c8452f');
    }
    ov(g, 0, 0, 7.2, 7.2, piel);
    pa(g, 'M-7.4 1Q-8 -8 0 -8Q8 -8 7.4 1Q5 -3.5 0 -3.5Q-5 -3.5 -7.4 1Z', pelo);
    ojitos(g);
    li(g, 'M-1.8 4Q0 5.2 1.8 4', '#7a3a22', 1);
    ov(g, 0, -5.2, 14.5, 3.9, '#f1d9a0');
    pa(g, 'M-8 -5.5Q-7 -14 0 -13.5Q7 -14 8 -5.5Q0 -3 -8 -5.5Z', '#f1d9a0');
    li(g, 'M-7.8 -6.6Q0 -4 7.8 -6.6', '#c8452f', 2);
    for (let i = 0; i < 5; i++)
      ov(g, 7 + Math.cos((i * TAU) / 5) * 1.9, -7.5 + Math.sin((i * TAU) / 5) * 1.9, 1.5, 1.5, '#fff');
    ov(g, 7, -7.5, 1.2, 1.2, '#ffc45e');
  },
  ramon(g, piel) {
    ov(g, 0, 0, 7, 7.4, piel);
    pa(g, 'M-7.2 1Q-8 -7 0 -7Q8 -7 7.2 1L5.8 -2H-5.8Z', '#1d120c');
    ojitos(g);
    pa(g, 'M0 2.6Q-3 2 -5.4 5Q-2.4 5.8 0 4.2Q2.4 5.8 5.4 5Q3 2 0 2.6Z', '#1d120c');
    ov(g, 0, -5, 13, 3, '#2d2723');
    pa(g, 'M-7 -5.2L-6 -12.5Q0 -10.8 6 -12.5L7 -5.2Q0 -3.4 -7 -5.2Z', '#2d2723');
    li(g, 'M-6.8 -6.4Q0 -4.6 6.8 -6.4', '#d8c49a', 1.7);
  },
  tomasa(g, piel) {
    ov(g, 0, -9.6, 4.4, 3.8, '#d5d8d6');
    li(g, 'M-3 -7.2Q0 -6 3 -7.2', '#5d8a4a', 1.6);
    ov(g, 0, -0.4, 7.9, 7.9, '#d5d8d6');
    ov(g, 0, 1, 6.5, 6.4, piel);
    pa(g, 'M-7.2 0Q-6 -7 0 -7Q6 -7 7.2 0Q4 -3.4 0 -4.6Q-4 -3.4 -7.2 0Z', '#e8eae8');
    ojitos(g);
    g.strokeStyle = '#e0b84e';
    g.lineWidth = 0.9;
    for (const x of [-2.8, 2.8]) {
      g.beginPath();
      g.arc(x, 1, 2.5, 0, TAU);
      g.stroke();
    }
    li(g, 'M-2 5Q0 6.3 2 5', '#7a3a22', 1);
    ov(g, -7, 4, 1, 1.3, '#ffc45e');
    ov(g, 7, 4, 1, 1.3, '#ffc45e');
  },
  blas(g, piel) {
    ov(g, 0, 0, 7.6, 7.4, piel);
    pa(g, 'M-7.8 0Q-8.6 11 0 12Q8.6 11 7.8 0Q5 3.4 0 2.8Q-5 3.4 -7.8 0Z', '#3a2014');
    li(g, 'M-2 5.4H2', '#c98d5f', 1.2);
    ojitos(g);
    li(g, 'M-4.6 -1.8L-1.4 -1.2M4.6 -1.8L1.4 -1.2', '#3a2014', 1.5);
    pa(g, 'M-7.9 -1.8Q-8.4 -9 0 -9Q8.4 -9 7.9 -1.8Q0 -4.8 -7.9 -1.8Z', '#b4452c');
    li(g, 'M-7.6 -2.4L-11.5 .5M-7.6 -2.6L-11 -4', '#b4452c', 2);
    for (const [x, y] of [[-3, -6], [1, -7], [4.4, -5.2]]) ov(g, x, y, 0.8, 0.8, '#f4e8d0');
  }
};
for (const k in PERS)
  figura(k, 60, 60, g => {
    // el cuerpo queda centrado en el lienzo, porque al girar se espeja
    g.translate(6.1, 1.9);
    g.scale(0.92, 0.92);
    CUERPO[k](g, PIEL[k]);
    g.translate(26, k === 'tomasa' ? 21 : 19);
    if (k === 'blas') g.scale(1.06, 1.06);
    CABEZA[k](g, PIEL[k]);
  });
for (const i of [0, 1])
  figura('mbopi' + i, 40, 28, g => {
    const u = i ? -7 : 6;
    pa(
      g,
      `M20 14Q12 ${8 - u} 2 ${12 - u}Q5 ${16 - u * 0.4} 4 ${20 - u * 0.6}Q9 ${16 - u * 0.3} 11 20Q15 16 20 19Q25 16 29 20Q31 ${16 - u * 0.3} 36 ${20 - u * 0.6}Q35 ${16 - u * 0.4} 38 ${12 - u}Q28 ${8 - u} 20 14Z`,
      '#5b4668'
    );
    ov(g, 20, 15, 5.5, 6.5, '#7a5f8a');
    pa(g, 'M15.5 11L16 4L20 9ZM24.5 11L24 4L20 9Z', '#7a5f8a');
    ojo(g, 18, 13.5, 1.4, '#ffe066');
    ojo(g, 22.4, 13.5, 1.4, '#ffe066');
  });
figura('anima', 34, 42, g => {
  const q = g.createLinearGradient(0, 4, 0, 40);
  q.addColorStop(0, '#d3ecec');
  q.addColorStop(1, '#7fb3bd22');
  g.fillStyle = q;
  g.fill(new Path2D('M4 20Q4 3 17 3Q30 3 30 20L31 38Q27 33 24 39Q20 33 17 40Q13 33 10 39Q7 33 3 38Z'));
  ov(g, 13, 17, 2.6, 4, '#15333b');
  ov(g, 22, 17, 2.6, 4, '#15333b');
  ov(g, 18, 26, 2.2, 3.6, '#15333b');
});
figura('vibora', 46, 26, g => {
  li(g, 'M4 20Q10 10 16 18T28 18Q34 18 37 10', '#26401f', 9);
  li(g, 'M4 20Q10 10 16 18T28 18Q34 18 37 10', '#6fa04b', 6.4);
  li(g, 'M8 16L9 18M17 18L18 16M27 19L28 17', '#d9b23c', 3);
  ov(g, 37, 9, 6, 4.8, '#6fa04b');
  ojo(g, 38.5, 8, 1.5, '#ff6a3c');
  li(g, 'M43 10L46 10', '#d6402c', 1.2);
});
figura('jabali', 52, 42, g => {
  for (const x of [13, 20, 32, 38]) pa(g, `M${x - 2.5} 30h5v10h-5z`, '#2e1f1a');
  ov(g, 24, 24, 18, 12, '#5a3d31');
  pa(g, 'M8 18L11 9L15 14L18 7L22 12L26 6L29 12L34 9L35 18Z', '#33211b');
  ov(g, 38, 25, 9, 8, '#6b4a3b');
  ov(g, 46, 28, 4, 4.2, '#94685a');
  li(g, 'M42 32Q48 34 48 27', '#f4e8d0', 2.4);
  pa(g, 'M32 18L34 11L38 17Z', '#5a3d31');
  ojo(g, 40, 22, 1.7, '#ff5a36');
});
figura('lechuza', 40, 42, g => {
  pa(g, 'M6 18Q4 34 12 38L12 18ZM34 18Q36 34 28 38L28 18Z', '#6f553a');
  ov(g, 20, 24, 12.5, 15, '#8f7350');
  ov(g, 20, 29, 7.5, 9, '#d7c096');
  li(g, 'M16 27l2 2 2-2 2 2 2-2M17 32l1.5 1.5 1.5-1.5 1.5 1.5 1.5-1.5', '#8f7350', 1.2);
  ov(g, 14.5, 15, 6.2, 6.2, '#e8d8b4');
  ov(g, 25.5, 15, 6.2, 6.2, '#e8d8b4');
  ojo(g, 14.5, 15, 3.3, '#ffae2b');
  ojo(g, 25.5, 15, 3.3, '#ffae2b');
  ov(g, 14.8, 15, 1.4, 1.9, '#1a0d05');
  ov(g, 25.8, 15, 1.4, 1.9, '#1a0d05');
  pa(g, 'M18.2 18L21.8 18L20 23Z', '#3d2a18');
  li(g, 'M15 38v3M24 38v3', '#c98b34', 2);
});
figura('tronco', 64, 70, g => {
  li(g, 'M18 30Q6 26 7 12M7 18L2 14M46 30Q58 28 57 14M57 20L62 15', '#4b2c20', 5);
  pa(
    g,
    'M16 14Q22 18 24 10Q30 17 35 9Q38 17 48 13L49 54L56 64L44 61L38 67L31 61L22 67L20 60L9 64L15 54Z',
    '#6a4130'
  );
  li(g, 'M22 24L21 50M41 22L43 52M32 44L32 58', '#4b2c20', 2.4);
  ov(g, 25, 30, 5, 6, '#1d0f0a');
  ov(g, 39, 30, 5, 6, '#1d0f0a');
  ojo(g, 25, 31, 2.4, '#8dff7a');
  ojo(g, 39, 31, 2.4, '#8dff7a');
  pa(g, 'M23 42Q32 36 42 42Q40 49 32 48Q25 49 23 42Z', '#1d0f0a');
  ov(g, 48, 14, 6, 4, '#4f8a4a', 0.5);
  ov(g, 17, 14, 5, 3.4, '#4f8a4a', -0.5);
});
const oveja = (g, k, l) => {
  g.save();
  g.scale(k, k);
  for (const x of [13, 20, 31, 37]) pa(g, `M${x - 2.4} 30h4.8v11h-4.8z`, '#2c2019');
  for (const [a, b, r] of [
    [12, 20, 8],
    [20, 14, 9],
    [30, 15, 9],
    [36, 22, 8],
    [14, 28, 8],
    [25, 29, 10],
    [34, 29, 8],
    [25, 21, 12]
  ])
    ov(g, a, b, r, r, l);
  ov(g, 42, 22, 8.5, 9, '#43302a');
  pa(g, 'M36 15L31 8L40 12ZM47 14L50 6L43 12Z', '#43302a');
  ojo(g, 41, 20, 2, '#ff4b2e');
  ojo(g, 47, 20, 2, '#ff4b2e');
  pa(g, 'M36 26Q43 34 50 26L48 32L46 28L44 34L42 28L40 33L38 28Z', '#f7ecd8');
  g.restore();
};
figura('cria', 34, 28, g => oveja(g, 0.62, '#b9aa90'));
figura('aoao', 96, 78, g => oveja(g, 1.75, '#cfc0a2'));
figura('monai', 76, 64, g => {
  li(g, 'M28 18Q20 4 12 3M40 15Q42 3 52 1', '#f0dcae', 4.5);
  ov(g, 34, 34, 25, 20, '#2c5e57');
  ov(g, 52, 40, 19, 12, '#39796d');
  ov(g, 36, 27, 16, 9, '#4a9583');
  ojo(g, 42, 27, 4.4, '#ffcc33');
  ov(g, 43, 27, 1.3, 3.8, '#150c05');
  pa(g, 'M40 47L44 56L47 48L51 57L54 48L59 54L61 46Z', '#f7ecd8');
  ov(g, 65, 36, 1.7, 1.7, '#12302c');
  for (let i = 0; i < 5; i++) ov(g, 14 + i * 6, 44 + (i % 2) * 3, 2.6, 2, '#d9a63a');
});
figura('seg', 46, 46, g => {
  ov(g, 23, 23, 20, 20, '#244d47');
  ov(g, 23, 21, 16, 15, '#39796d');
  pa(g, 'M23 8L31 21L23 34L15 21Z', '#d9a63a');
  pa(g, 'M23 14L27 21L23 28L19 21Z', '#2c5e57');
});
figura('luison', 92, 92, g => {
  li(g, 'M15 62Q0 56 5 40', '#17171d', 7);
  li(g, 'M28 60L24 84M56 60L62 84M38 62L37 85M48 62L51 85', '#24242d', 8);
  li(g, 'M22 86h6M60 86h7M34 87h6M49 87h6', '#d9d2c4', 3);
  pa(g, 'M16 52Q14 34 32 30L58 24Q72 36 64 58Q48 72 28 66Q16 62 16 52Z', '#2d2d38');
  pa(g, 'M18 40L12 31L25 34L24 24L34 31L38 20L44 28L52 18L58 27Z', '#17171d');
  pa(g, 'M46 28L45 8L55 18L66 15L70 4L74 20Q84 27 90 35Q88 42 74 42Q54 46 46 28Z', '#383845');
  ojo(g, 62, 26, 3.2, '#ff3b30');
  ojo(g, 72, 25, 2.8, '#ff3b30');
  pa(g, 'M64 39L67 46L70 39L73 46L76 39L79 45L82 38Z', '#f7ecd8');
  ov(g, 88, 34, 2.4, 2, '#0c0c10');
});
figura('cantaro', 30, 36, g => {
  pa(g, 'M9 4h12l-1 6Q28 15 26 25Q24 34 15 34Q6 34 4 25Q2 15 10 10Z', '#b4552f');
  pa(g, 'M4 18Q15 23 26 18L26 22Q15 27 4 22Z', '#f0d9a6');
  pa(g, 'M8 3h14v3h-14z', '#7e351b');
});
for (const i of [0, 1])
  figura('carancho' + i, 44, 32, g => {
    const u = i ? -6 : 6;
    pa(
      g,
      `M22 16Q13 ${10 - u} 2 ${13 - u}Q7 ${18 - u * 0.3} 12 20Q17 17 22 19Q27 17 32 20Q37 ${18 - u * 0.3} 42 ${13 - u}Q31 ${10 - u} 22 16Z`,
      '#4a3426'
    );
    ov(g, 22, 18, 5.5, 7, '#e9dcc0');
    ov(g, 22, 11, 4.6, 4.6, '#2e2018');
    ov(g, 22.5, 12.5, 2.6, 2.2, '#d9532c');
    pa(g, 'M20.5 14L24.5 14L22.5 18.5Z', '#e9a23b');
    ojo(g, 20.6, 10.5, 1.1, '#ffd27a');
    ojo(g, 24.4, 10.5, 1.1, '#ffd27a');
    li(g, 'M18 25L17 29M26 25L27 29', '#e9a23b', 1.6);
  });
figura('tatu', 44, 32, g => {
  for (const x of [12, 18, 26, 32]) pa(g, `M${x - 2} 22h4v7h-4z`, '#5a4a3a');
  li(g, 'M6 20Q1 24 2 28', '#8a7a64', 3);
  ov(g, 20, 17, 15, 10, '#8a7a64');
  for (const x of [11, 15, 19, 23, 27]) li(g, `M${x} 8Q${x + 1.5} 17 ${x} 26`, '#6a5c48', 1.6);
  ov(g, 20, 13, 13, 4, '#a3937a55');
  pa(g, 'M32 12Q40 14 43 19Q38 22 32 21Z', '#a8957a');
  ov(g, 33, 9.5, 1.6, 3.2, '#a8957a');
  ojo(g, 37, 16, 1.2, '#ff6a3c');
});
figura('tatub', 30, 30, g => {
  ov(g, 15, 15, 13, 13, '#8a7a64');
  for (const a of [-0.9, -0.3, 0.3, 0.9]) {
    g.save();
    g.translate(15, 15);
    g.rotate(a);
    li(g, 'M0 -13Q4 0 0 13', '#6a5c48', 1.6);
    g.restore();
  }
  ov(g, 11, 10, 5, 3, '#a3937a66');
});
figura('remolino', 36, 46, g => {
  for (let i = 0; i < 7; i++) {
    g.globalAlpha = 0.55 + i * 0.05;
    ov(
      g,
      18 + Math.sin(i * 1.3) * 2.5,
      42 - i * 5.5,
      4 + i * 2.2,
      2.4 + i * 0.3,
      i % 2 ? '#c9a66b' : '#a8865a'
    );
  }
  g.globalAlpha = 1;
  li(g, 'M8 8Q18 14 28 6M10 18Q18 22 26 16', '#e3c992', 1.4);
  ojo(g, 14.5, 13, 1.4, '#ffef9a');
  ojo(g, 21.5, 13, 1.4, '#ffef9a');
  for (const [a, b] of [
    [5, 22],
    [31, 28],
    [7, 34]
  ])
    ov(g, a, b, 1.4, 1, '#7a8a3a');
});
figura('cardon', 34, 48, g => {
  ov(g, 17, 45, 10, 2.5, '#0004');
  li(g, 'M11 30H6V20M23 26H28V15', '#4e7a3f', 6.5);
  pa(g, 'M11 45V15Q11 7 17 7Q23 7 23 15V45Z', '#5d8a48');
  li(g, 'M14 12V44M17 9V44M20 12V44', '#466e38', 1);
  for (const [a, b] of [
    [12.5, 20],
    [21, 24],
    [12.5, 33],
    [21, 38],
    [7, 22],
    [27, 17]
  ])
    ov(g, a, b, 0.8, 0.8, '#f0e6b8');
  ojo(g, 15, 19, 1.5, '#ff6a3c');
  ojo(g, 19.5, 19, 1.5, '#ff6a3c');
  li(g, 'M14 25Q17 23 20 25', '#2a4420', 1.4);
  ov(g, 17, 7, 3.4, 2.6, '#f2c84b');
});
figura('sapo', 36, 30, g => {
  pa(g, 'M6 24Q2 28 8 28L13 25ZM30 24Q34 28 28 28L23 25Z', '#4a6a2c');
  ov(g, 18, 19, 13, 9, '#5f7f3a');
  ov(g, 18, 23, 9, 4.5, '#c9c48a');
  ov(g, 11, 11, 4.6, 4.6, '#5f7f3a');
  ov(g, 25, 11, 4.6, 4.6, '#5f7f3a');
  ojo(g, 11, 10.5, 2.6, '#ffd23f');
  ojo(g, 25, 10.5, 2.6, '#ffd23f');
  ov(g, 11, 10.5, 1.6, 1, '#1a1208');
  ov(g, 25, 10.5, 1.6, 1, '#1a1208');
  li(g, 'M9 18Q18 22 27 18', '#2c3d1a', 1.6);
  for (const [a, b] of [
    [12, 15],
    [22, 15],
    [16, 13]
  ])
    ov(g, a, b, 1.2, 1.2, '#4a6a2c');
});
figura('yacare', 66, 30, g => {
  for (const x of [18, 26, 40, 47]) pa(g, `M${x - 2.5} 19l-3 8h5l2-7z`, '#2e4430');
  li(g, 'M4 15Q-2 12 2 8', '#3e5a3a', 4);
  pa(g, 'M3 15Q12 9 24 10L46 9Q60 10 65 14Q61 18 46 19L24 20Q12 21 3 15Z', '#3e5a3a');
  ov(g, 34, 16, 14, 3, '#6f8a5a88');
  for (let x = 10; x < 46; x += 5) ov(g, x, 11, 1.8, 1.4, '#2a3f28');
  pa(g, 'M48 9Q52 6 55 9Z', '#3e5a3a');
  ojo(g, 52, 9, 1.6, '#ffcc33');
  li(g, 'M50 17.5l2 2 2-2 2 2 2-2 2 2', '#f4e8d0', 1.2);
});
figura('mosquito', 26, 22, g => {
  ov(g, 9, 8, 5, 2.2, '#bfe3e6aa', -0.5);
  ov(g, 16, 8, 5, 2.2, '#bfe3e6aa', 0.5);
  li(g, 'M8 13L4 19M11 14L9 20M14 14L15 20', '#3a3036', 0.9);
  ov(g, 10, 12, 5, 2.6, '#4a3c44');
  li(g, 'M7 11V13.5M10 11V13.5', '#a89a8a', 1);
  ov(g, 16.5, 11, 2.6, 2.6, '#3a3036');
  ojo(g, 17.3, 10.4, 1, '#ff4a3a');
  li(g, 'M18.5 12L25 15', '#3a3036', 1);
});
figura('calavera', 32, 42, g => {
  li(g, 'M13 30L11 40M19 30L21 40', '#d8cfb9', 2.6);
  li(g, 'M16 19V30M10 22H22M11 25.5H21M12 29H20', '#d8cfb9', 2);
  li(g, 'M10 21L6 30M22 21L26 30', '#d8cfb9', 2.2);
  ov(g, 16, 11, 8, 7.6, '#eae2cf');
  pa(g, 'M11 15H21V19H11Z', '#eae2cf');
  ov(g, 12.8, 11, 2.4, 2.8, '#1e1a16');
  ov(g, 19.2, 11, 2.4, 2.8, '#1e1a16');
  ojo(g, 12.8, 11.4, 1, '#8dff7a');
  ojo(g, 19.2, 11.4, 1, '#8dff7a');
  pa(g, 'M15 14.5L17 14.5L16 16Z', '#1e1a16');
  li(g, 'M12.5 18.5V20M15 18.5V20M17 18.5V20M19.5 18.5V20', '#8a8270', 0.8);
});
figura('pora', 40, 58, g => {
  for (const [a, b, s, c] of [
    [14, 52, 7, '#c9c4d633'],
    [24, 54, 8, '#c9c4d628'],
    [19, 49, 6, '#e9e6f044']
  ])
    ov(g, a, b, s, s * 0.5, c);
  pa(g, 'M14 22Q20 18 26 22L30 50Q25 46 21 53Q17 46 10 50Z', '#ebe7dc');
  pa(g, 'M20 20Q23 30 22 50Q24 47 30 50L26 22Q23 20 20 20Z', '#cbc5b6');
  li(g, 'M15 24Q11 32 12 39', '#e2dccd', 2.2);
  li(g, 'M25 24Q31 18 32 10', '#e2dccd', 2.2);
  li(g, 'M32 10l-2.5 -3M32 10l0 -4.5M32 10l2.5 -3', '#e2dccd', 1.1);
  li(g, 'M20 22V16', '#d8d2c2', 3);
  li(g, 'M16.5 11Q14 18 15.5 25M23.5 11Q26 18 24.5 24', '#8a7a6a', 1.3);
  li(
    g,
    'M18 9Q15 4 12 2M19 8Q18 3 20 0M21 8Q24 4 23 1M22 9Q27 6 30 7M17 10Q12 8 9 9M12 2L10 3.5M23 1L25.5 2M30 7L31 4.5',
    '#6b4a36',
    1.7
  );
  ov(g, 20, 13, 4.5, 5.6, '#e2dccd');
  ov(g, 18.3, 12.4, 1.2, 1.7, '#1a1418');
  ov(g, 21.7, 12.4, 1.2, 1.7, '#1a1418');
  ojo(g, 18.3, 12.6, 0.55, '#ff6a6a');
  ojo(g, 21.7, 12.6, 0.55, '#ff6a6a');
  ov(g, 20, 16.2, 1.1, 1.7, '#1a1418');
});
figura('ataud', 34, 48, g => {
  pa(g, 'M10 3H24L31 14L26 46H8L3 14Z', '#5a3a26');
  pa(g, 'M12 6H22L27 14L23 43H11L7 14Z', '#6e4a32');
  li(g, 'M17 12V30M11 18H23', '#c9a66b', 2.2);
  ojo(g, 13.5, 38, 1.4, '#8dff7a');
  ojo(g, 20.5, 38, 1.4, '#8dff7a');
  li(g, 'M3 14L10 3H24L31 14L26 46H8Z', '#3a2416', 1.4);
});
/* criaturas de los escenarios de la Ruta del alba (miran a la derecha) */
figura('pirai', 32, 24, g => {
  pa(g, 'M3 6L10 12L3 18Z', '#6f7a86');
  pa(g, 'M8 12Q12 3 21 4Q29 6 30 12Q29 18 21 20Q12 21 8 12Z', '#8a96a2');
  pa(g, 'M10 14Q16 20 24 18Q28 16 29 13Q20 16 10 14Z', '#d0503a');
  pa(g, 'M15 5L19 1L21 5Z', '#6f7a86');
  li(g, 'M23 14L29 13', '#2a1a14', 1.4);
  li(g, 'M23.5 13.2l1 1.6 1-1.4 1 1.4 1-1.4', '#f4e8d0', 1);
  ojo(g, 24, 9, 1.8, '#ff4a2a');
  ov(g, 24.3, 9, 0.8, 0.8, '#1a0d05');
  li(g, 'M14 8Q16 12 14 16', '#6f7a86', 1);
});
figura('jaguarete', 62, 42, g => {
  li(g, 'M10 18Q2 16 3 8Q4 4 8 6', '#3a2412', 5.5);
  li(g, 'M10 18Q2 16 3 8Q4 4 8 6', '#d9a24a', 3.6);
  for (const x of [14, 21, 36, 42]) pa(g, `M${x - 3} 26h6v12h-6z`, '#c48a3a');
  for (const x of [14, 21, 36, 42]) ov(g, x, 38.5, 3.6, 2, '#e8c88a');
  ov(g, 28, 22, 20, 10, '#d9a24a');
  ov(g, 28, 27, 14, 4.5, '#f0dcae');
  for (const [a, b] of [
    [16, 18],
    [22, 16],
    [29, 17],
    [36, 18],
    [20, 24],
    [33, 23],
    [41, 21]
  ]) {
    ov(g, a, b, 2.6, 2.2, '#5a3412');
    ov(g, a, b, 1.2, 1, '#c48a3a');
  }
  ov(g, 49, 17, 9, 8, '#d9a24a');
  ov(g, 54, 21, 4.6, 3.6, '#f0dcae');
  ov(g, 57.5, 19.5, 1.6, 1.2, '#3a1a10');
  ov(g, 44, 10, 3, 3.4, '#d9a24a');
  ov(g, 44, 10.5, 1.4, 1.6, '#5a3412');
  ojo(g, 51, 15, 1.7, '#ffd23f');
  ov(g, 51.4, 15, 0.6, 1.2, '#1a0d05');
  li(g, 'M53 24Q56 26 58 23', '#3a1a10', 1);
  ov(g, 45, 19, 1.4, 1.2, '#5a3412');
});
figura('tejui', 40, 22, g => {
  li(g, 'M14 12Q6 12 2 16', '#3e4a22', 4.5);
  li(g, 'M14 12Q6 12 2 16', '#7a8a3a', 2.8);
  li(g, 'M16 10L12 4M16 14L12 20M26 10L30 4M26 14L30 20', '#5a6a2a', 2.4);
  ov(g, 21, 12, 9, 4.6, '#7a8a3a');
  li(g, 'M14 12H28', '#c9b25a', 1.6);
  ov(g, 32, 12, 5.5, 3.8, '#8a9a44');
  ojo(g, 33.5, 10.4, 1.2, '#ffd23f');
  li(g, 'M37 12.5L39.5 12', '#d6402c', 1);
});
figura('jagua', 44, 32, g => {
  li(g, 'M9 14Q3 10 4 5', '#3a2e26', 3.4);
  li(g, 'M9 14Q3 10 4 5', '#7a6a5a', 2);
  for (const x of [12, 17, 27, 32]) pa(g, `M${x - 2} 20h4v10h-4z`, '#5a4a3e');
  ov(g, 21, 17, 13, 7, '#7a6a5a');
  pa(g, 'M11 13L14 9L17 12L20 8L23 12L26 9L29 13Z', '#5a4a3e');
  ov(g, 22, 20, 8, 2.6, '#8a7a68');
  ov(g, 35, 13, 6.5, 6, '#7a6a5a');
  pa(g, 'M31 9L32 2L36 8Z', '#5a4a3e');
  pa(g, 'M37 8L40 3L40 10Z', '#5a4a3e');
  ov(g, 40.5, 16, 3.6, 2.8, '#8a7a68');
  ov(g, 43, 15, 1.3, 1.1, '#1a1210');
  ojo(g, 36.5, 11.5, 1.5, '#ff4a2a');
  li(g, 'M38 19l1 1.4 1-1.4 1 1.4', '#f4e8d0', 0.9);
});
figura('mono', 38, 42, g => {
  li(g, 'M10 30Q2 30 3 22Q4 16 9 18', '#3e2614', 4.5);
  li(g, 'M10 30Q2 30 3 22Q4 16 9 18', '#7a5232', 2.8);
  ov(g, 13, 38, 4, 2.6, '#5a3a22');
  ov(g, 23, 38, 4, 2.6, '#5a3a22');
  ov(g, 18, 28, 9, 10, '#7a5232');
  ov(g, 18, 30, 5.5, 6.5, '#c9a27a');
  ov(g, 18, 13, 8.5, 8, '#7a5232');
  ov(g, 10, 12, 3, 3.2, '#c9a27a');
  ov(g, 26, 12, 3, 3.2, '#c9a27a');
  ov(g, 18, 15, 6, 5, '#e0bf94');
  ojo(g, 15.5, 12.5, 1.6, '#ffcf5a');
  ojo(g, 20.5, 12.5, 1.6, '#ffcf5a');
  ov(g, 15.6, 12.6, 0.7, 0.9, '#1a0d05');
  ov(g, 20.6, 12.6, 0.7, 0.9, '#1a0d05');
  li(g, 'M16 17.5Q18 19 20 17.5', '#4a2a14', 1);
  li(g, 'M25 26Q31 22 31 16', '#7a5232', 3.4);
  ov(g, 31.5, 14, 3.6, 3.2, '#8a8276');
  ov(g, 30.6, 13, 1.4, 1, '#b4ac9e');
});
figura('jasy', 50, 62, g => {
  li(g, 'M38 14V58', '#e0a92a', 3);
  g.save();
  g.shadowColor = '#ffd75e';
  g.shadowBlur = 14;
  pa(g, 'M38 4L41 11L48 12L42 16L44 23L38 19L32 23L34 16L28 12L35 11Z', '#ffe27a');
  g.restore();
  li(g, 'M20 46L18 58M27 46L29 58', '#c98d5f', 4);
  pa(g, 'M14 30Q23 24 32 30L33 47Q23 50 13 47Z', '#e8d9a8');
  li(g, 'M15 33L9 41M32 33L37 26', '#c98d5f', 3.5);
  ov(g, 23, 20, 8.5, 8.5, '#d9a06e');
  for (const [a, b, s] of [
    [15, 15, 5],
    [19, 10, 5.5],
    [25, 9, 5.5],
    [31, 13, 5],
    [32, 19, 4],
    [14, 21, 4]
  ])
    ov(g, a, b, s, s, '#f2c84b');
  ov(g, 20, 21, 1.3, 1.8, '#2a1a10');
  ov(g, 26, 21, 1.3, 1.8, '#2a1a10');
  li(g, 'M20.5 25Q23 27 25.5 25', '#8a4a2a', 1.3);
});
figura('teju', 112, 82, g => {
  li(g, 'M20 48Q4 44 2 30', '#3f5a2e', 9);
  for (const [x, y] of [
    [30, 60],
    [44, 64],
    [62, 64],
    [74, 60]
  ])
    li(g, `M${x} ${y - 8}L${x - 3} ${y + 12}`, '#3f5a2e', 8);
  ov(g, 50, 48, 32, 16, '#4f6b3a');
  ov(g, 50, 54, 26, 7, '#8a9a5a');
  for (let x = 26; x < 74; x += 7) pa(g, `M${x} 34L${x + 3.5} 27L${x + 7} 34Z`, '#2e4422');
  const H = [
    [80, 22],
    [90, 30],
    [96, 42],
    [92, 54],
    [84, 62],
    [74, 30],
    [86, 46]
  ];
  for (const [x, y] of H) li(g, `M70 46L${x} ${y}`, '#4f6b3a', 6);
  for (const [x, y] of H) {
    ov(g, x, y, 8, 6, '#7a5a3a');
    ov(g, x + 6, y + 1.5, 4, 3, '#9a7650');
    pa(g, `M${x - 5} ${y - 4}L${x - 3} ${y - 10}L${x} ${y - 5}Z`, '#5a4028');
    ojo(g, x + 2, y - 1.5, 1.6, '#ff4a2a');
    ov(g, x + 9.5, y + 1, 1, 1, '#1a0d05');
  }
});
figura('kurupi', 56, 64, g => {
  li(g, 'M20 48L17 61M34 48L37 61', '#5a6a3a', 6);
  pa(g, 'M12 30Q27 20 42 30L44 50Q27 55 10 50Z', '#6b7a4a');
  for (const [a, b] of [
    [18, 36],
    [26, 40],
    [34, 35],
    [22, 46],
    [36, 45],
    [30, 30]
  ])
    ov(g, a, b, 2.4, 1.8, '#55633a');
  li(g, 'M12 32L5 46M42 32L49 46', '#6b7a4a', 5.5);
  for (const y of [40, 44.5]) {
    g.strokeStyle = '#4f5c34';
    g.lineWidth = 4.4;
    g.beginPath();
    g.ellipse(27, y, 17.5, 3.6, 0, 0, Math.PI);
    g.stroke();
    g.strokeStyle = '#93a36a';
    g.lineWidth = 3;
    g.stroke();
  }
  li(g, 'M41 47Q46 51 44 55Q42 58 45 61', '#4f5c34', 4.4);
  li(g, 'M41 47Q46 51 44 55Q42 58 45 61', '#93a36a', 3);
  ov(g, 27, 18, 13, 12, '#7d8c56');
  pa(g, 'M16 13L12 4L21 10ZM38 13L42 4L33 10Z', '#7d8c56');
  ojo(g, 22, 16, 2.4, '#ffd23f');
  ojo(g, 32, 16, 2.4, '#ffd23f');
  ov(g, 22, 16, 1, 1.8, '#1a1208');
  ov(g, 32, 16, 1, 1.8, '#1a1208');
  pa(g, 'M18 23Q27 31 36 23Q27 27 18 23Z', '#2a1a10');
  li(g, 'M20 24l2 2 2-2 2 2 2-2 2 2 2-2 2 2', '#f4e8d0', 1);
});
figura('mboitui', 72, 58, g => {
  ov(g, 22, 38, 18, 13, '#2f7a3c');
  ov(g, 22, 42, 12, 6, '#c9e07a');
  ov(g, 40, 26, 20, 18, '#3e9a4a');
  pa(g, 'M24 16Q36 4 52 12Q44 16 38 14Z', '#d9402c');
  pa(g, 'M30 12Q34 2 40 6Q36 9 34 13Z', '#f2c84b');
  ov(g, 46, 23, 6.5, 6.5, '#f4e8d0');
  ov(g, 47, 23, 3, 3.4, '#14100a');
  ov(g, 48, 22, 1, 1, '#fff');
  pa(g, 'M55 20Q70 20 70 32Q70 40 62 44Q64 34 56 32Z', '#f2c84b');
  pa(g, 'M56 33Q62 36 61 44Q56 42 54 36Z', '#3a3020');
  li(g, 'M60 22Q66 24 67 30', '#c99a2a', 1.4);
});
figura('segm', 46, 46, g => {
  ov(g, 23, 23, 20, 20, '#246a34');
  ov(g, 23, 21, 16, 15, '#3e9a4a');
  ov(g, 23, 29, 11, 6, '#c9e07a');
  for (const [a, b] of [
    [16, 15],
    [23, 12],
    [30, 15]
  ])
    ov(g, a, b, 3, 2.4, '#2f7a3c');
});
figura('pombero', 62, 76, g => {
  li(g, 'M24 56L21 72M38 56L41 72', '#3a2e28', 7);
  pa(g, 'M14 34Q31 22 48 34L50 58Q31 64 12 58Z', '#3a2e28');
  for (let i = 0; i < 14; i++) {
    const x = 14 + i * 2.6,
      y = 40 + (i % 3) * 6;
    li(g, `M${x} ${y}l2 5`, '#56463c', 1.6);
  }
  li(g, 'M14 36L4 56M48 36L58 56', '#3a2e28', 6.5);
  li(g, 'M4 56l-2 5M4 56l2 5M58 56l-2 5M58 56l2 5', '#2a201a', 2);
  ov(g, 31, 24, 11, 11, '#4a3a30');
  ojo(g, 26.5, 24, 2.4, '#ffd23f');
  ojo(g, 35.5, 24, 2.4, '#ffd23f');
  ov(g, 26.5, 24, 1, 1.8, '#1a1208');
  ov(g, 35.5, 24, 1, 1.8, '#1a1208');
  li(g, 'M25 30Q31 34 37 30', '#1a120c', 1.6);
  ov(g, 31, 15, 22, 5.5, '#d8b36b');
  pa(g, 'M20 15Q21 3 31 3Q41 3 42 15Q31 18 20 15Z', '#d8b36b');
  li(g, 'M20.5 13Q31 16 41.5 13', '#8a6a3a', 2);
});

/* almacén de campaña: toldo, mostrador, almacenero y su tragamonedas */
figura('almacen', 124, 96, g => {
  pa(g, 'M14 26H110V72H14Z', '#3a2417');
  li(g, 'M14 38H70M14 52H40', '#6b4528', 2.4);
  for (const [x, y, c] of [[19, 37, '#7fbf7a'], [26, 37, '#b4452c'], [33, 37, '#e8d6a8'], [18, 51, '#8fc3d6'], [25, 51, '#d9b66f'], [32, 51, '#7fbf7a']]) {
    pa(g, `M${x - 2.2} ${y - 7}h4.4v7h-4.4z`, c);
    pa(g, `M${x - 1} ${y - 10}h2v3.4h-2z`, c);
  }
  // almacenero
  pa(g, 'M40 74Q40 53 55 51Q70 53 70 74Z', '#e9e2d0');
  pa(g, 'M47 56L55 63L63 56L62 74H48Z', '#4a6a8a');
  ov(g, 55, 42, 9.5, 10, '#c08a5c');
  ov(g, 45.6, 43, 1.8, 2.4, '#b07a4e');
  ov(g, 64.4, 43, 1.8, 2.4, '#b07a4e');
  ov(g, 51.4, 41.5, 1.2, 1.5, '#1d120b');
  ov(g, 58.8, 41.5, 1.2, 1.5, '#1d120b');
  li(g, 'M49.5 38.4L53 38M57.2 38L60.8 38.4', '#4a3a30', 1.2);
  pa(g, 'M48 47.5Q51 44.4 55 46Q59 44.4 62 47.5Q58.5 50 55 48.2Q51.5 50 48 47.5Z', '#5a4a40');
  ov(g, 55, 34.5, 17, 4, '#c9a25c');
  pa(g, 'M46 34Q47 24.5 55 24.5Q63 24.5 64 34Q55 37 46 34Z', '#dcbb78');
  li(g, 'M46.4 32.4Q55 35.2 63.6 32.4', '#8a3a2a', 1.8);
  // tragamonedas
  pa(g, 'M79 34Q79 28 85 28H99Q105 28 105 34V72H79Z', '#b4452c');
  pa(g, 'M82 33Q92 28 102 33V37H82Z', '#ffc45e');
  pa(g, 'M82 41H102V53H82Z', '#f4e8d0');
  li(g, 'M88.6 41V53M95.3 41V53', '#7a2a1c', 1.2);
  ov(g, 85.3, 47, 2, 2.4, '#ff9b3d');
  ov(g, 92, 47, 2.2, 2.2, '#ffc45e');
  ov(g, 98.7, 47, 2, 2.4, '#ff9b3d');
  pa(g, 'M86 58H98V62H86Z', '#5a1e14');
  li(g, 'M106 50V41', '#cfdadd', 2);
  ov(g, 106, 39.5, 2.6, 2.6, '#ffc45e');
  // mostrador
  pa(g, 'M10 72H114V90H10Z', '#8a5a34');
  li(g, 'M31 74V90M52 74V90M73 74V90M94 74V90', '#6b4528', 1.6);
  pa(g, 'M7 68H117V74H7Z', '#b07a48');
  pa(g, 'M24 62H36V68H24Z', '#d9b66f');
  ov(g, 27, 61, 3, 2.6, '#ff9b3d');
  ov(g, 33, 61, 3, 2.6, '#ffb84d');
  // parantes y toldo
  pa(g, 'M9 22H14V90H9ZM110 22H115V90H110Z', '#6b4528');
  pa(g, 'M5 24L14 6H110L119 24Z', '#b4452c');
  pa(g, 'M24 24L30 6H46L43 24ZM62 24V6H78L81 24ZM100 24L94 6H110L119 24Z', '#f4e8d0');
  for (let i = 0; i < 6; i++) ov(g, 14.5 + i * 19, 24, 9.5, 4.4, i % 2 ? '#f4e8d0' : '#b4452c');
  g.save();
  g.shadowColor = '#ffb55a';
  g.shadowBlur = 12;
  ov(g, 74, 33, 2.8, 3.6, '#ffe09a');
  g.restore();
});

/* íconos 48×48 */
const IC = {
  honda: g => {
    li(g, 'M24 43V26L13 10M24 26L35 10', '#9a6136', 6);
    li(g, 'M13 11Q24 24 35 11', '#e6d3b0', 2.5);
    ov(g, 24, 17, 5, 4.5, '#aab4b8');
  },
  machete: g => {
    li(g, 'M9 40L16 32', '#8a4f2b', 7);
    pa(g, 'M15 29L34 6Q44 4 42 13L21 35Z', '#cfdadd');
    li(g, 'M21 34L41 14', '#fff', 1.6);
  },
  luci: g => {
    for (const [a, b, r] of [
      [14, 32, 5],
      [32, 34, 4],
      [26, 14, 6]
    ]) {
      g.save();
      g.shadowColor = '#d8ff6a';
      g.shadowBlur = 14;
      ov(g, a, b, r, r, '#e4ff8a');
      g.restore();
      li(g, `M${a - 7} ${b - 5}L${a - 2} ${b - 1}M${a + 7} ${b - 5}L${a + 2} ${b - 1}`, '#7fa3a3', 2);
    }
  },
  rayo: g => pa(g, 'M28 3L10 27H22L18 45L38 19H26Z', '#ffe066'),
  fogata: g => {
    li(g, 'M9 42L39 35M9 35L39 42', '#8a4f2b', 6);
    pa(g, 'M24 4Q36 16 35 26Q34 36 24 36Q14 36 13 26Q13 20 18 15Q19 20 22 20Q26 14 24 4Z', '#ff7a2e');
    pa(g, 'M25 18Q31 25 30 29Q29 35 24 35Q18 34 18 28Q22 27 25 18Z', '#ffd566');
  },
  farol: g => {
    li(g, 'M15 13Q24 0 33 13', '#b9a27a', 2.5);
    g.save();
    g.shadowColor = '#ffb03a';
    g.shadowBlur = 16;
    pa(g, 'M14 16H34L32 38H16Z', '#ffd37a');
    g.restore();
    pa(g, 'M11 12H37V17H11ZM13 37H35V43H13Z', '#7a5a34');
    li(g, 'M24 17V37', '#b98a3a', 2);
  },
  bole: g => {
    li(g, 'M24 24L11 12M24 24L37 13M24 24L25 40', '#d8b98a', 2.5);
    for (const [a, b] of [
      [10, 11],
      [38, 12],
      [25, 40]
    ]) {
      ov(g, a, b, 6, 6, '#8b5230');
      ov(g, a - 1.6, b - 2, 2, 1.6, '#d59a68');
    }
  },
  terere: g => {
    pa(g, 'M11 16H33L30 43H14Z', '#a5683a');
    pa(g, 'M10 13H34V19H10Z', '#cfdadd');
    ov(g, 22, 14, 10, 3.6, '#5d8a3c');
    li(g, 'M25 14L35 3L40 5', '#e7eef0', 3);
  },
  chipa: g => {
    g.strokeStyle = '#c98a36';
    g.lineWidth = 11;
    g.beginPath();
    g.ellipse(24, 25, 13, 12, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = '#f0c069';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(24, 22.5, 13, 12, 0, Math.PI * 1.05, Math.PI * 1.9);
    g.stroke();
  },
  alpar: g => {
    pa(g, 'M6 34Q6 22 14 18L22 19Q28 27 41 29Q45 31 44 36L6 37Z', '#33718a');
    pa(g, 'M5 36H45V41H6Z', '#e2c89a');
    li(g, 'M15 20L23 21', '#f4e8d0', 3);
  },
  poncho: g => {
    pa(g, 'M24 5L44 32L24 45L4 32Z', '#b4452c');
    pa(g, 'M24 5L27 9V43L24 45L21 43V9Z', '#f0d9a6');
    li(g, 'M9 29L24 39L39 29', '#5e1d12', 3);
    ov(g, 24, 12, 4, 3, '#1a0d08');
  },
  iman: g => {
    li(g, 'M13 10V25A11 11 0 0 0 35 25V10', '#c0402c', 9);
    li(g, 'M13 10V13M35 10V13', '#e7eef0', 9);
  },
  cana: g => {
    pa(g, 'M20 4H28V14Q35 18 35 25V42Q35 45 32 45H16Q13 45 13 42V25Q13 18 20 14Z', '#9cc7b0');
    pa(g, 'M13 28H35V39H13Z', '#f0d9a6');
    pa(g, 'M19 3H29V8H19Z', '#8a4f2b');
    li(g, 'M19 34H29', '#b4452c', 3);
  },
  trebol: g => {
    li(g, 'M24 24Q26 36 32 44', '#3f7a3c', 3.4);
    for (const [a, b] of [
      [17, 15],
      [31, 15],
      [17, 28],
      [31, 28]
    ])
      ov(g, a, b, 8.4, 8.4, '#62ad58');
    ov(g, 24, 21, 4, 4, '#3f7a3c');
  },
  ojo: g => {
    pa(g, 'M3 24Q24 2 45 24Q24 46 3 24Z', '#f4e8d0');
    ov(g, 24, 24, 11, 11, '#e2932a');
    ov(g, 24, 24, 4.2, 7.5, '#1a0d05');
    ov(g, 27, 19, 2.2, 2.2, '#fff');
  },
  mango: g => {
    ov(g, 24, 27, 13, 16, '#f2a22e', 0.5);
    ov(g, 28, 31, 8, 11, '#e2592b', 0.5);
    ov(g, 19, 20, 4, 6, '#ffd46b', 0.5);
    pa(g, 'M27 11Q33 3 41 8Q36 15 27 11Z', '#4f8a4a');
  },
  moneda: g => {
    ov(g, 24, 24, 17, 17, '#b87a1f');
    ov(g, 24, 24, 14, 14, '#ffc94f');
    pa(g, 'M24 13L27 21L35 21L29 26L31 34L24 29L17 34L19 26L13 21L21 21Z', '#b87a1f');
  },
  petardo: g => {
    li(g, 'M28 12Q34 2 42 8', '#d8c79e', 2.4);
    g.save();
    g.shadowColor = '#ffb03a';
    g.shadowBlur = 12;
    ov(g, 42, 8, 3.5, 3.5, '#ffe27a');
    g.restore();
    pa(g, 'M16 13H33V42H16Z', '#c8402c');
    pa(g, 'M16 18H33V22H16ZM16 33H33V37H16Z', '#f0d9a6');
  },
  trompo: g => {
    // Trompo de madera clara con rayas oscuras y púa de metal.
    const cuerpo = new Path2D('M24 44L12.5 28Q8.5 15 19 11H29Q39.5 15 35.5 28Z');
    li(g, 'M24 41V47', '#cfd6d8', 2.8);
    ov(g, 24, 47, 1.4, 1.4, '#8a959a');
    g.fillStyle = '#d9b27a';
    g.fill(cuerpo);
    g.save();
    g.clip(cuerpo);
    pa(g, 'M29 10Q41 15 36 28L24 46L27 28Q30 17 27 10Z', '#b98b54');
    li(g, 'M8 19Q24 25 40 19', '#5a3a1e', 2.2);
    li(g, 'M8 25Q24 31 40 25', '#5a3a1e', 2.2);
    li(g, 'M10 31Q24 36 38 31', '#5a3a1e', 1.7);
    li(g, 'M18 14Q15.5 21 18.5 28', '#f6e2bc', 1.8);
    g.restore();
    pa(g, 'M20 4.5Q24 3 28 4.5V12H20Z', '#c99a5e');
    li(g, 'M21.5 6V11', '#e8c48e', 1.2);
  },
  piola: g => {
    // Rollo de piola en dos lazos, atado al medio con una vuelta.
    const c = '#efe4c8',
      o = '#8f7d58',
      lazo = (x, y, rx, ry, r) => {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, TAU);
        g.strokeStyle = o;
        g.lineWidth = 4.6;
        g.stroke();
        g.strokeStyle = c;
        g.lineWidth = 2.8;
        g.stroke();
        // trenzado
        g.strokeStyle = o;
        g.lineWidth = 0.9;
        for (let a = 0; a < TAU; a += 0.42) {
          const px = Math.cos(a) * rx,
            py = Math.sin(a) * ry;
          g.beginPath();
          g.moveTo(px - 1.1, py - 1.1);
          g.lineTo(px + 1.1, py + 1.1);
          g.stroke();
        }
        g.restore();
      };
    lazo(13.5, 24, 10, 8.5, -0.12);
    lazo(15, 23.5, 7.5, 5.5, -0.08);
    lazo(34.5, 24, 11, 9.5, 0.12);
    lazo(33, 24.5, 8.5, 6.5, 0.1);
    // vuelta del medio
    g.beginPath();
    g.roundRect ? g.roundRect(21, 12.5, 7, 23, 3.5) : g.rect(21, 12.5, 7, 23);
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = o;
    g.lineWidth = 1.4;
    g.stroke();
    for (let y = 15; y < 34; y += 3.2) li(g, `M22 ${y + 1.6}L27 ${y - 0.4}`, o, 0.9);
  },
  kai: g => {
    // Ka'i ladrillo: bloque de maní con caramelo, en tres cuartos.
    g.save();
    g.shadowColor = '#ffb347';
    g.shadowBlur = 8;
    pa(g, 'M6 21L28 12L43 19L21 29Z', '#d48a36'); // cara de arriba
    g.restore();
    pa(g, 'M6 21L21 29V41L6 33Z', '#8f4a17'); // frente
    pa(g, 'M21 29L43 19V31L21 41Z', '#b0621f'); // costado
    const mani = (x, y, a, b, r) => {
      ov(g, x, y, a + 0.9, b + 0.9, '#7a3d12', r);
      ov(g, x, y, a, b, '#f3dcaa', r);
      ov(g, x - a * 0.3, y - b * 0.35, a * 0.4, b * 0.35, '#fff6dc', r);
    };
    for (const [x, y, a, b, r] of [
      [15, 19, 3.6, 2.4, -0.4],
      [24, 16, 3.2, 2.2, 0.3],
      [33, 18, 3.4, 2.3, -0.2],
      [22, 23, 3.4, 2.3, 0.5],
      [30, 23, 2.8, 2, -0.5],
      [12, 28, 2.2, 3, 0.3],
      [17, 34, 2, 2.6, -0.2],
      [27, 31, 2.6, 2.2, 0.4],
      [37, 27, 2.4, 2, -0.3],
      [33, 34, 2.2, 1.8, 0.2]
    ])
      mani(x, y, a, b, r);
    for (const [x, y] of [
      [19, 15],
      [29, 20],
      [10, 23],
      [36, 22],
      [24, 36],
      [14, 31]
    ])
      ov(g, x, y, 0.9, 0.6, '#f0e3c0');
    li(g, 'M9 20L27 13M30 13L41 18', '#ffe7a8', 1.4); // brillo del caramelo
  },
  semillas: g => {
    pa(g, 'M14 16Q4 30 9 41Q24 47 39 41Q44 30 34 16Z', '#b98b54');
    pa(g, 'M14 16Q4 30 9 41Q15 44 20 44Q12 30 19 16Z', '#9a7040');
    pa(g, 'M13 8Q18 11 24 8Q30 11 35 8L33 17H15Z', '#cfa268');
    li(g, 'M14 16.5H34', '#b4452c', 3);
    for (const [x, y, c] of [[20, 33, '#9be07f'], [29, 31, '#7fd3e0'], [25, 39, '#ffd75e']]) pa(g, `M${x} ${y - 5}Q${x + 5} ${y} ${x} ${y + 4}Q${x - 5} ${y} ${x} ${y - 5}Z`, c);
  },
  tienda: g => {
    pa(g, 'M8 18H40V43H8Z', '#8a5a34');
    pa(g, 'M12 22H25V34H12Z', '#3a2417');
    pa(g, 'M29 24H37V43H29Z', '#5a3a22');
    ov(g, 18.5, 28, 3.6, 3.6, '#ffe09a');
    pa(g, 'M10 34H27V37H10Z', '#b98b54');
    pa(g, 'M9 6H39L45 19H3Z', '#b4452c');
    pa(g, 'M16 6H21L19.5 19H11.5ZM27 6H32L36.5 19H28.5Z', '#f4e8d0');
    for (let i = 0; i < 5; i++) ov(g, 7.2 + i * 8.4, 19, 4.2, 3.4, i % 2 ? '#f4e8d0' : '#b4452c');
  },
  tragamonedas: g => {
    li(g, 'M40 30V18', '#cfdadd', 3);
    ov(g, 40, 15, 3.6, 3.6, '#ffc45e');
    pa(g, 'M6 14Q6 5 15 5H27Q36 5 36 14V44H6Z', '#b4452c');
    pa(g, 'M10 13Q21 5 32 13V16H10Z', '#ffc45e');
    pa(g, 'M9 19H33V31H9Z', '#f4e8d0');
    li(g, 'M17 19V31M25 19V31', '#7a2a1c', 1.6);
    for (const x of [13, 21, 29]) ov(g, x, 25, 2.5, 3, '#ff9b3d');
    pa(g, 'M13 35H29V40H13Z', '#5a1e14');
  },
  tabaco: g => {
    // hoja seca y dos cigarros atados
    pa(g, 'M6 30Q8 8 38 5Q40 26 18 36Q10 38 6 30Z', '#9a7a34');
    li(g, 'M9 33Q20 20 36 8M18 24L17 14M24 18L25 9M16 27L27 27M23 20L33 19', '#6e5420', 1.5);
    g.save();
    g.translate(26, 32);
    g.rotate(-0.42);
    for (const y of [-4.4, 4.4]) {
      pa(g, `M-17 ${y - 3.6}Q0 ${y - 5.6} 16 ${y - 3}V${y + 3}Q0 ${y + 5.6} -17 ${y + 3.6}Z`, '#7a4a26');
      li(g, `M-14 ${y - 1.4}Q0 ${y - 2.8} 13 ${y - 1.2}`, '#a56c3c', 1.5);
      ov(g, 16, y, 1.8, 3, '#c99a5e');
    }
    pa(g, 'M-4 -9.6H3V9.6H-4Z', '#c8402c');
    li(g, 'M-0.5 -9V9', '#f0d9a6', 1.4);
    g.restore();
  },
  cofre: g => {
    pa(g, 'M5 22Q5 9 16 9H32Q43 9 43 22V40H5Z', '#8a4f2b');
    pa(g, 'M5 21H43V26H5ZM5 36H43V40H5Z', '#ffc45e');
    pa(g, 'M20 19H28V30H20Z', '#ffe09a');
    ov(g, 24, 24, 2, 2.6, '#4a2a12');
  },
  arco: g => {
    li(g, 'M15 5Q40 24 15 43', '#9a6136', 4.5);
    li(g, 'M15 5L15 43', '#e6d3b0', 1.5);
    li(g, 'M7 24H40', '#d8cfb9', 2.6);
    pa(g, 'M44 24L35 19.5V28.5Z', '#cfdadd');
    pa(g, 'M7 24L3 19H11ZM7 24L3 29H11Z', '#d9402c');
  },
  guampa: g => {
    pa(g, 'M6 14Q30 6 42 30Q44 38 38 41Q31 27 9 22Z', '#e8d6a8');
    pa(g, 'M6 14Q8 18 9 22Q5 20 6 14Z', '#a07a4a');
    li(g, 'M15 12Q17 17 17 22', '#8a4f2b', 3);
    ov(g, 40, 8, 3, 4.5, '#7fd3e0');
    ov(g, 33, 4, 2, 3, '#7fd3e0');
    ov(g, 44, 17, 2, 3, '#7fd3e0');
  },
  nandu: g => {
    ov(g, 24, 24, 20, 20, '#2a1a14');
    g.strokeStyle = '#f4e8d0';
    g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      g.moveTo(24, 24);
      g.lineTo(24 + Math.cos(a) * 19, 24 + Math.sin(a) * 19);
    }
    g.stroke();
    for (const s of [6, 11, 16]) {
      g.beginPath();
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * TAU,
          q = s * (i % 2 ? 0.85 : 1);
        g[i ? 'lineTo' : 'moveTo'](24 + Math.cos(a) * q, 24 + Math.sin(a) * q);
      }
      g.stroke();
    }
    ov(g, 24, 24, 4, 4, '#d9402c');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ov(g, 24 + Math.cos(a) * 11, 24 + Math.sin(a) * 11, 1.8, 1.8, i % 2 ? '#f2c84b' : '#62ad58');
    }
  },
  pluma: g => {
    pa(g, 'M38 6Q46 20 30 34Q20 42 10 44Q14 32 20 24Q28 12 38 6Z', '#cfc6b4');
    pa(g, 'M38 6Q34 20 22 32Q16 38 10 44Q22 28 38 6Z', '#a89e8a');
    li(g, 'M8 46Q24 26 38 6', '#6a6050', 1.4);
  },
  rosario: g => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU - Math.PI / 2;
      ov(g, 24 + Math.cos(a) * 14, 20 + Math.sin(a) * 12, 2.4, 2.4, '#8a4f2b');
    }
    li(g, 'M24 32V36', '#8a4f2b', 1.6);
    pa(g, 'M22.5 36H25.5V39H29V42H25.5V47H22.5V42H19V39H22.5Z', '#ffc45e');
  },
  /* íconos de Mejoras */
  corazon: g => {
    pa(g, 'M24 42Q6 30 6 18Q6 8 15 8Q21 8 24 14Q27 8 33 8Q42 8 42 18Q42 30 24 42Z', '#b4452c');
    pa(g, 'M24 38Q10 28 10 18Q10 12 15 12Q20 12 24 18Q28 12 33 12Q38 12 38 18Q38 28 24 38Z', '#e2593a');
    ov(g, 15, 17, 3.4, 2.4, '#ffb39a', -0.6);
  },
  cartas: g => {
    g.save();
    g.translate(20, 26);
    g.rotate(-0.28);
    pa(g, 'M-10 -15H10V15H-10Z', '#1d343a');
    pa(g, 'M-8 -13H8V13H-8Z', '#31515a');
    g.restore();
    g.save();
    g.translate(29, 24);
    g.rotate(0.2);
    pa(g, 'M-10 -15H10V15H-10Z', '#7a4f12');
    pa(g, 'M-8 -13H8V13H-8Z', '#f4e8d0');
    pa(g, 'M0 -7L5 0L0 7L-5 0Z', '#ffc45e');
    g.restore();
    li(g, 'M8 42Q16 46 24 42', '#7fbf7a', 2.6);
    pa(g, 'M24 38L29 42L23 45Z', '#7fbf7a');
  },
  /* íconos del menú principal */
  mejora: g => {
    for (const [y, c] of [
      [40, '#c98a2a'],
      [34, '#e0a83a'],
      [28, '#ffc45e']
    ]) {
      ov(g, 18, y, 13, 4.6, '#8a5a1a');
      ov(g, 18, y - 1.6, 13, 4.6, c);
    }
    pa(g, 'M36 6L46 19H40V34H32V19H26Z', '#7fbf7a');
    pa(g, 'M36 6L41 12.5H31Z', '#b4e0a8');
  },
  libro: g => {
    pa(g, 'M7 9Q16 6 24 10V44Q16 40 7 43Z', '#8a3a2a');
    pa(g, 'M41 9Q32 6 24 10V44Q32 40 41 43Z', '#a5452f');
    pa(g, 'M9 11Q16 9 23 12V41Q16 38 9 40Z', '#efe2c4');
    pa(g, 'M39 11Q32 9 25 12V41Q32 38 39 40Z', '#f6ecd4');
    li(g, 'M24 10V44', '#5a2418', 2);
    for (const y of [17, 22, 27, 32]) li(g, `M12 ${y}Q16 ${y - 1} 20 ${y}`, '#b9a888', 1.2);
    g.save();
    g.shadowColor = '#ff5a3c';
    g.shadowBlur = 8;
    ov(g, 32, 24, 5, 3.4, '#ff6a3c');
    g.restore();
    ov(g, 32, 24, 1.4, 2.6, '#2a0d05');
  },
  engranaje: g => {
    g.fillStyle = '#9aa4a8';
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        r = i % 2 ? 15 : 20;
      g.lineTo(24 + Math.cos(a - 0.12) * r, 24 + Math.sin(a - 0.12) * r);
      g.lineTo(24 + Math.cos(a + 0.12) * r, 24 + Math.sin(a + 0.12) * r);
    }
    g.fill();
    ov(g, 24, 24, 13, 13, '#c4ccd0');
    ov(g, 24, 24, 5.5, 5.5, '#0b1518');
    li(g, 'M15 17A11 11 0 0 1 31 14', '#e8eef0', 2);
  },
  trofeo: g => {
    li(g, 'M14 11H6Q6 22 16 24', '#d8932f', 3.5);
    li(g, 'M34 11H42Q42 22 32 24', '#d8932f', 3.5);
    pa(g, 'M12 6H36Q36 28 24 30Q12 28 12 6Z', '#ffc45e');
    pa(g, 'M16 9H20Q19 20 22 26Q16 22 16 9Z', '#ffe3a6');
    pa(g, 'M21 29H27L28 37H20Z', '#d8932f');
    pa(g, 'M14 37H34V43H14Z', '#8a4b2a');
  },
  medalla: g => {
    pa(g, 'M13 3H22L27 20H19Z', '#b8402e');
    pa(g, 'M35 3H26L21 20H29Z', '#3a77b8');
    pa(g, 'M16 3H19L24 20H21Z', '#e06a52');
    ov(g, 24, 31, 14, 14, '#9a6418');
    ov(g, 24, 30, 13, 13, '#ffc45e');
    ov(g, 24, 30, 9.5, 9.5, '#e0a83a');
    let s = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 3 : 7;
      s += (i ? 'L' : 'M') + (24 + Math.cos(a) * r).toFixed(2) + ' ' + (30 + Math.sin(a) * r).toFixed(2);
    }
    pa(g, s + 'Z', '#fff1c8');
    li(g, 'M15 25A10 10 0 0 1 21 20', '#ffe9b0', 2);
  },
  calendario: g => {
    pa(g, 'M7 10H41V42Q41 44 39 44H9Q7 44 7 42Z', '#efe2c4');
    pa(g, 'M7 10H41V19H7Z', '#b8402e');
    for (const x of [15, 33]) {
      li(g, `M${x} 6V13`, '#5a2418', 3.2);
    }
    for (let i = 0; i < 9; i++) ov(g, 14 + (i % 3) * 10, 25 + ((i / 3) | 0) * 7, 2.4, 2.4, i === 4 ? '#e0a83a' : '#b9a888');
    ov(g, 24, 32, 5, 5, '#ffc45e');
  },
  // llama de la racha del desafío
  fuego: g => {
    pa(g, 'M24 3Q31 13 36 20Q42 29 39 36Q35 45 24 45Q13 45 9 36Q6 28 13 19Q14 26 18 27Q15 15 24 3Z', '#d9402c');
    pa(g, 'M24 15Q30 23 33 29Q36 36 32 40Q29 44 24 44Q18 44 15 39Q13 34 17 28Q19 33 22 33Q20 24 24 15Z', '#ff8a2a');
    pa(g, 'M24 28Q29 34 29 38Q29 43 24 43Q19 43 19 38Q19 34 24 28Z', '#ffd25e');
  }
};
const IS = {};
for (const k in IC) IS[k] = lienzo(48, 48, 3, IC[k]);
const icono = (id, evo) => {
  const c = document.createElement('canvas');
  c.width = c.height = 120;
  const g = c.getContext('2d');
  g.scale(2.5, 2.5);
  g.fillStyle = evo ? '#7a4f12' : '#0b1518';
  g.beginPath();
  g.roundRect ? g.roundRect(0, 0, 48, 48, 11) : g.rect(0, 0, 48, 48);
  g.fill();
  g.drawImage(IS[id], 5, 5, 38, 38);
  return c;
};
const cara = id => {
  const c = document.createElement('canvas');
  c.width = c.height = 162;
  const g = c.getContext('2d');
  g.drawImage(SP[id], 27, 15, 144, 144, 0, 0, 162, 162);
  return c;
};

/* suelo de cada lugar */
const GR = (a, b) => g => {
  for (let i = 0; i < 7; i++)
    li(
      g,
      `M${20 + i * 1.6 - 5} 34Q${20 + (i - 3) * 3} 24 ${20 + (i - 3) * 5} ${14 + Math.abs(i - 3) * 3}`,
      i % 2 ? a : b,
      2
    );
};
MAPAS.monte.deco = [
  g => {
    for (let i = 0; i < 7; i++)
      li(
        g,
        `M${20 + i * 1.6 - 5} 34Q${20 + (i - 3) * 3} 24 ${20 + (i - 3) * 5} ${14 + Math.abs(i - 3) * 3}`,
        i % 2 ? '#4f6b34' : '#6d8440',
        2
      );
  },
  g => {
    for (let i = 0; i < 9; i++)
      ov(g, rnd(5, 35), rnd(8, 34), 2.4, 1.5, pick(['#e08ab4', '#c96a9a', '#efb3cf']), R() * 3);
  },
  g => {
    ov(g, 21, 32, 15, 4, '#0003');
    pa(g, 'M6 33Q9 20 14 17Q17 5 22 8Q28 12 29 20Q35 24 36 33Z', '#9c4a2e');
    pa(g, 'M22 8Q28 12 29 20Q35 24 36 33H25Q26 18 22 8Z', '#74321f');
  },
  g => {
    ov(g, 20, 29, 10, 6, '#59504a');
    ov(g, 18, 27, 7, 3.6, '#81766c');
    ov(g, 30, 32, 4, 2.6, '#59504a');
  },
  g => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      li(
        g,
        `M20 22Q${20 + Math.cos(a) * 9} ${18 + Math.sin(a) * 6} ${20 + Math.cos(a) * 17} ${24 + Math.sin(a) * 11}`,
        i % 2 ? '#3c6b48' : '#4f8256',
        3
      );
    }
  }
];
MAPAS.chaco.deco = [
  g => {
    for (let i = 0; i < 7; i++)
      li(
        g,
        `M${20 + i * 1.6 - 5} 34Q${20 + (i - 3) * 3} 26 ${20 + (i - 3) * 5} ${18 + Math.abs(i - 3) * 2}`,
        i % 2 ? '#a08a4a' : '#c4a85e',
        1.8
      );
  },
  g => {
    li(g, 'M6 20L14 22L19 16L27 21L34 18', '#4a2e1a', 1.4);
    li(g, 'M19 16L21 9M27 21L29 28', '#4a2e1a', 1.1);
  },
  g => {
    ov(g, 20, 36, 8, 2.4, '#0004');
    pa(g, 'M17 36V16Q17 10 20 10Q23 10 23 16V36Z', '#5f7f45');
    li(g, 'M17 26H12V19M23 22H28V16', '#5f7f45', 4);
    for (const [a, b] of [
      [19, 14],
      [21, 20],
      [19, 27],
      [21, 32]
    ])
      ov(g, a, b, 0.7, 0.7, '#e8e0b0');
  },
  g => {
    pa(g, 'M10 20Q12 12 20 13Q28 12 30 20Q28 26 24 27V31H16V27Q12 26 10 20Z', '#e8dfc8');
    ov(g, 16, 20, 2.6, 3, '#3a2a20');
    ov(g, 24, 20, 2.6, 3, '#3a2a20');
    li(g, 'M10 16Q4 12 6 6M30 16Q36 12 34 6', '#d8cfb4', 2.4);
  },
  g => {
    ov(g, 20, 29, 10, 6, '#6a5a4a');
    ov(g, 18, 27, 7, 3.6, '#8a7a66');
  }
];
MAPAS.ypa.deco = [
  GR('#3f6a3a', '#5a8448'),
  g => {
    for (let i = 0; i < 6; i++) {
      const x = 10 + i * 4;
      li(
        g,
        `M${x} 38Q${x + rnd(-3, 3)} 20 ${x + rnd(-4, 4)} ${6 + rnd(0, 8)}`,
        i % 2 ? '#4f7a44' : '#6a8f4e',
        2
      );
    }
    ov(g, 22, 9, 1.6, 4, '#6b4a2a');
  },
  g => {
    ov(g, 20, 24, 13, 8, '#2f6a3f');
    pa(g, 'M20 24L33 21L33 27Z', '#1d3b4a');
    ov(g, 15, 22, 3.5, 2.6, '#e8a0c0');
    ov(g, 15, 21, 1.6, 1.2, '#ffe6a0');
  },
  g => {
    ov(g, 20, 24, 17, 9, '#14303c');
    ov(g, 14, 21, 7, 2, '#5a8a9a55');
  },
  g => {
    ov(g, 20, 29, 10, 6, '#465a50');
    ov(g, 18, 27, 7, 3.6, '#5f7468');
  }
];
MAPAS.cemen.deco = [
  GR('#3e5a3a', '#516e46'),
  g => {
    for (let i = 0; i < 8; i++)
      ov(g, rnd(6, 34), rnd(10, 34), 2.2, 1.5, pick(['#e8e4f0', '#b9a8e6', '#d8d0c0']), R() * 3);
  },
  g => {
    ov(g, 20, 36, 9, 3, '#0004');
    li(g, 'M20 36V8M12 15H28', '#6b5848', 4);
  },
  g => {
    ov(g, 20, 36, 12, 3, '#0004');
    pa(g, 'M10 36V16Q10 6 20 6Q30 6 30 16V36Z', '#8a8680');
    pa(g, 'M10 36V16Q10 6 20 6Q22 6 23 7Q14 9 14 18V36Z', '#a6a29a');
    li(g, 'M15 18H25M15 23H25', '#6a6660', 1.6);
  },
  g => {
    ov(g, 20, 34, 7, 2.5, '#0004');
    pa(g, 'M17 34V20H23V34Z', '#efe6cf');
    li(g, 'M20 20V17', '#333', 1);
    ov(g, 20, 14, 2.4, 3.6, '#ffcf5a');
    ov(g, 20, 15, 1, 1.6, '#fff6d0');
  }
];
/* decorados de los escenarios de la Ruta del alba */
MAPAS.esteros.deco = [
  GR('#3f6a4a', '#5a8a5a'),
  g => {
    ov(g, 20, 26, 15, 7, '#16303a');
    for (const [a, b] of [
      [13, 25],
      [21, 23],
      [27, 27]
    ]) {
      ov(g, a, b, 5.5, 3.6, '#3f7a4a');
      li(g, `M${a} ${b}L${a + 4} ${b - 1}`, '#2a5a34', 1);
    }
    ov(g, 20, 19, 3, 3.6, '#b48ad8');
    ov(g, 20, 18.6, 1.2, 1.2, '#ffe07a');
  },
  g => {
    for (let i = 0; i < 6; i++) {
      const x = 11 + i * 3.6;
      li(g, `M${x} 38Q${x + rnd(-2, 2)} 22 ${x + rnd(-3, 3)} ${8 + rnd(0, 8)}`, i % 2 ? '#5a7a3a' : '#7a9a4a', 1.8);
    }
    for (const [a, b] of [
      [14, 13],
      [22, 10]
    ])
      ov(g, a, b, 1.7, 4.6, '#6a4224');
  },
  g => {
    ov(g, 20, 24, 18, 9, '#10303c');
    ov(g, 14, 21, 8, 2, '#5a8a9a55');
    ov(g, 27, 26, 4, 1.2, '#5a8a9a33');
  },
  g => {
    ov(g, 20, 37, 7, 2, '#0004');
    li(g, 'M19 37V26M22 37L21 28', '#c9a24a', 1.2);
    ov(g, 20, 22, 7, 5, '#f4f0e6');
    pa(g, 'M14 21L8 24L15 24Z', '#e4ded0');
    li(g, 'M24 19Q27 12 25 8', '#f4f0e6', 2.6);
    ov(g, 26, 8, 2.6, 2.2, '#f4f0e6');
    pa(g, 'M28 8L34 9L28 9.6Z', '#e0a83a');
    ov(g, 26.6, 7.6, 0.6, 0.6, '#1a1208');
  }
];
MAPAS.selva.deco = [
  g => {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      li(g, `M20 32Q${20 + Math.cos(a) * 8} ${26 + Math.sin(a) * 8} ${20 + Math.cos(a) * 15} ${28 + Math.sin(a) * 13}`, i % 2 ? '#2f6a3a' : '#4a8a4a', 2.4);
    }
  },
  g => {
    for (let i = 0; i < 8; i++)
      ov(g, rnd(6, 34), rnd(10, 34), 3, 1.6, pick(['#a5593a', '#c27a3a', '#6a7a2a', '#8a4a2a']), R() * 3);
  },
  g => {
    ov(g, 20, 34, 14, 4, '#0004');
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 1.05 + (i / 8) * Math.PI * 0.9;
      li(g, `M20 33Q${20 + Math.cos(a) * 10} ${22 + Math.sin(a) * 10} ${20 + Math.cos(a) * 19} ${26 + Math.sin(a) * 19}`, i % 2 ? '#1f5a2e' : '#2f7a3a', 3.2);
    }
  },
  g => {
    ov(g, 20, 32, 16, 4, '#0004');
    pa(g, 'M4 30Q6 24 12 25L34 23Q38 24 37 29L12 32Q5 33 4 30Z', '#5a3420');
    li(g, 'M10 28L33 26', '#3e2214', 1.2);
    for (const [a, c] of [
      [14, '#e8d8b4'],
      [24, '#d9a24a']
    ]) {
      li(g, `M${a} 25V21`, '#efe6cf', 1.6);
      ov(g, a, 20.5, 3.4, 2, c);
    }
  },
  g => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      ov(g, 20 + Math.cos(a) * 7, 22 + Math.sin(a) * 5, 3.4, 1.6, '#f4f0f6', a);
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      li(g, `M20 22L${20 + Math.cos(a) * 6} ${22 + Math.sin(a) * 4.4}`, '#7a3ab4', 1);
    }
    ov(g, 20, 22, 2, 1.6, '#d9c23a');
  }
];
MAPAS.ruinas.deco = [
  GR('#4f6a3a', '#6a8448'),
  g => {
    for (const [a, b, w] of [
      [12, 28, 8],
      [25, 31, 6],
      [20, 22, 5]
    ]) {
      pa(g, `M${a - w} ${b}h${w * 2}v-${w * 0.9}h-${w * 2}z`, '#9a5a44');
      pa(g, `M${a - w} ${b - w * 0.9}h${w * 2}l-2 -2.4h-${w * 2 - 4}z`, '#b47a5e');
    }
  },
  g => {
    ov(g, 20, 37, 9, 2.6, '#0004');
    pa(g, 'M13 37V14H27V37Z', '#9a5a44');
    pa(g, 'M13 14L15 9L19 12L23 7L27 14Z', '#9a5a44');
    pa(g, 'M13 37V14H17V37Z', '#b47a5e');
    li(g, 'M13 22H27M13 30H27', '#6a3a2a', 1.2);
    pa(g, 'M11 37V34H29V37Z', '#7a4434');
  },
  g => {
    ov(g, 20, 38, 17, 2.6, '#0004');
    pa(g, 'M3 38V14Q3 3 20 3Q37 3 37 14V38H29V16Q29 10 20 10Q11 10 11 16V38Z', '#9a5a44');
    li(g, 'M3 14Q3 3 20 3Q37 3 37 14', '#b47a5e', 2.6);
    li(g, 'M3 24H11M29 24H37M3 32H11M29 32H37M20 3V10', '#6a3a2a', 1.2);
  },
  g => {
    ov(g, 20, 32, 11, 3, '#0004');
    pa(g, 'M9 30Q8 18 20 14Q32 18 31 30Z', '#8a6a2a');
    pa(g, 'M9 30Q8 18 20 14Q22 15 21 16Q13 19 13 30Z', '#b08a3a');
    pa(g, 'M7 30H33V33H7Z', '#6a4a1a');
    ov(g, 20, 34, 2.6, 2.6, '#6a4a1a');
  }
];
MAPAS.ciudad.deco = [
  g => {
    li(g, 'M8 30L15 26L19 29L27 24L33 27', '#1a1a1e', 1.4);
    li(g, 'M19 29L20 35M27 24L29 18', '#1a1a1e', 1);
    for (const x of [14, 22, 28]) li(g, `M${x} 27Q${x - 1} 22 ${x - 2} 19M${x} 27Q${x + 2} 23 ${x + 3} 21`, '#4f6a3a', 1.4);
  },
  g => {
    for (const [a, b, w, c] of [
      [12, 28, 6, '#6a6660'],
      [24, 30, 8, '#7a746a'],
      [19, 23, 4.5, '#8a8478'],
      [30, 24, 3.5, '#5a5650']
    ])
      pa(g, `M${a - w} ${b}L${a - w * 0.4} ${b - w * 0.9}L${a + w * 0.6} ${b - w * 0.7}L${a + w} ${b}Z`, c);
    li(g, 'M8 30L13 24', '#a05a3a', 1.6);
  },
  g => {
    ov(g, 20, 38, 8, 2, '#0004');
    li(g, 'M19 38L21 12Q22 6 30 7', '#4a4a50', 2.6);
    li(g, 'M18 38L20 12', '#6a6a72', 1);
    pa(g, 'M27 6H34L33 10H28Z', '#3a3a40');
    ov(g, 30.5, 10.5, 2.4, 1.2, '#ffd37a88');
    pa(g, 'M16 38H24V35H16Z', '#3a3a40');
  },
  g => {
    ov(g, 20, 26, 16, 9, '#1c1c20');
    ov(g, 20, 27, 13, 6.5, '#14262e');
    ov(g, 15, 25, 6, 1.6, '#5a8a9a44');
    for (const [a, b] of [
      [5, 22],
      [34, 30],
      [27, 17]
    ])
      ov(g, a, b, 2.2, 1.4, '#4a4a4e');
  },
  g => {
    ov(g, 18, 33, 13, 3.4, '#0004');
    for (const [a, b] of [
      [14, 30],
      [24, 30],
      [19, 23]
    ]) {
      ov(g, a, b, 7, 4.6, '#1e1e22');
      ov(g, a, b, 4.4, 2.4, '#3a3a40');
      ov(g, a, b, 2.4, 1.2, '#141418');
    }
    pa(g, 'M30 34L33 18L36 34Z', '#e8742a');
    pa(g, 'M31.4 27H34.6L35.2 30H30.8Z', '#f4f0e6');
  }
];
MAPAS.cerros.deco = [
  GR('#8a8a4a', '#a6a05a'),
  g => {
    for (let i = 0; i < 9; i++)
      ov(g, rnd(5, 35), rnd(8, 34), 2, 1.5, pick(['#f0c83a', '#e8a82a', '#f4e08a']), R() * 3);
  },
  g => {
    ov(g, 20, 34, 17, 4, '#0004');
    pa(g, 'M3 34Q4 22 11 18Q16 8 24 10Q33 12 35 22Q38 28 37 34Z', '#a0683e');
    pa(g, 'M3 34Q4 22 11 18Q16 8 24 10Q18 14 16 22Q12 28 14 34Z', '#c48a54');
    li(g, 'M8 26Q20 23 35 27M12 19Q20 17 30 19', '#7a4a2a', 1.2);
  },
  g => {
    ov(g, 20, 29, 11, 6, '#7a5236');
    ov(g, 18, 27, 7.5, 3.8, '#a0704a');
    ov(g, 31, 32, 4.5, 2.8, '#7a5236');
  },
  g => {
    ov(g, 20, 34, 11, 3, '#0004');
    ov(g, 14, 27, 7, 6, '#3e5a2a');
    ov(g, 25, 25, 8, 7.5, '#4a6a30');
    ov(g, 20, 21, 6, 5, '#5a7a3a');
    for (const [a, b] of [
      [13, 25],
      [24, 21],
      [27, 28],
      [19, 19]
    ])
      ov(g, a, b, 1.2, 1.2, '#c9443a');
  }
];
function hazSuelo(m) {
  const [b, man, pun] = m.su;
  return lienzo(256, 256, 1, g => {
    g.fillStyle = b;
    g.fillRect(0, 0, 256, 256);
    const env = (x, y, r, f) => {
      for (const a of [-256, 0, 256])
        for (const c of [-256, 0, 256])
          if (x + a + r > 0 && x + a - r < 256 && y + c + r > 0 && y + c - r < 256) f(x + a, y + c);
    };
    for (let i = 0; i < 46; i++) {
      const r = rnd(14, 46),
        c = pick(man);
      env(R() * 256, R() * 256, r, (x, y) => ov(g, x, y, r, r * 0.6, c));
    }
    if (m.id === 'ypa' || m.id === 'esteros')
      for (let i = 0; i < (m.id === 'esteros' ? 11 : 5); i++) {
        const r = m.id === 'esteros' ? rnd(18, 40) : rnd(16, 30);
        env(R() * 256, R() * 256, r, (x, y) => {
          ov(g, x, y, r, r * 0.55, '#1d3b4a88');
          ov(g, x - r * 0.2, y - r * 0.15, r * 0.5, r * 0.18, '#5a8a9a33');
        });
      }
    for (let i = 0; i < 420; i++) {
      const r = rnd(0.5, 1.5),
        c = pick(pun);
      env(R() * 256, R() * 256, r, (x, y) => ov(g, x, y, r, r * 0.7, c));
    }
    if (m.id === 'ruinas')
      // baldosas de piedra rojiza que quedaron del piso de la misión
      for (let i = 0; i < 7; i++) {
        const x0 = rnd(0, 256),
          y0 = rnd(0, 256);
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 3; b++)
            if (R() < 0.75)
              env(x0 + a * 15, y0 + b * 11, 9, (x, y) => {
                g.fillStyle = '#8a4a3a66';
                g.fillRect(x - 7, y - 5, 13, 9);
                g.fillStyle = '#a5604a33';
                g.fillRect(x - 7, y - 5, 13, 3);
              });
      }
    if (m.id === 'ciudad') {
      // rayas pintadas de la calle, grietas y baches
      for (let i = 0; i < 5; i++) {
        const x = rnd(0, 256),
          y = rnd(0, 256);
        for (let j = 0; j < 3; j++)
          env(x + j * 34, y, 16, (a, b) => {
            g.fillStyle = j % 2 ? '#c9b24a33' : '#d8d4c844';
            g.fillRect(a - 12, b - 2, 24, 4);
          });
      }
      for (let i = 0; i < 9; i++) {
        let x = rnd(20, 236),
          y = rnd(20, 236);
        g.strokeStyle = '#141418aa';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 0; j < 5; j++) {
          x += rnd(-12, 12);
          y += rnd(-12, 12);
          g.lineTo(x, y);
        }
        g.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const r = rnd(8, 18);
        env(R() * 256, R() * 256, r, (x, y) => {
          ov(g, x, y, r, r * 0.6, '#1a1a1ecc');
          ov(g, x, y + r * 0.1, r * 0.75, r * 0.4, '#16283088');
        });
      }
    }
    if (m.id === 'cerros')
      // lajas de arenisca
      for (let i = 0; i < 9; i++) {
        const r = rnd(14, 30);
        env(R() * 256, R() * 256, r, (x, y) => {
          ov(g, x, y, r, r * 0.45, '#b47a4a44', rnd(-0.4, 0.4));
          ov(g, x - r * 0.2, y - r * 0.1, r * 0.6, r * 0.18, '#d8a06a33');
        });
      }
    if (m.id === 'chaco')
      for (let i = 0; i < 10; i++) {
        let x = rnd(30, 226),
          y = rnd(30, 226);
        g.strokeStyle = '#5a3820aa';
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 0; j < 5; j++) {
          x += rnd(-14, 14);
          y += rnd(-14, 14);
          g.lineTo(x, y);
        }
        g.stroke();
      }
  });
}
const visual = m => {
  m.sueloC = m.sueloC || hazSuelo(m);
  m.decoC = m.decoC || m.deco.map(f => lienzo(40, 40, 2.5, f));
  return m;
};
let suelo, DECO, mapaVis;
function ponMapa(id) {
  if (mapaVis === id) return;
  mapaVis = id;
  const m = visual(MAPAS[id]);
  suelo = m.sueloC;
  DECO = m.decoC;
  pat = null;
}
const brillo = (c0, c1) =>
  lienzo(128, 128, 1, g => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, c0);
    q.addColorStop(1, c1);
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  });
const LUZ = brillo('#ffb55a', '#ffb55a00'),
  LUZV = brillo('#dfff7a', '#dfff7a00'),
  LUZF = brillo('#ff8a30', '#ff8a3000'),
  LUZR = brillo('#ff5040', '#ff504000');
function red(s, sc) {
  const q = Math.max(0.25, Math.round(sc * 4) / 4),
    m = s._m || (s._m = new Map());
  let c = m.get(q);
  if (!c) {
    if (m.size > 7) m.clear(); // si la ventana cambia mucho de tamaño, no se acumulan copias
    c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(s.w * q));
    c.height = Math.max(1, Math.ceil(s.h * q));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(s, 0, 0, c.width, c.height);
    c.w = s.w;
    c.h = s.h;
    m.set(q, c);
  }
  return c;
}
let W = 0,
  H = 0,
  dpr = 1,
  Z = 1,
  sombra;
function medir() {
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr;
  cv.height = H * dpr;
  Z = clamp(Math.sqrt(W * H) / 610, 0.82, 2.4);
  sombra = lienzo(Math.ceil(W / 3), Math.ceil(H / 3), 1, g => {
    const w = W / 3,
      h = H / 3,
      q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, hyp(w, h) / 2);
    q.addColorStop(0, '#06121800');
    q.addColorStop(0.28, '#06121838');
    q.addColorStop(0.62, '#061218b8');
    q.addColorStop(1, '#061218ee');
    g.fillStyle = q;
    g.fillRect(0, 0, w + 1, h + 1);
  });
}
addEventListener('resize', () => {
  medir();
  ultDib = 0; // cambiar el tamaño borra el lienzo: se redibuja enseguida
});
medir();
