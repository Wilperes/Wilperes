/**
 * Constantes globais do motor.
 * Formato: Shorts / Reels / TikTok — 1080x1920, 9:16, 30fps.
 */
export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

export const CENTER = { x: VIDEO.width / 2, y: VIDEO.height / 2 } as const;

/**
 * Zonas seguras medidas nos vídeos de referência (em px de 1080x1920).
 * - A legenda das referências fica entre y≈1450 e y≈1560.
 * - A interface do Shorts cobre ~220px no topo e ~420px na base,
 *   e ~140px na direita (botões de curtir/comentar).
 * O "palco" principal das referências fica entre y≈300 e y≈1350.
 */
export const SAFE = {
  top: 220,
  bottom: 420,
  left: 80,
  right: 140,
  captionY: 1500,
  stage: { top: 300, bottom: 1350 },
} as const;

/** Converte segundos em quadros (30fps). */
export const sec = (s: number): number => Math.round(s * VIDEO.fps);

/**
 * Presets de mola (spring) do Remotion.
 * `pop` é o padrão obrigatório para entradas: leve overshoot ("quique").
 */
export const SPRINGS = {
  /** Entrada padrão de elementos — leve quique. */
  pop: { damping: 12, stiffness: 120, mass: 0.8 },
  /** Elementos pequenos (ícones, partículas, tags): mais rápido. */
  snappy: { damping: 13, stiffness: 190, mass: 0.6 },
  /** Elementos grandes (planetas gigantes, cenários): mais pesado. */
  heavy: { damping: 16, stiffness: 90, mass: 1.2 },
  /** Saídas e assentamentos sem overshoot. */
  settle: { damping: 26, stiffness: 140, mass: 0.8, overshootClamping: true },
} as const;

export type SpringPreset = keyof typeof SPRINGS;

/**
 * Ritmo medido nas referências:
 * - stagger entre elementos irmãos: 3 a 6 quadros (padrão 4)
 * - troca de elemento + "burst" de destaque: ~9 quadros (0,3s)
 * - panorâmica rápida (whip pan): 9 a 21 quadros (0,3–0,7s)
 * - deriva lenta de câmera: ~1–2% de zoom por segundo, nunca parada
 * - plano médio entre cortes duros: ~6–7s (a câmera conecta os planos)
 */
export const RHYTHM = {
  stagger: 4,
  staggerMin: 3,
  staggerMax: 6,
  burst: 9,
  whipPan: 15,
  slowMove: 40,
  driftZoomPerSecond: 0.012,
} as const;
