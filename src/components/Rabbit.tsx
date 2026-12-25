// The rabbit. It is drawn around the middle of its head (0, 0), so whoever uses it can
// put it exactly where it should be.

export const LINE = '#7a3346'
const FUR = '#fffaf4'
const SHADE = '#ffe9df'
const PINK = '#ffc2d1'

const outline = { stroke: LINE, strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

interface Props {
  awake: boolean
  /** What it has in its arms. */
  holding: 'star' | 'sunflower'
  /** The color of the bow by its ear. */
  bow: string
}

/** Sitting up and hugging something. */
export function Rabbit({ awake, holding, bow }: Props) {
  return (
    <g {...outline}>
      <circle cx="56" cy="80" r="15" fill="#fff" />
      <path d="M-34 32C-58 56-62 96-40 104-20 110 20 110 40 104 62 96 58 56 34 32Z" fill={FUR} />
      <path d="M-49 74C-60 90-54 102-40 104-24 108-14 106-8 105-6 86-28 66-49 74ZM49 74C60 90 54 102 40 104 24 108 14 106 8 105 6 86 28 66 49 74Z"
        fill={SHADE} stroke="none" />
      <Ears />
      {holding === 'sunflower' && (
        <g strokeWidth="2.600">
          <path d="M1 84Q0 100-7 113" fill="none" stroke={LINE} strokeWidth="8.500" />
          <path d="M1 84Q0 100-7 113" fill="none" stroke="var(--stem)" strokeWidth="4" />
          <use href="#leaf" transform="translate(-2 104) scale(.3)" />
        </g>
      )}
      <Head awake={awake} />
      {/* The thing it holds, then the arms around it */}
      {holding === 'star' ? (
        <>
          <svg x="-33.300" y="38" width="60" height="60" viewBox="-1.500 -1.500 27 27" fill="#ffd56b" strokeWidth="1.500">
            <use href="#star" />
          </svg>
          <path d="M-14 63q3-6 9-8" fill="none" stroke="#fff" strokeWidth="3.4" />
        </>
      ) : <use href="#sunflower" transform="translate(0 70) scale(.5)" />}
      <path d="M-42 56C-46 72-34 80-20 75-10 70-14 59-24 61ZM42 56C46 72 34 80 20 75 10 70 14 59 24 61Z" fill={FUR} />
      {/* Feet, with soft pink pads */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 34} 101) rotate(${side * 14})`}>
          <ellipse rx="17" ry="14" fill="#fff" />
          <ellipse cy="4" rx="7" ry="5" fill="#ff9fb8" stroke="none" />
          <g fill="#ff9fb8" stroke="none">
            <circle cx="-8" cy="-4" r="2.600" /><circle cy="-7" r="2.600" /><circle cx="8" cy="-4" r="2.600" />
          </g>
        </g>
      ))}
      <svg x="-62" y="-56" width="42" height="40" viewBox="-1 -1 26 26" fill={bow} strokeWidth="1.900">
        <use href="#bow" />
      </svg>
    </g>
  )
}

/** One ear stands up and the other has flopped over. */
function Ears() {
  return (
    <>
      <path d="M-44-26C-64-60-66-108-42-116-18-116-8-74-10-36Z" fill={FUR} />
      <path d="M-38-38C-52-66-52-98-40-104-26-102-19-70-20-42Z" fill={PINK} stroke="none" />
      <path d="M10-36C10-72 24-98 48-98 78-98 96-66 92-34 90-20 74-20 70-34 66-50 58-58 50-54 44-48 44-36 42-26Z" fill={FUR} />
      <path d="M78-31C76-52 68-68 54-68 62-78 84-66 84-36 84-28 79-26 78-31Z" fill={PINK} stroke="none" />
      <path d="M50-54C56-62 66-66 74-62" fill="none" />
    </>
  )
}

function Head({ awake }: { awake: boolean }) {
  return (
    <>
      <path d="M-62 10C-64-26-36-46 0-46 36-46 64-26 62 10 60 38 34 50 0 50-34 50-60 38-62 10Z" fill={FUR} />
      {/* A little tuft of fur on the forehead */}
      <path d="M-9-45C-8-36-3-32 0-30 0-36 3-41 9-45" fill="#fff" strokeWidth="2.800" />
      <g fill="#ffb3c4" stroke="none">
        <ellipse cx="-41" cy="21" rx="10.500" ry="7" />
        <ellipse cx="41" cy="21" rx="10.500" ry="7" />
      </g>
      <path d="M-46 19l-3 5M-39 19l-3 5M36 19l3 5M43 19l3 5" stroke="#f0859f" strokeWidth="2" />
      {awake ? (
        <g stroke="none">
          {[-25, 25].map((x) => (
            <g key={x} transform={`translate(${x} 5)`}>
              <ellipse rx="9" ry="12" fill={LINE} />
              <ellipse cy="6" rx="5.500" ry="4" fill="#d9728a" />
              <circle cx="3" cy="-5" r="3.800" fill="#fff" />
              <circle cx="-3.500" cy="3" r="1.700" fill="#fff" />
            </g>
          ))}
        </g>
      ) : (
        <path d="M-36 5q11 10 22 0M14 5q11 10 22 0M-36 5l-5-2M36 5l5-2" fill="none" />
      )}
      <path d="M-5 17h10l-5 5.500z" fill="#f0708c" stroke="#f0708c" strokeWidth="2.800" />
      <path d="M0 23v4M-10 28q5 5 10-1 5 6 10 1" fill="none" strokeWidth="2.800" />
    </>
  )
}

/** Three small z's drifting up, while it sleeps. */
export function Snooze() {
  return (
    <g className="snooze" fill="none" stroke="var(--icon)" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0h8l-8 9h8" />
      <path d="M-17-20h10L-17-9h10" />
      <path d="M-34-45h13l-13 14h13" />
    </g>
  )
}
