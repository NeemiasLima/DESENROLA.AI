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
| Kits (quais potes, preço) | `KITS`, em `src/dados/linhas.js` |
| Balanço do cabelo na abertura | `src/visual/cabelo.js` |
| Curvaturas, textos e produto sugerido | `src/dados/fios.js` |
| Regras da sacola | `src/estado/carrinho.js` |
| Duração de cada cena na rolagem | `src/animacao/rolagem.js` |
| Transição de mechas entre cenas | `src/visual/varredura.js` |
| Posição e giro dos potes | `src/visual/palco3d.js`, função `pose` |
| Mechas 3D do seletor | `src/visual/mechas3d.js` |
| Pote 3D da compra | `src/visual/visualizador.js` |

### Criar um sabor ou trocar um pote

Todas as linhas usam a mesma forma (`assets/modelos/pote.glb` e `creme.glb`). Um sabor novo é um bloco em `src/dados/linhas.js` com `cores.pote`, `cores.tampa` e a arte em `assets/img/rotulo-<id>.webp`, mais as imagens de cenário. Para um pote com forma própria, preencha `midia.modelo` com um GLB que tenha os nós `corpo` e `rotulo` (`tampa` e `creme` são opcionais). Os oito potes completos, já pintados, estão em `ferramentas/modelos-completos/`.

### Modo leve

Celulares e aparelhos modestos recebem menos nitidez, plástico mais simples, menos mechas e menos camadas, e a nitidez cai sozinha se os quadros atrasarem (`src/visual/aparelho.js`). Para comparar, abra com `?qualidade=leve` ou `?qualidade=alta`.

## O que é 3D de verdade e o que é imagem

- **3D em tempo real:** os oito potes (GLB próprio, com tampa que abre), as mechas do seletor, as molinhas e as presilhas da abertura.
- **Render 2D feito a partir de cenas 3D próprias:** cenários, cerejas, morango, chocolate, coco, abacate, gota, estrela, bolha, mechas soltas, escova, nuvens e porção de creme. As versões `perto-*` são desfocadas e ficam em primeiro plano, para dar profundidade.
- **Fotos geradas por IA (Higgsfield, modelo Soul 2):** a modelo da abertura e o trio do final. São pessoas fictícias. As fotos da compra foram geradas por IA e enviadas pelo dono do projeto, menos a da Nutrição Intensa, gerada no Higgsfield (Nano Banana 3) com o nosso pote montado na mão; quando o rótulo sai errado, `corrigir-rotulo.py` cola o original; para incluir outro sabor, prepare `modelo-<id>.webp` e marque `foto: true` em `src/dados/linhas.js`. O balanço do cabelo é uma distorção da foto, limitada pela máscara `modelo-mapa.webp`; não é cabelo 3D.

## Refazer os ativos

Os scripts em `ferramentas/` usam Blender como módulo Python (`pip install bpy pillow`) e Playwright.

```
node   ferramentas/rotulos/gerar-rotulos.cjs <rotulos>
python ferramentas/blender/produtos.py glb <rotulos> assets/modelos   # pede os rótulos também em .jpg
python ferramentas/blender/produtos.py pote morango <rotulos> <png>/pote-morango.png
python ferramentas/blender/cenas.py morango largo <png>/morango-largo.png 92 36
python ferramentas/converter-imagens.py <png> - assets/img
python ferramentas/montar-imagens.py <potes> <objetos> assets/img           # kits e primeiro plano
node   ferramentas/compactar-glb.mjs <glb-do-blender> ferramentas/modelos-completos
node   ferramentas/separar-pote.mjs <glb-do-blender>/power.glb assets/modelos
python ferramentas/fotos/recortar-croma.py <foto-fundo-verde.png> <recorte.png>
python ferramentas/fotos/preparar-sabores.py <recortes> assets/img coco
python ferramentas/fotos/preparar.py <modelo.png> <trio.png> assets/img
```

Testes: com o site no ar, `node ferramentas/testes.cjs http://localhost:5173/`.

## Falta fazer

1. **Aparelhos reais:** medir fluidez em celulares de entrada, Safari e Firefox. Até aqui só houve teste em Chromium.
2. **Fotos:** se a loja for ao ar, decidir entre manter as imagens de IA ou fazer um ensaio próprio.
3. **Venda:** nomes, preços, descontos e recomendações são demonstrativos; faltam estoque, frete e pagamento.

## Licenças

Fontes Lilita One e Rubik (SIL Open Font License 1.1). Three.js (MIT). Rótulos, modelos 3D e cenários foram criados para este projeto. Nenhum arquivo, logotipo ou rótulo do vídeo de referência foi usado.
