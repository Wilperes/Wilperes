/**
 * Paleta do motor — extraída por quantização de quadros das referências
 * e ajustada para as regras do estilo (fundo escuro profundo + acentos saturados).
 */
export const PALETTE = {
  // Fundos (espaço profundo). Medido nas referências: #00011D, #0A034B, #26033B.
  bg: {
    void: "#0B0E17",
    deep: "#13182B",
    indigo: "#140A4B",
    violet: "#26103F",
    navy: "#0A1A5C",
  },
  // Acentos saturados.
  cyan: "#3FE0F0",
  ice: "#9CF3FF",
  magenta: "#E5177A",
  pink: "#FF4F9A",
  solar: "#F39D30",
  orange: "#FF6B2C",
  yellow: "#FFD23F",
  purple: "#7B3FE4",
  lavender: "#A99BFF",
  blue: "#2A3FE0",
  green: "#3DDC84",
  white: "#F4F1FF",
  // Pele/biologia (referência "Why do we itch").
  skin: "#FABE95",
  flesh: "#E93274",
} as const;

type RGB = [number, number, number];

const clamp = (v: number, lo = 0, hi = 255) => Math.min(hi, Math.max(lo, v));

export const hexToRgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const rgbToHex = ([r, g, b]: RGB): string =>
  "#" + [r, g, b].map((v) => Math.round(clamp(v)).toString(16).padStart(2, "0")).join("").toUpperCase();

/** Mistura linear entre duas cores (t=0 → a, t=1 → b). */
export const mix = (a: string, b: string, t: number): string => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
};

type HSL = [number, number, number];

export const rgbToHsl = ([r, g, b]: RGB): HSL => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};

export const hslToRgb = ([h, s, l]: HSL): RGB => {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
};

/** Gira o matiz `h` em direção a `target` (graus) por no máximo `deg`. */
const hueToward = (h: number, target: number, deg: number) => {
  let diff = ((target - h + 540) % 360) - 180;
  diff = Math.max(-deg, Math.min(deg, diff));
  return (h + diff + 360) % 360;
};

/**
 * Sombra sólida: 20–30% mais escura (regra do estilo).
 * Como nas referências, a sombra NUNCA é cinza nem marrom: o matiz gira
 * em direção ao magenta-roxo (≈285°) e a saturação se mantém alta.
 */
export const shade = (color: string, amount = 0.25): string => {
  const [h, s, l] = rgbToHsl(hexToRgb(color));
  return rgbToHex(hslToRgb([hueToward(h, 285, amount * 70), Math.min(1, s * (1 + amount * 0.3)), l * (1 - amount * 1.1)]));
};

/** Luz sólida: clareia e gira o matiz levemente para o quente (amarelo ≈ 50°). */
export const light = (color: string, amount = 0.2): string => {
  const [h, s, l] = rgbToHsl(hexToRgb(color));
  return rgbToHex(hslToRgb([hueToward(h, 50, amount * 40), s, Math.min(0.97, l + (1 - l) * amount * 1.4)]));
};

/** Três tons prontos para sombreamento duro: luz, base e sombra. */
export const tones = (base: string, shadowAmount = 0.25, lightAmount = 0.18) => ({
  light: light(base, lightAmount),
  base,
  shadow: shade(base, shadowAmount),
});
