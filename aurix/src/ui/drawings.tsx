/** Desenhos técnicos vetoriais. Cada traço usa pathLength=1 para ser "desenhado" pela rolagem. */
const L = (x1: number, y1: number, x2: number, y2: number, c = '') => <path key={`${x1},${y1},${x2},${y2}${c}`} d={`M${x1} ${y1}L${x2} ${y2}`} pathLength={1} className={c} />

export function Dim({ x1, y1, x2, y2, label, off = 0, v = false }: { x1: number; y1: number; x2: number; y2: number; label: string; off?: number; v?: boolean }) {
  const t = 5
  return (
    <g className="dim">
      <path d={v ? `M${x1} ${y1}V${y2}M${x1 - t} ${y1 + t}L${x1 + t} ${y1 - t}M${x1 - t} ${y2 + t}L${x1 + t} ${y2 - t}` : `M${x1} ${y1}H${x2}M${x1 - t} ${y1 + t}L${x1 + t} ${y1 - t}M${x2 - t} ${y1 + t}L${x2 + t} ${y1 - t}`} pathLength={1} />
      <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8 + off} textAnchor="middle" transform={v ? `rotate(-90 ${x1} ${(y1 + y2) / 2})` : undefined}>{label}</text>
    </g>
  )
}

/** Elevação frontal da torre, com as cotas reais do modelo (1 m = 8 un). */
export function TowerElevation() {
  const k = 8
  const Y = (m: number) => 590 - m * k
  const X = (m: number) => 260 + m * k
  const floors = Array.from({ length: 13 }, (_, i) => 10.2 + 3.7 * i)
  return (
    <svg viewBox="0 0 560 640" className="drawing" role="img" aria-label="Elevação frontal cotada da torre conceitual: 45,2 metros de base, 58,3 metros até a cobertura">
      {L(20, 590, 520, 590, 'strong')}
      <path d={`M${X(-22.6)} 590V${Y(9.6)}H${X(22.6)}V590`} pathLength={1} className="strong" />
      <path d={`M${X(-20)} ${Y(9.6)}V${Y(58.3)}H${X(20)}V${Y(9.6)}`} pathLength={1} className="strong" />
      <path d={`M${X(-11)} ${Y(58.3)}V${Y(62.5)}H${X(11)}V${Y(58.3)}`} pathLength={1} />
      {L(X(5), Y(62.5), X(5), Y(70.9))}
      {floors.flatMap((y) => [L(X(-20), Y(y), X(20), Y(y)), L(X(-20), Y(y + 2.5), X(20), Y(y + 2.5))])}
      {Array.from({ length: 26 }, (_, i) => { const x = X(-20 + ((i + 1) * 40) / 27); return <path key={i} d={floors.map((y) => `M${x} ${Y(y)}V${Y(y + 2.5)}`).join('')} pathLength={1} className="fine" /> })}
      {Array.from({ length: 8 }, (_, i) => L(X(-22.6 + ((i + 1) * 45.2) / 9), Y(0.3), X(-22.6 + ((i + 1) * 45.2) / 9), Y(4.4)))}
      {L(X(-22.6), Y(5), X(22.6), Y(5))}
      <Dim x1={X(-22.6)} y1={618} x2={X(22.6)} y2={618} label="45,20" off={2} />
      <Dim v x1={496} y1={Y(58.3)} x2={496} y2={590} label="58,30" />
      <Dim v x1={52} y1={Y(32.4)} x2={52} y2={Y(28.7)} label="3,70" />
    </svg>
  )
}

/** Seção de perfil I laminado. */
export function BeamSection({ className = 'drawing' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 300" className={className} role="img" aria-label="Seção transversal cotada de um perfil I">
      <path d="M70 40H230V58H168Q160 58 160 66V214Q160 222 168 222H230V240H70V222H132Q140 222 140 214V66Q140 58 132 58H70Z" pathLength={1} className="strong hatch" />
      <path d="M150 18V262M40 140H262" pathLength={1} className="axis" />
      <Dim x1={70} y1={274} x2={230} y2={274} label="Mesa" off={2} />
      <Dim v x1={284} y1={40} x2={284} y2={240} label="Altura" />
      <path d="M166 120H214L226 108" pathLength={1} className="dim-l" /><text x="230" y="106">Alma</text>
      <path d="M92 49V12H104" pathLength={1} className="dim-l" /><text x="108" y="16">Aba</text>
    </svg>
  )
}

/** Planta do pavimento-tipo com malha de pilares e núcleo. */
export function FloorPlan() {
  const k = 13
  const X = (m: number) => 320 + m * k
  const Z = (m: number) => 165 + m * k
  const cx = [-17.78, -11.85, -5.93, 0, 5.93, 11.85, 17.78]
  const cz = [-8.15, 0, 8.15]
  return (
    <svg viewBox="0 0 640 360" className="drawing" role="img" aria-label="Planta estrutural do pavimento-tipo: 21 pilares em malha de 5,93 por 8,15 metros e núcleo central">
      {cx.map((x) => L(X(x), 22, X(x), 306, 'axis'))}
      {cz.map((z) => L(36, Z(z), 604, Z(z), 'axis'))}
      <path d={`M${X(-20)} ${Z(-9)}H${X(20)}V${Z(9)}H${X(-20)}Z`} pathLength={1} className="strong" />
      <path d={`M${X(-6)} ${Z(-5.3)}H${X(6)}V${Z(-0.9)}H${X(-6)}ZM${X(0)} ${Z(-5.3)}V${Z(-0.9)}`} pathLength={1} className="core" />
      {cx.flatMap((x) => cz.map((z) => <rect key={x + ',' + z} x={X(x) - 5} y={Z(z) - 5} width="10" height="10" className="col" />))}
      {cx.map((x, i) => <g key={x} className="bub"><circle cx={X(x)} cy="12" r="10" /><text x={X(x)} y="16" textAnchor="middle">{i + 1}</text></g>)}
      {cz.map((z, i) => <g key={z} className="bub"><circle cx="26" cy={Z(z)} r="10" /><text x="26" y={Z(z) + 4} textAnchor="middle">{'ABC'[i]}</text></g>)}
      <Dim x1={X(-5.93)} y1={330} x2={X(0)} y2={330} label="5,93" />
      <Dim x1={X(0)} y1={330} x2={X(5.93)} y2={330} label="5,93" />
      <Dim v x1={622} y1={Z(0)} x2={622} y2={Z(8.15)} label="8,15" />
    </svg>
  )
}

/** Elevação do guindaste usada como fundo da prancha de aço. */
export function CraneLine() {
  const bay = Array.from({ length: 17 }, (_, i) => i)
  return (
    <svg viewBox="0 0 900 640" className="drawing crane-line" aria-hidden="true">
      <path d={`M120 640V96M156 640V96${bay.map((i) => `M120 ${640 - i * 32}L156 ${608 - i * 32}M120 ${608 - i * 32}H156`).join('')}`} pathLength={1} />
      <path d="M20 96H880M156 72H850L880 96M138 72V12M138 12L30 84M138 12L420 72M138 12L690 72" pathLength={1} className="strong" />
      <path d={Array.from({ length: 28 }, (_, i) => `M${156 + i * 25} 96L${168 + i * 25} 72L${181 + i * 25} 96`).join('')} pathLength={1} />
      <path d="M20 96H70V136H20ZM620 96V260M640 96V260M612 260H648V280H612ZM630 280V300" pathLength={1} />
    </svg>
  )
}
