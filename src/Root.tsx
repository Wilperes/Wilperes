import React from "react";
import { Composition } from "remotion";
import { VIDEO } from "./engine";
import { MotorDemo, MOTOR_DEMO_DURATION } from "./scenes/MotorDemo";

export const RemotionRoot: React.FC = () => (
  <>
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
