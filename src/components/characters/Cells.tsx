/**
 * Personagens biológicos: bactéria, glóbulo branco e glóbulo vermelho.
 * Geometria pura, sombra dura a 45°, animação idle embutida.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { blobPath, capsulePath, seeded, shade } from "../../engine";
import { Shaded } from "../primitives/Shaded";
import { Face, Mood } from "../primitives/Face";

/** Cauda ondulante (flagelo) feita de cápsulas encadeadas. */
const Flagellum: React.FC<{ x: number; y: number; angle: number; length: number; thickness: number; color: string; phase: number }> = ({
  x,
  y,
  angle,
  length,
  thickness,
  color,
  phase,
}) => {
  const frame = useCurrentFrame();
  const n = 9;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const along = t * length;
    const side = Math.sin(t * Math.PI * 2 - frame / 3 + phase) * thickness * 2.2 * t;
    pts.push([x + Math.cos(angle) * along - Math.sin(angle) * side, y + Math.sin(angle) * along + Math.cos(angle) * side]);
  }
  return (
    <g>
      {pts.slice(0, -1).map((p, i) => (
        <path key={i} d={capsulePath(p[0], p[1], pts[i + 1][0], pts[i + 1][1], thickness * (1 - (i / n) * 0.5))} fill={color} />
      ))}
    </g>
  );
};

export const Bacterium: React.FC<{
  cx: number;
  cy: number;
  size: number;
  color: string;
  /** Direção em que nada (graus). */
  angle?: number;
  mood?: Mood;
  seed?: number;
}> = ({ cx, cy, size, color, angle = 0, mood = "angry", seed = 1 }) => {
  const frame = useCurrentFrame();
  const rnd = seeded(seed);
  const len = size * 1.25;
  const wiggle = Math.sin(frame / 5 + seed) * 4;
  const spots = Array.from({ length: 4 }, () => ({ x: (rnd() - 0.5) * len * 1.4, y: (rnd() - 0.5) * size * 0.9, r: size * (0.08 + rnd() * 0.07) }));
  const body = (fill: string) => <path d={capsulePath(cx - len, cy, cx + len, cy, size)} fill={fill} />;
  const tailColor = shade(color, 0.3);
  // O rosto fica sempre "em pé": só o corpo gira.
  const flip = Math.cos((angle * Math.PI) / 180) < 0;

  return (
    <g>
      <g transform={`rotate(${angle + wiggle} ${cx} ${cy})`}>
        {[-0.5, 0, 0.5].map((k, i) => (
          <Flagellum key={i} x={cx - len - size * 0.6} y={cy + k * size} angle={Math.PI + k * 0.5} length={size * 1.6} thickness={size * 0.11} color={tailColor} phase={i * 1.3 + seed} />
        ))}
        <Shaded shape={body} color={color} shadow={size * 0.45} highlight={size * 0.08}>
          {spots.map((s, i) => (
            <circle key={i} cx={cx + s.x} cy={cy + s.y} r={s.r} fill={shade(color, 0.18)} />
          ))}
        </Shaded>
      </g>
      <g transform={flip ? `translate(${cx * 2} 0) scale(-1 1)` : undefined}>
        <Face cx={cx + len * 0.32} cy={cy - size * 0.05} size={size * 1.35} mood={mood} pupilColor="#14301E" lookX={0.6} blinkOffset={seed * 13} />
      </g>
    </g>
  );
};

export const WhiteCell: React.FC<{
  cx: number;
  cy: number;
  r: number;
  mood?: Mood;
  mouthOpen?: number;
  sx?: number;
  sy?: number;
  rotate?: number;
  lookX?: number;
  lookY?: number;
}> = ({ cx, cy, r, mood = "happy", mouthOpen = 0, sx = 1, sy = 1, rotate = 0, lookX = 0, lookY = 0 }) => {
  const frame = useCurrentFrame();
  const color = "#ECE6FF";
  const nucleus = "#9B6BFF";
  const t = frame / 7;
  const lobes = [
    { x: -0.32, y: 0.18, r: 0.26 },
    { x: 0.05, y: 0.36, r: 0.22 },
    { x: 0.38, y: 0.14, r: 0.24 },
  ];
  const granules = Array.from({ length: 12 }, (_, i) => {
    const a = i * 2.39996 + frame / 60;
    const d = r * (0.35 + ((i * 37) % 40) / 100);
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.9, rr: r * 0.035 };
  });
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}>
      <Shaded shape={(fill) => <path d={blobPath(cx, cy, r, 4, 0.08, 10, t, 0.05)} fill={fill} />} color={color} shadow={r * 0.4} shadowAmount={0.22} highlight={r * 0.06}>
        {granules.map((g, i) => (
          <circle key={i} cx={g.x} cy={g.y} r={g.rr} fill={shade(color, 0.2)} />
        ))}
        {lobes.map((l, i) => (
          <Shaded
            key={i}
            shape={(fill) => <path d={blobPath(cx + l.x * r, cy + l.y * r, l.r * r, 10 + i, 0.15, 8, t * 0.7 + i, 0.06)} fill={fill} />}
            color={nucleus}
            shadow={l.r * r * 0.4}
          />
        ))}
      </Shaded>
      <Face cx={cx} cy={cy - r * 0.22} size={r * 0.7} mood={mood} mouthOpen={mouthOpen} pupilColor="#2A0E5A" lookX={lookX} lookY={lookY} blinkOffset={40} />
    </g>
  );
};

export const RedCell: React.FC<{ cx: number; cy: number; r: number; spin: number; color?: string }> = ({ cx, cy, r, spin, color = "#E0204A" }) => {
  // Disco bicôncavo girando em 3D: a largura aparente oscila com cos(spin).
  const w = 0.35 + 0.65 * Math.abs(Math.cos(spin));
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${(spin * 40) % 360}) scale(${w} 1) translate(${-cx} ${-cy})`}>
      <Shaded shape={(fill) => <circle cx={cx} cy={cy} r={r} fill={fill} />} color={color} shadow={r * 0.35} highlight={r * 0.08}>
        <Shaded shape={(fill) => <circle cx={cx} cy={cy} r={r * 0.5} fill={fill} />} color={shade(color, 0.2)} shadow={-r * 0.2} shadowAmount={0.2} />
      </Shaded>
    </g>
  );
};
