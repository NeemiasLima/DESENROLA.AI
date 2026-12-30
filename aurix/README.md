# AURIX, Engenharia & Construção

Site institucional cinematográfico em 3D. Marca **fictícia**, criada para portfólio.

```bash
npm install
npm run dev       # desenvolvimento
npm run build     # verificação de tipos + produção em dist/
npm run preview
```

Parâmetros de URL: `?q=high|medium|low` fixa a qualidade gráfica; `?nogl` força a versão sem WebGL.

## Colocar no ar (Netlify)

1. **Add new site → Import an existing project → GitHub** e escolha este repositório.
2. Em **Branch to deploy**, a branch onde está a pasta `aurix`. Em **Base directory**, `aurix`.
3. **Deploy**. O comando, a pasta publicada e o cache vêm de `netlify.toml`.

A imagem de prévia (`public/compartilhar.jpg`, gerada por `scripts/share.mjs`) usa o endereço que a Netlify informa no build. Em outra hospedagem, defina `SITE_URL=https://seu-dominio` antes de `npm run build`.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/data` | Textos, roteiro da jornada (`journey.ts`), geometria da marca, tamanhos dos assets |
| `src/lib` | Rolagem (Lenis + ScrollTrigger), qualidade, estado, progresso de carregamento |
| `src/sections`, `src/ui` | Seções, navegação, loader, desenhos técnicos em SVG |
| `src/three/scenes` | Uma cena por arquivo, carregada sob demanda |
| `src/three/parts` | Torre, estrutura, interior, máquinas, mobiliário |
| `scripts` | Pipeline de assets (esqueletos, texturas, otimização, renders) |
| `dev` | Ferramentas de captura e teste (Playwright) |
| `assets-originais` | Modelos recebidos, intocados |

A duração de cada capítulo da jornada é um número em `src/data/journey.ts`.

## Auditoria dos modelos

| Modelo | Situação encontrada | Uso |
|---|---|---|
| office-tower | Casca com 1.443 peças soltas, 13 pavimentos-tipo de 3,70 m, **sem interior** | Fachada montada peça a peça pelo shader, sem deformar o modelo |
| tower-crane, excavator, wheel-loader, dump-truck | Hierarquia mecânica real, **sem clipes** | Movidos pelos pivôs originais; os cilindros hidráulicos se realinham a cada quadro |
| construction-worker-rigged | 24 ossos, clipes `walk` e `run`, 300 mil triângulos, 14 MB, traço estilizado | Simplificado para 30 mil triângulos e 0,9 MB |
| female-construction-worker, construction-worker-character | Os mais realistas, **sem esqueleto** | Esqueleto e pesos criados em `scripts/build_workers.py` |
| hammering | Captura de movimento em corpo sem roupa | Movimento transferido para os trabalhadores |
| concrete-frame-build | Quatro pavimentos com fôrmas e elevador | Cena da equipe |
| factory-hall, skyscraper-under-construction | Ponte rolante e lança móveis | Projetos Industrial e Structures |
| raft-foundation, precast-column, steel-beams | Peças técnicas | Engenharia, estoque do canteiro e carga do guindaste |
| office-floor-shell, open-plan-office-interior | 24 x 16 m com núcleo central; e malha única de baixa definição | **Não usados**: não cabem no vão da fachada. O interior foi modelado na medida exata da torre |

Texturas de concreto, solo, asfalto, drywall e madeira são geradas por `scripts/build_textures.py`. HDRIs: Poly Haven (CC0), via `@pmndrs/assets`.

## Linguagem visual

- **Placa** (`.plate`): Archivo estreita em caixa-alta, para títulos. As quebras são escritas no texto com `<Lines of={[...]} />`; nenhuma linha de título começa em minúscula. **Texto** em peso regular. **Dados** em peso leve e estreito.
- **Faixa de legenda** (`.sheet`): como o selo de uma prancha técnica, concentra etapa, descrição e altura da obra.
- **Cota**: menu ativo, links secundários (`.lnk`) e medidas 3D (`cota()` em `parts/kit.ts`) usam a mesma linha com arremates.
- **Chapa chanfrada** (`.btn`, `.nav-cta`): o corte de canto vem das letras U e R. O laranja cheio fica para a ação principal.
- Movimento: `hoist` (título içado por trás de uma aresta) e `wipe` (dados descobertos na direção da leitura).
- O menu some ao rolar para baixo e volta ao rolar para cima.

## Caminhão do prólogo

`public/assets/vehicles/semi.glb` é um modelo próprio (cavalo mecânico europeu + carreta porta-contêiner 40' HC), sem marca de fabricante, gerado por código em `scripts/truck/`:

1. `model.py` desenha as chapas da cabine em 2D e as aplica sobre uma superfície curva (Blender como módulo Python, `pip install bpy shapely triangle`).
2. `bake.py <pasta> tractor|trailer|container|wheels|shadow` calcula cor, sujeira, oclusão e rugosidade em Cycles.
3. `pack.mjs <pasta> <saida.glb> <sombra.webp>` simplifica (82 mil triângulos), liga as texturas e comprime.

## Desempenho

- Nível escolhido pelo aparelho (`src/lib/quality.ts`): alto em placa dedicada ou Apple Silicon, médio em vídeo integrado, celular em telas de toque e leve só com pouca memória. `?q=high|medium|mobile|low` força um nível.
- Parado, o 3D é desenhado na densidade da própria tela. Rolando, cada cena usa a fração que o aparelho sustenta, medida uma vez com a tela parada (`bench` em `Stage.tsx`, piso de 62%).
- Sombras refeitas a cada 2 a 4 quadros; parado, a cena anima a 30 qps.
- Shaders, texturas, malhas e luz do céu são preparados com a rolagem parada (`stops` de cada cena).
- `node dev/smooth.mjs <url>` mede o intervalo entre quadros rolando a jornada; `dev/cost.mjs` e `dev/progs.mjs` mostram custo e compilações por momento.

## Limitações conhecidas

- Testado em Chromium com renderização por software. Fluidez em placa de vídeo e celulares reais ainda precisa ser medida; há ajuste automático de resolução.
- Os modelos de trabalhadores não têm ossos nos dedos nem expressão facial: as mãos não fecham por completo nas ferramentas.
- O viaduto (Infra), o mobiliário e o entorno urbano foram modelados em código.
- O formulário não envia nada: copia o briefing, porque a empresa não existe.
