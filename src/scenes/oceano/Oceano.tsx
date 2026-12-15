/**
 * VÍDEO TESTE 4 — "Quão fundo é o oceano?" (30s · 900 quadros)
 *
 * Ritmo pedido: troca de cenário a cada ~10s em média, novidade visual a cada ~2s.
 *   Cenário A  superfície noturna      0–10s
 *   Cenário B  zona da meia-noite     10–20s
 *   Cenário C  fossa das Marianas     20–26s
 *   Cenário D  diagrama + Everest     26–30s
 * A e B são o mesmo mundo (descida contínua); B → C é uma íris; C → D é um recuo.
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Mar, MAR_DURATION } from "./Mar";
import { Fossa, FOSSA_DURATION } from "./Fossa";

export const OCEANO_DURATION = MAR_DURATION + FOSSA_DURATION;

export const Oceano: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={MAR_DURATION}>
      <Mar />
    </Sequence>
    <Sequence from={MAR_DURATION} durationInFrames={FOSSA_DURATION}>
      <Fossa />
    </Sequence>
  </AbsoluteFill>
);
