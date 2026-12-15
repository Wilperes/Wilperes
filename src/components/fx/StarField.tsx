/**
 * Campo de estrelas determinístico: pontos + brilhos de 4 pontas (como nas referências),
 * cintilando e flutuando. Coloque um por camada de paralaxe, com densidades diferentes.
 */
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { PALETTE, seeded, sparklePath, twinkle } from "../../engine";

export const StarField: React.FC<{
  count?: number;
  seed?: number;
  /** Área do mundo coberta (maior que a tela, para panorâmicas). */
  area?: { x: number; y: number; w: number; h: number };
  minSize?: number;
  maxSize?: number;
  /** Fração das estrelas desenhadas como brilho de 4 pontas. */
  sparkleRatio?: number;
  colors?: string[];
  drift?: number;
}> = ({
  count = 160,
  seed = 7,
  area = { x: -1080, y: -1920, w: 3240, h: 5760 },
  minSize = 1.5,
  maxSize = 4,
  sparkleRatio = 0.08,
  colors = [PALETTE.lavender, "#5B5BFF", PALETTE.white],
  drift = 3,
}) => {
  const frame = useCurrentFrame();
  const stars = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, (_, i) => ({
      x: area.x + rnd() * area.w,
      y: area.y + rnd() * area.h,
      s: minSize + Math.pow(rnd(), 2.2) * (maxSize - minSize),
      sparkle: rnd() < sparkleRatio,
      color: colors[Math.floor(rnd() * colors.length)],
      phase: rnd() * Math.PI * 2,
      id: i,
    }));
  }, [count, seed, area.x, area.y, area.w, area.h, minSize, maxSize, sparkleRatio, colors]);

  return (
    <g>
      {stars.map((st) => {
        const o = twinkle(frame, st.id + seed, 0.35, 18 + (st.id % 7) * 3);
        const dy = Math.sin(frame / 40 + st.phase) * drift;
        return st.sparkle ? (
          <path key={st.id} d={sparklePath(st.x, st.y + dy, st.s * 3.2)} fill={st.color} opacity={o} />
        ) : (
          <circle key={st.id} cx={st.x} cy={st.y + dy} r={st.s} fill={st.color} opacity={o * 0.85} />
        );
      })}
    </g>
  );
};
