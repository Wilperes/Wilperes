/**
 * Etiqueta de informação (ex.: "Blanet", "17 Light-Hours", "1 Year").
 * Retângulo sólido de cor saturada + texto branco em negrito,
 * revelado por máscara (wipe) da esquerda para a direita com leve subida.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { pop, PALETTE, wipe } from "../../engine";
import { useSvgId } from "../primitives/Shaded";
import { FONT_FAMILY } from "../../fonts";

export const Tag: React.FC<{
  x: number;
  y: number;
  text: string;
  start: number;
  color?: string;
  textColor?: string;
  fontSize?: number;
  /** Ancoragem horizontal do texto. */
  anchor?: "start" | "middle";
  sub?: string;
  /** Quadro em que a etiqueta sai (wipe para a direita). */
  end?: number;
}> = ({ x, y, text, start, color = PALETTE.magenta, textColor = "#FFFFFF", fontSize = 44, anchor = "middle", sub, end }) => {
  const frame = useCurrentFrame();
  const clipId = useSvgId("tag");
  const padX = fontSize * 0.45;
  const padY = fontSize * 0.22;
  // Largura aproximada da fonte arredondada em negrito.
  const w = text.length * fontSize * 0.6 + padX * 2;
  const h = fontSize + padY * 2;
  const left = anchor === "middle" ? x - w / 2 : x;
  const p = wipe(frame, start, 8);
  const q = end !== undefined ? wipe(frame, end, 7) : 0;
  if (frame < start || q >= 1) return null;
  const lift = (1 - pop(frame, start, "snappy")) * 14;

  return (
    <g transform={`translate(0 ${lift})`}>
      <defs>
        <clipPath id={clipId}>
          <rect x={left + w * q} y={y - h / 2} width={Math.max(0, w * (p - q))} height={h + (sub ? fontSize * 1.1 : 0)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={left} y={y - h / 2} width={w} height={h} rx={6} fill={color} />
        <text
          x={left + w / 2}
          y={y + fontSize * 0.35}
          textAnchor="middle"
          fontFamily={FONT_FAMILY}
          fontWeight={800}
          fontSize={fontSize}
          fill={textColor}
        >
          {text}
        </text>
        {sub && (
          <text
            x={left + w / 2}
            y={y + h / 2 + fontSize * 0.8}
            textAnchor="middle"
            fontFamily={FONT_FAMILY}
            fontWeight={700}
            fontSize={fontSize * 0.62}
            fill={PALETTE.white}
          >
            {sub}
          </text>
        )}
      </g>
    </g>
  );
};
