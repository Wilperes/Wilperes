import React from "react";
import { Composition } from "remotion";
import { VIDEO } from "./engine";
import { MotorDemo, MOTOR_DEMO_DURATION } from "./scenes/MotorDemo";
import { NascimentoEstrela, NASCIMENTO_DURATION } from "./scenes/NascimentoEstrela";
import { Corte, CORTE_DURATION } from "./scenes/Corte";
import { Vulcao, VULCAO_DURATION } from "./scenes/Vulcao";
import { Oceano, OCEANO_DURATION } from "./scenes/oceano/Oceano";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="VideoTeste4"
      component={Oceano}
      durationInFrames={OCEANO_DURATION}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="VideoTeste3"
      component={Vulcao}
      durationInFrames={VULCAO_DURATION}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="VideoTeste2"
      component={Corte}
      durationInFrames={CORTE_DURATION}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="VideoTeste"
      component={NascimentoEstrela}
      durationInFrames={NASCIMENTO_DURATION}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="MotorDemo"
      component={MotorDemo}
      durationInFrames={MOTOR_DEMO_DURATION}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  </>
);
