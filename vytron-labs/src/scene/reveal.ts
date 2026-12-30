import gsap from 'gsap'

/** Every animated quantity of the opening. The scene reads it, GSAP writes it. */
export type Reveal = {
  tub: number // tub appears, alone on black
  travel: number // arm slides in from the left
  reach: number // last few degrees of elbow, wrist and fingers
  muscle: number // slim arm -> built arm
  world: number // black -> environment, arm dissolves
  lift: number // tub leaves its tilt, spins and rises to centre
  drop: number // tub lands on the stone
}

export const START: Reveal = { tub: 0, travel: 0, reach: 0, muscle: 0, world: 0, lift: 0, drop: 0 }
export const END: Reveal = { tub: 1, travel: 1, reach: 1, muscle: 1, world: 1, lift: 1, drop: 1 }

export const TOUCH = 1.95 // finger meets the tub
export const OPEN = 4.95 // interface may come in

export function buildReveal(r: Reveal, on: { touch: () => void; open: () => void; land: () => void }) {
  return gsap
    .timeline({ paused: true })
    .to(r, { tub: 1, duration: 0.9, ease: 'power2.out' }, 0.1)
    .to(r, { travel: 1, duration: 0.95, ease: 'power3.out' }, 1.1)
    .to(r, { reach: 1, duration: 1.0, ease: 'power2.inOut' }, 1.1)
    .call(on.touch, undefined, TOUCH)
    // three contractions rather than one smooth ramp: it reads as effort, not as a slider
    .to(r, { muscle: 0.34, duration: 0.5, ease: 'power2.inOut' }, 2.1)
    .to(r, { muscle: 0.68, duration: 0.5, ease: 'power2.inOut' }, 2.62)
    .to(r, { muscle: 1, duration: 0.62, ease: 'power2.inOut' }, 3.12)
    .to(r, { world: 1, duration: 1.0, ease: 'power1.inOut' }, 4.45)
    .to(r, { lift: 1, duration: 0.95, ease: 'power2.inOut' }, 4.5)
    .call(on.open, undefined, OPEN)
    .to(r, { drop: 1, duration: 0.5, ease: 'power2.in' }, 5.6)
    .call(on.land, undefined, 6.08)
}
