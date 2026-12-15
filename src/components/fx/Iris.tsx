/**
 * Íris: cobre a tela inteira, exceto um furo circular.
 * Fixa na tela (fora de <Layer>). Raio do furo vem de irisClose/irisOpen.
 */
import React from "react";
import { PALETTE, VIDEO } from "../../engine";

export const Iris: React.FC<{ cx: number; cy: number; hole: number; color?: string }> = ({
  cx,
  cy,
  hole,
  color = PALETTE.bg.void,
}) => {
  const max = Math.hypot(VIDEO.width, VIDEO.height);
  if (hole >= max * 0.59) return null;
  const r = Math.max(0, hole);
  const d =
    `M -10 -10 H ${VIDEO.width + 10} V ${VIDEO.height + 10} H -10 Z ` +
    (r > 0.5 ? `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z` : "");
  return <path d={d} fill={color} fillRule="evenodd" />;
};
