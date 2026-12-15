/**
 * Onda de choque: anel preenchido que se expande e afina (ignição, explosão, impacto).
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { PALETTE, ringPath } from "../../engine";

export const FlashRing: React.FC<{
  cx: number;
  cy: number;
  at: number;
  from: number;
  to: number;
  thickness?: number;
  duration?: number;
  color?: string;
}> = ({ cx, cy, at, from, to, thickness = 60, duration = 22, color = PALETTE.yellow }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > duration) return null;
  const p = interpolate(t, [0, duration], [0, 1], { easing: Easing.out(Easing.cubic) });
  const r = from + (to - from) * p;
  const th = thickness * (1 - p) + 2;
  return <path d={ringPath(cx, cy, r, r - th)} fill={color} fillRule="evenodd" opacity={1 - p * 0.6} />;
};
