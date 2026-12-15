/**
 * Personagens marinhos: peixe, água-viva, peixe-abissal (com isca), baleia, tentáculo.
 * Geometria pura, sombra dura a 45°, animação idle embutida.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { blobPath, capsulePath, PALETTE, roundedPolygonPath, shade } from "../../engine";
import { Shaded } from "../primitives/Shaded";
import { Face, Mood } from "../primitives/Face";
import { Glow } from "../fx/Glow";

/** Peixe de perfil (olhando para a direita; `flip` olha para a esquerda). */
export const Fish: React.FC<{
  cx: number;
  cy: number;
  size: number;
  color?: string;
  finColor?: string;
  flip?: boolean;
  mood?: Mood;
  mouthOpen?: number;
  /** Só um olho simples (cardumes) em vez do rosto completo. */
  simple?: boolean;
  sx?: number;
  sy?: number;
  seed?: number;
}> = ({ cx, cy, size: s, color = PALETTE.solar, finColor = PALETTE.magenta, flip = false, mood = "happy", mouthOpen = 0, simple = false, sx = 1, sy = 1, seed = 0 }) => {
  const frame = useCurrentFrame();
  const wag = Math.sin(frame / 3 + seed) * 14;
  const tail: [number, number][] = [
    [cx - 0.95 * s, cy],
    [cx - 1.85 * s, cy - 0.7 * s],
    [cx - 1.85 * s, cy + 0.7 * s],
  ];
  const fin: [number, number][] = [
    [cx - 0.45 * s, cy - 0.62 * s],
    [cx + 0.25 * s, cy - 0.7 * s],
    [cx - 0.55 * s, cy - 1.2 * s],
  ];
  const body = (fill: string) => <ellipse cx={cx} cy={cy} rx={1.2 * s} ry={0.82 * s} fill={fill} />;
  const mirror = flip ? `translate(${2 * cx} 0) scale(-1 1)` : "";
  return (
    <g transform={`${mirror} translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`}>
      <g transform={`rotate(${wag} ${cx - 0.95 * s} ${cy})`}>
        <path d={roundedPolygonPath(tail, s * 0.18)} fill={finColor} />
      </g>
      <path d={roundedPolygonPath(fin, s * 0.15)} fill={shade(finColor, 0.12)} />
      <Shaded shape={body} color={color} shadow={s * 0.42} highlight={s * 0.07}>
        <circle cx={cx - 0.2 * s} cy={cy + 0.25 * s} r={s * 0.12} fill={shade(color, 0.15)} />
        <circle cx={cx + 0.15 * s} cy={cy - 0.25 * s} r={s * 0.08} fill={shade(color, 0.15)} />
      </Shaded>
      {simple ? (
        <g>
          <circle cx={cx + 0.6 * s} cy={cy - 0.15 * s} r={s * 0.2} fill="#FFFFFF" />
          <circle cx={cx + 0.66 * s} cy={cy - 0.15 * s} r={s * 0.11} fill="#1B1240" />
        </g>
      ) : (
        <Face cx={cx + 0.45 * s} cy={cy} size={s * 0.85} mood={mood} mouthOpen={mouthOpen} pupilColor="#2A0E5A" lookX={0.5} blinkOffset={seed * 11} />
      )}
    </g>
  );
};

/** Água-viva bioluminescente: sino pulsante + tentáculos ondulando + brilho. */
export const Jellyfish: React.FC<{ cx: number; cy: number; r: number; color: string; seed?: number }> = ({ cx, cy, r, color, seed = 0 }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 7 + seed) * 0.08;
  const bell = (fill: string) => (
    <path
      d={`M ${cx - r} ${cy} A ${r} ${r * 0.9} 0 0 1 ${cx + r} ${cy} Q ${cx + r * 0.75} ${cy + r * 0.25} ${cx + r * 0.5} ${cy} Q ${cx + r * 0.25} ${cy + r * 0.25} ${cx} ${cy} Q ${cx - r * 0.25} ${cy + r * 0.25} ${cx - r * 0.5} ${cy} Q ${cx - r * 0.75} ${cy + r * 0.25} ${cx - r} ${cy} Z`}
      fill={fill}
    />
  );
  return (
    <g>
      <Glow cx={cx} cy={cy} r={r * 3.2} color={color} intensity={0.45} />
      {[-0.6, -0.2, 0.2, 0.6].map((k, i) => {
        const pts: [number, number][] = Array.from({ length: 10 }, (_, j) => {
          const t = j / 9;
          return [cx + k * r + Math.sin(t * 5 - frame / 6 + i + seed) * r * 0.18 * t, cy + r * 0.1 + t * r * 2.4];
        });
        return (
          <g key={i}>
            {pts.slice(0, -1).map((p, j) => (
              <path key={j} d={capsulePath(p[0], p[1], pts[j + 1][0], pts[j + 1][1], r * 0.07 * (1 - j / 12))} fill={shade(color, 0.1)} />
            ))}
          </g>
        );
      })}
      <g transform={`translate(${cx} ${cy}) scale(${1 / pulse} ${pulse}) translate(${-cx} ${-cy})`}>
        <Shaded shape={bell} color={color} shadow={r * 0.3} shadowAmount={0.15} highlight={r * 0.08}>
          <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.14} fill="#FFFFFF" opacity={0.6} />
        </Shaded>
      </g>
    </g>
  );
};

/** Peixe-abissal (olhando para a esquerda): corpo escuro, bocarra com dentes, olho pequeno. */
export const Anglerfish: React.FC<{ cx: number; cy: number; S: number; mouthOpen?: number }> = ({ cx, cy, S, mouthOpen = 1 }) => {
  const frame = useCurrentFrame();
  const body = "#3A2F6E";
  const mx = cx - 0.5 * S;
  const my = cy + 0.15 * S;
  const mrx = 0.48 * S;
  const mry = (0.12 + 0.3 * mouthOpen) * S;
  const teethTop = Array.from({ length: 6 }, (_, i) => mx - mrx * 0.8 + (i / 5) * mrx * 1.5);
  const teethBot = Array.from({ length: 5 }, (_, i) => mx - mrx * 0.7 + (i / 4) * mrx * 1.3);
  const tooth = (x: number, y: number, dir: 1 | -1, h: number) =>
    roundedPolygonPath([[x - h * 0.35, y], [x + h * 0.35, y], [x, y + dir * h]], h * 0.12);
  return (
    <g>
      {/* Nadadeiras */}
      <path d={roundedPolygonPath([[cx + 0.8 * S, cy], [cx + 1.45 * S, cy - 0.55 * S], [cx + 1.45 * S, cy + 0.55 * S]], S * 0.12)} fill={shade(body, 0.15)} />
      <Shaded shape={(fill) => <path d={blobPath(cx, cy, S, 71, 0.1, 10, frame / 18, 0.02)} fill={fill} />} color={body} shadow={S * 0.4} shadowAmount={0.3} highlight={S * 0.05}>
        <circle cx={cx + 0.3 * S} cy={cy - 0.2 * S} r={S * 0.1} fill={shade(body, 0.12)} />
        <circle cx={cx + 0.5 * S} cy={cy + 0.3 * S} r={S * 0.07} fill={shade(body, 0.12)} />
      </Shaded>
      {/* Boca */}
      <ellipse cx={mx} cy={my} rx={mrx} ry={mry} fill="#0B0620" />
      {teethTop.map((x, i) => (
        <path key={`t${i}`} d={tooth(x, my - mry * 0.85, 1, S * 0.16)} fill={PALETTE.white} />
      ))}
      {teethBot.map((x, i) => (
        <path key={`b${i}`} d={tooth(x, my + mry * 0.85, -1, S * 0.13)} fill={PALETTE.white} />
      ))}
      {/* Olho pequeno e assustador */}
      <circle cx={cx - 0.25 * S} cy={cy - 0.42 * S} r={S * 0.1} fill="#FFF3B0" />
      <circle cx={cx - 0.29 * S} cy={cy - 0.42 * S} r={S * 0.05} fill="#0B0620" />
    </g>
  );
};

/** Isca luminosa com haste (fica visível antes do peixe-abissal aparecer). */
export const Lure: React.FC<{ fromX: number; fromY: number; x: number; y: number; r: number; showStalk: boolean }> = ({ fromX, fromY, x, y, r, showStalk }) => {
  const mid = { x: (fromX + x) / 2, y: Math.min(fromY, y) - r * 3 };
  const pts = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    return [
      (1 - t) * (1 - t) * fromX + 2 * (1 - t) * t * mid.x + t * t * x,
      (1 - t) * (1 - t) * fromY + 2 * (1 - t) * t * mid.y + t * t * y,
    ] as [number, number];
  });
  return (
    <g>
      {showStalk && pts.slice(0, -1).map((p, i) => <path key={i} d={capsulePath(p[0], p[1], pts[i + 1][0], pts[i + 1][1], r * 0.18)} fill="#4A3F80" />)}
      <Glow cx={x} cy={y} r={r * 7} color={PALETTE.yellow} intensity={0.6} />
      <circle cx={x} cy={y} r={r} fill={PALETTE.yellow} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#FFFFFF" />
    </g>
  );
};

/** Silhueta de baleia nadando para a direita (plano médio). */
export const Whale: React.FC<{ x: number; y: number; L: number; color: string }> = ({ x, y, L, color }) => {
  const frame = useCurrentFrame();
  const flap = Math.sin(frame / 14) * 10;
  return (
    <g>
      <g transform={`rotate(${flap} ${x - 0.45 * L} ${y})`}>
        <path d={roundedPolygonPath([[x - 0.42 * L, y], [x - 0.62 * L, y - 0.16 * L], [x - 0.6 * L, y + 0.13 * L]], L * 0.04)} fill={color} />
      </g>
      <Shaded shape={(fill) => <path d={capsulePath(x - 0.45 * L, y + 0.02 * L, x + 0.3 * L, y, 0.15 * L)} fill={fill} />} color={color} shadow={L * 0.06} shadowAmount={0.2}>
        <path d={capsulePath(x - 0.3 * L, y + 0.12 * L, x + 0.35 * L, y + 0.1 * L, 0.05 * L)} fill={shade(color, 0.12)} />
      </Shaded>
      <path d={roundedPolygonPath([[x, y + 0.1 * L], [x + 0.1 * L, y + 0.1 * L], [x - 0.05 * L, y + 0.25 * L]], L * 0.02)} fill={shade(color, 0.15)} />
      <circle cx={x + 0.3 * L} cy={y - 0.02 * L} r={L * 0.012} fill={shade(color, 0.4)} />
    </g>
  );
};

/** Tentáculo grosso com ventosas varrendo a tela (primeiro plano). */
export const Tentacle: React.FC<{ x0: number; y0: number; angle: number; length: number; width: number; color: string; phase: number }> = ({
  x0,
  y0,
  angle,
  length,
  width,
  color,
  phase,
}) => {
  const n = 16;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const along = t * length;
    const side = Math.sin(t * 4 + phase) * width * 1.5 * t;
    return [x0 + Math.cos(angle) * along - Math.sin(angle) * side, y0 + Math.sin(angle) * along + Math.cos(angle) * side] as [number, number];
  });
  return (
    <g>
      {pts.slice(0, -1).map((p, i) => (
        <path key={i} d={capsulePath(p[0], p[1], pts[i + 1][0], pts[i + 1][1], width * (1 - (i / n) * 0.75))} fill={color} />
      ))}
      {pts.slice(1, -2).map((p, i) =>
        i % 2 === 0 ? <circle key={`s${i}`} cx={p[0]} cy={p[1] + width * 0.4 * (1 - i / n)} r={width * 0.28 * (1 - i / n)} fill="#E86AA6" /> : null,
      )}
    </g>
  );
};
