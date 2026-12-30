import { GLYPHS, LOGO_H, LOGO_W, solidPath } from '../data/logo'

export function Logo({ className, title = 'AURIX' }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} role="img" aria-label={title}>
      {GLYPHS.flatMap((g, i) => g.solids.map((s, j) => <path key={`${i}-${j}`} d={solidPath(g, j)} fillRule="evenodd" className={s.accent ? 'logo-accent' : 'logo-base'} />))}
    </svg>
  )
}
export function MarkX({ className }: { className?: string }) {
  const x = GLYPHS[4]
  return <svg className={className} viewBox="0 0 116 100" aria-hidden="true">{x.solids.map((s, j) => <path key={j} d={solidPath(x, j, 0)} className={s.accent ? 'logo-accent' : 'logo-base'} />)}</svg>
}
