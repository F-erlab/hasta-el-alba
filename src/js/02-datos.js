// Datos: armas, objetos, personajes, mejoras, criaturas, lugares, nombres y leyendas del Bestiario.
/* ───────── datos ───────── */
const ARMAS = {
  honda: {
    n: 'Hondita',
    d: 'Tira piedras al enemigo más cercano.',
    pas: 'trebol',
    evo: 'Lluvia de piedras',
    ed: 'Siete piedras por tiro, casi sin pausa.',
    lv: [
      { dm: 13, cd: 0.72, n: 1, pi: 1 },
      { dm: 13, cd: 0.68, n: 2, pi: 1 },
      { dm: 18, cd: 0.68, n: 2, pi: 2 },
      { dm: 18, cd: 0.62, n: 3, pi: 2 },
      { dm: 25, cd: 0.58, n: 4, pi: 2 },
      { dm: 28, cd: 0.42, n: 7, pi: 4 }
    ]
  },
  machete: {
    n: 'Machete',
    d: 'Un tajo amplio que empuja lo que tengas cerca.',
    pas: 'cana',
    evo: 'Machete del monte',
    ed: 'Corta en círculo completo y te cura al golpear.',
    lv: [
      { dm: 22, cd: 1.05, n: 1, ar: 76 },
      { dm: 30, cd: 1.05, n: 1, ar: 84 },
      { dm: 30, cd: 1, n: 2, ar: 90 },
      { dm: 42, cd: 0.95, n: 2, ar: 98 },
      { dm: 54, cd: 0.85, n: 2, ar: 108 },
      { dm: 68, cd: 0.65, n: 1, ar: 138 }
    ]
  },
  luci: {
    n: 'Luciérnagas',
    d: 'Giran a tu alrededor y queman al tocar.',
    pas: 'iman',
    evo: 'Enjambre',
    ed: 'Nueve luciérnagas en dos anillos.',
    lv: [
      { dm: 10, n: 2, ar: 62 },
      { dm: 11, n: 3, ar: 64 },
      { dm: 15, n: 3, ar: 70 },
      { dm: 16, n: 4, ar: 76 },
      { dm: 21, n: 5, ar: 80 },
      { dm: 29, n: 9, ar: 92 }
    ]
  },
  rayo: {
    n: 'Rayo',
    d: 'Cae sobre un enemigo al azar y daña alrededor.',
    pas: 'terere',
    evo: 'Tormenta de Santa Rosa',
    ed: 'Siete rayos por descarga.',
    lv: [
      { dm: 32, cd: 1.8, n: 1, ar: 40 },
      { dm: 36, cd: 1.7, n: 2, ar: 42 },
      { dm: 48, cd: 1.6, n: 2, ar: 46 },
      { dm: 52, cd: 1.5, n: 3, ar: 50 },
      { dm: 66, cd: 1.35, n: 4, ar: 54 },
      { dm: 80, cd: 0.95, n: 7, ar: 64 }
    ]
  },
  fogata: {
    n: 'Fogata',
    d: 'Enciende fuegos que queman a quien los pise.',
    pas: 'ojo',
    evo: 'Fogata de San Juan',
    ed: 'Hogueras enormes que lanzan brasas.',
    lv: [
      { dm: 8, cd: 2.5, n: 1, ar: 38, du: 3 },
      { dm: 10, cd: 2.3, n: 1, ar: 44, du: 3.2 },
      { dm: 11, cd: 2.3, n: 2, ar: 46, du: 3.4 },
      { dm: 15, cd: 2.1, n: 2, ar: 52, du: 3.8 },
      { dm: 19, cd: 2, n: 3, ar: 56, du: 4 },
      { dm: 27, cd: 1.7, n: 3, ar: 78, du: 4.5 }
    ]
  },
  farol: {
    n: 'Farol',
    d: 'Tu luz daña sin parar a los que se acercan.',
    pas: 'chipa',
    evo: 'Luna llena',
    ed: 'Luz que frena, daña y te cura.',
    lv: [
      { dm: 5, ar: 62 },
      { dm: 7, ar: 68 },
      { dm: 9, ar: 76 },
      { dm: 12, ar: 84 },
      { dm: 16, ar: 94 },
      { dm: 24, ar: 124 }
    ]
  },
  bole: {
    n: 'Boleadora',
    d: 'Atraviesa todo, va y vuelve.',
    pas: 'alpar',
    evo: 'Las Tres Marías',
    ed: 'Giran gigantes en todas las direcciones.',
    lv: [
      { dm: 19, cd: 1.6, n: 1, ar: 15 },
      { dm: 24, cd: 1.5, n: 1, ar: 18 },
      { dm: 26, cd: 1.5, n: 2, ar: 19 },
      { dm: 35, cd: 1.4, n: 2, ar: 22 },
      { dm: 42, cd: 1.25, n: 3, ar: 24 },
      { dm: 56, cd: 1, n: 6, ar: 32 }
    ]
  },
  arco: {
    n: 'Arco',
    d: 'Dispara flechas que atraviesan al enemigo más fuerte.',
    pas: 'pluma',
    evo: 'Flechas de fuego',
    ed: 'Cinco flechas ardientes que lo atraviesan todo.',
    lv: [
      { dm: 30, cd: 1.25, n: 1, pi: 3 },
      { dm: 34, cd: 1.2, n: 1, pi: 4 },
      { dm: 34, cd: 1.15, n: 2, pi: 4 },
      { dm: 46, cd: 1.1, n: 2, pi: 5 },
      { dm: 52, cd: 1, n: 3, pi: 6 },
      { dm: 70, cd: 0.85, n: 5, pi: 99 }
    ]
  },
  guampa: {
    n: 'Guampa bendita',
    d: 'Arroja agua que salpica, daña y frena.',
    pas: 'rosario',
    evo: 'Agua bendita',
    ed: 'Deja charcos que frenan, dañan y te curan.',
    lv: [
      { dm: 16, cd: 1.5, n: 1, ar: 44 },
      { dm: 20, cd: 1.45, n: 1, ar: 48 },
      { dm: 22, cd: 1.4, n: 2, ar: 50 },
      { dm: 28, cd: 1.3, n: 2, ar: 56 },
      { dm: 34, cd: 1.2, n: 3, ar: 60 },
      { dm: 42, cd: 1, n: 4, ar: 70 }
    ]
  },
  nandu: {
    n: 'Ñandutí',
    d: 'Teje telas que atrapan a las criaturas.',
    pas: 'poncho',
    evo: 'Ñandutí de Itauguá',
    ed: 'Telas enormes que las dejan casi quietas.',
    lv: [
      { dm: 4, cd: 3.2, n: 1, ar: 48, du: 3 },
      { dm: 5, cd: 3, n: 1, ar: 54, du: 3.2 },
      { dm: 6, cd: 3, n: 2, ar: 56, du: 3.4 },
      { dm: 8, cd: 2.8, n: 2, ar: 62, du: 3.6 },
      { dm: 10, cd: 2.6, n: 3, ar: 68, du: 4 },
      { dm: 16, cd: 2.2, n: 3, ar: 96, du: 4.5 }
    ]
  },
  trompo: {
    n: 'Trompo',
    d: 'Rebota de criatura en criatura haciéndoles daño.',
    pas: 'piola',
    evo: 'Trompo bailarín',
    ed: 'Rebota 12 veces y al final se queda bailando: atrae y daña a las criaturas cercanas.',
    lv: [
      { dm: 12, cd: 1.6, rb: 3 },
      { dm: 14, cd: 1.5, rb: 4 },
      { dm: 18, cd: 1.5, rb: 5 },
      { dm: 22, cd: 1.4, rb: 6 },
      { dm: 26, cd: 1.3, rb: 8 },
      { dm: 34, cd: 1.2, rb: 12, ar: 80, du: 2.5 }
    ]
  }
};
const PASIVOS = {
  terere: { n: 'Tereré', d: 'Tus armas recargan 7 % más rápido.' },
  chipa: { n: 'Chipa', d: '+18 de vida máxima y regeneración lenta.' },
  alpar: { n: 'Alpargatas', d: 'Te movés 7 % más rápido.' },
  poncho: { n: 'Poncho', d: 'Cada golpe te quita 1 punto menos.' },
  iman: { n: 'Piedra imán', d: 'Juntás experiencia desde 30 % más lejos.' },
  cana: { n: 'Guaripola', d: 'Todo tu daño sube 9 %.' },
  trebol: { n: 'Trébol', d: '+6 % de golpe crítico y mejores hallazgos.' },
  ojo: { n: 'Ojo de lechuza', d: 'Tus áreas crecen 8 %.' },
  pluma: { n: 'Pluma de ñandú', d: 'Tus proyectiles vuelan 12 % más rápido.' },
  rosario: { n: 'Rosario', d: 'Cada criatura vencida te cura un poco.' },
  piola: { n: 'Piola', d: 'Tus golpes empujan 15 % más fuerte a las criaturas.' }
};
const ETQ = { dm: 'Daño', cd: 'Recarga', n: 'Cantidad', pi: 'Atraviesa', ar: 'Alcance', du: 'Duración', rb: 'Rebotes' };
const PERS = {
  jacinta: {
    n: 'Jacinta',
    o: 'Farolera',
    arma: 'honda',
    d: 'Equilibrada. Empieza con la hondita.',
    c: 0
  },
  ramon: {
    n: 'Ramón',
    o: 'Arriero',
    arma: 'bole',
    d: '12 % más rápido. Empieza con la boleadora.',
    c: 500
  },
  tomasa: {
    n: 'Doña Tomasa',
    o: 'Curandera',
    arma: 'luci',
    d: 'Se regenera, gana 15 % más experiencia y arranca con tres luciérnagas.',
    c: 900
  },
  blas: {
    n: 'Blas',
    o: 'Machetero',
    arma: 'machete',
    d: '+40 de vida y 8 % más lento. Empieza con el machete.',
    c: 1500
  }
};
// v: lo que suma cada nivel; m: niveles; c: precio del primero; e: cuánto se empina (el nivel n cuesta c × n^e)
const MEJ = {
  vida: { n: 'Aguante', d: '+5 de vida máxima', v: 5, m: 10, c: 40, e: 1.5 },
  fuer: { n: 'Fuerza', d: '+2 % de daño', v: 2, m: 10, c: 50, e: 1.5 },
  vel: { n: 'Piernas', d: '+1 % de velocidad', v: 1, m: 6, c: 60, e: 1.5 },
  exp: { n: 'Sabiduría', d: '+2 % de experiencia', v: 2, m: 10, c: 50, e: 1.5 },
  mon: { n: 'Buen ojo', d: '+5 % de monedas', v: 5, m: 10, c: 45, e: 1.5 },
  cam: { n: 'Segunda opinión', d: '+1 cambio de cartas por partida', m: 3, c: 140 },
  rev: { n: 'Promesa', d: 'Revivís una vez por partida', m: 1, c: 900 }
};
const EN = {
  mbopi: { hp: 8, sp: 80, r: 10, dm: 6, xp: 1 },
  anima: { hp: 19, sp: 47, r: 12, dm: 8, xp: 1 },
  vibora: { hp: 27, sp: 64, r: 12, dm: 9, xp: 2 },
  jabali: { hp: 75, sp: 50, r: 17, dm: 13, xp: 4 },
  lechuza: { hp: 42, sp: 44, r: 13, dm: 8, xp: 3 },
  tronco: { hp: 210, sp: 32, r: 23, dm: 17, xp: 8 },
  cria: { hp: 22, sp: 88, r: 11, dm: 8, xp: 1 },
  cantaro: { hp: 1, sp: 0, r: 13, dm: 0, xp: 0 },
  aoao: { hp: 1100, sp: 58, r: 34, dm: 18, xp: 40, jefe: 'Ao Ao' },
  monai: { hp: 3800, sp: 92, r: 27, dm: 18, xp: 70, jefe: 'Moñái', segs: 'seg' },
  seg: { hp: 1e9, sp: 0, r: 19, dm: 12, xp: 0 },
  luison: { hp: 13500, sp: 70, r: 32, dm: 24, xp: 100, jefe: 'Luisón' },
  carancho: { hp: 8, sp: 92, r: 11, dm: 6, xp: 1 },
  remolino: { hp: 11, sp: 55, r: 13, dm: 8, xp: 1 },
  tatu: { hp: 34, sp: 50, r: 14, dm: 10, xp: 3 },
  cardon: { hp: 190, sp: 28, r: 17, dm: 15, xp: 8 },
  mosquito: { hp: 6, sp: 95, r: 8, dm: 5, xp: 1 },
  sapo: { hp: 24, sp: 70, r: 13, dm: 8, xp: 2 },
  yacare: { hp: 110, sp: 40, r: 20, dm: 14, xp: 6 },
  calavera: { hp: 9, sp: 52, r: 12, dm: 8, xp: 1 },
  pora: { hp: 22, sp: 58, r: 12, dm: 9, xp: 2 },
  ataud: { hp: 150, sp: 30, r: 16, dm: 14, xp: 7 },
  pirai: { hp: 10, sp: 62, r: 10, dm: 7, xp: 1 },
  jaguarete: { hp: 70, sp: 50, r: 17, dm: 14, xp: 5 },
  tejui: { hp: 14, sp: 60, r: 10, dm: 7, xp: 1 },
  mono: { hp: 26, sp: 58, r: 13, dm: 8, xp: 2 },
  jagua: { hp: 18, sp: 64, r: 12, dm: 8, xp: 2 },
  jasy: { hp: 1100, sp: 72, r: 20, dm: 16, xp: 40, jefe: 'Jasy Jateré' },
  kurupi: { hp: 3800, sp: 88, r: 24, dm: 18, xp: 70, jefe: 'Kurupi' },
  teju: { hp: 13500, sp: 50, r: 40, dm: 24, xp: 100, jefe: 'Teju Jagua' },
  mboitui: { hp: 13500, sp: 96, r: 30, dm: 22, xp: 100, jefe: "Mbói Tu'i", segs: 'segm' },
  segm: { hp: 1e9, sp: 0, r: 20, dm: 12, xp: 0 },
  pombero: { hp: 13500, sp: 82, r: 26, dm: 24, xp: 100, jefe: 'Pombero' }
};
const OLAS = [
  [0, { mbopi: 1 }],
  [28, { mbopi: 3, anima: 2 }],
  [75, { anima: 3, vibora: 2, mbopi: 2 }],
  [150, { vibora: 3, jabali: 1, mbopi: 3 }],
  [210, { jabali: 2, lechuza: 1, anima: 5 }],
  [300, { tronco: 1, jabali: 2, vibora: 5, lechuza: 1 }],
  [375, { tronco: 2, jabali: 3, anima: 5, mbopi: 5, lechuza: 1.2 }]
];
const FIN = 450;
const KAI = 3; // segundos que dura el ka'i ladrillo
const MAPAS = {
  monte: {
    n: 'El monte',
    go: 'Salir al monte',
    d: 'Tierra colorada y monte cerrado.',
    olas: OLAS,
    jefes: [
      [150, 'aoao'],
      [300, 'monai'],
      [FIN, 'luison']
    ],
    banda: 'mbopi',
    cerco: 'anima',
    tb: 'Una bandada cruza el monte',
    tc: 'Las póras te rodean',
    el: [
      ['anima', 'mbopi'],
      ['vibora', 'jabali'],
      ['jabali', 'tronco', 'lechuza']
    ],
    fin: 'Luisón cayó y el monte vuelve a ser monte.',
    su: [
      '#7d3a26',
      ['#8a432c18', '#6a2f1f22', '#94502f16', '#5f5a2c1c'],
      ['#a5593a66', '#55241888', '#c27a4d44']
    ]
  },
  chaco: {
    n: 'Chaco seco',
    go: 'Salir al Chaco',
    d: 'Tierra rajada, espinas y polvo.',
    jefes: [
      [150, 'jasy'],
      [300, 'aoao'],
      [FIN, 'teju']
    ],
    banda: 'carancho',
    cerco: 'remolino',
    tb: 'Bajan los caranchos',
    tc: 'Los remolinos te encierran',
    olas: [
      [0, { remolino: 0.6, carancho: 1 }],
      [28, { carancho: 2, remolino: 2, vibora: 1 }],
      [75, { tatu: 1, carancho: 2, vibora: 2 }],
      [150, { tatu: 2, remolino: 2, jabali: 1, carancho: 2 }],
      [210, { cardon: 0.6, tatu: 2, carancho: 4, jabali: 1.5 }],
      [300, { cardon: 1, tatu: 3, remolino: 3, carancho: 4, jabali: 2 }],
      [375, { cardon: 1.5, tatu: 3, jabali: 3, carancho: 5, remolino: 3 }]
    ],
    el: [
      ['remolino', 'carancho'],
      ['tatu', 'jabali'],
      ['cardon', 'tatu']
    ],
    fin: 'Teju Jagua volvió a su cueva. Amanece sobre el Chaco.',
    su: [
      '#9a663a',
      ['#b07a4418', '#8a582f22', '#c48d5516', '#7a6a3c1c'],
      ['#c9955c66', '#6e4426aa', '#d9a86e44']
    ]
  },
  ypa: {
    n: 'Ypacaraí de noche',
    go: 'Ir al lago',
    d: 'Barro, juncos y bruma sobre el lago.',
    jefes: [
      [150, 'monai'],
      [300, 'kurupi'],
      [FIN, 'mboitui']
    ],
    banda: 'mosquito',
    cerco: 'sapo',
    tb: 'Llega una nube de mosquitos',
    tc: 'Los sapos te rodean',
    olas: [
      [0, { mosquito: 1 }],
      [28, { mosquito: 3, sapo: 2 }],
      [75, { sapo: 3, anima: 2, mosquito: 3 }],
      [150, { yacare: 1, sapo: 3, mosquito: 4 }],
      [210, { yacare: 2, lechuza: 1, anima: 4, mosquito: 4 }],
      [300, { yacare: 2.5, sapo: 4, lechuza: 1, anima: 4 }],
      [375, { yacare: 3, sapo: 5, mosquito: 6, lechuza: 1.2 }]
    ],
    el: [
      ['sapo', 'mosquito'],
      ['yacare', 'sapo'],
      ['yacare', 'lechuza']
    ],
    fin: "Mbói Tu'i se hundió en el lago. Amanece en Ypacaraí.",
    su: [
      '#3c4a32',
      ['#2f5a4a22', '#4a5a3022', '#24403a2a', '#56603a1c'],
      ['#6f7a4a66', '#1e2e24aa', '#86926044']
    ]
  },
  cemen: {
    n: 'El cementerio',
    go: 'Entrar al cementerio',
    d: 'Cruces, velas y algo que silba.',
    jefes: [
      [150, 'jasy'],
      [300, 'luison'],
      [FIN, 'pombero']
    ],
    banda: 'mbopi',
    cerco: 'pora',
    tb: 'Los murciélagos salen del campanario',
    tc: 'Las malas visiones te rodean',
    olas: [
      [0, { calavera: 1 }],
      [28, { calavera: 3, mbopi: 2 }],
      [75, { calavera: 3, pora: 2, mbopi: 2 }],
      [150, { pora: 3, ataud: 0.6, calavera: 3 }],
      [210, { ataud: 1, pora: 3, lechuza: 1, anima: 3 }],
      [300, { ataud: 1.5, pora: 4, calavera: 5, lechuza: 1 }],
      [375, { ataud: 2, pora: 5, calavera: 5, anima: 4, lechuza: 1.2 }]
    ],
    el: [
      ['calavera', 'mbopi'],
      ['pora', 'calavera'],
      ['ataud', 'pora', 'lechuza']
    ],
    fin: 'Pombero se fue silbando. Amanece en el cementerio.',
    su: [
      '#4f4842',
      ['#5a52481a', '#3e3a3622', '#6a5e5016', '#4a5a3a1c'],
      ['#7a706466', '#2e2a26aa', '#8a806e44']
    ]
  }
};
/* Escenarios que se sumaron con la Ruta del alba. En Noche libre siguen la misma cadena: vencer al segundo jefe de un lugar abre el siguiente. */
Object.assign(MAPAS, {
  esteros: {
    n: 'Esteros',
    go: 'Entrar al estero',
    d: 'Agua quieta, camalotes y garzas dormidas.',
    jefes: [
      [150, 'aoao'],
      [300, 'kurupi'],
      [FIN, 'mboitui']
    ],
    banda: 'mosquito',
    cerco: 'pirai',
    tb: 'Sube una nube de mosquitos del estero',
    tc: "Las pira'i saltan del agua a tu alrededor",
    olas: [
      [0, { mosquito: 1 }],
      [28, { mosquito: 2, pirai: 2 }],
      [75, { pirai: 3, sapo: 2, mosquito: 2 }],
      [150, { yacare: 1, pirai: 3, vibora: 2 }],
      [210, { yacare: 2, lechuza: 1, pirai: 4, mosquito: 3 }],
      [300, { yacare: 2.5, sapo: 3, pirai: 4, lechuza: 1 }],
      [375, { yacare: 3, pirai: 5, mosquito: 5, lechuza: 1.2 }]
    ],
    el: [
      ['pirai', 'mosquito'],
      ['yacare', 'sapo'],
      ['yacare', 'lechuza']
    ],
    fin: "Mbói Tu'i volvió a los esteros. Amanece sobre el agua.",
    su: [
      '#2f4434',
      ['#2a5a5a22', '#3e5a3022', '#1f3e4a2a', '#4e6a3a1c'],
      ['#6f8a5a66', '#16282aaa', '#7fa29044']
    ]
  },
  selva: {
    n: 'Selva del Paraná',
    go: 'Entrar a la selva',
    d: 'Tierra roja, helechos gigantes y lianas.',
    jefes: [
      [150, 'jasy'],
      [300, 'monai'],
      [FIN, 'luison']
    ],
    banda: 'mbopi',
    cerco: 'vibora',
    tb: 'Una bandada sale de entre los árboles',
    tc: 'Las víboras bajan de las lianas',
    olas: [
      [0, { mbopi: 1 }],
      [28, { mbopi: 3, vibora: 1 }],
      [75, { vibora: 3, mosquito: 3, mbopi: 2 }],
      [150, { jaguarete: 0.8, vibora: 3, mbopi: 3 }],
      [210, { jaguarete: 1.2, lechuza: 1, mosquito: 4, vibora: 3 }],
      [300, { jaguarete: 1.6, tronco: 1, vibora: 4, mbopi: 3 }],
      [375, { jaguarete: 2, tronco: 1.5, mosquito: 5, vibora: 4, lechuza: 1.2 }]
    ],
    el: [
      ['vibora', 'mbopi'],
      ['jaguarete', 'vibora'],
      ['jaguarete', 'tronco', 'lechuza']
    ],
    fin: 'Luisón se perdió en la selva. Amanece entre los árboles.',
    su: [
      '#6b2e1e',
      ['#2f5a3022', '#7a3a2418', '#24482a2a', '#8a4a2a16'],
      ['#3f7a4466', '#3a140caa', '#a5593a44']
    ]
  },
  ruinas: {
    n: 'Ruinas jesuíticas',
    go: 'Entrar a las ruinas',
    d: 'Piedra rojiza, arcos caídos y ecos de campana.',
    jefes: [
      [150, 'aoao'],
      [300, 'luison'],
      [FIN, 'teju']
    ],
    banda: 'mbopi',
    cerco: 'anima',
    tb: 'Los murciélagos salen de la torre',
    tc: 'Las póras salen de entre las piedras',
    olas: [
      [0, { tejui: 1 }],
      [28, { tejui: 3, anima: 2 }],
      [75, { tejui: 3, calavera: 2, mbopi: 2 }],
      [150, { calavera: 3, anima: 3, tejui: 2, ataud: 0.4 }],
      [210, { ataud: 1, lechuza: 1, tejui: 4, anima: 3 }],
      [300, { ataud: 1.5, calavera: 4, tejui: 4, lechuza: 1 }],
      [375, { ataud: 2, tejui: 5, anima: 5, calavera: 4, lechuza: 1.2 }]
    ],
    el: [
      ['tejui', 'anima'],
      ['calavera', 'tejui'],
      ['ataud', 'lechuza', 'tejui']
    ],
    fin: 'Teju Jagua volvió a cuidar su tesoro. Amanece sobre las ruinas.',
    su: [
      '#44553a',
      ['#56683a1a', '#36442e22', '#6a6a4a16', '#4a3a2a1c'],
      ['#7a8a5a66', '#26301eaa', '#9a7a5a44']
    ]
  },
  ciudad: {
    n: 'Ciudad en ruinas',
    go: 'Salir a la calle',
    d: 'Asfalto roto, baches con agua y postes apagados.',
    jefes: [
      [150, 'jasy'],
      [300, 'luison'],
      [FIN, 'pombero']
    ],
    banda: 'mbopi',
    cerco: 'jagua',
    tb: 'Los murciélagos salen de los edificios',
    tc: 'Una jauría te rodea',
    olas: [
      [0, { jagua: 1 }],
      [28, { jagua: 2, mbopi: 2 }],
      [75, { jagua: 3, anima: 2, mosquito: 2 }],
      [150, { jagua: 3, calavera: 3, ataud: 0.4, mbopi: 2 }],
      [210, { jagua: 4, pora: 2, lechuza: 1, calavera: 3 }],
      [300, { jagua: 4, ataud: 1.5, pora: 3, tronco: 0.6, lechuza: 1 }],
      [375, { jagua: 5, ataud: 2, pora: 4, calavera: 4, lechuza: 1.2 }]
    ],
    el: [
      ['jagua', 'mbopi'],
      ['jagua', 'calavera'],
      ['ataud', 'jagua', 'lechuza']
    ],
    fin: 'Pombero se perdió entre los edificios. Amanece en la ciudad.',
    su: [
      '#46464b',
      ['#4a4a4e1a', '#2a2a2e22', '#55524a16', '#3e4a3a14'],
      ['#6a6a6e66', '#1a1a1eaa', '#8a867a44']
    ]
  },
  cerros: {
    n: 'Los cerros',
    go: 'Subir al cerro',
    d: 'Piedra arenisca, pasto duro y viento frío.',
    jefes: [
      [150, 'jasy'],
      [300, 'kurupi'],
      [FIN, 'pombero']
    ],
    banda: 'carancho',
    cerco: 'tatu',
    tb: 'Los caranchos bajan del cerro',
    tc: 'Los tatúes te encierran',
    olas: [
      [0, { carancho: 1 }],
      [28, { carancho: 2, tatu: 1 }],
      [75, { mono: 1.5, carancho: 2, vibora: 2 }],
      [150, { mono: 2, tatu: 2, jabali: 1, carancho: 2 }],
      [210, { mono: 3, tatu: 2, jabali: 1.5, lechuza: 1 }],
      [300, { mono: 3, tronco: 1, tatu: 3, carancho: 3, jabali: 2 }],
      [375, { mono: 4, tronco: 1.5, jabali: 3, carancho: 4, tatu: 3 }]
    ],
    el: [
      ['mono', 'carancho'],
      ['tatu', 'jabali'],
      ['tronco', 'mono']
    ],
    fin: 'Pombero se fue silbando cerro abajo. Amanece en los cerros.',
    su: [
      '#8a5a36',
      ['#a0683e18', '#6e4a2e22', '#b47a4a16', '#5e6a3a1c'],
      ['#c48a5466', '#4a2e1caa', '#d8a06a44']
    ]
  }
});
for (const k in MAPAS) MAPAS[k].id = k;
// orden de Noche libre: la ciudad queda al final, como Asunción en la ruta
const ORDEN = ['monte', 'chaco', 'ypa', 'cemen', 'esteros', 'selva', 'ruinas', 'cerros', 'ciudad'];
const HPJ = [1100, 3800, 13500];
/* Un lugar de Noche libre se abre al vencer al segundo jefe del anterior,
   o si ya amaneció en un departamento de la ruta que usa ese escenario. */
const abierto = id => {
  const i = ORDEN.indexOf(id);
  return (
    i < 1 ||
    (D.prog[ORDEN[i - 1]] || 0) >= 2 ||
    Object.keys(DEPTOS).some(k => DEPTOS[k].m === id && D.ruta[k] & 1)
  );
};
const NOM = {
  mbopi: 'Mbopi',
  anima: 'Póra',
  vibora: 'Mbói',
  jabali: "Kure ka'aguy",
  lechuza: 'Suindá',
  tronco: 'Árbol embrujado',
  cria: 'Cría de Ao Ao',
  carancho: 'Carancho',
  remolino: 'Remolino',
  tatu: 'Tatú',
  cardon: 'Cardón',
  mosquito: "Ñati'ũ",
  sapo: 'Kururu',
  yacare: 'Jakare',
  calavera: 'Calavera',
  pora: 'Mala Visión',
  ataud: 'Ataúd',
  pirai: "Pira'i",
  jaguarete: 'Jaguarete',
  tejui: "Teju'i",
  mono: "Ka'i",
  jagua: 'Jagua',
  aoao: 'Ao Ao',
  monai: 'Moñái',
  luison: 'Luisón',
  jasy: 'Jasy Jateré',
  teju: 'Teju Jagua',
  kurupi: 'Kurupi',
  mboitui: "Mbói Tu'i",
  pombero: 'Pombero'
};
const LORE = {
  mbopi: 'Así se dice murciélago en guaraní. Llegan en bandadas y cambian de rumbo sin aviso.',
  anima:
    'Póra es fantasma en guaraní. Según se cuenta, vagan de noche por los caminos. Lentas, pero nunca solas.',
  vibora: 'Mbói es víbora en guaraní. Avanza en zigzag y cuesta acertarle.',
  jabali: 'El pecarí del monte. Se agacha, tiembla y embiste en línea recta.',
  lechuza: 'La suindá mira desde lejos y escupe bolas de fuego. Si te acercás, se aleja.',
  tronco: 'Un árbol viejo que despierta cuando se apaga el último fogón. Duro como el quebracho.',
  cria: 'Las crías de Ao Ao. Rápidas y siempre con hambre.',
  carancho: 'Ave rapaz del Chaco. Planea en círculos y se lanza en picada.',
  remolino: 'Dicen que en los remolinos de tierra viaja algo más que polvo. Se mueve sin rumbo fijo.',
  tatu: 'Se hace bola y rueda a toda velocidad. Mientras camina, su caparazón aguanta los golpes.',
  cardon: 'Un cardón que aprendió a caminar. Lento, pero dispara espinas en cruz.',
  mosquito: "Ñati'ũ es mosquito en guaraní. Pequeño, rápido y siempre en enjambre.",
  sapo: 'Kururu, el sapo. Avanza a saltos.',
  yacare: 'El yacaré sale del agua sin hacer ruido y embiste con la boca abierta.',
  calavera: 'Huesos que se levantaron de su tumba. Caminan en fila.',
  pora: 'Un alma alta, vestida de blanco y con ramas en vez de cabello; a veces es solo un remolino de humo. Grita en la oscuridad: no respondas a su llamado.',
  ataud: 'Un ataúd que salta. Cuando se rompe, salen calaveras.',
  pirai: "Pira'i es piraña en guaraní. Cuando baja el agua de los esteros, dicen que salen a buscar lo que se mueve. Avanzan a tirones.",
  jaguarete: 'El jaguar, señor de la selva. Se agacha entre los helechos y salta de golpe.',
  tejui: "Teju'i es lagartija en guaraní. Vive entre las piedras viejas: corre, se frena, mira y vuelve a correr.",
  jagua: 'Jagua es perro en guaraní. De noche, las jaurías callejeras toman las calles rotas: se agazapan y se lanzan de golpe.',
  mono: "Ka'i es mono en guaraní. Desde las piedras del cerro te tira lo que encuentra. Si te acercás, se escapa.",
  aoao: 'Uno de los siete hijos de Tau y Kerana. Parece una oveja enorme con colmillos. Según la leyenda, solo se lo esquiva subiendo a una palmera pindó.',
  monai: 'Segundo hijo de Tau y Kerana. Serpiente con cuernos que hipnotiza y roba lo ajeno.',
  luison: 'Séptimo hijo de Tau y Kerana, señor de la muerte. Ronda los cementerios.',
  jasy: 'Cuarto hijo de Tau y Kerana. Un niño rubio con un bastón de oro que silba a la hora de la siesta. Sin su bastón, pierde el poder.',
  teju: 'Primer hijo de Tau y Kerana. Un lagarto gigante con siete cabezas de perro que, según algunas versiones, echa fuego por los ojos. Cuida cuevas y tesoros.',
  kurupi:
    'Quinto hijo de Tau y Kerana. Ronda el monte a la hora de la siesta y atrapa a sus víctimas con su largo miembro viril.',
  mboitui:
    'Tercer hijo de Tau y Kerana. Serpiente enorme con cabeza de loro que cuida los esteros y lo que vive en ellos. Su grito se oye de lejos.',
  pombero:
    'No es hijo de Tau y Kerana, pero es igual de famoso. Señor de la noche: imita el canto de los pájaros y puede volverse invisible. Hay quien le deja tabaco para tenerlo contento, y alguna noche te lo va a pedir.'
};
