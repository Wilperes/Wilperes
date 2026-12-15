/**
 * Rosto simples para objetos-personagem (planetas, estrelas, células):
 * dois olhos com brilho + boca em crescente. Piscam e olham ao redor.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { blink } from "../../engine";

export type Mood = "happy" | "neutral" | "worried";

export const Face: React.FC<{
  cx: number;
  cy: number;
  /** Tamanho de referência (≈ raio do objeto). */
  size: number;
  mood?: Mood;
  eyeColor?: string;
  pupilColor?: string;
  /** Direção do olhar: -1..1. */
  lookX?: number;
  lookY?: number;
  blinkOffset?: number;
}> = ({ cx, cy, size, mood = "happy", eyeColor = "#FFFFFF", pupilColor = "#1B1240", lookX = 0, lookY = 0, blinkOffset = 0 }) => {
  const frame = useCurrentFrame();
  const eyeR = size * 0.16;
  const gap = size * 0.34;
  const ey = cy - size * 0.05;
  const open = blink(frame, 97, blinkOffset);
  const px = lookX * eyeR * 0.35;
  const py = lookY * eyeR * 0.35;

  const mouthW = size * 0.22;
  const my = cy + size * 0.26;
  const curve = mood === "happy" ? size * 0.12 : mood === "worried" ? -size * 0.08 : size * 0.02;
  const t = size * 0.045;
  const mouth = `M ${cx - mouthW} ${my} Q ${cx} ${my + curve * 2} ${cx + mouthW} ${my} Q ${cx} ${my + curve * 2 + (curve >= 0 ? t * 2 : -t * 2)} ${cx - mouthW} ${my} Z`;

  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(0 ${ey}) scale(1 ${open}) translate(0 ${-ey})`}>
          <ellipse cx={cx + side * gap} cy={ey} rx={eyeR} ry={eyeR * 1.1} fill={eyeColor} />
          <circle cx={cx + side * gap + px} cy={ey + py} r={eyeR * 0.62} fill={pupilColor} />
          <circle cx={cx + side * gap + px - eyeR * 0.22} cy={ey + py - eyeR * 0.25} r={eyeR * 0.2} fill={eyeColor} />
        </g>
      ))}
      <path d={mouth} fill={pupilColor} />
    </g>
  );
};
