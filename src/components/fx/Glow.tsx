/**
 * Brilho suave — ÚNICA exceção permitida a gradientes.
 * Use apenas em fontes de luz (sóis, estrelas, lava, telas, faíscas).
 * Nunca para dar volume a objetos.
 */
import React from "react";
import { useSvgId } from "../primitives/Shaded";

export const Glow: React.FC<{ cx: number; cy: number; r: number; color: string; intensity?: number }> = ({
  cx,
  cy,
  r,
  color,
  intensity = 0.6,
}) => {
  const id = useSvgId("glow");
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={intensity} />
          <stop offset="45%" stopColor={color} stopOpacity={intensity * 0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </g>
  );
};
