/**
 * Indicador fixo na tela (ex.: profundidade, altitude, velocidade) que conta
 * sozinho conforme o valor muda. Pílula sólida + triângulo arredondado.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { PALETTE, pop, roundedPolygonPath } from "../../engine";
import { FONT_FAMILY } from "../../fonts";

export const formatBR = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const DepthHUD: React.FC<{ value: number; unit?: string; start: number; x?: number; y?: number; step?: number }> = ({
  value,
  unit = "m",
  start,
  x = 540,
  y = 370,
  step = 10,
}) => {
  const frame = useCurrentFrame();
  const p = pop(frame, start, "snappy");
  if (p < 0.001) return null;
  const text = `${formatBR(Math.round(value / step) * step)} ${unit}`;
  const w = 120 + text.length * 30;
  const h = 84;
  return (
    <g transform={`translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={PALETTE.bg.void} opacity={0.85} />
      <path d={roundedPolygonPath([[x - w / 2 + 34, y - 14], [x - w / 2 + 70, y - 14], [x - w / 2 + 52, y + 16]], 5)} fill={PALETTE.cyan} />
      <text x={x + 26} y={y + 17} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={900} fontSize={50} fill={PALETTE.white}>
        {text}
      </text>
    </g>
  );
};
