/**
 * Câmera virtual 2.5D.
 *
 * O que as referências mostram (medido por correlação de fase, 10 amostras/s):
 * - Praticamente nenhum quadro é estático (0–1,7% dos quadros sem mudança).
 * - Movimentos rápidos (whip pan) de 200–1000px em 0,3–0,7s, sempre com
 *   aceleração e desaceleração (ease-in-out), conectando "planos" sem corte.
 * - Entre eles, deriva lenta: push-in de ~1–2%/s e/ou translação de 100–250px
 *   ao longo de 1–2s.
 * - Cortes secos são raros (4 a 7 por minuto); a câmera faz a montagem.
 */
import { Easing, interpolate } from "remotion";
import { CENTER, RHYTHM, VIDEO } from "./config";

export type CameraState = {
  /** Ponto do mundo que fica no centro da tela. */
  x: number;
  y: number;
  /** 1 = enquadramento normal. 2 = aproximado 2x. */
  zoom: number;
  /** Rotação (graus) — usar com parcimônia, ±2° no máximo. */
  rotate: number;
};

export type CameraKey = Partial<CameraState> & {
  frame: number;
  /** Curva que leva DO quadro anterior ATÉ este. */
  ease?: keyof typeof CAMERA_EASE;
};

/** Curvas de câmera. Câmera nunca usa mola (não "quica"). */
export const CAMERA_EASE = {
  /** Panorâmica rápida entre assuntos. */
  whip: Easing.bezier(0.7, 0, 0.3, 1),
  /** Movimento padrão. */
  smooth: Easing.bezier(0.45, 0, 0.25, 1),
  /** Chegada suave (começa rápido). */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** Partida suave (termina rápido) — para mergulhar em algo. */
  in: Easing.bezier(0.6, 0, 0.9, 0.4),
  linear: Easing.linear,
} as const;

export const DEFAULT_CAMERA: CameraState = { x: CENTER.x, y: CENTER.y, zoom: 1, rotate: 0 };

/**
 * Interpola a câmera entre quadros-chave.
 * O zoom é interpolado em escala logarítmica: zooms grandes ficam com
 * velocidade perceptual constante (como o mergulho no buraco negro).
 */
export const cameraAt = (keys: CameraKey[], frame: number): CameraState => {
  if (keys.length === 0) return DEFAULT_CAMERA;
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);

  // Preenche valores omitidos com o último valor conhecido.
  const filled: (CameraState & { frame: number; ease: CameraKey["ease"] })[] = [];
  let last: CameraState = { ...DEFAULT_CAMERA };
  for (const k of sorted) {
    last = {
      x: k.x ?? last.x,
      y: k.y ?? last.y,
      zoom: k.zoom ?? last.zoom,
      rotate: k.rotate ?? last.rotate,
    };
    filled.push({ ...last, frame: k.frame, ease: k.ease });
  }

  if (frame <= filled[0].frame) return strip(filled[0]);
  const lastKey = filled[filled.length - 1];
  if (frame >= lastKey.frame) return strip(lastKey);

  let i = 0;
  while (i < filled.length - 1 && frame > filled[i + 1].frame) i++;
  const a = filled[i];
  const b = filled[i + 1];
  const easing = CAMERA_EASE[b.ease ?? "smooth"];
  const t = interpolate(frame, [a.frame, b.frame], [0, 1], { easing });
  const lerp = (u: number, v: number) => u + (v - u) * t;
  return {
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom))),
    rotate: lerp(a.rotate, b.rotate),
  };
};

const strip = ({ x, y, zoom, rotate }: CameraState): CameraState => ({ x, y, zoom, rotate });

/**
 * Deriva contínua: aplica push-in lento + leve flutuação para a câmera
 * nunca ficar parada. Some ao estado vindo de `cameraAt`.
 */
export const withDrift = (
  cam: CameraState,
  frame: number,
  opts: { zoomPerSecond?: number; wander?: number; fps?: number } = {},
): CameraState => {
  const { zoomPerSecond = RHYTHM.driftZoomPerSecond, wander = 6, fps = VIDEO.fps } = opts;
  return {
    ...cam,
    zoom: cam.zoom * (1 + zoomPerSecond * (frame / fps)),
    x: cam.x + Math.sin(frame / 47) * wander,
    y: cam.y + Math.sin(frame / 61 + 1.3) * wander * 0.7,
  };
};

/**
 * Tremor de impacto determinístico (decai exponencialmente).
 * Ex.: algo pesado pousa, explosão, "tum".
 */
export const impactShake = (frame: number, at: number, intensity = 14, duration = 12) => {
  const t = frame - at;
  if (t < 0 || t > duration) return { x: 0, y: 0 };
  const decay = Math.exp(-t / (duration / 3));
  return {
    x: Math.sin(t * 2.7) * intensity * decay,
    y: Math.cos(t * 3.3) * intensity * decay * 0.6,
  };
};

/**
 * Transformação SVG de uma camada com profundidade (paralaxe).
 *
 * depth = 0   → infinitamente distante (não se move: céu/estrelas longínquas)
 * depth = 1   → plano principal (move exatamente com a câmera)
 * depth > 1   → primeiro plano (move MAIS que a câmera; passa "na frente da lente")
 *
 * Translação e zoom são ambos escalados pela profundidade — é isso
 * que dá a sensação 2.5D nas panorâmicas e nos mergulhos.
 */
export const layerTransform = (cam: CameraState, depth: number): string => {
  const zoom = Math.pow(cam.zoom, depth);
  const dx = (cam.x - CENTER.x) * depth;
  const dy = (cam.y - CENTER.y) * depth;
  const rot = cam.rotate * Math.min(1, depth);
  return [
    `translate(${CENTER.x} ${CENTER.y})`,
    `rotate(${-rot})`,
    `scale(${zoom})`,
    `translate(${-CENTER.x - dx} ${-CENTER.y - dy})`,
  ].join(" ");
};

/** Converte um ponto do mundo (numa camada de profundidade `depth`) para a tela. */
export const worldToScreen = (cam: CameraState, x: number, y: number, depth = 1) => {
  const zoom = Math.pow(cam.zoom, depth);
  return {
    x: CENTER.x + (x - CENTER.x - (cam.x - CENTER.x) * depth) * zoom,
    y: CENTER.y + (y - CENTER.y - (cam.y - CENTER.y) * depth) * zoom,
  };
};
