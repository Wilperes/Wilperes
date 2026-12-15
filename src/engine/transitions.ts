/**
 * Transições observadas nas referências, em forma de funções de progresso.
 *
 * 1. Troca seca + burst   — um objeto vira outro em 1 quadro; 8 traços radiais
 *                            "estouram" em volta por ~0,3s (planeta → lápide).
 * 2. Revelação por máscara — etiquetas/linhas crescem de uma borda (wipe).
 * 3. Íris                  — um círculo (ou blob) escuro cresce e cobre a tela,
 *                            ou abre revelando a próxima cena.
 * 4. Mergulho (zoom-through) — a câmera entra em um objeto até ele virar o
 *                            fundo da cena seguinte (buraco negro → céu).
 * 5. Whip pan              — panorâmica rápida até o próximo assunto (ver camera.ts).
 * 6. Divisória diagonal    — tela dividida em diagonal com borda serrilhada
 *                            mostra dois momentos ao mesmo tempo.
 */
import { interpolate, Easing } from "remotion";
import { CENTER, VIDEO } from "./config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Progresso do wipe (0→1) com ease-out, para clipPath de largura/altura. */
export const wipe = (frame: number, start: number, duration = 8): number =>
  interpolate(frame, [start, start + duration], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.3, 1) });

/**
 * Raio do FURO da íris (tudo fora dele fica coberto).
 * irisClose: o furo encolhe até 0 → tela coberta.
 * irisOpen:  o furo cresce a partir de 0 → revela a cena.
 */
export const irisClose = (frame: number, start: number, duration = 18): number => {
  const max = Math.hypot(VIDEO.width, VIDEO.height) * 0.6;
  return interpolate(frame, [start, start + duration], [max, 0], { ...clamp, easing: Easing.bezier(0.6, 0, 0.85, 0.5) });
};

export const irisOpen = (frame: number, start: number, duration = 14): number => {
  const max = Math.hypot(VIDEO.width, VIDEO.height) * 0.6;
  return interpolate(frame, [start, start + duration], [0, max], { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.3, 1) });
};

/**
 * Estado do burst de destaque (0→1 ao longo de ~9 quadros).
 * Retorna distância interna/externa relativas para os traços e opacidade.
 */
export const burst = (frame: number, at: number, duration = 9) => {
  const t = interpolate(frame, [at, at + duration], [0, 1], clamp);
  return {
    active: frame >= at && frame <= at + duration,
    inner: interpolate(t, [0, 1], [0.55, 1.25], { easing: Easing.out(Easing.cubic) }),
    outer: interpolate(t, [0, 0.35, 1], [0.7, 1.45, 1.55], { easing: Easing.out(Easing.cubic) }),
    opacity: interpolate(t, [0, 0.7, 1], [1, 1, 0]),
  };
};

/**
 * Mergulho: zoom exponencial em direção a um ponto do mundo.
 * Use com cameraAt (ease "in") — aqui só calculamos o zoom-alvo para
 * o ponto preencher a tela inteira.
 */
export const zoomToFill = (objectRadius: number): number =>
  Math.hypot(VIDEO.width, VIDEO.height) / 2 / Math.max(1, objectRadius);

/** Centro da tela (atalho). */
export const screenCenter = CENTER;
