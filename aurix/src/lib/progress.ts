import sizes from '../data/assets.json'

export const SIZES = sizes as Record<string, number>
/** bytes já recebidos por arquivo */
export const received = new Map<string, number>()

/** Grupos na ordem de carregamento. Só o primeiro bloqueia a abertura. */
export const GROUPS = {
  core: [
    'machinery/tower-crane.glb', 'vehicles/semi.glb', 'environments/studio.exr', 'textures/truck_shadow.webp',
    'textures/concrete_c.webp', 'textures/concrete_n.webp', 'textures/concrete_r.webp',
  ],
  site: [
    'buildings/office-tower.glb', 'workers/engineer.glb', 'workers/operator.glb', 'workers/foreman.glb', 'workers/clips.json', 'workers/clips.bin',
    'machinery/excavator.glb', 'machinery/wheel-loader.glb', 'vehicles/dump-truck.glb', 'environments/warehouse.exr', 'structures/steel-beams.glb', 'structures/precast-column.glb', 'environments/dawn.exr',
    'textures/slab_c.webp', 'textures/slab_n.webp', 'textures/slab_r.webp', 'textures/soil_c.webp', 'textures/soil_n.webp', 'textures/soil_r.webp',
    'textures/asphalt_c.webp', 'textures/drywall_c.webp', 'textures/oak_c.webp', 'textures/ply_c.webp', 'textures/leaves.webp',
  ],
  crew: ['buildings/concrete-frame.glb'],
  structures: ['structures/raft-foundation.glb'],
  projects: ['buildings/factory-hall.glb', 'buildings/skyscraper-construction.glb'],
} as const
export type Group = keyof typeof GROUPS


/** Fração real de bytes recebidos do grupo. */
export function groupProgress(g: Group) {
  let a = 0
  let b = 0
  for (const f of GROUPS[g]) { const s = SIZES[f] ?? 1; b += s; a += Math.min(s, received.get(f) ?? 0) }
  return b ? a / b : 1
}
