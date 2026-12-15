import React from "react";
import { Composition } from "remotion";
import { VIDEO } from "./engine";
import { MotorDemo, MOTOR_DEMO_DURATION } from "./scenes/MotorDemo";
import { NascimentoEstrela, NASCIMENTO_DURATION } from "./scenes/NascimentoEstrela";

export const RemotionRoot: React.FC = () => (
  <>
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
