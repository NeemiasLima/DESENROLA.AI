/** Ícones de redes: a Lucide não distribui mais marcas de terceiros. */
const DESENHOS: Record<string, React.ReactNode> = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </g>
  ),
  Facebook: <path fill="currentColor" d="M13.5 22v-8h2.8l.5-3.5h-3.3V8.3c0-1 .4-1.8 1.9-1.8H17V3.3A20 20 0 0 0 14.6 3C12 3 10 4.600 10 7.800v2.700H7V14h3v8z" />,
  Pinterest: (
    <path fill="currentColor" d="M12 2a10 10 0 0 0-3.700 19.300c-.1-.8-.2-2 0-2.900l1.200-5s-.3-.6-.3-1.500c0-1.400.8-2.400 1.800-2.400.9 0 1.300.6 1.300 1.400 0 .8-.5 2.100-.8 3.200-.2 1 .5 1.700 1.400 1.700 1.700 0 3-1.800 3-4.300 0-2.300-1.600-3.900-4-3.900a4.100 4.100 0 0 0-4.300 4.100c0 .8.3 1.700.7 2.200.1.100.1.200.1.300l-.3 1.100c0 .2-.2.200-.4.100-1.200-.6-2-2.300-2-3.700 0-3 2.200-5.800 6.400-5.800 3.300 0 5.900 2.400 5.900 5.500 0 3.300-2.100 6-5 6-1 0-1.900-.5-2.200-1.100l-.6 2.300c-.2.800-.8 1.900-1.200 2.500A10 10 0 1 0 12 2z" />
  ),
};

export function IconeRede({ nome }: { nome: string }) {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden>
      {DESENHOS[nome]}
    </svg>
  );
}
