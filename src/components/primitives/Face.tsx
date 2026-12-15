/**
 * Rosto simples para objetos-personagem (planetas, estrelas, células):
 * dois olhos com brilho, sobrancelhas opcionais (cápsulas) e boca.
 * Piscam, olham ao redor e abrem a boca (comer, gritar, falar).
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, capsulePath } from "../../engine";

export type Mood = "happy" | "neutral" | "worried" | "angry";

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
  /** 0 = boca fechada (expressão), 1 = boca bem aberta. */
  mouthOpen?: number;
  /** Desenhar sobrancelhas (padrão: só em angry/worried). */
  brows?: boolean;
}> = ({
  cx,
  cy,
  size,
  mood = "happy",
  eyeColor = "#FFFFFF",
  pupilColor = "#1B1240",
  lookX = 0,
  lookY = 0,
  blinkOffset = 0,
  mouthOpen = 0,
  brows,
}) => {
  const frame = useCurrentFrame();
  const eyeR = size * 0.16;
  const gap = size * 0.34;
  const ey = cy - size * 0.05;
  const open = blink(frame, 97, blinkOffset);
  const px = lookX * eyeR * 0.35;
  const py = lookY * eyeR * 0.35;
  const showBrows = brows ?? (mood === "angry" || mood === "worried");

  const mouthW = size * 0.22;
  const my = cy + size * 0.26;
  const curve = mood === "happy" ? size * 0.12 : mood === "worried" ? -size * 0.08 : mood === "angry" ? -size * 0.05 : size * 0.02;
  const t = size * 0.045;
  const mouthClosed = `M ${cx - mouthW} ${my} Q ${cx} ${my + curve * 2} ${cx + mouthW} ${my} Q ${cx} ${my + curve * 2 + (curve >= 0 ? t * 2 : -t * 2)} ${cx - mouthW} ${my} Z`;

  return (
    <g>
      {[-1, 1].map((side) => {
        const ex = cx + side * gap;
        // Sobrancelha: angry → desce para o centro; worried → sobe para o centro.
        const tilt = mood === "angry" ? 1 : -1;
        const bx1 = ex - side * eyeR * 1.1;
        const bx2 = ex + side * eyeR * 0.9;
        const by = ey - eyeR * 1.45;
        return (
          <g key={side}>
            <g transform={`translate(0 ${ey}) scale(1 ${open}) translate(0 ${-ey})`}>
              <ellipse cx={ex} cy={ey} rx={eyeR} ry={eyeR * 1.1} fill={eyeColor} />
              <circle cx={ex + px} cy={ey + py} r={eyeR * 0.62} fill={pupilColor} />
              <circle cx={ex + px - eyeR * 0.22} cy={ey + py - eyeR * 0.25} r={eyeR * 0.2} fill={eyeColor} />
            </g>
            {showBrows && (
              <path
                /* bx1 = ponta interna (perto do nariz), bx2 = ponta externa. */
                d={capsulePath(bx1, by + tilt * eyeR * 0.35, bx2, by - tilt * eyeR * 0.35, eyeR * 0.22)}
                fill={pupilColor}
              />
            )}
          </g>
        );
      })}
      {mouthOpen > 0.05 ? (
        <g>
          <ellipse cx={cx} cy={my + size * 0.04} rx={mouthW * (0.8 + mouthOpen * 0.35)} ry={size * 0.06 + mouthOpen * size * 0.16} fill={pupilColor} />
          <ellipse cx={cx} cy={my + size * 0.04 + mouthOpen * size * 0.09} rx={mouthW * 0.55} ry={mouthOpen * size * 0.06} fill="#E2557A" />
        </g>
      ) : (
        <path d={mouthClosed} fill={pupilColor} />
      )}
    </g>
  );
};
