import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { quality, reducedMotion } from '../lib/quality'
import { getUI, live, setUI, views, type View } from '../lib/store'
import { initLoaders, loadGroup } from './assets'
import type { SceneModule } from './scene'
import { at, CHAPTERS, local, range, type Chapter } from '../data/journey'
import { createScene, type SceneId } from './registry'

/** Escolhe a cena certa para a janela visível e o progresso atual. */
function sceneFor(v: View): SceneId {
  if (v.key === 'journey') return local(progressOf(v), 'gate') < 0.995 ? 'prologue' : 'site'
  if (v.key === 'finale') return 'site'
  return v.key
}

/** Com movimento reduzido, a câmera salta entre quadros compostos em vez de viajar. */
const STILLS: Partial<Record<Chapter, number[]>> = { manifest: [0.6], gate: [0.6], terreno: [0.95], fundacao: [0.95], estrutura: [0.95], equipe: [0.7], fachada: [0.5], entrega: [0.55], aproximacao: [0.34], obra: [0.5], acabamento: [0.42, 0.82], interior: [1] }
const still = (p: number) => {
  const ch = CHAPTERS.map((c) => c[0]).find((c) => p <= range(c)[1] + 1e-6) ?? 'interior'
  const s = STILLS[ch] ?? [0]
  return at(ch, s[Math.min(s.length - 1, Math.floor(local(p, ch) * s.length))])
}
function progressOf(v: View) {
  if (v.key === 'finale') return 2 + (reducedMotion ? 1 : live.finale)
  let p = v.p ? v.p() : live[v.key]
  if (reducedMotion) {
    if (v.key === 'journey') p = still(p)
    else if (v.key === 'machines') p = [0.2, 0.5, 0.95][Math.min(2, Math.floor(p * 3))]
    else if (v.key === 'projects') p = (Math.min(3, Math.floor(p * 4)) + 0.4) / 4
    else if (!v.p) p = 0.5
  }
  return p
}

function Director() {
  const { gl, size, setDpr } = useThree()
  const mods = useRef(new Map<SceneId, SceneModule>())
  const failed = useRef(new Set<SceneId>())
  const pending = useRef(new Set<SceneId>())
  const clock = useRef(0)
  const scale = useRef(1)

  useMemo(() => initLoaders(gl), [gl])

  useEffect(() => {
    let alive = true
    loadGroup('core').then(() => {
      if (!alive) return
      get('prologue')
      const enter = () => { if (!alive) return; if (mods.current.has('prologue') || failed.current.has('prologue')) setUI({ entered: true }); else setTimeout(enter, 60) }
      enter()
      // canteiro, torre e equipe chegam em segundo plano, durante o prólogo
      return loadGroup('site').then(() => {
        if (!alive) return
        setUI({ siteReady: true })
        const warm = () => { if (alive) get('site') }
        setTimeout(warm, 400)
        ;(['crew', 'structures', 'projects'] as const).reduce((q, g) => q.then(() => loadGroup(g)).catch(() => undefined), Promise.resolve())
      })
    }).catch((e: Error) => { console.error(e); setUI({ error: e.message, entered: true }) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl])

  function get(id: SceneId): SceneModule | null {
    const hit = mods.current.get(id)
    if (hit) return hit
    if (failed.current.has(id) || pending.current.has(id)) return null
    pending.current.add(id)
    createScene(id, gl).then(async (m) => {
      // compila shaders antes da primeira aparição para a rolagem não engasgar
      m.update({ p: id === 'site' ? at('terreno', 0) : 0, time: 0, dt: 0, aspect: size.width / size.height, gl, intro: 1 })
      const tm = gl.toneMapping
      gl.toneMapping = m.toneMapping ?? THREE.ACESFilmicToneMapping
      const ready = gl.compileAsync(m.scene, m.camera)
      gl.toneMapping = tm
      await Promise.race([ready, new Promise((r) => setTimeout(r, 5000))])
      mods.current.set(id, m)
    }).catch((e) => { console.error(id, e); failed.current.add(id) }).finally(() => pending.current.delete(id))
    return mods.current.get(id) ?? null
  }

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    if (!reducedMotion) clock.current += d
    const w = size.width
    const h = size.height
    gl.setScissorTest(false)
    gl.setClearColor(0x000000, 0)
    gl.clear(true, true, true)
    if (!getUI().entered) return
    for (const v of views.values()) {
      const r = v.el.getBoundingClientRect()
      // prepara a cena uma tela e meia antes de ela entrar em quadro
      if (r.top < h * 2.5 && r.bottom > -h && r.left < w * 2 && r.width > 2) get(sceneFor(v))
      if (r.bottom <= 1 || r.top >= h - 1 || r.right <= 1 || r.left >= w - 1 || r.width < 2 || r.height < 2) continue
      let id = sceneFor(v)
      let m = get(id)
      if (!m && id === 'site' && v.key === 'journey') { id = 'prologue'; m = get(id) } // portão fechado enquanto o canteiro carrega
      if (!m) continue
      const y = h - r.bottom
      gl.setViewport(r.left, y, r.width, r.height)
      gl.setScissor(Math.max(0, r.left), Math.max(0, y), Math.min(r.width, w), Math.min(r.bottom, h) - Math.max(0, r.top))
      gl.setScissorTest(true)
      m.update({ p: progressOf(v), time: clock.current, dt: d, aspect: r.width / r.height, gl, intro: live.intro })
      m.camera.updateProjectionMatrix()
      gl.toneMapping = m.toneMapping ?? THREE.ACESFilmicToneMapping
      gl.toneMappingExposure = m.exposure
      gl.render(m.scene, m.camera)
    }
    gl.setScissorTest(false)
  }, 1)

  const pinned = new URLSearchParams(location.search).has('q') // qualidade fixada na URL: sem ajuste automático
  const adapt = (k: number) => { if (pinned) return; scale.current = Math.min(1, Math.max(0.6, scale.current * k)); setDpr(Math.min(devicePixelRatio, quality.dpr) * scale.current) }
  return <PerformanceMonitor bounds={() => [38, 58]} flipflops={4} onDecline={() => adapt(0.84)} onIncline={() => adapt(1.08)} />
}

export default function Stage() {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={Math.min(devicePixelRatio, quality.dpr)}
        shadows
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.shadowMap.type = THREE.PCFShadowMap
          gl.autoClear = false
          gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setUI({ error: 'contexto gráfico perdido' }) })
          gl.domElement.addEventListener('webglcontextrestored', () => setUI({ error: null }))
        }}
      >
        <Director />
      </Canvas>
    </div>
  )
}
