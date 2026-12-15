/**
 * Burst de destaque: traços radiais em cápsula que estouram em ~9 quadros.
 * Observado nas referências sempre que algo troca de estado (planeta → lápide).
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { burst, capsulePath, PALETTE } from "../../engine";

export const Burst: React.FC<{
  cx: number;
  cy: number;
  radius: number;
  at: number;
  color?: string;
  count?: number;
  thickness?: number;
  duration?: number;
  rotation?: number;
}> = ({ cx, cy, radius, at, color = PALETTE.cyan, count = 8, thickness = 7, duration = 9, rotation = 0 }) => {
  const frame = useCurrentFrame();
  const b = burst(frame, at, duration);
  if (!b.active) return null;
  return (
    <g opacity={b.opacity}>
      {Array.from({ length: count }, (_, i) => {
        const a = ((360 / count) * i + rotation) * (Math.PI / 180);
        const r1 = radius * b.inner;
        const r2 = radius * b.outer;
        return (
          <path
            key={i}
            d={capsulePath(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, thickness / 2)}
            fill={color}
          />
        );
      })}
    </g>
  );
};
