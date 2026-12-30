import type * as THREE from 'three'
import { loadGroup } from './assets'
import type { SceneModule } from './scene'

export type SceneId = 'prologue' | 'site' | 'crew' | 'machines' | 'logistics' | 'node' | 'projects'

/** Cada cena é um módulo carregado sob demanda, junto dos modelos de que precisa. */
export async function createScene(id: SceneId, gl: THREE.WebGLRenderer): Promise<SceneModule> {
  switch (id) {
    case 'prologue': { await loadGroup('core'); return new (await import('./scenes/prologue')).Prologue(gl) }
    case 'site': { await loadGroup('core'); await loadGroup('site'); return new (await import('./scenes/site')).Site(gl) }
    case 'crew': { await Promise.all([loadGroup('core'), loadGroup('site'), loadGroup('crew')]); return new (await import('./scenes/crew')).Crew(gl) }
    case 'machines': { await loadGroup('core'); await loadGroup('site'); return new (await import('./scenes/campaign')).Machines(gl) }
    case 'logistics': { await loadGroup('core'); await loadGroup('site'); return new (await import('./scenes/campaign')).Logistics(gl) }
    case 'node': { await loadGroup('core'); await loadGroup('structures'); return new (await import('./scenes/node')).NodeScene(gl) }
    case 'projects': { await Promise.all([loadGroup('core'), loadGroup('site'), loadGroup('projects')]); return new (await import('./scenes/projects')).Projects(gl) }
  }
}
