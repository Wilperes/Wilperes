/**
 * Formas básicas preenchidas (zero contorno).
 */
import React from "react";
import { blobPath, capsulePath, roundedPolygonPath, regularPolygon } from "../../engine";
import { Shaded } from "./Shaded";

/** Cápsula entre dois pontos — substitui qualquer "linha". */
export const Capsule: React.FC<{ x1: number; y1: number; x2: number; y2: number; r: number; fill: string; opacity?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  r,
  fill,
  opacity,
}) => <path d={capsulePath(x1, y1, x2, y2, r)} fill={fill} opacity={opacity} />;

/** Linha tracejada feita de cápsulas (nervos, órbitas, trajetórias). */
export const DashedPath: React.FC<{
  points: [number, number][];
  dash: number;
  gap: number;
  r: number;
  fill: string;
  /** 0..1 — quanto do caminho já foi "desenhado". */
  reveal?: number;
  /** Desloca os traços ao longo do caminho (fluxo de sinal). */
  flow?: number;
}> = ({ points, dash, gap, r, fill, reveal = 1, flow = 0 }) => {
  // Amostra o caminho em segmentos e gera cápsulas a cada (dash+gap).
  const segs: { x: number; y: number; len: number; ang: number }[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    segs.push({ x: ax, y: ay, len, ang: Math.atan2(by - ay, bx - ax) });
    total += len;
  }
  const at = (d: number) => {
    let acc = 0;
    for (const s of segs) {
      if (d <= acc + s.len) {
        const t = d - acc;
        return [s.x + Math.cos(s.ang) * t, s.y + Math.sin(s.ang) * t] as const;
      }
      acc += s.len;
    }
    const last = points[points.length - 1];
    return [last[0], last[1]] as const;
  };
  const limit = total * reveal;
  const step = dash + gap;
  const start = ((flow % step) + step) % step - step;
  const caps: React.ReactElement[] = [];
  for (let d = start, i = 0; d < limit; d += step, i++) {
    const a = Math.max(0, d);
    const b = Math.min(limit, d + dash);
    if (b - a < r * 0.5) continue;
    const [x1, y1] = at(a);
    const [x2, y2] = at(b);
    caps.push(<path key={i} d={capsulePath(x1, y1, x2, y2, r)} fill={fill} />);
  }
  return <g>{caps}</g>;
};

/** Polígono arredondado com sombreamento diagonal (cristais, painéis, caixas). */
export const ShadedPolygon: React.FC<{
  points: [number, number][];
  radius: number;
  color: string;
  center: { x: number; y: number };
}> = ({ points, radius, color, center }) => (
  <Shaded shape={(fill) => <path d={roundedPolygonPath(points, radius)} fill={fill} />} color={color} mode="split" center={center} />
);

/** Hexágono arredondado sombreado. */
export const Hexagon: React.FC<{ cx: number; cy: number; r: number; color: string; rotation?: number }> = ({
  cx,
  cy,
  r,
  color,
  rotation = -90,
}) => <ShadedPolygon points={regularPolygon(cx, cy, r, 6, rotation)} radius={r * 0.18} color={color} center={{ x: cx, y: cy }} />;

/** Blob orgânico sombreado (asteroides, nuvens, células). */
export const Blob: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  seed?: number;
  lumpiness?: number;
  shadow?: number;
  /** Crescente de luz (px). Deixe 0 em formas escuras de fundo: vira "contorno". */
  highlight?: number;
  /** Forma viva: tempo e amplitude da ondulação. */
  time?: number;
  wobble?: number;
}> = ({
  cx,
  cy,
  r,
  color,
  seed = 1,
  lumpiness = 0.18,
  shadow,
  highlight = 0,
  time = 0,
  wobble = 0,
}) => (
  <Shaded
    shape={(fill) => <path d={blobPath(cx, cy, r, seed, lumpiness, 9, time, wobble)} fill={fill} />}
    color={color}
    shadow={shadow ?? r * 0.4}
    highlight={highlight}
  />
);
