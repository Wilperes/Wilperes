/**
 * Medidor em cápsula (pressão, temperatura, energia, contagem).
 * Trilho escuro + preenchimento que cresce com mola; a cor vai de `from` a `to`.
 * Ao passar de `alertAt`, o medidor treme.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { capsulePath, mix, PALETTE, pop, shade } from "../../engine";

export const Meter: React.FC<{
  x: number;
  /** Base (vertical) ou início (horizontal) do medidor. */
  y: number;
  length: number;
  thickness?: number;
  /** 0..1 */
  value: number;
  start: number;
  vertical?: boolean;
  from?: string;
  to?: string;
  alertAt?: number;
}> = ({ x, y, length, thickness = 44, value, start, vertical = true, from = PALETTE.yellow, to = "#FF2A3D", alertAt = 0.85 }) => {
  const frame = useCurrentFrame();
  const appear = pop(frame, start, "pop");
  if (appear < 0.001) return null;
  const r = thickness / 2;
  const v = Math.max(0.02, Math.min(1, value));
  const shake = value > alertAt ? Math.sin(frame * 2.3) * 3 : 0;
  const color = mix(from, to, v);
  const L = length * appear;
  const track = vertical ? capsulePath(x, y, x, y - L, r) : capsulePath(x, y, x + L, y, r);
  const fillEnd = Math.max(r * 0.2, (L - r * 0.4) * v);
  const fill = vertical ? capsulePath(x, y, x, y - fillEnd, r * 0.68) : capsulePath(x, y, x + fillEnd, y, r * 0.68);
  const shine = vertical ? capsulePath(x - r * 0.22, y, x - r * 0.22, y - fillEnd, r * 0.18) : capsulePath(x, y - r * 0.22, x + fillEnd, y - r * 0.22, r * 0.18);
  return (
    <g transform={`translate(${shake} 0)`}>
      <path d={track} fill={PALETTE.bg.deep} />
      <path d={fill} fill={color} />
      <path d={shine} fill={mix(color, "#FFFFFF", 0.45)} />
      <path d={vertical ? capsulePath(x + r * 0.3, y, x + r * 0.3, y - fillEnd, r * 0.2) : capsulePath(x, y + r * 0.3, x + fillEnd, y + r * 0.3, r * 0.2)} fill={shade(color, 0.25)} />
    </g>
  );
};
