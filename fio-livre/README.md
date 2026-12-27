# Fio Livre · Solta o cabelo

Loja-conceito de creme de pentear. HTML, CSS e JavaScript, com Three.js carregado só quando o navegador suporta 3D.

## Abrir

- **Mais simples:** dois cliques em `index.html`. Nada para instalar.
- **Com servidor** (recomendado, carrega menos dados): `npm install` e `npm start`, depois abra http://localhost:5173.
- **Editar:** `npm run dev` recompila ao salvar. Depois de mudar algo em `src/` ou em `assets/modelos/`, rode `npm run build`.
- **Publicar:** suba `index.html`, `css/` e `assets/` para qualquer hospedagem estática.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Nome, preço, texto, cores e mídia de um produto | `src/dados/linhas.js` |
| Curvaturas, textos e produto sugerido | `src/dados/fios.js` |
| Regras da sacola | `src/estado/carrinho.js` |
| Duração de cada cena na rolagem | `src/animacao/rolagem.js` |
| Transição de mechas entre cenas | `src/visual/varredura.js` |
| Posição e giro dos potes | `src/visual/palco3d.js`, função `pose` |
| Mechas 3D do seletor | `src/visual/mechas3d.js` |
| Pote 3D da compra | `src/visual/visualizador.js` |

### Trocar um pote por outro modelo 3D

Coloque o arquivo em `assets/modelos/` e aponte `midia.modelo` em `src/dados/linhas.js`. O GLB deve ter os nós `corpo` e `rotulo`; `tampa` e `creme` são opcionais e habilitam o "Abrir o pote". O tamanho é ajustado sozinho. `midia.recorte` é a imagem usada antes do 3D carregar ou sem WebGL.

## O que é 3D de verdade e o que é imagem

- **3D em tempo real:** os seis potes (GLB próprio, com tampa que abre), as mechas do seletor e as molinhas da abertura.
- **Render 2D feito a partir de cenas 3D próprias:** cenários, cerejas, gota, estrela, bolha, mechas soltas e porção de creme.
- **Foto recortada:** a modelo. O recorte veio de `campanha.png`, que cortava o topo da cabeça, tinha marcadores de carrossel e o pote na frente do cabelo. O topo do cabelo e as partes cobertas foram reconstruídos com os cachos da própria imagem. É uma solução provisória até haver uma foto inteira em alta resolução.

## Refazer os ativos

Os scripts em `ferramentas/` usam Blender como módulo Python (`pip install bpy pillow`) e Playwright.

```
node   ferramentas/rotulos/gerar-rotulos.cjs <rotulos>
python ferramentas/blender/produtos.py glb <rotulos> assets/modelos   # pede os rótulos também em .jpg
python ferramentas/blender/produtos.py pote morango <rotulos> <png>/pote-morango.png
python ferramentas/blender/cenas.py morango largo <png>/morango-largo.png 92 36
python ferramentas/converter-imagens.py <png> - assets/img
```

Testes: com o site no ar, `node ferramentas/testes.cjs http://localhost:5173/`.

## Falta fazer

1. **Ativos 3D:** acabamento fino dos potes (textura do plástico, relevo na tampa) e transformar cerejas, morango, chocolate, estrela e gota em GLB.
2. **Recortes:** foto original da modelo, inteira, com 3000 px ou mais e fundo transparente. De preferência também em 2 ou 3 poses.
3. **Transições:** ajustar ritmo e desenho das mechas vendo em aparelhos reais; dar movimento ao cabelo da modelo.
4. **Desempenho:** medir em celulares de entrada e comprimir os GLBs (cerca de 400 KB cada).
5. **Loja:** os textos, preços e recomendações são demonstrativos; falta ligar estoque, frete e pagamento.

## Licenças

Fontes Lilita One e Rubik (SIL Open Font License 1.1). Three.js (MIT). Rótulos, modelos 3D e cenários foram criados para este projeto. Nenhum arquivo, logotipo ou rótulo do vídeo de referência foi usado.
