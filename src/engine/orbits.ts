/**
 * Movimentos orbitais e espirais (gravidade, discos, sistemas).
 * Funções puras.
 */

/** Ponto numa órbita elíptica. `behind` = está atrás do corpo central (desenhar antes dele). */
export const orbit = (cx: number, cy: number, rx: number, ry: number, angle: number) => ({
  x: cx + Math.cos(angle) * rx,
  y: cy + Math.sin(angle) * ry,
  behind: Math.sin(angle) < 0,
});

/**
 * Queda em espiral: a partícula sai do raio r0 e, conforme `c` (0→1),
 * se aproxima do centro girando `turns` voltas.
 */
export const spiralIn = (r0: number, a0: number, c: number, pull = 0.8, turns = 0.4) => ({
  r: r0 * (1 - pull * c),
  a: a0 + c * turns * Math.PI * 2,
});
