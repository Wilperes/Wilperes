/**
 * Sombreamento 2.5D duro — o coração do estilo.
 *
 * Recebe uma função que desenha a forma com um `fill` e a repete em tons
 * sólidos, deslocados ao longo do eixo de 45° e recortados (clipPath) pela
 * própria forma. Sem stroke, sem gradiente, sem blur.
 *
 * mode "offset" (padrão): a sombra é a própria forma deslocada para baixo-direita
 *   → gera o crescente iluminado em cima-esquerda (planetas, cabeças, rochas).
 * mode "split": a forma é cortada ao meio na diagonal de 45°
 *   → metade iluminada / metade em sombra (caixas, prédios, cristais).
 */
import React, { useId } from "react";
import { along45, light as lighten, shade as darken } from "../../engine";

export type ShapeFn = (fill: string) => React.ReactElement;

export const useSvgId = (prefix: string) => `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

export const Shaded: React.FC<{
  shape: ShapeFn;
  color: string;
  /** Distância (px) do deslocamento da sombra a 45°. */
  shadow?: number;
  /** Quanto mais escura (0.2–0.3 pela regra). */
  shadowAmount?: number;
  /** Distância (px) do crescente de luz. 0 desliga. */
  highlight?: number;
  highlightAmount?: number;
  mode?: "offset" | "split";
  /** Centro do corte diagonal (mode="split"). */
  center?: { x: number; y: number };
  /** Desloca o corte diagonal a partir do centro (px, ao longo de 45°). */
  splitShift?: number;
  /** Elementos desenhados por cima, recortados pela forma (crateras, manchas). */
  children?: React.ReactNode;
}> = ({
  shape,
  color,
  shadow = 40,
  shadowAmount = 0.25,
  highlight = 0,
  highlightAmount = 0.18,
  mode = "offset",
  center = { x: 0, y: 0 },
  splitShift = 0,
  children,
}) => {
  const clipId = useSvgId("clip");
  const shadowColor = darken(color, shadowAmount);
  const lightColor = lighten(color, highlightAmount);
  const s = along45(shadow);
  const h = along45(highlight);
  const L = 4000;
  const sp = along45(splitShift);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>{shape("#000")}</clipPath>
      </defs>

      {/* Base (ou luz, quando há crescente de luz) */}
      {shape(highlight > 0 ? lightColor : color)}

      <g clipPath={`url(#${clipId})`}>
        {highlight > 0 && <g transform={`translate(${h.dx} ${h.dy})`}>{shape(color)}</g>}

        {mode === "offset" ? (
          <g transform={`translate(${s.dx} ${s.dy})`}>{shape(shadowColor)}</g>
        ) : (
          <rect
            x={center.x + sp.dx - L}
            y={center.y + sp.dy}
            width={L * 2}
            height={L}
            fill={shadowColor}
            transform={`rotate(-45 ${center.x + sp.dx} ${center.y + sp.dy})`}
          />
        )}

        {children}
      </g>
    </g>
  );
};
