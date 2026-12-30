import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  optimizeDeps: {
    include: ['react', 'react-dom/client', '@react-three/fiber', '@react-three/drei', 'gsap', 'gsap/ScrollTrigger', 'lenis', 'three', ...['loaders/GLTFLoader', 'loaders/KTX2Loader', 'loaders/EXRLoader', 'libs/meshopt_decoder.module', 'utils/SkeletonUtils', 'utils/BufferGeometryUtils', 'geometries/RoundedBoxGeometry'].map((m) => `three/examples/jsm/${m}.js`)],
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
  },
})
