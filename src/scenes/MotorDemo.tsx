/**
 * Cena de teste do motor (6s): demonstra todas as regras juntas.
 *
 * Planejamento de coordenadas (mundo, px):
 *   Grupo A — centro (540, 860)
 *     Planeta principal  r=200  (540, 860)
 *     Luas               (250, 560) r=55 · (850, 600) r=42 · (820, 1180) r=60
 *     Etiqueta           (540, 1150)
 *   Grupo B — centro (1640, 860)  → +1100px à direita
 *     Planeta com anel   r=170  (1640, 860), anel rx=330 ry=80
 *     Etiqueta           (1640, 1130)
 *
 * Câmera:
 *   f0–80    enquadra A com deriva lenta
 *   f80–96   whip pan para B (16 quadros ≈ 0,53s)
 *   f110–175 push-in suave em B (zoom 1 → 1,3)
 *
 * Paralaxe: estrelas longe 0.15 · estrelas/nebulosa 0.45 · assunto 1 · asteroides 1.7
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { enter, float, float2D, PALETTE, pop, sec, stagger, sway } from "../engine";
import { Blob, Burst, Face, Layer, Planet, Ring, Stage, StarField, Tag } from "../components";

export const MOTOR_DEMO_DURATION = sec(6);

const MOONS = [
  { x: 250, y: 560, r: 55, color: PALETTE.cyan },
  { x: 850, y: 600, r: 42, color: PALETTE.magenta },
  { x: 820, y: 1180, r: 60, color: PALETTE.purple },
];

const ASTEROIDS = [
  { x: 60, y: 1500, r: 120, seed: 3 },
  { x: 1180, y: 300, r: 90, seed: 8 },
  { x: 1900, y: 1560, r: 150, seed: 11 },
  { x: 2500, y: 420, r: 110, seed: 5 },
];

const NEBULA = [
  { x: 200, y: 300, r: 420, seed: 21 },
  { x: 1500, y: 1500, r: 520, seed: 34 },
  { x: 2400, y: 500, r: 380, seed: 55 },
];

export const MotorDemo: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- Grupo A ----
  const main = enter(frame, { delay: 4, preset: "heavy", fromY: 120 });
  const mainFloat = float(frame, 10, 15);
  const swapAt = 60; // lua ciano vira estrela (troca seca + burst)

  // ---- Grupo B ----
  const ringed = enter(frame, { delay: 86, preset: "pop", fromY: 90 });
  const ringFloat = float(frame, 9, 15, 1.7);

  return (
    <Stage
      background={PALETTE.bg.void}
      camera={[
        { frame: 0, x: 540, y: 880, zoom: 1 },
        { frame: 80, x: 560, y: 860, zoom: 1.04 },
        { frame: 96, x: 1640, y: 860, zoom: 1.04, ease: "whip" },
        { frame: 110, x: 1640, y: 860, zoom: 1.04 },
        { frame: 175, x: 1640, y: 880, zoom: 1.3, ease: "smooth" },
      ]}
    >
      {/* PLANO DISTANTE */}
      <Layer depth={0.15}>
        <StarField count={520} seed={3} minSize={1.2} maxSize={2.8} sparkleRatio={0.03} />
      </Layer>

      {/* PLANO MÉDIO */}
      <Layer depth={0.45}>
        {NEBULA.map((n, i) => (
          <Blob key={i} cx={n.x} cy={n.y + float(frame, 6, 30, i)} r={n.r} color={PALETTE.bg.indigo} seed={n.seed} lumpiness={0.12} shadow={n.r * 0.3} />
        ))}
        <StarField count={140} seed={9} minSize={2} maxSize={4.5} sparkleRatio={0.18} />
      </Layer>

      {/* ASSUNTO */}
      <Layer depth={1}>
        {/* Luas (cascata) */}
        {MOONS.map((m, i) => {
          const e = enter(frame, { delay: stagger(i, 5, 14), preset: "snappy" });
          const f = float2D(frame, 12, 15, i * 1.9);
          const isSwapped = i === 0 && frame >= swapAt;
          const swapPop = pop(frame, swapAt, "snappy");
          const s = isSwapped ? 0.6 + 0.4 * swapPop : e.scale;
          return (
            <g key={i} transform={`translate(${m.x + f.x} ${m.y + f.y}) scale(${s}) translate(${-m.x} ${-m.y})`}>
              {isSwapped ? (
                <Planet cx={m.x} cy={m.y} r={m.r * 0.9} color={PALETTE.yellow} craters={0} emissive glowColor={PALETTE.solar} />
              ) : (
                <Planet cx={m.x} cy={m.y} r={m.r} color={m.color} craters={2} seed={i + 4} />
              )}
            </g>
          );
        })}
        <Burst cx={MOONS[0].x + float2D(frame, 12, 15, 0).x} cy={MOONS[0].y + float2D(frame, 12, 15, 0).y} radius={MOONS[0].r * 1.6} at={swapAt} color={PALETTE.yellow} />

        {/* Planeta principal com rosto */}
        <g
          transform={`translate(540 ${860 + main.y + mainFloat}) rotate(${sway(frame, 2)}) scale(${main.scale}) translate(-540 -860)`}
        >
          <Planet cx={540} cy={860} r={200} color={PALETTE.solar} craters={6} seed={2}>
            <Face cx={540} cy={860} size={200} mood="happy" lookX={Math.sin(frame / 30)} />
          </Planet>
        </g>
        <Tag x={540} y={1160 + mainFloat * 0.3} text="Planeta" start={26} />

        {/* Grupo B: planeta com anel */}
        <g transform={`translate(1640 ${860 + ringed.y + ringFloat}) scale(${ringed.scale}) translate(-1640 -860)`}>
          <Ring cx={1640} cy={860} rx={330} ry={80} thickness={46} color={PALETTE.lavender} half="back" />
          <Planet cx={1640} cy={860} r={170} color={PALETTE.purple} craters={4} seed={9} />
          <Ring cx={1640} cy={860} rx={330} ry={80} thickness={46} color={PALETTE.lavender} half="front" />
        </g>
        <Tag x={1640} y={1140 + ringFloat * 0.3} text="Gigante" start={104} color={PALETTE.blue} sub="≈ 300 Terras" />
      </Layer>

      {/* PRIMEIRO PLANO */}
      <Layer depth={1.7}>
        {ASTEROIDS.map((a, i) => (
          <Blob
            key={i}
            cx={a.x + float(frame, 8, 21, i)}
            cy={a.y + float(frame, 10, 17, i * 2.3)}
            r={a.r}
            color={PALETTE.bg.violet}
            seed={a.seed}
            lumpiness={0.22}
          />
        ))}
      </Layer>
    </Stage>
  );
};
