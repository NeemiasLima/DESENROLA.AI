# VÉRÉLLE, maison de parfums

Site de uma perfumaria de luxo **fictícia**: campanha cinematográfica, frascos 3D em tempo real, vitrine, sacola e checkout de demonstração.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera dist/, estático, serve em qualquer hospedagem
```

## Direção de arte

O vídeo de referência manda no ritmo e nos gestos; as três imagens, na matéria (vidro espesso, metal, rótulo em foil, flores).

| No vídeo | Aqui |
|---|---|
| Névoa sai do frasco sobre cor cheia, marca no centro, cortina creme sobe | abertura: o frasco espera o 3D carregar, solta a névoa e a cortina varre a tela |
| Frasco inclinado flutuando entre flores gigantes, com flor, gota e pétalas soltas | hero em 3D: o vidro refrata o próprio jardim; a gota escorre do fim do título |
| Título em duas vozes: sans apertada e serifa itálica pesada | DM Sans e Playfair Display itálica |
| Pílula do menu marca a seção | a pílula desliza conforme a rolagem |
| Seções em campos de cor, com fitas e foto em quadro arredondado | a campanha entra em tela cheia e recolhe até virar quadro ao lado do nome |
| Cartão: cor nasce no cursor, frasco inclina, disco "ver", pílula e botão + | igual, na perfumaria e nas coleções |
| Página do produto: cor de ponta a ponta, letras em contorno, anel com estrela, notas em vidro, régua com setas | igual, com o frasco girável em 3D |
| Varredura inclinada em dois tons entre produtos | igual, na cor do próximo perfume |
| Marca gigante no rodapé | igual, sobre roxo |

Cada coleção tem um molde próprio: Homme é coluna, Femme é disco, Essence é gema, Intense é bloco. A base de todos é esculpida em V e o líquido completa o desenho. O segundo perfume de cada coleção tem tampa e rótulo próprios (`tampaForma` e `rotuloForma` em `frascos.json`).

## O que é 3D de verdade e o que é imagem

| Elemento | O que é |
|---|---|
| Frasco do hero | **3D em tempo real.** GLB modelado no Blender, desenhado em Three.js; o scroll move a câmera |
| Frasco na página de cada perfume (8) | **3D em tempo real.** Um GLB por perfume; gira com arraste ou setas |
| Interior do frasco (líquido, cavidade em V, tubo) | **3D calculado, não está no GLB.** Um shader traça os raios de luz dentro do vidro a partir das medidas em `frascos.json`. O nível do líquido oscila quando o frasco gira |
| Pétalas que caem no hero | **3D em tempo real.** Um GLB repetido 30 vezes (14 no celular), passando por trás e pela frente do frasco |
| Poeira dourada | partículas 3D |
| Névoa da abertura | efeito 2D em canvas; o frasco ali é imagem |
| Jardim do hero | **imagem estática** num plano atrás do frasco. O vidro refrata essa imagem, mas as flores não têm volume no navegador |
| Flor, gota e as duas pétalas grandes do hero | imagens recortadas, com paralaxe |
| Frascos nos cartões, na régua e na sacola | imagens recortadas |
| Coleções, famílias olfativas, matéria, "Ver campanha" | imagens estáticas |
| Hero com movimento reduzido ou sem WebGL | imagens (jardim e frasco recortado) no lugar do 3D |

Todas as imagens são renders feitos no Blender com os mesmos frascos. Não são fotografias e não são geradas por IA. Flores, pedras, seda, âmbar, madeira, laranja, água e especiarias foram modelados por código em `estudio/natureza.py`.

## Organização

```
estudio/            estúdio 3D (Blender via Python)
  frasco.py         modela os frascos
  natureza.py       flores, pedra, seda, água, resina, madeira, cítricos, especiarias
  cenas.py          as cenas da campanha, o jardim e os recortes
  exportar_glb.py   gera public/modelos/*.glb
  otimizar.py       PNG -> WebP em public/campanha
src/
  dados/            frascos.json (medidas e cores, usadas pelo site e pelo Blender), catálogo, textos
  tres/             vidro em GLSL, luz, estúdio, cena do hero, palco do perfume
  secoes/           capítulos da página inicial
  camadas/          perfume, coleção, sacola, checkout, institucional
  componentes/      marca, cabeçalho, névoa, cursor, cartão, trilho, diálogo
  estado/           sacola e favoritos (localStorage), endereço e filtros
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
- `prefers-reduced-motion`: sem névoa, sem câmera, sem rolagem suave e sem transições.
- O som da névoa é sintetizado no navegador e vem desligado; o botão fica no cabeçalho.
- Camadas usam `<dialog>` nativo: foco preso, Esc fecha, fundo inerte. Famílias olfativas funcionam pelas setas do teclado.

## O que é demonstrativo

Marca, perfumes, preços, redes sociais e atendimento são fictícios. O checkout não pede cartão, não envia dados e não cria pedido.

Fontes DM Sans, Playfair Display e Cormorant Garamond (rótulo e logotipo), licença SIL OFL.
