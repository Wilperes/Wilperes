# Motor de animação 2.5D flat

React + SVG + Remotion · 1080x1920 · 9:16 · 30fps

- Regras do estilo: [`CLAUDE.md`](CLAUDE.md)
- Estudo das referências (câmera, movimento, profundidade, paleta): [`docs/ESTUDO_VISUAL.md`](docs/ESTUDO_VISUAL.md)

```
src/
  engine/        física e utilitários (sem JSX)
    config.ts      formato, zonas seguras, presets de mola, ritmo
    motion.ts      pop, enter, stagger, float, blink, squash...
    camera.ts      quadros-chave de câmera, deriva, whip pan, paralaxe
    geometry.ts    cápsulas, polígonos arredondados, blobs, brilhos
    palette.ts     paleta + shade()/light() com giro de matiz
    transitions.ts burst, wipe, íris, mergulho
  components/    SVGs modulares (Stage/Layer, Shaded, Planet, Face, Tag, Burst...)
  scenes/        cenas (MotorDemo = teste do motor)
public/fonts/    Nunito (SIL Open Font License)
```

```bash
npm install
npm run studio                                            # pré-visualizar
npx remotion render src/index.ts MotorDemo out/demo.mp4   # renderizar
npm run check:style                                       # fiscal: sem stroke/blur
```
