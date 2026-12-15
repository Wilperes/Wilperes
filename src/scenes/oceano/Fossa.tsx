/**
 * OCEANO — parte 2 (10s · 300 quadros): CENÁRIO C fossa (0–6s) e CENÁRIO D diagrama de comparação (6–10s).
 *
 * Escala deste mundo: 0,5 px por metro. Superfície em y = 0, fundo da fossa em y = 5500 (11.000 m).
 *   Faixas de água: 0–100 (200 m) · 100–500 (1.000 m) · 500–2000 (4.000 m) · 2000+
 *   Leito oceânico: y 2000 (4.000 m) fora da fossa
 *   Fossa (V): paredes (−300,2000)→(300,5500) e (1380,2000)→(780,5500); chão x 300–780
 *   Peixe (herói): desce de (540, 4950) até (540, 5450) ≈ 10.900 m
 *   Pepino-do-mar: (380, 5470)
 *   Régua: x = −750, marcas a cada 1.000 m (500 px)
 *   Everest (fantasma): base y 5500 (−260 → 1340), pico (540, 1076) = 8.849 m acima do fundo
 *
 * NOVIDADE A CADA ~2s:
 *   0s íris abre na fossa           2s pepino-do-mar + etiqueta "Fossa das Marianas"
 *   4s pressão: medidor + peixe achatado
 *   6s RECUO (troca de cenário: diagrama) + régua em cascata
 *   8s Everest sobe de dentro da fossa      9s "ainda sobram 2 km de água!"
 *   9,5s íris fecha
 *
 * Paralaxe: estrelas 0.15 · neve marinha 0.6 · mundo 1 · rochas 1.5 (saem da tela no recuo)
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import {
  cameraAt,
  CameraKey,
  capsulePath,
  enter,
  float,
  irisClose,
  irisOpen,
  PALETTE,
  pop,
  roundedPolygonPath,
  stagger,
  withDrift,
  worldToScreen,
} from "../../engine";
import { Blob, Caption, Face, Iris, Layer, Meter, Shaded, Stage, StarField, Tag } from "../../components";
import { Fish } from "../../components/characters/Sea";
import { DepthHUD } from "../../components/fx/DepthHUD";
import { FONT_FAMILY } from "../../fonts";

export const FOSSA_DURATION = 300;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FLOOR = 5500;

const CAMERA: CameraKey[] = [
  { frame: 0, x: 540, y: 4980, zoom: 1 },
  { frame: 70, y: 5250, ease: "smooth" },
  { frame: 120, y: 5300, zoom: 1.1 },
  { frame: 176, y: 5300, zoom: 1.12 },
  { frame: 236, y: 2850, zoom: 0.3, ease: "smooth" },
  { frame: 300, y: 2800, zoom: 0.29 },
];

const WATER = [
  { y: 0, color: "#2366E0" },
  { y: 100, color: "#1A4FB8" },
  { y: 500, color: "#0C255E" },
  { y: 2000, color: "#070F2C" },
];

const LEFT_ROCK: [number, number][] = [[-3200, 2000], [-300, 2000], [300, FLOOR], [300, 8000], [-3200, 8000]];
const RIGHT_ROCK: [number, number][] = [[1380, 2000], [4200, 2000], [4200, 8000], [780, 8000], [780, FLOOR]];
const EVEREST: [number, number][] = [[-260, FLOOR], [200, 2600], [420, 1500], [540, 1076], [700, 1700], [980, 2900], [1340, FLOOR]];
const SNOW: [number, number][] = [[430, 1470], [540, 1076], [690, 1650], [600, 1560], [520, 1640]];

const FOREGROUND = [
  { x: -60, y: 8900, r: 200, seed: 3 },
  { x: 1150, y: 9100, r: 240, seed: 5 },
  { x: 1120, y: 8300, r: 150, seed: 8 },
];

export const Fossa: React.FC = () => {
  const frame = useCurrentFrame();

  const fishY = interpolate(frame, [0, 70], [4950, 5450], { ...clamp, easing: Easing.out(Easing.cubic) }) + float(frame, 6, 15);
  const fishX = 540 + float(frame, 10, 23, 1);
  const pressure = interpolate(frame, [118, 165], [0.05, 1], clamp);
  const squish = interpolate(frame, [125, 150, 168, 182], [0, 1, 1, 0], clamp);

  const everestRise = pop(frame, 236, "heavy");
  const flyOut = interpolate(frame, [176, 230], [1, 5], { ...clamp, easing: Easing.in(Easing.quad) });

  const cam = withDrift(cameraAt(CAMERA, frame), frame);
  const fishScreen = worldToScreen(cam, fishX, fishY);
  const hole = frame < 30 ? irisOpen(frame, 0, 16) : irisClose(frame, 280, 18);

  return (
    <Stage background={PALETTE.bg.deep} camera={CAMERA}>
      <Layer depth={0.15}>
        <StarField count={260} seed={33} area={{ x: -2000, y: -2400, w: 5000, h: 3000 }} minSize={2} maxSize={5} />
      </Layer>

      {/* Água + rochas */}
      <Layer depth={1}>
        {WATER.map((w, i) => (
          <rect key={i} x={-4000} y={w.y} width={9000} height={9000} fill={w.color} />
        ))}
        <rect x={-4000} y={0} width={9000} height={14} fill="#6FB0FF" />
      </Layer>

      <Layer depth={0.6}>
        <StarField count={140} seed={51} area={{ x: -400, y: 2800, w: 1900, h: 3200 }} minSize={2} maxSize={5} sparkleRatio={0} colors={["#CFE3FF", "#FFFFFF"]} drift={14} />
      </Layer>

      <Layer depth={1}>
        <Shaded shape={(fill) => <path d={roundedPolygonPath(LEFT_ROCK, 40)} fill={fill} />} color="#2E2458" mode="split" center={{ x: 0, y: 3800 }} splitShift={-200} />
        <Shaded shape={(fill) => <path d={roundedPolygonPath(RIGHT_ROCK, 40)} fill={fill} />} color="#2E2458" mode="split" center={{ x: 1100, y: 3800 }} splitShift={200} />
        <rect x={250} y={FLOOR} width={580} height={2500} fill="#221A40" />
        <rect x={280} y={FLOOR - 6} width={520} height={20} rx={10} fill="#3A2E66" />
        <rect x={-4000} y={1994} width={3700} height={20} fill="#3A2E66" />
        <rect x={1380} y={1994} width={3700} height={20} fill="#3A2E66" />

        {/* Everest fantasma subindo de dentro da fossa */}
        {everestRise > 0.001 && (
          <g transform={`translate(0 ${(1 - everestRise) * 4600})`} opacity={0.85}>
            <path d={roundedPolygonPath(EVEREST, 60)} fill={PALETTE.lavender} />
            <path d={roundedPolygonPath(EVEREST.slice(3, 7).concat([[540, FLOOR]]), 60)} fill="#8678E6" />
            <path d={roundedPolygonPath(SNOW, 30)} fill={PALETTE.white} />
          </g>
        )}

        {/* Pepino-do-mar */}
        {(() => {
          const e = enter(frame, { delay: 60, preset: "pop" });
          if (e.scale < 0.001) return null;
          const x = 380;
          const y = 5468 + float(frame, 3, 12);
          return (
            <g transform={`translate(${x} ${y}) scale(${e.scale}) translate(${-x} ${-y})`}>
              <Shaded shape={(fill) => <path d={capsulePath(x - 60, y, x + 60, y - 8, 26)} fill={fill} />} color="#FF7AB8" shadow={12} highlight={3} />
              <Face cx={x + 40} cy={y - 10} size={30} mood="happy" />
            </g>
          );
        })()}

        {/* Herói */}
        <Fish cx={fishX} cy={fishY} size={70} mood={frame > 115 && frame < 190 ? "worried" : "happy"} sx={1 + squish * 0.3} sy={1 - squish * 0.28} seed={3} />

        <Tag x={540} y={5640} text="Fossa das Marianas" start={62} end={170} color={PALETTE.magenta} />

        {/* Régua de profundidade */}
        <path d={capsulePath(-750, 0, -750, FLOOR, 10)} fill={PALETTE.lavender} opacity={pop(frame, 186, "settle")} />
        {Array.from({ length: 12 }, (_, i) => {
          const y = i * 500;
          const p = pop(frame, stagger(i, 3, 188), "snappy");
          if (p < 0.001) return null;
          return (
            <g key={i} transform={`translate(-750 ${y}) scale(${p}) translate(750 ${-y})`}>
              <path d={capsulePath(-790, y, -690, y, 9)} fill={PALETTE.lavender} />
              <text x={-660} y={y + 36} fontFamily={FONT_FAMILY} fontWeight={900} fontSize={104} fill={PALETTE.white}>
                {i === 0 ? "0 m" : `${i}.000 m`}
              </text>
            </g>
          );
        })}
      </Layer>

      <Layer depth={1.5}>
        {FOREGROUND.map((f, i) => {
          const x = 540 + (f.x - 540) * flyOut;
          const y = 8700 + (f.y - 8700) * flyOut;
          return <Blob key={i} cx={x + float(frame, 8, 20, i)} cy={y} r={f.r} color="#120A30" seed={f.seed} lumpiness={0.25} />;
        })}
      </Layer>

      {/* TELA */}
      <g opacity={interpolate(frame, [168, 180], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <DepthHUD value={fishY * 2} start={0} />
      </g>
      <Tag x={600} y={220} text="Everest · 8.849 m" start={250} color={PALETTE.purple} fontSize={46} />
      <Tag x={600} y={320} text="Ainda sobram 2 km de água!" start={260} color={PALETTE.cyan} textColor="#062A4A" fontSize={40} />
      <Tag x={880} y={830} text="Pressão" start={120} end={182} color={PALETTE.blue} fontSize={36} />
      {frame < 190 && <Meter x={900} y={1290} length={380} value={pressure} start={122} />}
      <Caption
        phrases={[
          { text: "Lá no fundo: a *Fossa das Marianas.*", start: 10, end: 108 },
          { text: "A pressão é *1.000 vezes* maior!", start: 118, end: 176 },
          { text: "Vista de longe…", start: 186, end: 232 },
          { text: "…o *Everest* caberia inteiro aqui!", start: 240, end: 286 },
        ]}
      />
      <Iris cx={fishScreen.x} cy={fishScreen.y} hole={hole} />
    </Stage>
  );
};
