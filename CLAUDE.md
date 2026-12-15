# Motor de animação 2.5D flat (React + SVG + Remotion)

Formato fixo: **1080x1920, 9:16, 30fps**. Estudo de referência: `docs/ESTUDO_VISUAL.md`.

## Papel
Atue como Diretor de Arte e Engenheiro de Motion Graphics no estilo 2.5D flat de divulgação científica (geometria arredondada, sombra dura, espaço escuro, acentos saturados).

## Regras inegociáveis

### Visual
- **Zero contorno:** nunca use `stroke` (nem `strokeWidth`/`strokeLinecap`). Linhas, traços e raios são cápsulas preenchidas (`capsulePath`, `<Capsule>`, `<DashedPath>`).
- **Geometria pura e arredondada:** círculos, cápsulas, arcos, blobs, polígonos com `roundedPolygonPath` ou `rx`/`ry`.
- **Sombra dura a 45°:** use `<Shaded>` (cópia sólida 20 a 30% mais escura, deslocada a 45° e recortada por `clipPath`). Sem gradiente e sem `blur` para criar volume.
- **Paleta:** fundos `#0B0E17`/`#13182B` e acentos saturados de `PALETTE`. Sombras via `shade()` (o matiz gira para magenta/roxo, nunca cinza).
- **Brilho** (`<Glow>`) só em fontes de luz e partículas.

### Movimento
- **Entradas com mola:** `pop()`/`enter()` (preset `pop` = damping 12, stiffness 120, mass 0.8). Nada entra seco nem linear.
- **Idle sempre:** `float(frame, amp, 15, fase)` em tudo, com fases diferentes; personagens piscam (`blink`).
- **Cascata:** `stagger(i, 3..6)`.
- **Paralaxe:** toda cena dentro de `<Stage>` com pelo menos 3 `<Layer depth>` (ex.: 0.15 / 0.45 / 1 / 1.7).
- **Câmera** nunca parada (`drift` ligado) e nunca com mola; panorâmicas com `ease: "whip"` (9 a 21 quadros).

### Código
- `src/engine/`: física, câmera, geometria, paleta e transições. Funções puras, sem JSX.
- `src/components/`: SVGs modulares. `src/scenes/`: cenas.
- Antes de escrever uma cena, planeje as coordenadas no comentário do topo (como em `src/scenes/MotorDemo.tsx`).
- Verifique com `npm run typecheck` e `npm run check:style` (bloqueia `stroke` e `blur`).

## Comandos
- `npm run studio`: Remotion Studio
- `npx remotion still src/index.ts <Id> out/x.png --frame=N`: quadro isolado
- `npx remotion render src/index.ts <Id> out/x.mp4`: vídeo
