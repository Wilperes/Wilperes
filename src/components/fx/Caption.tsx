/**
 * Texto animado palavra a palavra (legendas e títulos), fixo na tela.
 *
 * - Cada palavra sobe com mola, em cascata (stagger de 3 quadros).
 * - Palavras entre *asteriscos* ganham a cor de destaque.
 * - "Sombra" dura: cópia sólida escura deslocada a 45° (sem stroke, sem blur).
 * - Quebra de linha automática por número de caracteres.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { along45, PALETTE, pop, popOut, SAFE, VIDEO } from "../../engine";
import { FONT_FAMILY } from "../../fonts";

type Word = { text: string; accent: boolean; index: number };

/** Separa em palavras; trechos entre *asteriscos* (uma ou várias palavras) viram destaque. */
const parse = (text: string): Word[] => {
  let inAccent = false;
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w, index) => {
      const opens = w.startsWith("*");
      const closes = /\*[^\w]*$/.test(w) && (w.length > 1 || !opens);
      const accent = inAccent || opens;
      if (opens) inAccent = true;
      if (closes) inAccent = false;
      return { text: w.replace(/\*/g, ""), accent, index };
    });
};

const wrap = (words: Word[], maxChars: number): Word[][] => {
  const lines: Word[][] = [[]];
  let len = 0;
  for (const w of words) {
    const add = w.text.length + (len ? 1 : 0);
    if (len + add > maxChars && len > 0) {
      lines.push([]);
      len = 0;
    }
    lines[lines.length - 1].push(w);
    len += w.text.length + (len ? 1 : 0);
  }
  return lines;
};

export const PopText: React.FC<{
  text: string;
  start: number;
  end?: number;
  y: number;
  fontSize?: number;
  maxChars?: number;
  color?: string;
  accent?: string;
  weight?: number;
  step?: number;
}> = ({
  text,
  start,
  end,
  y,
  fontSize = 58,
  maxChars = 24,
  color = PALETTE.white,
  accent = PALETTE.yellow,
  weight = 800,
  step = 3,
}) => {
  const frame = useCurrentFrame();
  if (frame < start || (end !== undefined && frame > end + 12)) return null;

  const lines = wrap(parse(text), maxChars);
  const lineH = fontSize * 1.18;
  const top = y - ((lines.length - 1) * lineH) / 2;
  const out = end !== undefined ? popOut(frame, end, "settle") : 1;
  const sh = along45(fontSize * 0.07);

  // Cada palavra sobe sozinha via `dy` RELATIVO (y absoluto quebraria o
  // texto em blocos centralizados separadamente e as palavras se sobreporiam).
  const render = (shadow: boolean) =>
    lines.map((line, li) => {
      let prevLift = 0;
      return (
        <text
          key={li}
          x={VIDEO.width / 2 + (shadow ? sh.dx : 0)}
          y={top + li * lineH + fontSize * 0.35 + (shadow ? sh.dy : 0)}
          textAnchor="middle"
          fontFamily={FONT_FAMILY}
          fontWeight={weight}
          fontSize={fontSize}
        >
          {line.map((w, wi) => {
            const p = pop(frame, start + w.index * step, "snappy");
            const lift = (1 - p) * fontSize * 0.6 + (1 - out) * fontSize * 0.5;
            const dy = lift - prevLift;
            prevLift = lift;
            return (
              <tspan
                key={wi}
                dy={dy}
                fill={shadow ? PALETTE.bg.void : w.accent ? accent : color}
                fillOpacity={Math.min(1, p * 2) * out * (shadow ? 0.85 : 1)}
              >
                {(wi ? " " : "") + w.text}
              </tspan>
            );
          })}
        </text>
      );
    });

  return (
    <g>
      {render(true)}
      {render(false)}
    </g>
  );
};

/** Legenda de narração na zona segura inferior. */
export const Caption: React.FC<{ phrases: { text: string; start: number; end: number }[] }> = ({ phrases }) => (
  <g>
    {phrases.map((p, i) => (
      <PopText key={i} text={p.text} start={p.start} end={p.end} y={SAFE.captionY} />
    ))}
  </g>
);

/** Título de abertura no topo. */
export const Title: React.FC<{ text: string; start: number; end: number; y?: number }> = ({ text, start, end, y = 260 }) => (
  <PopText text={text} start={start} end={end} y={y} fontSize={76} maxChars={16} weight={900} accent={PALETTE.solar} step={4} />
);
