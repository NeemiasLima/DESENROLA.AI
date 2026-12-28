# VÉRÉLLE, maison de parfums

Site de uma perfumaria de luxo **fictícia**: campanha cinematográfica, frascos 3D em tempo real, vitrine, sacola e checkout de demonstração.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera dist/, estático, serve em qualquer hospedagem
```

## Direção de arte

O que foi lido nas referências e como virou regra:

| Referência | Padrão | No site |
|---|---|---|
| Frasco rubi, dois quadros | mesma peça, plano aberto e macro; papel com foil | hero vai do plano aberto ao macro de tampa, rótulo e base |
| Frasco com névoa e flores | fundo quase preto, uma luz quente, piso espelhado | toda cena tem um clarão atrás, duas tiras de luz e reflexo no piso |
| Hero com eclipse | frasco monumental ao centro, texto ao redor | título dividido em volta do frasco |
| Vídeo | palco com a cor de cada produto, varredura entre eles, régua de miniaturas, título por linhas | página de cada perfume |

**O V é a ideia central.** Ele é o símbolo, está no foil do rótulo, é esculpido na base de vidro dos frascos (o líquido completa o desenho) e é a forma de todas as transições.

Cada coleção tem um molde próprio: Homme é coluna, Femme é disco, Essence é gema, Intense é bloco.

## O que é 3D de verdade e o que é imagem

| Elemento | O que é |
|---|---|
| Frasco do hero | **3D em tempo real.** GLB modelado no Blender, desenhado em Three.js; o scroll move a câmera |
| Frasco na página de cada perfume (8) | **3D em tempo real.** Um GLB por perfume; gira com arraste ou setas |
| Interior do frasco (líquido, cavidade em V, tubo) | **3D calculado, não está no GLB.** Um shader traça os raios de luz dentro do vidro a partir das medidas em `frascos.json`. O nível do líquido oscila quando o frasco gira |
| Piso do hero e dos perfumes | reflexo real da cena no computador; no celular reflete só a luz, sem o frasco |
| Poeira e fumaça do hero | partículas 3D; a fumaça é um efeito 2D no fundo |
| Coleções, famílias olfativas, matéria, cartões, miniaturas | **Imagens estáticas.** Renders feitos no Blender com os mesmos frascos. Não são fotografias e não são geradas por IA |
| "Ver campanha" na página do perfume | imagem estática |
| Hero com movimento reduzido ou sem WebGL | imagem estática (`abertura.webp`) no lugar do 3D |

Flores, pedras, seda, âmbar, madeira, laranja, água e especiarias foram modelados por código em `estudio/natureza.py`.

## Organização

```
estudio/            estúdio 3D (Blender via Python)
  frasco.py         modela os frascos
  natureza.py       flores, pedra, seda, água, resina, madeira, cítricos, especiarias
  cenas.py          as 24 cenas da campanha
  exportar_glb.py   gera public/modelos/*.glb
  otimizar.py       PNG -> WebP em public/campanha
src/
  dados/            frascos.json (medidas e cores, usadas pelo site e pelo Blender), catálogo, textos
  tres/             vidro em GLSL, luz, estúdio, cena do hero, palco do perfume
  secoes/           capítulos da página inicial
  camadas/          perfume, coleção, sacola, checkout, institucional
  componentes/      marca, cabeçalho, imagem, cartão, diálogo
  estado/           sacola (localStorage), endereço e filtros
```

Para refazer as imagens:

```bash
pip install bpy pillow
python estudio/cenas.py todas          # ou: python estudio/cenas.py femme --rapido
python estudio/exportar_glb.py
python estudio/otimizar.py
```

## Desempenho e acesso

- Three.js e os modelos só são baixados depois do conteúdo da página. Imagens fora da tela esperam a rolagem.
- O 3D para de desenhar fora da tela e em aba oculta. Se a placa de vídeo não acompanha, a resolução cai sozinha.
- `prefers-reduced-motion`: sem câmera, sem rolagem suave, coleções empilhadas, transições desligadas.
- Camadas usam `<dialog>` nativo: foco preso, Esc fecha, fundo inerte. Famílias olfativas funcionam pelas setas do teclado.

## O que é demonstrativo

Marca, perfumes, preços, redes sociais e atendimento são fictícios. O checkout não pede cartão, não envia dados e não cria pedido.

Fontes Cormorant Garamond e Montserrat, licença SIL OFL.
