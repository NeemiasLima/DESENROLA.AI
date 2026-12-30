import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Redes sociais exigem endereço completo na imagem de prévia. A Netlify informa o domínio em URL durante o build.
const site = (process.env.SITE_URL ?? process.env.URL ?? '').replace(/\/$/, '')
const share = { name: 'endereco-do-site', transformIndexHtml: (html: string) => html.replaceAll('%SITE%/', site ? `${site}/` : './') }

export default defineConfig({
  base: './',
  plugins: [react(), share],
  optimizeDeps: {
    include: ['react', 'react-dom/client', '@react-three/fiber', '@react-three/drei', 'gsap', 'gsap/ScrollTrigger', 'lenis', 'three', ...['loaders/GLTFLoader', 'loaders/KTX2Loader', 'loaders/EXRLoader', 'libs/meshopt_decoder.module', 'utils/SkeletonUtils', 'utils/BufferGeometryUtils', 'geometries/RoundedBoxGeometry'].map((m) => `three/examples/jsm/${m}.js`)],
  },
  build: {
    target: 'es2022',
    assetsDir: 'app', // código com hash no nome: cache permanente, separado dos modelos em /assets
    chunkSizeWarningLimit: 1200,
  },
})
