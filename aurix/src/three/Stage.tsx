import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { budgetDpr, quality, reducedMotion } from '../lib/quality'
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
const STILLS: Partial<Record<Chapter, number[]>> = { manifest: [0.5, 0.95], gate: [0.6], terreno: [0.95], fundacao: [0.95], estrutura: [0.95], equipe: [0.7], fachada: [0.5], entrega: [0.55], aproximacao: [0.34], obra: [0.5], acabamento: [0.42, 0.82], interior: [1] }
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
      const enter = () => { if (!alive) return; if (warmed.current.has('prologue') || failed.current.has('prologue')) setUI({ entered: true }); else setTimeout(enter, 60) }
      enter()
      // canteiro, torre e equipe chegam em segundo plano, durante o prólogo
      return loadGroup('site').then(() => {
        if (!alive) return
        setUI({ siteReady: true })
        const warm = () => { if (alive) get('site') }
        setTimeout(warm, 400)
        // o restante é montado em segundo plano, uma cena por vez, sempre com a rolagem parada
        const next = async () => { for (const g of ['crew', 'structures', 'projects'] as const) await loadGroup(g).catch(() => undefined); for (const id of ['crew', 'machines', 'logistics', 'node', 'projects'] as const) { while (alive && (jobs.current.length || pending.current.size || still.current < 12)) await new Promise((r) => setTimeout(r, 300)); if (alive) get(id) } }
        setTimeout(next, 1500)
      })
    }).catch((e: Error) => { console.error(e); setUI({ error: e.message, entered: true }) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl])

  /** tarefas de aquecimento: uma por quadro, só quando a rolagem está parada */
  const jobs = useRef<(() => void)[]>([])
  const warmed = useRef(new Set<SceneId>())

  function get(id: SceneId): SceneModule | null {
    const hit = mods.current.get(id)
    if (hit) return hit
    if (failed.current.has(id) || pending.current.has(id)) return null
    pending.current.add(id)
    createScene(id, gl).then(async (m) => {
      // compila shaders antes da primeira aparição para a rolagem não engasgar
      const aspect = size.width / size.height
      const pose = (p: number) => m.update({ p, time: 0, dt: 0, aspect, gl, intro: 1 })
      const compile = () => {
        const tm = gl.toneMapping
        gl.toneMapping = m.toneMapping ?? THREE.ACESFilmicToneMapping
        const ready = gl.compileAsync(m.scene, m.camera)
        gl.toneMapping = tm
        return Promise.race([ready, new Promise((r) => setTimeout(r, 5000))])
      }
      pose(id === 'site' ? at('terreno', 0) : 0)
      await compile()
      mods.current.set(id, m)
      // texturas, malhas, luzes do céu e variações de material sobem para a placa fora da rolagem
      const tex = new Set<THREE.Texture>()
      m.scene.traverse((o) => [(o as THREE.Mesh).material ?? []].flat().forEach((k) => Object.values(k as object).forEach((v) => { if ((v as THREE.Texture)?.isTexture) tex.add(v as THREE.Texture) })))
      const list: (() => void)[] = [...tex].map((t) => () => gl.initTexture(t))
      if (m.sky) list.push(...m.sky.warm())
      // primeiro dispara as compilações (a placa resolve em paralelo), depois desenha um pixel de cada momento
      for (const p of m.stops ?? [0.5]) list.push(() => { pose(p); const tm = gl.toneMapping; gl.toneMapping = m.toneMapping ?? THREE.ACESFilmicToneMapping; gl.compile(m.scene, m.camera); gl.toneMapping = tm })
      for (const p of m.stops ?? [0.5]) list.push(() => {
        pose(p)
        gl.setViewport(0, 0, 8, 8); gl.setScissor(0, 0, 1, 1); gl.setScissorTest(true)
        gl.toneMapping = m.toneMapping ?? THREE.ACESFilmicToneMapping
        gl.shadowMap.needsUpdate = true
        gl.render(m.scene, m.camera)
      })
      list.push(() => { warmed.current.add(id) })
      if (id === 'prologue') jobs.current.unshift(...list)
      else jobs.current.push(...list)
    }).catch((e) => { console.error(id, e); failed.current.add(id) }).finally(() => pending.current.delete(id))
    return mods.current.get(id) ?? null
  }

  const sig = useRef('')
  const still = useRef(0)
  const frame = useRef(0)
  const shade = useRef(new Map<SceneId, number>())

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    if (!reducedMotion) clock.current += d
    const w = size.width
    const h = size.height
    frame.current++
    // nada rolou desde o último quadro: anima a 30 qps e usa a folga para aquecer as próximas cenas
    let now = `${w}x${h}|${live.intro.toFixed(4)}|${mods.current.size}`
    for (const v of views.values()) { const r = v.el.getBoundingClientRect(); if (r.bottom > 1 && r.top < h - 1) now += `|${v.id}${r.top.toFixed(1)},${r.left.toFixed(1)},${progressOf(v).toFixed(5)}` }
    still.current = now === sig.current ? still.current + 1 : 0
    sig.current = now
    const loading = !getUI().entered
    if (!loading && still.current > 2 && frame.current & 1) return
    if (jobs.current.length && (loading || still.current > 12 || (frame.current % 8 === 0 && dt < 0.019))) { const j = jobs.current.shift()!; try { j() } catch (e) { console.error(e) } }
    gl.setScissorTest(false)
    gl.setClearColor(0x000000, 0)
    gl.clear(true, true, true)
    if (!getUI().entered) return
    for (const v of views.values()) {
      const r = v.el.getBoundingClientRect()
      // prepara a cena uma tela e meia antes de ela entrar em quadro
      if (r.top < h * 3 && r.bottom > -h && r.left < w * 2 && r.width > 2) get(sceneFor(v))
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
      const age = frame.current - (shade.current.get(id) ?? -999)
      const every = quality.shadowEvery * (lite.current ? 3 : 1) * (still.current ? 2 : 1)
      gl.shadowMap.needsUpdate = age >= every
      if (age >= every) shade.current.set(id, frame.current)
      gl.render(m.scene, m.camera)
    }
    gl.setScissorTest(false)
  }, 1)

  const pinned = new URLSearchParams(location.search).has('q') // qualidade fixada na URL: sem ajuste automático
  const lite = useRef(false)
  const before = useRef(0)
  const locked = useRef(pinned)
  // se o quadro não acompanha a tela, reduz a resolução; se reduzir não ajudou, o limite não é a placa: volta e para
  const slower = (fps: number) => {
    if (locked.current) return
    if (before.current && fps < before.current * 1.06) { scale.current = Math.min(1, scale.current / 0.8); locked.current = true; lite.current = true }
    else if (scale.current > 0.6) { before.current = fps; scale.current *= 0.8 }
    else { lite.current = true; locked.current = true }
    setDpr(budgetDpr(size.width, size.height) * scale.current)
  }
  useEffect(() => { setDpr(budgetDpr(size.width, size.height) * scale.current) }, [size.width, size.height, setDpr])
  return <PerformanceMonitor ms={250} iterations={8} threshold={0.7} bounds={(hz) => (hz > 90 ? [48, 200] : [44, 200])} onDecline={(a) => slower(a.fps)} />
}

export default function Stage() {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={budgetDpr(innerWidth, innerHeight)}
        shadows
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.shadowMap.type = THREE.PCFShadowMap
          gl.shadowMap.autoUpdate = false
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
