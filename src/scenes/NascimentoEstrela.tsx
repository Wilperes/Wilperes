/**
 * VÍDEO TESTE — "Como nasce uma estrela?" (15s · 450 quadros · plano contínuo)
 *
 * Planejamento de coordenadas (mundo, px). Centro da ação: C = (540, 900).
 * A câmera mira C, então C aparece no centro da tela (540, 960).
 *
 *   Nuvem (7 blobs)       em volta de C, distância 170–300, raio 150–230
 *   Partículas (80)       raio inicial 180–620 em volta de C
 *   Setas de gravidade    4 espirais tracejadas do raio 540 → 210
 *   Protoestrela          C, raio 45 → 90 (cresce), 100 após a ignição
 *   Etiqueta              (540, 1050) "Protoestrela" · (540, 1095) "Sol" (fonte 80)
 *   Órbitas / planetas    elipses em C: rx 260 / 380 / 510 / 660, ry = rx × 0.28
 *
 * Linha do tempo (quadros):
 *   0–80     título + nuvem fria flutuando            câmera: push-in lento
 *   100–250  gravidade: nuvem gira e contrai           câmera: push-in até 1.38
 *   175      núcleo acende (protoestrela)
 *   200–268  núcleo pulsa cada vez mais rápido
 *   270      IGNIÇÃO: burst + onda de choque + flash + tremor
 *   280–335  sobras achatam num disco                  câmera: recua até 0.7 → 0.62
 *   330+     órbitas e planetas surgem em cascata
 *   426–446  íris fecha na estrela
 *
 * Paralaxe: estrelas 0.12 · nebulosa escura 0.45 · ação 1 · poeira 1.7
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  ellipseRingPath,
  enter,
  float,
  impactShake,
  irisClose,
  mix,
  orbit,
  PALETTE,
  pop,
  popOut,
  progress,
  sec,
  seeded,
  spiralIn,
  stagger,
  twinkle,
  VIDEO,
} from "../engine";
import {
  Blob,
  Burst,
  Caption,
  DashedPath,
  Face,
  FlashRing,
  Glow,
  Iris,
  Layer,
  Planet,
  Stage,
  StarField,
  Tag,
  Title,
} from "../components";

export const NASCIMENTO_DURATION = sec(15);

const CX = 540;
const CY = 900;
const IGN = 270;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const NEB_COLORS = ["#7B3FE4", "#B5208A", "#5530B8", "#9A2FC0", "#C03A8C", "#6A36D6", "#8E2AA8"];
const NEBULA = NEB_COLORS.map((color, i) => ({
  color,
  a: (i / NEB_COLORS.length) * Math.PI * 2 + 0.3,
  dist: 170 + ((i * 53) % 130),
  r: 150 + ((i * 37) % 80),
  seed: 13 + i * 7,
}));

const PARTICLES = (() => {
  const rnd = seeded(42);
  const colors = [PALETTE.lavender, PALETTE.pink, PALETTE.ice, PALETTE.white];
  return Array.from({ length: 80 }, (_, i) => ({
    r0: 180 + rnd() * 440,
    a0: rnd() * Math.PI * 2,
    size: 3 + rnd() * 5,
    color: colors[Math.floor(rnd() * colors.length)],
    id: i,
  }));
})();

const ARROWS = [0, 1, 2, 3].map((i) => {
  const base = (i / 4) * Math.PI * 2 + 0.7;
  const pts: [number, number][] = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    const r = 540 - 330 * t;
    const a = base + 0.9 * t;
    pts.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
  }
  return pts;
});

const PLANETS = [
  { rx: 260, r: 44, color: PALETTE.cyan, speed: 0.03, a0: 0.4 },
  { rx: 380, r: 62, color: PALETTE.green, speed: 0.021, a0: 2.5 },
  { rx: 510, r: 52, color: PALETTE.magenta, speed: 0.016, a0: 4.4 },
  { rx: 660, r: 74, color: PALETTE.pink, speed: 0.012, a0: 1.2 },
];

const FOREGROUND = [
  { x: -40, y: 520, r: 170, seed: 3 },
  { x: 1130, y: 1380, r: 210, seed: 8 },
  { x: 1010, y: 230, r: 120, seed: 11 },
  { x: 40, y: 1720, r: 190, seed: 5 },
];

const BACK_NEBULA = [
  { x: 60, y: 200, r: 360, seed: 21 },
  { x: 1100, y: 1620, r: 420, seed: 34 },
  { x: 1060, y: 420, r: 240, seed: 55 },
  { x: -80, y: 1350, r: 300, seed: 89 },
];

export const NascimentoEstrela: React.FC = () => {
  const frame = useCurrentFrame();

  // ---------- Fases ----------
  const contraction = interpolate(frame, [100, 250], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const disk = interpolate(frame, [280, 335], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ignited = frame >= IGN;
  const heat = interpolate(frame, [200, IGN - 2], [0, 1], clamp);
  const cloudOut = popOut(frame, IGN, "settle");

  // ---------- Estrela ----------
  const coreIn = pop(frame, 175, "pop");
  const preRadius = interpolate(frame, [175, 265], [45, 90], clamp);
  const pulse = 1 + Math.sin(frame / (4 - heat * 2.2)) * 0.06 * heat;
  const ignitionKick = ignited ? 1 + 0.35 * (1 - pop(frame, IGN, "pop")) : 1;
  const starR = (ignited ? 100 : preRadius * coreIn * pulse) * ignitionKick;
  const starColor = ignited ? mix(PALETTE.orange, PALETTE.yellow, progress(frame, IGN, 10)) : PALETTE.orange;
  const starY = CY + float(frame, 6, 15, 0.5);
  const faceIn = pop(frame, IGN + 8, "pop");

  // ---------- Partículas (frente/trás da estrela) ----------
  const particle = (p: (typeof PARTICLES)[number]) => {
    const s = spiralIn(p.r0, p.a0, contraction, 0.72, 0.35);
    const ang = s.a + frame * 0.004 + disk * (frame - 280) * 0.006;
    const r = s.r * (1 + 1.5 * disk);
    const yf = 1 - 0.72 * disk;
    return {
      x: CX + Math.cos(ang) * r,
      y: CY + Math.sin(ang) * r * yf,
      behind: Math.sin(ang) < 0,
      o: twinkle(frame, p.id, 0.45, 14),
    };
  };
  const parts = PARTICLES.map((p) => ({ ...p, ...particle(p) }));
  const drawParticles = (behind: boolean) =>
    parts
      .filter((p) => p.behind === behind)
      .map((p) => <circle key={p.id} cx={p.x} cy={p.y} r={p.size} fill={p.color} opacity={p.o} />);

  // ---------- Planetas ----------
  const planets = PLANETS.map((pl, i) => {
    const e = enter(frame, { delay: stagger(i, 6, 332), preset: "pop" });
    const o = orbit(CX, CY, pl.rx, pl.rx * 0.28, pl.a0 + frame * pl.speed);
    return { ...pl, ...o, scale: e.scale, ringIn: pop(frame, stagger(i, 4, 322), "settle") };
  });
  const drawPlanets = (behind: boolean) =>
    planets
      .filter((p) => p.behind === behind && p.scale > 0.001)
      .map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.scale}) translate(${-p.x} ${-p.y})`}>
          <Planet cx={p.x} cy={p.y} r={p.r} color={p.color} craters={2} seed={i + 3} />
        </g>
      ));

  // Poeira de primeiro plano "passa pela câmera" no recuo.
  const flyOut = interpolate(frame, [280, 340], [1, 4], { ...clamp, easing: Easing.in(Easing.quad) });

  return (
    <AbsoluteFill>
      <Stage
        background={PALETTE.bg.void}
        shake={impactShake(frame, IGN, 18, 14)}
        camera={[
          { frame: 0, x: CX, y: CY, zoom: 1 },
          { frame: 95, zoom: 1.06 },
          { frame: 250, zoom: 1.38, ease: "smooth" },
          { frame: IGN + 2, zoom: 1.38 },
          { frame: 335, zoom: 0.7, ease: "out" },
          { frame: 450, y: CY + 20, zoom: 0.62, ease: "smooth" },
        ]}
      >
        {/* PLANO DISTANTE */}
        <Layer depth={0.12}>
          <StarField count={650} seed={5} minSize={1} maxSize={2.6} sparkleRatio={0.03} />
        </Layer>

        {/* PLANO MÉDIO */}
        <Layer depth={0.45}>
          {BACK_NEBULA.map((n, i) => (
            <Blob key={i} cx={n.x + float(frame, 8, 34, i)} cy={n.y} r={n.r} color="#15123A" seed={n.seed} lumpiness={0.14} shadow={n.r * 0.3} />
          ))}
          <StarField count={120} seed={17} minSize={2} maxSize={4.5} sparkleRatio={0.2} />
        </Layer>

        {/* AÇÃO */}
        <Layer depth={1}>
          {/* Órbitas */}
          {planets.map((p, i) => (
            <path
              key={i}
              d={ellipseRingPath(CX, CY, p.rx * p.ringIn, p.rx * 0.28 * p.ringIn, 5)}
              fill={PALETTE.lavender}
              fillRule="evenodd"
              opacity={0.28 * p.ringIn}
            />
          ))}

          {/* Calor do núcleo (fonte de luz) */}
          <Glow cx={CX} cy={starY} r={260 + 200 * heat} color={PALETTE.orange} intensity={0.25 * contraction * cloudOut} />
          {ignited && <Glow cx={CX} cy={starY} r={starR * 3.4} color={PALETTE.solar} intensity={0.5} />}

          {/* Nuvem de gás */}
          {cloudOut > 0.001 &&
            NEBULA.map((n, i) => {
              const a = n.a + contraction * 1.4 + frame * 0.002;
              const dist = n.dist * (1 - 0.78 * contraction) * (1 + 2 * (1 - cloudOut));
              const s = (1 - 0.7 * contraction) * cloudOut;
              const x = CX + Math.cos(a) * dist + float(frame, 7, 15, i * 1.3);
              const y = CY + Math.sin(a) * dist + float(frame, 9, 17, i * 2.1);
              const e = enter(frame, { delay: stagger(i, 3), preset: "heavy" });
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${s * e.scale}) translate(${-x} ${-y})`}>
                  <Blob cx={x} cy={y} r={n.r} color={n.color} seed={n.seed} lumpiness={0.2} shadow={n.r * 0.35} highlight={n.r * 0.05} />
                </g>
              );
            })}

          {/* Setas de gravidade */}
          {ARROWS.map((pts, i) => (
            <g key={i} opacity={1 - progress(frame, 225, 15)}>
              <DashedPath
                points={pts}
                dash={24}
                gap={18}
                r={6}
                fill={PALETTE.ice}
                reveal={progress(frame, stagger(i, 5, 110), 30)}
                flow={frame * 3}
              />
            </g>
          ))}

          {drawParticles(true)}
          {drawPlanets(true)}

          {/* Estrela */}
          {starR > 0.5 && (
            <g>
              <Planet cx={CX} cy={starY} r={starR} color={starColor} craters={0} emissive glowColor={PALETTE.orange} shadowFraction={0.3} />
              {ignited && (
                <g transform={`translate(${CX} ${starY}) scale(${faceIn}) translate(${-CX} ${-starY})`}>
                  <Face cx={CX} cy={starY} size={starR} mood="happy" pupilColor="#5A1A3A" lookX={Math.sin(frame / 25) * 0.6} blinkOffset={20} />
                </g>
              )}
            </g>
          )}
          <Burst cx={CX} cy={starY} radius={190} at={IGN} color={PALETTE.yellow} count={12} thickness={14} duration={10} />
          <FlashRing cx={CX} cy={starY} at={IGN} from={110} to={760} thickness={70} />

          {drawParticles(false)}
          {drawPlanets(false)}

          <Tag x={CX} y={1050} text="Protoestrela" start={188} end={262} color={PALETTE.magenta} />
          <Tag x={CX} y={1095} text="Sol" start={388} color={PALETTE.solar} textColor="#2A0E5A" fontSize={80} />
        </Layer>

        {/* PRIMEIRO PLANO */}
        <Layer depth={1.7}>
          {FOREGROUND.map((f, i) => {
            const x = CX + (f.x - CX) * flyOut + float(frame, 10, 19, i);
            const y = CY + (f.y - CY) * flyOut + float(frame, 12, 23, i * 1.7);
            return <Blob key={i} cx={x} cy={y} r={f.r} color="#1C0F30" seed={f.seed} lumpiness={0.24} />;
          })}
        </Layer>

        {/* TELA (fixo) */}
        <rect
          width={VIDEO.width}
          height={VIDEO.height}
          fill="#FFF6D8"
          opacity={interpolate(frame, [IGN, IGN + 1, IGN + 8], [0, 0.45, 0], clamp)}
        />
        <Title text="Como nasce uma *estrela?*" start={4} end={80} />
        <Caption
          phrases={[
            { text: "Toda *estrela* nasce numa nuvem fria de gás.", start: 14, end: 92 },
            { text: "A *gravidade* puxa tudo para o centro.", start: 100, end: 182 },
            { text: "O núcleo esquenta… e esquenta…", start: 190, end: 262 },
            { text: "…até *acender!* Nasceu uma estrela.", start: 272, end: 345 },
            { text: "As sobras viram *planetas.*", start: 352, end: 418 },
          ]}
        />
        <Iris cx={540} cy={960} hole={irisClose(frame, 426, 20)} />
      </Stage>
    </AbsoluteFill>
  );
};
