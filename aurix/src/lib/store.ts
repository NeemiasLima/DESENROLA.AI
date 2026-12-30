import { useSyncExternalStore } from 'react'

/** Estado contínuo lido pelo laço 3D: mutável de propósito, fora do React. */
export const live = {
  journey: 0,
  crew: 0,
  machines: 0,
  logistics: 0,
  node: 0,
  projects: 0,
  finale: 0,
  intro: 0,
  pointer: { x: 0, y: 0 },
}
export type ProgressKey = 'journey' | 'crew' | 'machines' | 'logistics' | 'node' | 'projects' | 'finale'

interface UI { entered: boolean; siteReady: boolean; error: string | null; section: string; bar: 'clear' | 'solid' | 'hidden'; kind: string }
let ui: UI = { entered: false, siteReady: false, error: null, section: 'inicio', bar: 'clear', kind: 'Industrial' }
const subs = new Set<() => void>()
export function setUI(p: Partial<UI>) {
  const n = { ...ui, ...p }
  if ((Object.keys(p) as (keyof UI)[]).every((k) => ui[k] === n[k])) return
  ui = n
  subs.forEach((f) => f())
}
export const getUI = () => ui
export const useUI = <T,>(sel: (u: UI) => T): T => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sel(ui))

/** Janelas 3D registradas pelas seções: elemento DOM → cena. */
export interface View { id: string; el: HTMLElement; key: ProgressKey; p?: () => number }
export const views = new Map<string, View>()
