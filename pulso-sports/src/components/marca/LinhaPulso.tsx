/** Assinatura visual da marca: uma batida no meio de uma linha contínua. */
export const TRACADO =
  "M0 100H452l20-14 20 14h26l12 12 26-100 36 176 24-88h38q20-30 44 0H1200";

export function LinhaPulso({ className, espessura = 3 }: { className?: string; espessura?: number }) {
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="none" fill="none" aria-hidden className={className}>
      <path
        d={TRACADO}
        pathLength={1}
        stroke="var(--color-amarelo)"
        strokeWidth={espessura}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
