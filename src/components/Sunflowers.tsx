// A row of sunflowers along the bottom of the screen, behind everything else.

const TILE = 760
// Enough to fill the screen, also when a phone is turned sideways. 363 is the narrowest
// a tile gets. Fewer copies are less work for a phone.
const COPIES = Math.min(6, Math.ceil(Math.max(screen.width, screen.height) / 363) + 1)
const HEIGHT = 230

interface Flower {
  x: number
  /** How far the head is above the ground. */
  tall: number
  size: number
  /** How far the head leans to the side, in pixels. Negative is left. */
  lean: number
  bud?: boolean
}

// Uneven on purpose, so it looks grown and not printed.
const BACK: Flower[] = [
  { x: 64, tall: 150, size: 0.74, lean: -8 },
  { x: 176, tall: 118, size: 0.6, lean: 9 },
  { x: 262, tall: 164, size: 0.78, lean: 6 },
  { x: 372, tall: 112, size: 0.5, lean: -6, bud: true },
  { x: 452, tall: 146, size: 0.7, lean: -10 },
  { x: 566, tall: 166, size: 0.8, lean: 7 },
  { x: 676, tall: 124, size: 0.6, lean: -7 },
]
const FRONT: Flower[] = [
  { x: 14, tall: 74, size: 0.62, lean: 6 },
  { x: 118, tall: 92, size: 0.84, lean: -7 },
  { x: 222, tall: 62, size: 0.5, lean: 8, bud: true },
  { x: 318, tall: 98, size: 0.9, lean: 5 },
  { x: 412, tall: 66, size: 0.6, lean: -8 },
  { x: 508, tall: 88, size: 0.8, lean: 8 },
  { x: 612, tall: 68, size: 0.52, lean: -6, bud: true },
  { x: 704, tall: 90, size: 0.82, lean: -5 },
]

export function Sunflowers() {
  return (
    <div className="sunflowers" aria-hidden="true">
      <svg width="0" height="0"><defs><FlowerHead /><Bud /><Leaf /></defs></svg>
      <Row flowers={BACK} className="back-row" />
      <Row flowers={FRONT} className="front-row" />
      <Ground />
    </div>
  )
}

/** The same stretch of flowers a few times over, wide enough for any screen. */
function Row({ flowers, className }: { flowers: Flower[]; className: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${TILE * COPIES} ${HEIGHT}`}>
      {Array.from({ length: COPIES }, (_, copy) => flowers.map((flower) => (
        <g key={`${copy}-${flower.x}`} transform={`translate(${copy * TILE + flower.x} ${HEIGHT})`}>
          <Plant {...flower} />
        </g>
      )))}
    </svg>
  )
}

function Plant({ tall, size, lean, bud }: Flower) {
  const side = lean < 0 ? -1 : 1
  return (
    <>
      <path d={`M0 0Q${-lean} ${-tall * 0.55} ${lean} ${-tall}`} fill="none" stroke="var(--flower-line)"
        strokeWidth={9 * size + 3} strokeLinecap="round" />
      <path d={`M0 0Q${-lean} ${-tall * 0.55} ${lean} ${-tall}`} fill="none" stroke="var(--stem)"
        strokeWidth={9 * size - 0.6} strokeLinecap="round" />
      <use href="#leaf" transform={`translate(${-lean * 0.36} ${-tall * 0.3}) scale(${side * size} ${size})`} />
      <use href="#leaf" transform={`translate(${-lean * 0.3} ${-tall * 0.5}) scale(${-side * size * 0.86} ${size * 0.86})`} />
      <use href={bud ? '#bud' : '#sunflower'} transform={`translate(${lean} ${-tall}) rotate(${lean * 1.6}) scale(${size})`} />
    </>
  )
}

const turns = (count: number, start = 0) =>
  Array.from({ length: count }, (_, index) => start + (index * 360) / count)

/** Two rings of petals around a heart of seeds. The middle is at 0, 0. */
function FlowerHead() {
  // Each seed is a golden angle further round than the last, as in a real sunflower.
  const seeds = Array.from({ length: 58 }, (_, index) => {
    const angle = index * 2.39996
    const far = 2.75 * Math.sqrt(index + 0.5)
    return { x: +(far * Math.cos(angle)).toFixed(1), y: +(far * Math.sin(angle)).toFixed(1), far }
  })
  return (
    <g id="sunflower" stroke="var(--flower-line)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      {turns(15, 12).map((turn) => (
        <path key={turn} d="M0-18C-13-32-11-50 0-62 11-50 13-32 0-18Z" fill="var(--petal-back)" transform={`rotate(${turn})`} />
      ))}
      {turns(15).map((turn) => (
        <g key={turn} transform={`rotate(${turn})`}>
          <path d="M0-16C-13-28-11-45 0-55 11-45 13-28 0-16Z" fill="var(--petal)" />
          <path d="M0-28v12" stroke="var(--petal-back)" />
        </g>
      ))}
      <circle r="24" fill="var(--seed)" />
      <circle r="21.500" fill="none" stroke="var(--seed-light)" strokeWidth="2.600" strokeDasharray=".1 4.500" />
      <g stroke="none">
        {seeds.map(({ x, y, far }, index) => (
          <circle key={index} cx={x} cy={y} r={far < 9 ? 1 : 1.3} fill={far < 9 ? 'var(--stem)' : 'var(--seed-light)'} />
        ))}
      </g>
    </g>
  )
}

/** A flower that has not opened yet. */
function Bud() {
  return (
    <g id="bud" stroke="var(--flower-line)" strokeWidth="2.400" strokeLinejoin="round">
      <path d="M-15-8C-20-34-8-50-6-54-2-46 0-46 2-56 8-48 20-34 15-8Z" fill="var(--petal)" />
      <path d="M-6-14C-8-30-4-40-6-54M6-14C8-30 4-42 2-56" fill="none" stroke="var(--petal-back)" />
      <path d="M0 8C-24 8-28-14-22-34-14-28-10-22-8-16-6-26-2-32 0-36 2-32 6-26 8-16 10-22 14-28 22-34 28-14 24 8 0 8Z" fill="var(--leaf)" />
    </g>
  )
}

/** A heart-shaped leaf that grows to the right. */
function Leaf() {
  return (
    <g id="leaf" stroke="var(--flower-line)" strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0C6-22 30-36 66-32 60-4 34 12 8 6 4 5 1 3 0 0Z" fill="var(--leaf)" />
      <path d="M2 0C20-12 36-20 52-25M20-11l0-9M32-17l3-8M22-12l12 4M35-18l12 2" fill="none" stroke="var(--stem)" />
    </g>
  )
}

/** Soft hills with grass, so the stems have somewhere to grow. */
function Ground() {
  const wide = TILE * COPIES
  const hills = Array.from({ length: COPIES * 2 }, (_, index) =>
    `Q${index * 380 + 95} ${index % 2 ? 8 : 2} ${index * 380 + 190} 18T${index * 380 + 380} 18`).join('')
  return (
    <svg className="ground" viewBox={`0 0 ${wide} 44`}>
      <path d={`M0 18${hills}V48H0Z`} fill="var(--grass)" stroke="var(--flower-line)" strokeWidth="2.400" />
      <g fill="none" stroke="var(--leaf)" strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: wide / 95 }, (_, index) => (
          <path key={index} d={`M${index * 95 + 40} 38q-2-8-7-11m7 11q0-9 1-14m-1 14q3-8 8-10`} />
        ))}
      </g>
    </svg>
  )
}
