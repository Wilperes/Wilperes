/**
 * Física de animação: molas, flutuação senoidal e coreografia.
 * Funções puras (frame → número). Nenhum componente visual aqui.
 */
import { interpolate, spring } from "remotion";
import { RHYTHM, SPRINGS, SpringPreset, VIDEO } from "./config";

type SpringCfg = (typeof SPRINGS)[SpringPreset];

/**
 * Progresso de entrada com mola (0 → 1, com overshoot leve).
 * Antes de `delay` vale 0.
 */
export const pop = (
  frame: number,
  delay = 0,
  preset: SpringPreset | SpringCfg = "pop",
  fps: number = VIDEO.fps,
): number =>
  spring({
    frame: frame - delay,
    fps,
    config: typeof preset === "string" ? SPRINGS[preset] : preset,
  });

/**
 * Saída com mola (1 → 0) começando em `at`.
 * Usa `settle` por padrão: sai sem quicar.
 */
export const popOut = (
  frame: number,
  at: number,
  preset: SpringPreset | SpringCfg = "settle",
  fps: number = VIDEO.fps,
): number => 1 - pop(frame, at, preset, fps);

/** Atraso em cascata: índice × passo (3–6 quadros). */
export const stagger = (index: number, step: number = RHYTHM.stagger, start = 0): number => {
  const s = Math.min(RHYTHM.staggerMax, Math.max(RHYTHM.staggerMin, step));
  return start + index * s;
};

/**
 * Flutuação idle: Math.sin(frame / period + phase) * amplitude.
 * period=15 é o padrão do estilo. Use `phase` diferente por objeto
 * para nada flutuar em sincronia.
 */
export const float = (frame: number, amplitude = 8, period = 15, phase = 0): number =>
  Math.sin(frame / period + phase) * amplitude;

/** Flutuação 2D (desenha um oito suave) — para personagens no espaço. */
export const float2D = (frame: number, amplitude = 8, period = 15, phase = 0) => ({
  x: Math.sin(frame / (period * 1.7) + phase) * amplitude * 0.6,
  y: Math.sin(frame / period + phase) * amplitude,
});

/** Respiração: escala 1 ± amount. */
export const breathe = (frame: number, amount = 0.015, period = 22, phase = 0): number =>
  1 + Math.sin(frame / period + phase) * amount;

/** Balanço de rotação em graus. */
export const sway = (frame: number, degrees = 3, period = 25, phase = 0): number =>
  Math.sin(frame / period + phase) * degrees;

/**
 * Squash & stretch a partir do progresso da mola.
 * Quando a mola passa de 1 (overshoot), o objeto achata; abaixo de 1, estica.
 */
export const squash = (progress: number, intensity = 0.6) => {
  const d = (progress - 1) * intensity;
  return { sx: 1 + d, sy: 1 - d };
};

/**
 * Piscar de olhos determinístico: retorna escala Y do olho (1 aberto, ~0.1 fechado).
 * Referência: personagens-planeta piscam em ~4 quadros a cada 2–4s.
 */
export const blink = (frame: number, every = 95, offset = 0): number => {
  const t = (frame + offset) % every;
  if (t > 4) return 1;
  return interpolate(t, [0, 2, 4], [1, 0.1, 1]);
};

/** Cintilação de estrelas/partículas: opacidade entre min e 1. */
export const twinkle = (frame: number, seed: number, min = 0.35, period = 20): number =>
  min + (1 - min) * (0.5 + 0.5 * Math.sin(frame / period + seed * 12.9898));

/**
 * Transformação completa de entrada: escala com mola + deslocamento + leve rotação.
 * Retorna valores prontos para compor `transform`.
 */
export const enter = (
  frame: number,
  opts: {
    delay?: number;
    preset?: SpringPreset;
    fromY?: number;
    fromX?: number;
    fromRotate?: number;
    fromScale?: number;
  } = {},
) => {
  const { delay = 0, preset = "pop", fromY = 0, fromX = 0, fromRotate = 0, fromScale = 0 } = opts;
  const p = pop(frame, delay, preset);
  return {
    progress: p,
    scale: fromScale + (1 - fromScale) * p,
    x: fromX * (1 - p),
    y: fromY * (1 - p),
    rotate: fromRotate * (1 - p),
    opacity: Math.min(1, p * 3),
  };
};

/** Linear-clamped helper. */
export const progress = (frame: number, start: number, duration: number): number =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
