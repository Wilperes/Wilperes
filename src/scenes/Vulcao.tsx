/**
 * VÍDEO TESTE 3 — "Por que vulcões entram em erupção?" (18s · 540 quadros)
 * Paisagem noturna em corte: céu, montanhas, vulcão e o subsolo visível.
 *
 * Planejamento de coordenadas (mundo, px):
 *   Horizonte / chão         y = 1250 (borda ondulada), de x −1400 a 2500
 *   Vulcão (cone)            base (120,1262)–(960,1262), topo (455,775)–(625,775)
 *   Cratera                  (540, 778) elipse 90 × 22
 *   Chaminé                  cápsula (540, 790) → (540, 1820), raio 32
 *   Câmara de magma          blob em (540, 2050), raio 260
 *   Camadas do subsolo       1250–1420 · 1420–1650 · 1650–2500 · 2500+
 *   Medidor de pressão       vertical em x=830, base y=2240, 400 de altura
 *   Corte do cone            (330,1262)–(505,800)–(575,800)–(750,1262)
 *   Rios de lava             esq. (500,790)→(200,1245) · dir. (590,790)→(880,1250)
 *
 * Linha do tempo (quadros):
 *   0–56     título · paisagem; whip pan da esquerda até o vulcão
 *   95–138   câmera mergulha no subsolo até a câmara de magma
 *   130–200  etiqueta "Magma 1.200 °C"; bolhas sobem
 *   200–250  pressão cresce (medidor treme no fim); câmara pulsa
 *   222–285  magma sobe pela chaminé; câmera sobe junto (240–280)
 *   285      ERUPÇÃO: burst, flash, tremor, fonte de lava, nuvem de cinzas
 *   300–410  rios de lava descem as encostas; câmera recua
 *   440–500  lava esfria e escurece ("terra nova")
 *   505–525  íris fecha na cratera
 *
 * Paralaxe: estrelas 0.12 · montanhas 0.3 · colinas 0.6 · vulcão/subsolo 1 · rochas 1.6
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  blobPath,
  cameraAt,
  CameraKey,
  capsulePath,
  enter,
  float,
  impactShake,
  irisClose,
  mix,
  PALETTE,
  pop,
  roundedPolygonPath,
  sec,
  seeded,
  stagger,
  VIDEO,
  wavyBandPath,
  withDrift,
  worldToScreen,
} from "../engine";
import { Blob, Burst, Caption, Glow, Iris, Layer, Meter, Shaded, Stage, StarField, Tag, Title } from "../components";


export const VULCAO_DURATION = sec(18);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const GROUND = 1250;
const ERU = 285;
const CRATER = { x: 540, y: 778 };
const CHAMBER = { x: 540, y: 2050, r: 260 };

const CONE: [number, number][] = [
  [120, 1262],
  [455, 775],
  [625, 775],
  [960, 1262],
];

const CONE_CUT: [number, number][] = [
  [330, 1262],
  [505, 800],
  [575, 800],
  [750, 1262],
];

const MAGMA = PALETTE.orange;
const COOLED = "#4A2A48";

const CAMERA: CameraKey[] = [
  { frame: 0, x: -40, y: 1000, zoom: 1 },
  { frame: 38, x: -10 },
  { frame: 56, x: 540, ease: "whip" },
  { frame: 95, y: 1010, zoom: 1.04 },
  { frame: 138, y: 1980, zoom: 1.08, ease: "smooth" },
  { frame: 240, y: 1990, zoom: 1.18 },
  { frame: 280, y: 1000, zoom: 0.98, ease: "smooth" },
  { frame: ERU, y: 1000, zoom: 0.98 },
  { frame: 330, y: 880, zoom: 0.8, ease: "out" },
  { frame: 470, y: 900, zoom: 0.74, ease: "smooth" },
  { frame: 530, y: 820, zoom: 0.95, ease: "smooth" },
];

const FAR_MOUNTAINS: [number, number][][] = [
  [[-900, 1400], [-620, 860], [-380, 1400]],
  [[-500, 1400], [-180, 780], [160, 1400]],
  [[60, 1400], [380, 900], [700, 1400]],
  [[560, 1400], [980, 820], [1400, 1400]],
  [[1250, 1400], [1600, 900], [1950, 1400]],
  [[1750, 1400], [2100, 840], [2450, 1400]],
];

const ROCKS = (() => {
  const rnd = seeded(23);
  return Array.from({ length: 70 }, () => ({ x: -1300 + rnd() * 3700, y: GROUND + 60 + rnd() * 1900, r: 10 + rnd() * 26, s: Math.floor(rnd() * 100) }));
})();

const BUBBLES = (() => {
  const rnd = seeded(61);
  return Array.from({ length: 22 }, () => ({ x: (rnd() - 0.5) * 1.5, phase: rnd(), speed: 0.6 + rnd() * 0.8, r: 0.5 + rnd() * 0.7 }));
})();

const LAVA_DROPS = (() => {
  const rnd = seeded(7);
  return Array.from({ length: 110 }, (_, i) => ({ t0: ERU + i * 1.2, vx: (rnd() - 0.5) * 24, vy: -24 - rnd() * 16, s: 16 + rnd() * 18 }));
})();

const ASH = Array.from({ length: 14 }, (_, i) => ({ dx: Math.sin(i * 2.1) * 150, r0: 70 + (i % 4) * 16, seed: 30 + i }));

const FOREGROUND = [
  { x: -60, y: 1380, r: 160, seed: 2 },
  { x: 1130, y: 1420, r: 190, seed: 4 },
  { x: -80, y: 2300, r: 170, seed: 6 },
  { x: 1150, y: 2700, r: 210, seed: 9 },
  { x: 1110, y: 1950, r: 120, seed: 12 },
  { x: -90, y: 3050, r: 160, seed: 14 },
];

export const Vulcao: React.FC = () => {
  const frame = useCurrentFrame();

  const pressure = interpolate(frame, [200, 250], [0.08, 1], clamp);
  const magmaTop = interpolate(frame, [222, 285], [1820, 790], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const erupting = frame >= ERU;
  const cool = interpolate(frame, [440, 500], [0, 1], clamp);
  const lavaColor = mix(MAGMA, COOLED, cool);
  const chamberPulse = 1 + Math.sin(frame / (5 - 3 * pressure)) * 0.03 * pressure;
  const afterBlast = erupting ? 1 - pop(frame, ERU, "settle") : 0;

  const cam = withDrift(cameraAt(CAMERA, frame), frame);
  const craterScreen = worldToScreen(cam, CRATER.x, CRATER.y + 10);

  const streams = [
    { a: [500, 792] as const, b: [200, 1245] as const, p: interpolate(frame, [300, 380], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }) },
    { a: [590, 792] as const, b: [880, 1250] as const, p: interpolate(frame, [330, 410], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }) },
  ];

  return (
    <AbsoluteFill>
      <Stage background={PALETTE.bg.deep} camera={CAMERA} shake={impactShake(frame, ERU, 22, 18)}>
        {/* ESTRELAS */}
        <Layer depth={0.12}>
          <StarField count={420} seed={4} area={{ x: -1400, y: -1400, w: 3900, h: 2700 }} minSize={1.2} maxSize={2.8} />
        </Layer>

        {/* MONTANHAS DISTANTES */}
        <Layer depth={0.3}>
          {FAR_MOUNTAINS.map((pts, i) => (
            <Shaded
              key={i}
              shape={(fill) => <path d={roundedPolygonPath(pts, 40)} fill={fill} />}
              color="#262C5E"
              mode="split"
              center={{ x: pts[1][0], y: pts[1][1] + 200 }}
              shadowAmount={0.2}
            />
          ))}
        </Layer>

        {/* COLINAS */}
        <Layer depth={0.6}>
          <path d={wavyBandPath(-1500, 2600, 1150, 3500, 60, 700, 0.8)} fill="#2E2858" />
          <path d={wavyBandPath(-1500, 2600, 1205, 3500, 35, 520, 2.2)} fill="#36305F" />
        </Layer>

        {/* VULCÃO + SUBSOLO */}
        <Layer depth={1}>
          {/* Subsolo em camadas */}
          <path d={wavyBandPath(-1500, 2600, GROUND, 5000, 10, 420, 0)} fill="#7A3E58" />
          <path d={wavyBandPath(-1500, 2600, 1420, 5000, 16, 520, 1)} fill="#5E2F55" />
          <path d={wavyBandPath(-1500, 2600, 1650, 5000, 22, 600, 2)} fill="#45234A" />
          <path d={wavyBandPath(-1500, 2600, 2500, 5000, 24, 640, 3)} fill="#331A3C" />
          {ROCKS.map((r, i) => (
            <path key={i} d={blobPath(r.x, r.y, r.r, r.s, 0.25, 7)} fill={r.y < 1420 ? "#6A3450" : r.y < 1650 ? "#512849" : "#3A1D40"} />
          ))}
          {/* Grama no horizonte */}
          <path d={wavyBandPath(-1500, 2600, GROUND - 4, GROUND + 18, 10, 420, 0)} fill="#2E8A6E" />

          {/* Câmara de magma (fonte de luz) */}
          <Glow cx={CHAMBER.x} cy={CHAMBER.y} r={CHAMBER.r * 2.4} color={PALETTE.orange} intensity={0.35 + 0.25 * pressure} />
          <g transform={`translate(${CHAMBER.x} ${CHAMBER.y}) scale(${chamberPulse}) translate(${-CHAMBER.x} ${-CHAMBER.y})`}>
            <Shaded
              shape={(fill) => <path d={blobPath(CHAMBER.x, CHAMBER.y, CHAMBER.r, 5, 0.14, 10, frame / 12, 0.04)} fill={fill} />}
              color={MAGMA}
              shadow={CHAMBER.r * 0.3}
              shadowAmount={0.18}
              highlight={CHAMBER.r * 0.05}
            >
              <path d={blobPath(CHAMBER.x - 30, CHAMBER.y - 30, CHAMBER.r * 0.55, 8, 0.2, 9, frame / 10, 0.06)} fill={PALETTE.yellow} opacity={0.55} />
              {BUBBLES.map((b, i) => {
                const speed = b.speed * (0.6 + pressure * 1.6);
                const t = (b.phase + (frame * speed) / 140) % 1;
                const bx = CHAMBER.x + b.x * CHAMBER.r * 0.7 + Math.sin(frame / 9 + i) * 8;
                const by = CHAMBER.y + CHAMBER.r * 0.9 - t * CHAMBER.r * 1.9;
                const br = (8 + b.r * 18) * (0.6 + pressure * 0.9) * Math.sin(t * Math.PI);
                return <circle key={i} cx={bx} cy={by} r={Math.max(0, br)} fill="#FFE08A" />;
              })}
            </Shaded>
          </g>

          {/* Cone do vulcão */}
          <Shaded
            shape={(fill) => <path d={roundedPolygonPath(CONE, 34)} fill={fill} />}
            color="#8A4A6A"
            mode="split"
            center={{ x: 560, y: 1000 }}
            splitShift={-40}
          />
          {/* Faixas de rocha no cone */}
          <path d={capsulePath(300, 1060, 420, 1000, 9)} fill="#9C5A7A" />
          <path d={capsulePath(680, 960, 760, 1010, 9)} fill="#76405D" />
          <path d={capsulePath(240, 1180, 330, 1150, 8)} fill="#9C5A7A" />

          {/* Corte no interior do cone (vista em corte) */}
          <path d={roundedPolygonPath(CONE_CUT, 24)} fill="#5E2F55" />
          {/* Chaminé + magma subindo */}
          <path d={capsulePath(540, 790, 540, 1820, 32)} fill="#2E1636" />
          <path d={capsulePath(540, 1820, 540, magmaTop, 24)} fill={lavaColor} />
          <path d={capsulePath(532, 1820, 532, magmaTop + 10, 8)} fill={PALETTE.yellow} opacity={1 - cool} />

          {/* Cratera */}
          <ellipse cx={CRATER.x} cy={CRATER.y} rx={90} ry={22} fill="#24122C" />
          {erupting && <Glow cx={CRATER.x} cy={CRATER.y - 60} r={420} color={PALETTE.orange} intensity={0.55 * (1 - cool * 0.7)} />}

          {/* Rios de lava */}
          {streams.map((s, i) => {
            if (s.p <= 0) return null;
            const ex = s.a[0] + (s.b[0] - s.a[0]) * s.p;
            const ey = s.a[1] + (s.b[1] - s.a[1]) * s.p;
            return (
              <g key={i}>
                <path d={capsulePath(s.a[0], s.a[1], ex, ey, 26)} fill={lavaColor} />
                <path d={capsulePath(s.a[0], s.a[1] - 4, ex, ey - 4, 9)} fill={PALETTE.yellow} opacity={1 - cool} />
                <circle cx={ex} cy={ey} r={34} fill={lavaColor} />
              </g>
            );
          })}

          {/* Nuvem de cinzas */}
          {erupting &&
            ASH.map((a, i) => {
              const t0 = stagger(i, 5, ERU + 2);
              const age = frame - t0;
              if (age < 0) return null;
              const e = enter(frame, { delay: t0, preset: "pop" });
              const k = 1 - Math.exp(-age / 45);
              const x = CRATER.x + a.dx * k + float(frame, 10, 21, i);
              const y = CRATER.y - 40 - 560 * k - i * 22;
              const r = (a.r0 + 90 * k) * e.scale;
              return <Blob key={i} cx={x} cy={y} r={r} color="#4A3B63" seed={a.seed} time={frame / 14} wobble={0.05} highlight={r * 0.06} />;
            })}

          {/* Fonte de lava (balística) */}
          {LAVA_DROPS.map((d, i) => {
            const age = frame - d.t0;
            if (age < 0 || age > 46 || d.t0 > 410) return null;
            const x = CRATER.x + d.vx * age;
            const y = CRATER.y - 10 + d.vy * age + 0.5 * 1.25 * age * age;
            const s = d.s * (1 - age / 60) * Math.min(1, age / 3);
            const color = mix(PALETTE.yellow, PALETTE.orange, Math.min(1, age / 22));
            return <Shaded key={i} shape={(fill) => <circle cx={x} cy={y} r={s} fill={fill} />} color={color} shadow={s * 0.4} shadowAmount={0.2} />;
          })}

          <Burst cx={CRATER.x} cy={CRATER.y - 20} radius={200} at={ERU} color={PALETTE.yellow} count={12} thickness={16} duration={10} />

          {/* Etiquetas e medidor */}
          <Tag x={250} y={1760} text="Magma" sub="≈ 1.200 °C" start={132} end={200} color={PALETTE.magenta} />
          <Tag x={830} y={1760} text="Pressão" start={204} end={240} color={PALETTE.blue} fontSize={36} />
          {frame < 290 && <Meter x={830} y={2240} length={400} value={pressure} start={206} />}
        </Layer>

        {/* PRIMEIRO PLANO */}
        <Layer depth={1.6}>
          {FOREGROUND.map((f, i) => (
            <Blob key={i} cx={f.x + float(frame, 8, 23, i)} cy={f.y + float(frame, 10, 19, i * 2)} r={f.r} color="#1C0F2A" seed={f.seed} lumpiness={0.26} />
          ))}
        </Layer>

        {/* TELA */}
        <rect width={VIDEO.width} height={VIDEO.height} fill="#FFE3B0" opacity={0.5 * afterBlast * (frame < ERU + 10 ? 1 : 0)} />
        <Title text="Por que vulcões *entram em erupção?*" start={4} end={88} y={250} />
        <Caption
          phrases={[
            { text: "Debaixo dos seus pés há rocha *derretida.*", start: 30, end: 110 },
            { text: "Ela se chama *magma*…", start: 118, end: 190 },
            { text: "…e guarda gases sob *muita pressão.*", start: 196, end: 274 },
            { text: "Até que a rocha *cede!*", start: 284, end: 350 },
            { text: "A lava desce e esfria…", start: 358, end: 440 },
            { text: "…virando *terra nova.*", start: 448, end: 512 },
          ]}
        />
        <Iris cx={craterScreen.x} cy={craterScreen.y} hole={irisClose(frame, 506, 20)} />
      </Stage>
    </AbsoluteFill>
  );
};
