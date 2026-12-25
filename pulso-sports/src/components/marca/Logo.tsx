export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <path d="M12 4h48l-8 56H4z" fill="var(--color-amarelo)" />
      <path
        d="M9 35h12l5-7 6 21 8-35 5 21h10"
        fill="none"
        stroke="var(--color-preto)"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Simbolo className="h-9 w-9" />
      <span className="flex flex-col">
        <span className="font-impacto text-[1.55rem] leading-none tracking-[0.02em]">PULSO</span>
        <span className="font-manchete text-[0.72rem] font-semibold leading-none tracking-[0.345em]">SPORTS</span>
      </span>
    </span>
  );
}
