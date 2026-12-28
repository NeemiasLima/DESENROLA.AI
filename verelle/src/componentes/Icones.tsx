const base = { width: 20, height: 20, viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false } as const;
export const Seta = ({ volta = false }: { volta?: boolean }) => <svg {...base} style={volta ? { transform: "scaleX(-1)" } : undefined}><path d="M3 10h13M11 5l5 5-5 5" /></svg>;
export const Mais = () => <svg {...base}><path d="M10 4v12M4 10h12" /></svg>;
export const Xis = () => <svg {...base}><path d="m5 5 10 10M15 5 5 15" /></svg>;
export const Som = ({ ligado }: { ligado: boolean }) => <svg {...base}><path d="M3 8v4h3l4 3.5v-11L6 8H3Z" />{ligado ? <path d="M13 7.5a3.6 3.6 0 0 1 0 5M15.4 5.2a7 7 0 0 1 0 9.6" /> : <path d="m13.5 8 4 4M17.5 8l-4 4" />}</svg>;
export const Bolsa = () => <svg {...base}><path d="M4 7h12l.8 10H3.2L4 7ZM7 7V6a3 3 0 0 1 6 0v1" /></svg>;
export const Coracao = ({ cheio }: { cheio: boolean }) => <svg {...base} fill={cheio ? "currentColor" : "none"}><path d="M10 16.5S3 12.6 3 7.8A3.7 3.7 0 0 1 10 6a3.7 3.7 0 0 1 7 1.8c0 4.8-7 8.7-7 8.7Z" /></svg>;
/** Estrela de quatro pontas: o brilho que orbita o frasco. */
export const Brilho = ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 0c.7 6.3 3.4 9.2 10 10-6.6.8-9.3 3.7-10 10-.7-6.3-3.4-9.2-10-10 6.6-.8 9.3-3.7 10-10Z" /></svg>;
