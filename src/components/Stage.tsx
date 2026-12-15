/**
 * Palco + câmera + camadas de paralaxe.
 *
 * <Stage camera={[...keys]} drift>
 *   <Layer depth={0.15}> fundo distante </Layer>
 *   <Layer depth={0.5}>  plano médio    </Layer>
 *   <Layer depth={1}>    assunto        </Layer>
 *   <Layer depth={1.6}>  primeiro plano </Layer>
 * </Stage>
 */
import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CameraKey,
  CameraState,
  DEFAULT_CAMERA,
  PALETTE,
  VIDEO,
  cameraAt,
  layerTransform,
  withDrift,
} from "../engine";

const CameraCtx = createContext<CameraState>(DEFAULT_CAMERA);
export const useCamera = () => useContext(CameraCtx);

type DriftOpts = { zoomPerSecond?: number; wander?: number };

export const Stage: React.FC<{
  camera?: CameraKey[];
  /** Deriva contínua da câmera (padrão: ligada). */
  drift?: boolean | DriftOpts;
  /** Deslocamento extra (ex.: impactShake). */
  shake?: { x: number; y: number };
  background?: string;
  children: React.ReactNode;
}> = ({ camera = [], drift = true, shake, background = PALETTE.bg.void, children }) => {
  const frame = useCurrentFrame();
  let cam = cameraAt(camera, frame);
  if (drift) cam = withDrift(cam, frame, typeof drift === "object" ? drift : {});
  if (shake) cam = { ...cam, x: cam.x + shake.x, y: cam.y + shake.y };

  return (
    <AbsoluteFill style={{ backgroundColor: background }}>
      <svg
        width={VIDEO.width}
        height={VIDEO.height}
        viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <CameraCtx.Provider value={cam}>{children}</CameraCtx.Provider>
      </svg>
    </AbsoluteFill>
  );
};

/** Camada com profundidade. depth: 0 = infinito, 1 = assunto, >1 = primeiro plano. */
export const Layer: React.FC<{ depth: number; children: React.ReactNode }> = ({ depth, children }) => {
  const cam = useCamera();
  return <g transform={layerTransform(cam, depth)}>{children}</g>;
};

/** Camada fixa na tela (HUD, legendas, títulos) — ignora a câmera. */
export const Screen: React.FC<{ children: React.ReactNode }> = ({ children }) => <g>{children}</g>;
