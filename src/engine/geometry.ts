/**
 * Geometria pura: formas preenchidas, sem contorno.
 * Tudo aqui gera atributos `d` de <path> ou números — nenhum JSX.
 */

/** Ângulo fixo da luz: vem de cima-esquerda; a sombra cai a 45° para baixo-direita. */
export const LIGHT_ANGLE_DEG = 45;
const RAD = (LIGHT_ANGLE_DEG * Math.PI) / 180;

/** Deslocamento (dx, dy) ao longo do eixo de 45° da sombra. */
export const along45 = (distance: number) => ({
  dx: Math.cos(RAD) * distance,
  dy: Math.sin(RAD) * distance,
});

/**
 * Cápsula preenchida entre dois pontos (substitui linhas com stroke).
 * Use para membros, antenas, raios de luz, tubos, cabos.
 */
export const capsulePath = (x1: number, y1: number, x2: number, y2: number, r: number): string => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const nx = Math.cos(ang + Math.PI / 2) * r;
  const ny = Math.sin(ang + Math.PI / 2) * r;
  return [
    `M ${x1 + nx} ${y1 + ny}`,
    `L ${x2 + nx} ${y2 + ny}`,
    `A ${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny}`,
    `L ${x1 - nx} ${y1 - ny}`,
    `A ${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny}`,
    "Z",
  ].join(" ");
};

/**
 * Anel preenchido (substitui círculo com stroke). Use com fillRule="evenodd".
 */
export const ringPath = (cx: number, cy: number, rOuter: number, rInner: number): string =>
  ellipseRingPath(cx, cy, rOuter, rOuter, Math.max(0, rOuter - rInner));

/** Anel elíptico preenchido (órbitas vistas em perspectiva). Use com fillRule="evenodd". */
export const ellipseRingPath = (cx: number, cy: number, rx: number, ry: number, thickness: number): string => {
  const e = (a: number, b: number) =>
    `M ${cx - a} ${cy} A ${a} ${b} 0 1 0 ${cx + a} ${cy} A ${a} ${b} 0 1 0 ${cx - a} ${cy} Z`;
  const irx = Math.max(0.01, rx - thickness);
  const iry = Math.max(0.01, ry - thickness * (ry / Math.max(rx, 0.01)));
  return `${e(rx, ry)} ${e(irx, iry)}`;
};

/**
 * Polígono com cantos arredondados (raio uniforme).
 * `points` em ordem horária ou anti-horária.
 */
export const roundedPolygonPath = (points: [number, number][], radius: number): string => {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]];
    const v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(v1[0], v1[1]);
    const l2 = Math.hypot(v2[0], v2[1]);
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const a = [p1[0] + (v1[0] / l1) * r, p1[1] + (v1[1] / l1) * r];
    const b = [p1[0] + (v2[0] / l2) * r, p1[1] + (v2[1] / l2) * r];
    d += `${i === 0 ? "M" : "L"} ${a[0]} ${a[1]} Q ${p1[0]} ${p1[1]} ${b[0]} ${b[1]} `;
  }
  return d + "Z";
};

/** Polígono regular arredondado (hexágonos de painéis solares, cristais...). */
export const regularPolygon = (cx: number, cy: number, r: number, sides: number, rotationDeg = -90) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const a = ((rotationDeg + (360 / sides) * i) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
};

/**
 * Estrela de 4 pontas ("brilho" das referências): losango com lados côncavos.
 */
export const sparklePath = (cx: number, cy: number, r: number, pinch = 0.22): string => {
  const k = r * pinch;
  return [
    `M ${cx} ${cy - r}`,
    `Q ${cx + k} ${cy - k} ${cx + r} ${cy}`,
    `Q ${cx + k} ${cy + k} ${cx} ${cy + r}`,
    `Q ${cx - k} ${cy + k} ${cx - r} ${cy}`,
    `Q ${cx - k} ${cy - k} ${cx} ${cy - r}`,
    "Z",
  ].join(" ");
};

/**
 * Blob orgânico fechado (asteroides, nuvens, bactérias).
 * Raio varia suavemente por ângulo; `seed` garante formas repetíveis.
 */
export const blobPath = (
  cx: number,
  cy: number,
  r: number,
  seed = 1,
  lumpiness = 0.18,
  points = 9,
  /** Tempo (ex.: frame/8) para a forma "respirar". */
  time = 0,
  /** Amplitude da ondulação viva (0 = forma fixa). */
  wobble = 0,
): string => {
  const rnd = seeded(seed);
  const radii = Array.from(
    { length: points },
    (_, i) => r * (1 - lumpiness + rnd() * lumpiness * 2) * (1 + wobble * Math.sin(time + i * 1.7)),
  );
  const pts = radii.map((rr, i) => {
    const a = (i / points) * Math.PI * 2;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as [number, number];
  });
  // Catmull-Rom → Bézier fechado para curvas suaves.
  let d = `M ${pts[0][0]} ${pts[0][1]} `;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % points];
    const p3 = pts[(i + 2) % points];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]} `;
  }
  return d + "Z";
};

/**
 * Faixa com borda superior ondulada (camadas de terreno, pele, água).
 * Vai de x0 a x1, borda em y, preenchida até `bottom`.
 */
export const wavyBandPath = (
  x0: number,
  x1: number,
  y: number,
  bottom: number,
  amp = 10,
  wavelength = 240,
  phase = 0,
): string => {
  let d = `M ${x0} ${bottom} L ${x0} ${y + Math.sin(phase) * amp} `;
  for (let x = x0; x <= x1; x += 20) {
    d += `L ${x} ${y + Math.sin((x / wavelength) * Math.PI * 2 + phase) * amp} `;
  }
  return d + `L ${x1} ${bottom} Z`;
};

/** Gerador pseudoaleatório determinístico (mulberry32) — mesma cena, mesmo resultado. */
export const seeded = (seed: number) => {
  let a = Math.floor(seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
