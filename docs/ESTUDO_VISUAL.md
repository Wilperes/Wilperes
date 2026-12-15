# Estudo visual: referências de Shorts no estilo 2.5D flat

Três vídeos analisados quadro a quadro (1080x1920, 60fps na origem):

| # | Vídeo | Duração | Cortes secos | Tom dominante |
|---|-------|---------|--------------|---------------|
| V1 | *We Are Making a Video Game* (trailer Star Birds) | 59,9s | 5 | índigo/roxo + laranja |
| V2 | *Why Do We Itch?* | 60,2s | 7 | pele pêssego + magenta + azul-marinho |
| V3 | *Planets Around Black Holes* | 75,9s | 4 | preto-azulado + laranja/amarelo + ciano |

Método: folhas de contato a 1 quadro/s; rajadas a 5 quadros/s nos momentos-chave; medição a 60fps; detecção de corte (`scdet`); correlação de fase entre quadros (10/s) para medir a câmera; quantização de cor (8 cores, *median cut*) para a paleta.

---

## 1. Câmera

**Dados medidos**
- Quadros praticamente estáticos: **0,5% (V1), 0% (V2), 1,7% (V3)**. Na prática, nada para.
- Cortes secos: só **4 a 7 por minuto**. A média entre cortes fica entre 6,5 e 7,2s. A câmera faz a montagem.
- **Whip pans** (panorâmicas rápidas): deslocam de **200 a 1.000px em 0,3 a 0,7s** (9 a 21 quadros a 30fps), sempre com aceleração e frenagem (ease-in-out forte).
- **Deriva lenta** entre um movimento e outro: push-in de **~1 a 2% de zoom por segundo** e/ou translação de 100 a 250px ao longo de 1 a 2s.

**Linguagem de câmera observada**
1. **Push-in contínuo** no assunto enquanto o narrador fala (V3: o "Blanet" cresce ~2% em 1s).
2. **Whip pan para revelar o próximo assunto** dentro do mesmo cenário (V2: lagoa → personagem; V1: asteroide → asteroide).
3. **Mergulho (zoom-through)**: a câmera entra em um objeto até ele virar o fundo da cena seguinte (V3: buraco negro → disco de acreção → céu do planeta).
4. **Recuo para revelar escala** (V3: planeta → sistema inteiro → galáxia).
5. **Pan vertical** para descer em camadas (V2: pele → derme → nervos, como um corte anatômico).
6. **Câmera nunca quica.** As molas são só para os objetos. A câmera usa curvas bezier.

→ Implementado em `src/engine/camera.ts` (`cameraAt`, `withDrift`, `CAMERA_EASE.whip`, `impactShake`) e ligado por padrão em `<Stage drift>`.

## 2. Profundidade (2.5D)

- **Pelo menos 3 planos sempre.** V1: estrelas longe → asteroides roxos médios → asteroide laranja (assunto) → pássaros-astronauta cortando a borda da tela (primeiro plano grande). V2: céu → árvores e lagoa → rochas e folhas grandes nos cantos.
- O **primeiro plano é grande, escuro e cortado pela borda**: emoldura o assunto e passa mais rápido na panorâmica.
- O **fundo é menos saturado e mais escuro**. O assunto concentra a saturação e o contraste.
- Nenhum desfoque de profundidade. A distância é dada por **escala, valor (claro/escuro) e velocidade de paralaxe**.

→ `layerTransform(cam, depth)`: depth 0 = infinito, 1 = assunto, >1 = primeiro plano. Zoom e translação são escalados pela profundidade.

## 3. Movimento e animação

**Entradas**
- Objetos surgem com **escala + mola** (leve overshoot), quase sempre junto com uma subida curta.
- Grupos entram em **cascata**: V3 mostra a grade de 4 personagens; V1, os ícones da barra de construção.
- **Troca de estado = troca seca em 1 quadro + "burst"** de 8 traços radiais por ~0,3s. Medido a 60fps no V3: planeta → lápide, burst de ciano ou vermelho. Não há *morph*: o impacto vem do burst.
- **Etiquetas** (ex.: "Blanet", "17 Light-Hours", "1 Year") entram por **máscara (wipe)** da esquerda, em ~0,25s, às vezes com um subtítulo menor por baixo.
- **Linhas e medidas crescem** da origem ao destino (linha magenta "17 Light-Hours", linha divisória "1 Year | 1,000 Years").
- **Caminhos tracejados animados** (nervos em V2, ondas em V3) mostram sinal e fluxo: os traços correm ao longo do caminho.

**Idle (nada fica parado)**
- Planetas e personagens flutuam com seno, **cada um com fase diferente**.
- Personagens-objeto **piscam** (~4 quadros) e mudam de expressão no ritmo da fala.
- Estrelas cintilam, e partículas e asteroides derivam.

**Atuação**
- Personagens são formas geométricas com **rosto mínimo** (dois olhos grandes com brilho e uma boca em crescente). A emoção vem da forma dos olhos e da boca, e de **acessórios** (óculos escuros no V3, capacete no V1).
- Ação física com **squash & stretch** e *anticipation* (o peixe saltando no V2, o mosquito pousando).

→ `src/engine/motion.ts`: `pop`, `popOut`, `enter`, `stagger`, `float`, `float2D`, `breathe`, `sway`, `squash`, `blink`, `twinkle`.
→ `src/engine/transitions.ts`: `burst`, `wipe`, `irisOpen`/`irisClose`, `zoomToFill`.

## 4. Estilo e forma

- **Sem contorno.** Os objetos se separam só por contraste de valor e de matiz.
- **Geometria arredondada:** círculos, cápsulas, blobs e polígonos de canto arredondado. Até os "raios" e traços são cápsulas.
- **Sombra dura** em 2 ou 3 tons. Nos planetas, um disco de sombra deslocado na diagonal deixa um **crescente de luz** em cima à esquerda. Nos objetos com faces, um corte diagonal (metade luz, metade sombra).
- **A sombra gira o matiz:** laranja → vermelho-magenta, azul → roxo. Nunca fica cinza ou marrom. Exemplo medido no V3: planeta laranja `#F39D30`, sombra `#B22F4F`.
- **Brilho só em fonte de luz:** sóis, estrelas, disco de acreção, faíscas, telas. Fora isso, o objeto é chapado.
- **Texturas mínimas:** crateras côncavas (sombra no lado de cima), pintas e listras em tom vizinho.

→ `<Shaded>` (modo `offset` ou `split`), `<Planet>`, `<Ring>`, `<Blob>`, `<Hexagon>`, `<Capsule>`, `<DashedPath>`, `<Face>`, `<Glow>`, `<StarField>`.

## 5. Paleta medida

| Uso | Cores medidas (quantização) | No motor |
|-----|-----------------------------|----------|
| Espaço profundo | `#00011D` `#00012B` `#0A034B` `#26033B` | `bg.void #0B0E17`, `bg.deep #13182B`, `bg.indigo`, `bg.violet` |
| Sol, planeta quente | `#F39D30` `#B22F4F` `#7A1D58` | `solar`, `orange`, `yellow` |
| Pele e biologia (V2) | `#FABE95` `#E93274` `#C01268` `#00155C` | `skin`, `flesh`, `magenta`, `bg.navy` |
| Clínico e calmo (V2) | `#C2F5F6` `#BAFED9` `#984AB1` | `ice`, `green`, `purple` |
| Jogo (V1) | `#130A6B` `#1B3EA3` `#678CC9` `#BF5E4F` | `blue`, `lavender` |

Regra de contraste: **fundo escuro e frio**, assunto **quente e saturado**, acento complementar (ciano contra laranja, magenta contra verde).

## 6. Composição vertical (9:16)

- O assunto fica entre **y ≈ 300 e y ≈ 1350**. A legenda fica em **y ≈ 1500**, centralizada, com palavras curtas que trocam no ritmo da fala.
- Na largura cabem **1 assunto grande ou 2 a 4 pequenos em grade** (V3, grade 2x2).
- Elementos de primeiro plano ocupam cantos e bordas para emoldurar.
- O título de abertura fica no topo (y ≈ 150 a 250) com a palavra-chave em cor de acento (V3: "Black Hole" em vermelho).

## 7. Ritmo e montagem

- **Um "beat" visual a cada 1 a 2s**: algo entra, troca ou se move, acompanhando a frase.
- Cortes secos só nas mudanças de assunto. Os ganchos vêm do *match cut* (mesmo personagem, outro enquadramento) ou da íris (V1: o blob preto engole a tela → "You never know").
- O final tem logo e título com **pop em cascata das letras**, com o cenário-herói atrás.

---

## O que o motor ainda não tem (para as próximas cenas)

- Componente de **legenda** palavra a palavra sincronizada com áudio/tempo.
- **Personagens** articulados (membros em cápsula com cinemática simples).
- **Transição de íris com blob** e **divisória diagonal serrilhada** como componentes prontos (as funções de progresso já existem).
- Biblioteca de **cenários** (horizonte de planeta em faixas, corte anatômico de pele, floresta em camadas).
