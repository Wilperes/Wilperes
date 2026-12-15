/**
 * Planeta / lua / asteroide redondo com sombreamento duro a 45°,
 * crateras côncavas e anel opcional. Tudo preenchido, sem contorno.
 */
import React from "react";
import { seeded, shade } from "../../engine";
import { Shaded } from "./Shaded";
import { Glow } from "../fx/Glow";

export const Planet: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  craters?: number;
  seed?: number;
  /** Fração do raio usada como deslocamento da sombra (0.25–0.5). */
  shadowFraction?: number;
  /** Fonte de luz própria (estrelas, sol, lava): ativa brilho suave. */
  emissive?: boolean;
  glowColor?: string;
  children?: React.ReactNode;
}> = ({ cx, cy, r, color, craters = 5, seed = 1, shadowFraction = 0.38, emissive = false, glowColor, children }) => {
  const rnd = seeded(seed);
  const craterList = Array.from({ length: craters }, () => {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * r * 0.72;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, cr: r * (0.08 + rnd() * 0.14) };
  });

  return (
    <g>
      {emissive && <Glow cx={cx} cy={cy} r={r * 2.1} color={glowColor ?? color} intensity={0.55} />}
      <Shaded
        shape={(fill) => <circle cx={cx} cy={cy} r={r} fill={fill} />}
        color={color}
        shadow={r * shadowFraction}
        shadowAmount={emissive ? 0.12 : 0.28}
        highlight={r * 0.06}
      >
        {craterList.map((c, i) => (
          <Shaded
            key={i}
            shape={(fill) => <circle cx={c.x} cy={c.y} r={c.cr} fill={fill} />}
            color={shade(color, 0.16)}
            /* Cratera é côncava: a sombra fica no lado de cima-esquerda. */
            shadow={-c.cr * 0.45}
            shadowAmount={0.16}
          />
        ))}
        {children}
      </Shaded>
    </g>
  );
};

/** Anel planetário plano: metade de trás (antes do planeta) e metade da frente (depois). */
export const Ring: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  thickness: number;
  color: string;
  tilt?: number;
  half: "back" | "front";
}> = ({ cx, cy, rx, ry, thickness, color, tilt = -12, half }) => {
  const outer = `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 ${half === "front" ? 0 : 1} ${cx + rx} ${cy}`;
  const irx = rx - thickness;
  const iry = ry - thickness * (ry / rx);
  const inner = `L ${cx + irx} ${cy} A ${irx} ${iry} 0 0 ${half === "front" ? 1 : 0} ${cx - irx} ${cy} Z`;
  return (
    <path
      d={`${outer} ${inner}`}
      fill={half === "back" ? shade(color, 0.25) : color}
      transform={`rotate(${tilt} ${cx} ${cy})`}
    />
  );
};
