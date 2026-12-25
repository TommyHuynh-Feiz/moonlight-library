import type { Theme } from '../lib/useTheme'
import { LINE, Rabbit } from './Rabbit'

interface Props {
  theme: Theme
  /** Eyes open? */
  awake?: boolean
  /** How many of the three stars on the key are lit. */
  lit?: number
}

/**
 * The picture at the top: a rabbit asleep in the middle of the sun by day, and in the
 * middle of the moon by night. Both are the same circle, so they are equally big.
 * Pure drawing, no logic.
 */
export function Guardian({ theme, awake = false, lit = 0 }: Props) {
  const day = theme === 'light'
  return (
    <svg className="guardian-art" viewBox="120 0 400 325" aria-hidden="true">
      <defs>
        <Fill id="sun-fill" from="#ffdf9e" to="#ffb592" />
        <Fill id="sun-nest" from="#ffb868" to="#ff9a86" />
        <Fill id="moon-fill" from="#fff6d2" to="#ffdc92" />
        <Fill id="moon-nest" from="#ffd384" to="#f6b27c" />
      </defs>
      {day ? <SunBehind /> : <MoonBehind />}
      <circle cx="320" cy="165" r="122" fill={day ? 'url(#sun-fill)' : 'url(#moon-fill)'} />
      {!day && <Craters />}
      {/* The soft place it lies on */}
      <path d="M205.500 207Q320 245 434.500 207A122 122 0 0 1 205.500 207Z" fill={day ? 'url(#sun-nest)' : 'url(#moon-nest)'} />
      <circle cx="320" cy="165" r="122" fill="none" stroke={LINE} strokeWidth="3.5" />
      <path d="M216 138A108 108 0 0 1 268 70" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".75" />
      {/* 318, 176 is the middle of the rabbit as the eye sees it: ears weigh less than the body. */}
      <g transform="translate(320 165) scale(.86) translate(-318 -176)"><Rabbit awake={awake} /></g>
      <g fill={day ? '#fff' : '#6b4b7c'} opacity=".95">
        <path d="M130 290a17 17 0 0 1 24-22 23 23 0 0 1 42 4 15 15 0 0 1 5 29h-60a11 11 0 0 1-11-11z" />
        <path d="M444 300a15 15 0 0 1 21-19 21 21 0 0 1 38 3 13 13 0 0 1 4 26h-53a10 10 0 0 1-10-10z" />
      </g>
      <g transform="translate(-8 -20)"><StarKey lit={lit} /></g>
    </svg>
  )
}

function Fill({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  )
}

/** The rays. */
function SunBehind() {
  return (
    <g fill="#ffc97c" stroke={LINE} strokeWidth="3" strokeLinejoin="round">
      {Array.from({ length: 12 }, (_, index) => (
        <path key={index} d="M303 52Q321 34 318 8 339 27 337 52Z" transform={`rotate(${index * 30} 320 165)`} />
      ))}
    </g>
  )
}

/** Moonlight as wide as the sun's rays, stars, and one star that holds the key. */
function MoonBehind() {
  return (
    <>
      <circle cx="320" cy="165" r="157" fill="#ffd9a8" opacity=".12" />
      <circle cx="320" cy="165" r="140" fill="#ffd9a8" opacity=".16" />
      <NightSky />
      <svg x="442" y="66" width="28" height="28" viewBox="-1 -1 26 26" fill="#ffd58a" stroke={LINE} strokeWidth="2.400" strokeLinejoin="round">
        <use href="#star" />
      </svg>
    </>
  )
}

function Craters() {
  return (
    <>
      <path d="M357 48.800A122 122 0 0 1 357 281.200 150 150 0 0 0 357 48.800Z" fill="#f5b56e" opacity=".38" />
      <g fill="#f7c67d" opacity=".75">
        <circle cx="378" cy="92" r="14" /><circle cx="407" cy="124" r="8" /><circle cx="344" cy="68" r="7" />
        <circle cx="226" cy="172" r="7" />
      </g>
      <g fill="none" stroke="#e3a05c" strokeWidth="2.400" strokeLinecap="round" opacity=".7">
        <path d="M366 88a14 14 0 0 1 12-10M401 121a8 8 0 0 1 6-5M339 65a7 7 0 0 1 5-4" />
      </g>
    </>
  )
}

function NightSky() {
  const stars = [[150, 60, 22], [212, 28, 14], [430, 34, 20], [488, 84, 14], [140, 190, 14], [500, 246, 20]]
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
