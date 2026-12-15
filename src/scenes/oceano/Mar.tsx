/**
 * OCEANO — parte 1 (20s · 600 quadros): CENÁRIO A superfície (0–10s) e CENÁRIO B zona escura (10–20s).
 *
 * Coordenadas (mundo, px). Superfície da água em y = 1000 (céu acima, mar abaixo).
 *   Faixas de água: 1000–1500 · 1500–2100 · 2100–2800 · 2800–3400 · 3400+ (cada vez mais escuras)
 *   Lua (camada 0.15)         (820, 420) r 90
 *   Peixe (herói)             nada em (540, 1070); salta em arco até y 770; desce com a câmera
 *   Cardume                   y 1560–1760, cruza da direita para a esquerda
 *   Baleia (camada 0.6)       y 1700 (coord. da camada), x −700 → 1800
 *   Águas-vivas               (230,3520) r70 · (850,3600) r55 · (170,3880) r60
 *   Isca / peixe-abissal      isca (760, 3690) · corpo (930, 3800) S=240
 *   Tentáculo (camada 1.6)    entra pela direita em y 6860 (coord. da camada)
 *
 * NOVIDADE A CADA ~2s:
 *   0,1s título + lua + ondas         2s peixe salta (splash)       4s mergulho, raios de luz, medidor
 *   6s cardume                        8s baleia no plano médio
 *   10s ESCURIDÃO (troca de cenário)  12s águas-vivas acendem        14s luz misteriosa (isca)
 *   15s UAU peixe-abissal + flash     16,6s fuga (whip para baixo)   17,5s tentáculo gigante
 *   19s íris fecha no peixe
 *
 * Paralaxe: estrelas/lua 0.15 · baleia/raios 0.6–0.8 · ação 1 · bolhas/tentáculo 1.6
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import {
  cameraAt,
  CameraKey,
  enter,
  float,
  float2D,
  impactShake,
  irisClose,
  PALETTE,
  pop,
  progress,
  seeded,
  stagger,
  VIDEO,
  wavyBandPath,
  withDrift,
  worldToScreen,
} from "../../engine";
import { Blob, Burst, Caption, Iris, Layer, Planet, Stage, StarField, Tag, Title } from "../../components";
import { Anglerfish, Fish, Jellyfish, Lure, Tentacle, Whale } from "../../components/characters/Sea";
import { DepthHUD } from "../../components/fx/DepthHUD";

export const MAR_DURATION = 600;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SURF = 1000;
const ANGLER = 450;

const CAMERA: CameraKey[] = [
  { frame: 0, x: 540, y: 860, zoom: 1 },
  { frame: 110, y: 880, zoom: 1.03 },
  { frame: 130, y: 1560, ease: "whip" },
  { frame: 230, y: 1680, zoom: 1.06 },
  { frame: 262, y: 2350, ease: "smooth" },
  { frame: 300, y: 2400 },
  { frame: 318, y: 3700, ease: "whip" },
  { frame: 440, y: 3720, zoom: 1.08 },
  { frame: 454, zoom: 1.28, ease: "whip" },
  { frame: 480, y: 3740, zoom: 1.28 },
  { frame: 498, y: 4600, zoom: 1.05, ease: "whip" },
  { frame: 600, y: 4700, zoom: 1.1 },
];

/** Caminho do peixe (fora do salto). Reaproveita a interpolação de câmera. */
const FISH: CameraKey[] = [
  { frame: 0, x: 540, y: 1070 },
  { frame: 92, x: 660, y: 1070 },
  { frame: 132, x: 540, y: 1620, ease: "smooth" },
  { frame: 230, y: 1700 },
  { frame: 262, y: 2420, ease: "smooth" },
  { frame: 300, y: 2440 },
  { frame: 318, y: 3780, ease: "whip" },
  { frame: 340, x: 420, ease: "smooth" },
  { frame: 452, x: 420, y: 3780 },
  { frame: 498, x: 300, y: 4680, ease: "whip" },
  { frame: 600, x: 330, y: 4760 },
];

const BANDS = [
  { y: 1500, color: "#1A4FB8" },
  { y: 2100, color: "#123A8C" },
  { y: 2800, color: "#0C255E" },
  { y: 3400, color: "#070F2C" },
];

const RAYS = [-200, 120, 420, 720, 1020].map((x, i) => ({ x, w: 90 + (i % 3) * 40 }));

const SCHOOL = Array.from({ length: 9 }, (_, i) => ({ y: 1560 + ((i * 47) % 200), dx: (i % 3) * 70, size: 22 + (i % 3) * 5 }));

const JELLIES = [
  { x: 230, y: 3520, r: 70, color: PALETTE.cyan },
  { x: 850, y: 3600, r: 55, color: PALETTE.pink },
  { x: 170, y: 3880, r: 60, color: "#B07CFF" },
];

const FOREGROUND = (() => {
  const rnd = seeded(29);
  return Array.from({ length: 14 }, (_, i) => ({ x: i % 2 ? 1120 + rnd() * 40 : -40 - rnd() * 40, y: 1500 + i * 450, r: 90 + rnd() * 80, seed: i + 2 }));
})();

/** Profundidade "narrativa" (m) a partir do y do peixe. */
const depthAt = (y: number) => interpolate(y, [1000, 1620, 2420, 3780, 4760], [0, 50, 200, 1000, 4000], clamp);

export const Mar: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- Peixe ----
  const path = cameraAt(FISH, frame);
  const jumpT = interpolate(frame, [60, 92], [0, 1], clamp);
  const jumping = frame >= 60 && frame < 92;
  const fx = jumping ? 540 + 120 * jumpT : path.x;
  const fy = (jumping ? 1070 - 1200 * jumpT * (1 - jumpT) : path.y) + float(frame, 8, 15);
  const scared = frame >= ANGLER && frame < 540;
  const fishMood = frame >= 300 && frame < 418 ? "worried" : scared ? "worried" : "happy";
  const fishFlip = frame >= ANGLER + 4 && frame < 560;
  const scream = frame >= ANGLER + 2 && frame < 500 ? 1 : 0;

  // ---- Peixe-abissal ----
  const anglerIn = pop(frame, ANGLER, "heavy");
  const bite = interpolate(frame, [ANGLER, ANGLER + 14, 494, 502], [0.3, 1, 1, 0.15], clamp);
  const lureIn = pop(frame, 418, "snappy");
  const lureX = 760 + Math.sin(frame / 11) * 18;
  const lureY = 3690 + Math.sin(frame / 8) * 14;

  // ---- Tentáculo (camada 1.6) ----
  const tIn = interpolate(frame, [515, 548], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) - interpolate(frame, [562, 592], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });

  const cam = withDrift(cameraAt(CAMERA, frame), frame);
  const fishScreen = worldToScreen(cam, fx, fy);
  const flashO = interpolate(frame, [ANGLER, ANGLER + 1, ANGLER + 8], [0, 0.55, 0], clamp);
  const raysO = 1 - progress(frame, 240, 70);

  return (
    <Stage background={PALETTE.bg.deep} camera={CAMERA} shake={impactShake(frame, ANGLER, 20, 14)}>
      {/* CÉU */}
      <Layer depth={0.15}>
        <StarField count={300} seed={12} area={{ x: -800, y: -1600, w: 2700, h: 2500 }} minSize={1.2} maxSize={2.8} />
        <Planet cx={820} cy={420 + float(frame, 5, 30)} r={90} color={PALETTE.white} craters={3} seed={7} emissive glowColor={PALETTE.lavender} />
      </Layer>

      {/* MAR: faixas de profundidade (mundo) */}
      <Layer depth={1}>
        <path d={wavyBandPath(-600, 1700, SURF, 9000, 14, 260, frame / 12)} fill="#2366E0" />
        <path d={wavyBandPath(-600, 1700, SURF, SURF + 22, 14, 260, frame / 12)} fill="#6FB0FF" />
        {BANDS.map((b, i) => (
          <path key={i} d={wavyBandPath(-600, 1700, b.y, 9000, 22, 520, i + frame / 60)} fill={b.color} />
        ))}
      </Layer>

      {/* PLANO MÉDIO: raios de luz e baleia */}
      <Layer depth={0.8}>
        {raysO > 0 &&
          RAYS.map((r, i) => {
            const sway = Math.sin(frame / 40 + i) * 40;
            return (
              <path
                key={i}
                d={`M ${r.x} ${SURF + 40} L ${r.x + r.w} ${SURF + 40} L ${r.x + r.w * 2.2 + sway} ${SURF + 1300} L ${r.x + r.w * 0.4 + sway} ${SURF + 1300} Z`}
                fill="#8FC2FF"
                opacity={0.12 * raysO}
              />
            );
          })}
        <StarField count={170} seed={41} area={{ x: -300, y: 1300, w: 1700, h: 4200 }} minSize={2} maxSize={5} sparkleRatio={0} colors={["#CFE3FF", "#FFFFFF"]} drift={14} />
      </Layer>
      <Layer depth={0.6}>
        {frame > 200 && frame < 440 && <Whale x={interpolate(frame, [200, 440], [-700, 1800])} y={1700 + float(frame, 14, 40)} L={900} color="#1D56B8" />}
      </Layer>

      {/* AÇÃO */}
      <Layer depth={1}>
        {/* Bolhas do peixe */}
        {Array.from({ length: 10 }, (_, i) => {
          const t0 = i * 60 + 100;
          const age = (frame - t0) % 600;
          if (frame < t0 || age > 70) return null;
          return <circle key={i} cx={fx + 60 + Math.sin(age / 6) * 10} cy={fy - 40 - age * 4} r={6 + (i % 3) * 3} fill="#CFE3FF" opacity={0.7} />;
        })}

        {/* Cardume */}
        {SCHOOL.map((s, i) => {
          const t0 = stagger(i, 4, 176);
          const x = interpolate(frame, [t0, t0 + 150], [1350 + s.dx, -350 + s.dx], clamp);
          if (frame < t0 || frame > t0 + 150) return null;
          return <Fish key={i} cx={x} cy={s.y + float(frame, 10, 9, i)} size={s.size} color={PALETTE.yellow} finColor={PALETTE.cyan} flip simple seed={i} />;
        })}

        {/* Águas-vivas */}
        {JELLIES.map((j, i) => {
          const e = enter(frame, { delay: stagger(i, 6, 360), preset: "pop" });
          if (e.scale < 0.001) return null;
          const f = float2D(frame, 16, 18, i * 2);
          const x = j.x + f.x;
          const y = j.y + f.y;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${e.scale}) translate(${-x} ${-y})`}>
              <Jellyfish cx={x} cy={y} r={j.r} color={j.color} seed={i} />
            </g>
          );
        })}

        {/* Isca + peixe-abissal */}
        {lureIn > 0.001 && frame < 520 && (
          <g transform={`translate(${lureX} ${lureY}) scale(${lureIn}) translate(${-lureX} ${-lureY})`}>
            <Lure fromX={880} fromY={3600} x={lureX} y={lureY} r={16} showStalk={frame >= ANGLER} />
          </g>
        )}
        {anglerIn > 0.001 && frame < 520 && (
          <g transform={`translate(930 3800) scale(${anglerIn}) translate(-930 -3800)`}>
            <Anglerfish cx={930} cy={3800 + float(frame, 8, 13)} S={240} mouthOpen={bite} />
          </g>
        )}
        <Burst cx={700} cy={3800} radius={260} at={ANGLER} color={PALETTE.yellow} count={12} thickness={14} />

        {/* Splash do salto */}
        <Burst cx={540} cy={SURF} radius={110} at={60} color="#CFE3FF" count={8} thickness={12} rotation={-90} />
        <Burst cx={660} cy={SURF} radius={110} at={92} color="#CFE3FF" count={8} thickness={12} rotation={-90} />

        {/* Herói */}
        <Fish cx={fx} cy={fy} size={70} flip={fishFlip} mood={fishMood} mouthOpen={scream} seed={3} />

        <Tag x={540} y={1840} text="Zona iluminada" start={138} end={230} color={PALETTE.cyan} textColor="#062A4A" />
        <Tag x={540} y={4030} text="Zona da meia-noite" start={330} end={410} color={PALETTE.purple} />
      </Layer>

      {/* PRIMEIRO PLANO */}
      <Layer depth={1.6}>
        {FOREGROUND.map((f, i) => (
          <Blob key={i} cx={f.x + float(frame, 10, 22, i)} cy={f.y + float(frame, 12, 19, i)} r={f.r} color="#0A1C55" seed={f.seed} lumpiness={0.25} />
        ))}
        {tIn > 0 && <Tentacle x0={1600 - 900 * tIn} y0={6880} angle={Math.PI + 0.15} length={1300} width={70} color="#9A2F6A" phase={frame / 7} />}
      </Layer>

      {/* TELA */}
      <rect width={VIDEO.width} height={VIDEO.height} fill="#FFF6D8" opacity={flashO} />
      <DepthHUD value={depthAt(fy)} start={128} />
      <Title text="Quão fundo é o *oceano?*" start={4} end={92} />
      <Caption
        phrases={[
          { text: "Na superfície, o oceano parece calmo…", start: 12, end: 112 },
          { text: "…mas a luz só chega até uns *200 metros.*", start: 140, end: 250 },
          { text: "Depois disso, tudo vai escurecendo.", start: 258, end: 312 },
          { text: "Aqui é *noite eterna.*", start: 322, end: 410 },
          { text: "E uma luz no escuro pode ser…", start: 418, end: 466 },
          { text: "…uma *armadilha!*", start: 470, end: 560 },
        ]}
      />
      <Iris cx={fishScreen.x} cy={fishScreen.y} hole={irisClose(frame, 574, 22)} />
    </Stage>
  );
};
