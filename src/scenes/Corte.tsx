/**
 * VÍDEO TESTE 2 — "O que acontece quando você se corta?" (18s · 540 quadros)
 * Corte anatômico da pele; a câmera desce e sobe pelas camadas seguindo a ação.
 *
 * Planejamento de coordenadas (mundo, px; x vai de 0 a 1080):
 *   Céu (escuro)            y < 900
 *   Epiderme  #FABE95       900 → 1080   (superfície ondulada em y=900)
 *   Derme     #E93274       1080 → 2330
 *   Vaso sanguíneo          parede 2330–2390 · interior 2390–2730 · parede 2730–2790 · centro 2560
 *   Corte (cunha)           (480,900)–(600,900) → ponta (540,1070)
 *   Bactérias (5)           alvos (360,1290) (650,1250) (470,1450) (740,1430) (300,1520)
 *   Glóbulo branco          entra no vaso em (−150 → 540, 2600) · sobe até (540, 1620)
 *
 * Linha do tempo (quadros):
 *   0–85     título · farpa cai e perfura a pele (impacto f52)      câmera y 820
 *   80–95    farpa sai, fica o corte
 *   100–125  bactérias entram pelo corte em cascata                 câmera desce p/ y 1270
 *   160–195  alarme: sinal tracejado corre até o vaso               câmera segue até y 2560
 *   200–240  glóbulo branco chega rolando no vaso; etiqueta
 *   262–330  ele se espreme pela parede e sobe                      câmera sobe p/ y 1450
 *   335–405  devora as 5 bactérias (puxa, engole, burst)             push-in 1.3
 *   420–475  corte fecha; câmera recua mostrando tudo              zoom 0.78
 *   505–525  íris fecha no glóbulo
 *
 * Paralaxe: céu/estrelas 0.15 · partículas do tecido 0.7 · ação 1 · células de primeiro plano 1.6
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  cameraAt,
  CameraKey,
  enter,
  float,
  float2D,
  impactShake,
  irisClose,
  mix,
  PALETTE,
  pop,
  popOut,
  progress,
  roundedPolygonPath,
  sec,
  seeded,
  stagger,
  sway,
  VIDEO,
  wavyBandPath,
  withDrift,
  worldToScreen,
  capsulePath,
} from "../engine";
import { Bacterium, RedCell, WhiteCell } from "../components/characters/Cells";
import {
  Blob,
  Burst,
  Caption,
  DashedPath,
  Iris,
  Layer,
  Shaded,
  Stage,
  StarField,
  Tag,
  Title,
} from "../components";

export const CORTE_DURATION = sec(18);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SURF = 900;
const EPI_B = 1080;
const VES_T = 2330;
const VES_IN_T = 2390;
const VES_IN_B = 2730;
const VES_B = 2790;
const VC = 2560;
const IMPACT = 52;

const SKIN = "#FABE95";
const DERMIS = "#E93274";
const WALL = "#B0124F";
const PLASMA = "#4A0522";

const CAMERA: CameraKey[] = [
  { frame: 0, x: 540, y: 820, zoom: 1 },
  { frame: 92, y: 840, zoom: 1.04 },
  { frame: 118, y: 1270, zoom: 1.1, ease: "smooth" },
  { frame: 165, y: 1290, zoom: 1.12 },
  { frame: 198, y: 2560, zoom: 1.1, ease: "smooth" },
  { frame: 262, y: 2570, zoom: 1.14 },
  { frame: 322, y: 1460, zoom: 1.18, ease: "smooth" },
  { frame: 405, y: 1440, zoom: 1.3, ease: "smooth" },
  { frame: 470, y: 1260, zoom: 0.78, ease: "out" },
  { frame: 540, y: 1280, zoom: 0.74, ease: "smooth" },
];

const BACTERIA = [
  { x: 360, y: 1290, color: "#3DDC84", angle: 200 },
  { x: 650, y: 1250, color: "#8BE04E", angle: -20 },
  { x: 470, y: 1450, color: "#2FBF71", angle: 160 },
  { x: 740, y: 1430, color: "#6FD34A", angle: 10 },
  { x: 300, y: 1520, color: "#3DDC84", angle: 190 },
];

const DERMIS_CELLS = (() => {
  const rnd = seeded(77);
  return Array.from({ length: 90 }, () => ({ x: -100 + rnd() * 1280, y: EPI_B + 60 + rnd() * (VES_T - EPI_B - 80), r: 26 + rnd() * 46 }));
})();

const FAT_CELLS = (() => {
  const rnd = seeded(19);
  return Array.from({ length: 40 }, () => ({ x: -150 + rnd() * 1380, y: VES_B + 220 + rnd() * 1600, r: 50 + rnd() * 50 }));
})();

const SKIN_MARKS = (() => {
  const rnd = seeded(5);
  return Array.from({ length: 26 }, () => ({ x: -60 + rnd() * 1200, y: SURF + 40 + rnd() * 120, w: 30 + rnd() * 60 }));
})();

const RED_CELLS = (() => {
  const rnd = seeded(91);
  return Array.from({ length: 16 }, (_, i) => ({ x0: i * 100 + rnd() * 60, y: VC + (rnd() - 0.5) * 240, r: 34 + rnd() * 10, spin: rnd() * 6, speed: 5 + rnd() * 3 }));
})();

const FOREGROUND = (() => {
  const rnd = seeded(13);
  return Array.from({ length: 12 }, (_, i) => ({
    x: i % 2 === 0 ? -70 + rnd() * 40 : 1110 + rnd() * 40,
    y: 1500 + i * 420 + rnd() * 200,
    r: 120 + rnd() * 90,
    seed: i + 3,
  }));
})();

export const Corte: React.FC = () => {
  const frame = useCurrentFrame();

  // ---------- Farpa ----------
  const fall = interpolate(frame, [36, IMPACT], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const pullOut = interpolate(frame, [80, 96], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const tipY = -400 + (SURF + 170 + 400) * fall - 1700 * pullOut;
  const thornIn = frame >= 30 && frame < 100;
  const thornPts: [number, number][] = [
    [540 - 64, tipY - 560],
    [540 + 64, tipY - 560],
    [540, tipY],
  ];

  // ---------- Corte ----------
  const cutOpen = pop(frame, IMPACT, "pop") * popOut(frame, 425, "settle");
  const cutPts: [number, number][] = [
    [540 - 62, SURF - 6],
    [540 + 62, SURF - 6],
    [540, SURF + 170],
  ];

  // ---------- Glóbulo branco ----------
  const rollIn = interpolate(frame, [200, 240], [-160, 540], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rise = interpolate(frame, [262, 330], [VC + 40, 1640], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  // Espremendo pela parede: estica na vertical enquanto atravessa 2300–2420.
  const squeeze = interpolate(rise, [2240, 2330, 2420, 2500], [0, 1, 1, 0], clamp);
  const eaten = BACTERIA.map((_, i) => 340 + i * 13);
  const lastBite = eaten[eaten.length - 1] + 12;
  const nBitten = eaten.filter((t) => frame >= t + 12).length;
  const gulp = eaten.reduce((acc, t) => acc + (frame >= t + 12 ? 1 - pop(frame, t + 12, "pop") : 0), 0);
  const cellR = 110 + nBitten * 4;
  const cellX = rollIn + float(frame, 6, 19, 1);
  const cellY = (frame < 262 ? VC + 40 : rise) + float(frame, 8, 15, 0.3);
  const eating = frame >= 330 && frame < lastBite + 4;
  const mouth = eating ? 0.55 + 0.45 * Math.abs(Math.sin(frame / 4)) : 0;
  const cellSx = (1 - squeeze * 0.32) * (1 + gulp * 0.18);
  const cellSy = (1 + squeeze * 0.38) * (1 - gulp * 0.14);
  const cellRot = frame < 240 ? (rollIn + 160) * 0.25 : sway(frame, 4);

  // ---------- Câmera (para posicionar a íris) ----------
  const cam = withDrift(cameraAt(CAMERA, frame), frame);
  const cellScreen = worldToScreen(cam, cellX, cellY);

  return (
    <AbsoluteFill>
      <Stage background={PALETTE.bg.deep} camera={CAMERA} shake={impactShake(frame, IMPACT, 16, 12)}>
        {/* PLANO DISTANTE — céu noturno acima da pele */}
        <Layer depth={0.15}>
          <StarField count={260} seed={8} area={{ x: -600, y: -1200, w: 2300, h: 2400 }} minSize={1.2} maxSize={3} />
        </Layer>

        {/* AÇÃO — camadas da pele */}
        <Layer depth={1}>
          {/* Derme */}
          <path d={wavyBandPath(-400, 1480, EPI_B - 10, 6000, 12, 300, 1)} fill={DERMIS} />
          {/* Hipoderme (abaixo do vaso): tecido mais escuro com células de gordura */}
          <path d={wavyBandPath(-400, 1480, VES_B + 120, 6000, 16, 340, 2)} fill="#C41E5C" />
          {FAT_CELLS.map((c, i) => (
            <Shaded key={i} shape={(fill) => <circle cx={c.x} cy={c.y} r={c.r} fill={fill} />} color="#FFB36B" shadow={c.r * 0.35} highlight={c.r * 0.06} />
          ))}
          {DERMIS_CELLS.map((c, i) => (
            <Shaded
              key={i}
              shape={(fill) => <circle cx={c.x + float(frame, 3, 31, i)} cy={c.y} r={c.r} fill={fill} />}
              color={mix(DERMIS, "#C41E5C", 0.6)}
              shadow={-c.r * 0.3}
              shadowAmount={0.12}
            />
          ))}
          {/* Epiderme: faixa clara com uma borda luminosa em cima */}
          <path d={wavyBandPath(-400, 1480, SURF + 22, EPI_B + 8, 6, 260, 0.6)} fill="#F57E77" />
          <path d={wavyBandPath(-400, 1480, SURF, EPI_B - 40, 7, 260, 0.4)} fill={SKIN} />
          <path d={wavyBandPath(-400, 1480, SURF, SURF + 14, 7, 260, 0.4)} fill="#FFD9BC" />
          {SKIN_MARKS.map((m, i) => (
            <path key={i} d={capsulePath(m.x, m.y, m.x + m.w, m.y, 6)} fill="#EFA27F" />
          ))}

          {/* Corte */}
          {cutOpen > 0.01 && (
            <g transform={`translate(540 ${SURF}) scale(${cutOpen} ${Math.min(1, cutOpen * 1.1)}) translate(-540 ${-SURF})`}>
              <path d={roundedPolygonPath(cutPts, 18)} fill="#7A0F3E" />
              <path d={roundedPolygonPath([[540 - 38, SURF + 10], [540 + 20, SURF + 10], [540, SURF + 120]], 12)} fill="#5A0A2E" />
            </g>
          )}

          {/* Vaso sanguíneo */}
          <rect x={-400} y={VES_T} width={1880} height={VES_B - VES_T} fill={WALL} />
          <rect x={-400} y={VES_T} width={1880} height={16} fill={mix(WALL, "#FF6A9A", 0.35)} />
          <rect x={-400} y={VES_IN_T} width={1880} height={VES_IN_B - VES_IN_T} fill={PLASMA} />
          {Array.from({ length: 14 }, (_, i) => {
            const x = ((i * 160 + frame * 9) % 2240) - 400;
            const y = VES_IN_T + 30 + ((i * 97) % (VES_IN_B - VES_IN_T - 60));
            return <path key={i} d={capsulePath(x, y, x + 70, y, 5)} fill="#6A0A33" />;
          })}
          {RED_CELLS.map((c, i) => {
            const x = ((c.x0 + frame * c.speed) % 1800) - 300;
            return <RedCell key={i} cx={x} cy={c.y + float(frame, 10, 13, i)} r={c.r} spin={c.spin + frame / 20} />;
          })}

          {/* Alarme: sinal descendo da infecção até o vaso */}
          {[-1, 1].map((side, i) => (
            <g key={i} opacity={1 - progress(frame, 250, 12)}>
              <DashedPath
                points={Array.from({ length: 30 }, (_, k) => {
                  const t = k / 29;
                  return [540 + side * 70 + Math.sin(t * 9 + i) * 40, 1560 + t * (VES_T - 1560)] as [number, number];
                })}
                dash={26}
                gap={18}
                r={7}
                fill={PALETTE.cyan}
                reveal={progress(frame, stagger(i, 4, 160), 32)}
                flow={frame * 4}
              />
            </g>
          ))}

          {/* Bactérias */}
          {BACTERIA.map((b, i) => {
            const start = stagger(i, 5, 100);
            if (frame < start) return null;
            const e = enter(frame, { delay: start, preset: "pop" });
            const f = float2D(frame, 14, 15, i * 1.7);
            const bite = eaten[i];
            const pull = interpolate(frame, [bite, bite + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
            if (pull >= 1) return null;
            const baseX = 540 + (b.x - 540) * e.progress + f.x;
            const baseY = SURF + 60 + (b.y - SURF - 60) * e.progress + f.y;
            const x = baseX + (cellX - baseX) * pull;
            const y = baseY + (cellY - 20 - baseY) * pull;
            const s = Math.min(1, e.scale) * (1 - pull * 0.8);
            const scared = frame > bite - 22;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
                <Bacterium cx={x} cy={y} size={52} color={b.color} angle={b.angle + (scared ? Math.sin(frame) * 12 : 0)} mood={scared ? "worried" : "angry"} seed={i + 1} />
              </g>
            );
          })}
          {eaten.map((t, i) => (
            <Burst key={i} cx={cellX} cy={cellY - 20} radius={cellR * 1.25} at={t + 12} color={PALETTE.yellow} count={8} thickness={10} rotation={i * 20} />
          ))}

          {/* Glóbulo branco */}
          {frame >= 200 && (
            <WhiteCell
              cx={cellX}
              cy={cellY}
              r={cellR}
              mood={frame > 420 ? "happy" : frame > 300 ? "angry" : "happy"}
              mouthOpen={mouth}
              sx={cellSx}
              sy={cellSy}
              rotate={cellRot}
              lookY={frame > 300 && frame < 420 ? -0.8 : 0}
            />
          )}
          <Tag x={540} y={VC + 190} text="Glóbulo branco" start={236} end={262} color={PALETTE.purple} />
          <Tag x={540} y={EPI_B + 70} text="Bactérias" start={128} end={160} color={PALETTE.green} textColor="#0E2A1A" />

          {/* Farpa */}
          {thornIn && (
            <g transform={`rotate(6 540 ${tipY})`}>
              <Shaded
                shape={(fill) => <path d={roundedPolygonPath(thornPts, 14)} fill={fill} />}
                color="#C9763A"
                mode="split"
                center={{ x: 540, y: tipY - 280 }}
              />
            </g>
          )}
          <Burst cx={540} cy={SURF} radius={150} at={IMPACT} color={PALETTE.white} count={10} thickness={12} />
          <Burst cx={540} cy={SURF + 20} radius={120} at={455} color={PALETTE.yellow} count={8} thickness={10} rotation={22} />
        </Layer>

        {/* PLANO MÉDIO (desenhado por cima, mas move mais devagar) — partículas do tecido */}
        <Layer depth={0.7}>
          <StarField
            count={70}
            seed={31}
            area={{ x: -300, y: 300, w: 1700, h: 2600 }}
            minSize={3}
            maxSize={7}
            sparkleRatio={0}
            colors={["#FF8FB5", "#FFC2D6"]}
            drift={10}
          />
        </Layer>

        {/* PRIMEIRO PLANO — células grandes passando nas bordas */}
        <Layer depth={1.6}>
          {FOREGROUND.map((f, i) => (
            <Blob key={i} cx={f.x + float(frame, 12, 21, i)} cy={f.y + float(frame, 14, 25, i * 1.9)} r={f.r} color="#8A0F45" seed={f.seed} time={frame / 15} wobble={0.04} highlight={f.r * 0.05} />
          ))}
        </Layer>

        {/* TELA */}
        <Title text="O que acontece quando você se *corta?*" start={4} end={86} y={250} />
        <Caption
          phrases={[
            { text: "Um corte abre uma porta no seu corpo…", start: 40, end: 96 },
            { text: "…e as *bactérias* entram!", start: 104, end: 152 },
            { text: "As células disparam um *alarme.*", start: 160, end: 218 },
            { text: "E os *glóbulos brancos* atendem!", start: 226, end: 318 },
            { text: "Bactéria encontrada? *Devorada.*", start: 328, end: 412 },
            { text: "Seu corpo faz isso *todo dia.*", start: 422, end: 498 },
          ]}
        />
        <Iris cx={cellScreen.x} cy={cellScreen.y} hole={irisClose(frame, 505, 20)} />
        <rect width={VIDEO.width} height={VIDEO.height} fill="#FFFFFF" opacity={interpolate(frame, [IMPACT, IMPACT + 1, IMPACT + 6], [0, 0.35, 0], clamp)} />
      </Stage>
    </AbsoluteFill>
  );
};
