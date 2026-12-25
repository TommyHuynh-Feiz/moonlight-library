import type { Theme } from '../lib/useTheme'
import { LINE, LyingRabbit, SittingRabbit, Snooze } from './Rabbit'

interface Props {
  theme: Theme
  /** Eyes open? */
  awake?: boolean
  /** How many of the three stars on the key are lit. */
  lit?: number
}

/** The moon is drawn at this size, so it looks as big as the sun. */
const MOON_SIZE = 0.84

/**
 * The picture at the top: a rabbit asleep inside the sun by day, and on the moon with a
 * star by night. Pure drawing, no logic.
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
        <linearGradient id="sun-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffdf9e" />
          <stop offset="1" stopColor="#ffb592" />
        </linearGradient>
        <linearGradient id="nest-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffb868" />
          <stop offset="1" stopColor="#ff9a86" />
        </linearGradient>
      </defs>
      {day ? (
        <>
          <Sun />
          {/* Made a little smaller, to fit inside the sun. */}
          <g transform="translate(320 247) scale(.86) translate(-326 -250)"><LyingRabbit awake={awake} /></g>
          <g transform="translate(-8 -20)"><StarKey lit={lit} /></g>
        </>
      ) : (
        <>
          <NightSky />
          {/* Drawn bigger, then shrunk around its middle to match the sun. */}
          <g transform={`translate(320 166) scale(${MOON_SIZE}) translate(-320 -166)`}>
            <Glow />
            <Moon />
            <g transform="translate(320 138)">
              <SittingRabbit awake={awake} />
            </g>
          </g>
          {!awake && <g transform="translate(252 124) scale(.8)"><Snooze /></g>}
          <g transform="translate(-23 9)"><StarKey lit={lit} /></g>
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
        stroke={LINE} strokeWidth="4.200" strokeLinejoin="round" />
      <path d="M228 260A137 137 0 0 0 330 295" fill="none" stroke="#fff" strokeWidth="6"
        strokeLinecap="round" opacity=".7" />
    </>
  )
}

/** A round sun with a soft nest at the bottom for the rabbit. */
function Sun() {
  return (
    <>
      <g fill="#ffc97c" stroke={LINE} strokeWidth="3" strokeLinejoin="round">
        {Array.from({ length: 12 }, (_, index) => (
          <path key={index} d="M303 52Q321 34 318 8 339 27 337 52Z" transform={`rotate(${index * 30} 320 165)`} />
        ))}
      </g>
      <circle cx="320" cy="165" r="122" fill="url(#sun-fill)" />
      <path d="M214 225Q320 263 426 225A122 122 0 0 1 214 225Z" fill="url(#nest-fill)" />
      <circle cx="320" cy="165" r="122" fill="none" stroke={LINE} strokeWidth="3.5" />
      <path d="M216 138A108 108 0 0 1 268 70" fill="none" stroke="#fff" strokeWidth="6"
        strokeLinecap="round" opacity=".75" />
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
    <g fill="#ffe3b0">
      {stars.map(([x = 0, y = 0, size = 0], index) => (
        <svg key={x} className={index % 2 ? 'tw b' : 'tw'} x={x - size / 2} y={y - size / 2}
          width={size} height={size} viewBox="0 0 24 24">
          <use href="#spark" />
        </svg>
      ))}
    </g>
  )
}

/** Soft light around the rabbit on the moon. */
function Glow() {
  return (
    <>
      <circle cx="320" cy="150" r="138" fill="#ffb3c7" opacity=".14" />
      <circle cx="320" cy="150" r="108" fill="#ffc79a" opacity=".14" />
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
