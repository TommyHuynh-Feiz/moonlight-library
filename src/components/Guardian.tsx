import type { Theme } from '../lib/useTheme'
import { LINE, SittingRabbit, SleepingRabbit, Snooze } from './Rabbit'

interface Props {
  theme: Theme
  /** Eyes open? */
  awake?: boolean
  /** How many of the three stars on the key are lit. */
  lit?: number
}

/**
 * The picture at the top: a rabbit asleep in the middle of the sun by day, and the
 * same rabbit on the moon with a star by night. Pure drawing, no logic.
 */
export function Guardian({ theme, awake = false, lit = 0 }: Props) {
  const day = theme === 'light'
  return (
    <svg className="guardian-art" viewBox="120 0 400 325" aria-hidden="true">
      <defs>
        <linearGradient id="moon-fill" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff0b8" />
          <stop offset="1" stopColor="#ffc46b" />
        </linearGradient>
        <radialGradient id="sun-fill">
          <stop stopColor="#fff1c4" />
          <stop offset=".62" stopColor="#ffd88f" />
          <stop offset="1" stopColor="#ffad7f" />
        </radialGradient>
      </defs>
      {day ? (
        <>
          <Sun />
          <g transform="translate(320 172) scale(.92)">
            <SleepingRabbit awake={awake} />
            <svg x="-66" y="-62" width="46" height="46" viewBox="-64 -64 128 128"><use href="#sunflower" /></svg>
          </g>
          {!awake && <g transform="translate(246 148) scale(.8)"><Snooze /></g>}
          <g transform="translate(-8 -20)"><StarKey lit={lit} /></g>
        </>
      ) : (
        <>
          <NightSky />
          <Moon />
          <g transform="translate(320 138)">
            <SittingRabbit awake={awake} />
            <svg x="-62" y="-56" width="42" height="40" viewBox="-1 -1 26 26" fill="#ff9fb8" stroke={LINE}
              strokeWidth="1.900" strokeLinejoin="round">
              <use href="#bow" />
            </svg>
          </g>
          {!awake && <g transform="translate(244 116) scale(.9)"><Snooze /></g>}
          <StarKey lit={lit} />
        </>
      )}
    </svg>
  )
}

/** A crescent lying on its back, like a cradle. */
function Moon() {
  return (
    <>
      <path d="M176 110A152 152 0 1 0 464 110 145 145 0 0 1 176 110Z" fill="url(#moon-fill)"
        stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M228 260A137 137 0 0 0 330 295" fill="none" stroke="#fff" strokeWidth="6"
        strokeLinecap="round" opacity=".7" />
    </>
  )
}

/** A round sun with long rays, short rays between them, and a ring of dots like a charm. */
function Sun() {
  const twelve = Array.from({ length: 12 }, (_, index) => index * 30)
  return (
    <>
      <g stroke={LINE} strokeWidth="3" strokeLinejoin="round">
        {twelve.map((turn) => (
          <g key={turn} transform={`rotate(${turn} 320 165)`}>
            <path d="M303 52Q321 34 318 8 339 27 337 52Z" fill="#ffc97c" />
            <path d="M311 50Q320 40 320 26 329 40 329 50Z" fill="#ff9f7d" transform="rotate(15 320 165)" />
          </g>
        ))}
      </g>
      <circle cx="320" cy="165" r="120" fill="url(#sun-fill)" stroke={LINE} strokeWidth="3.500" />
      <circle cx="320" cy="165" r="110" fill="none" stroke="#fff" strokeWidth="2" opacity=".8" />
      <g fill="#fff" opacity=".9">
        {twelve.map((turn) => (
          <circle key={turn} cx="320" cy="55" r={turn % 90 ? 2.6 : 4.6} transform={`rotate(${turn} 320 165)`} />
        ))}
      </g>
      <g fill="#fff" opacity=".95">
        <path d="M130 290a17 17 0 0 1 24-22 23 23 0 0 1 42 4 15 15 0 0 1 5 29h-60a11 11 0 0 1-11-11z" />
        <path d="M444 300a15 15 0 0 1 21-19 21 21 0 0 1 38 3 13 13 0 0 1 4 26h-53a10 10 0 0 1-10-10z" />
      </g>
    </>
  )
}

function NightSky() {
  const stars = [[150, 60, 22], [212, 28, 14], [430, 34, 20], [488, 84, 14], [140, 190, 14], [486, 214, 22]]
  return (
    <>
      <circle cx="320" cy="150" r="138" fill="#ffb3c7" opacity=".14" />
      <circle cx="320" cy="150" r="108" fill="#ffc79a" opacity=".14" />
      <g fill="#ffe3b0">
        {stars.map(([x = 0, y = 0, size = 0], index) => (
          <svg key={x} className={index % 2 ? 'tw b' : 'tw'} x={x - size / 2} y={y - size / 2}
            width={size} height={size} viewBox="0 0 24 24">
            <use href="#spark" />
          </svg>
        ))}
      </g>
    </>
  )
}

/** The key hanging from the sun or the moon. Each knock lights one of its stars. */
function StarKey({ lit }: { lit: number }) {
  return (
    <g className="key-swing" stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M464 110q4 12 0 22" fill="none" stroke="#f0708c" />
      <circle cx="464" cy="146" r="14" fill="#ffd58a" />
      <path d="M460 160h8v42h-8zM468 184h10v6h-10zM468 194h7v6h-7z" fill="#ffd58a" />
      <svg x="454" y="136" width="20" height="20" viewBox="0 0 24 24" fill="#fff" stroke="none"><use href="#star" /></svg>
      {[436, 464, 492].map((x, index) => (
        <svg key={x} x={x - 9} y={index === 1 ? 214 : 206} width="18" height="18" viewBox="-1 -1 26 26"
          className="key-star" fill={index < lit ? '#ffb02e' : '#fff'} strokeWidth="2.600">
          <use href="#star" />
        </svg>
      ))}
    </g>
  )
}
