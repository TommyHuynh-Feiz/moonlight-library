import type { Theme } from '../lib/useTheme'

interface Props {
  theme: Theme
  /** Eyes open? */
  awake?: boolean
  /** How many of the three stars on the key are lit. */
  lit?: number
}

const LINE = '#7a3346'

/**
 * The picture at the top: a rabbit asleep inside the sun by day, and an owl on the
 * moon by night. Pure drawing, no logic.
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
          <g transform="translate(320 247) scale(.86) translate(-326 -250)"><Rabbit awake={awake} /></g>
          <g transform="translate(-8 -20)"><StarKey lit={lit} /></g>
        </>
      ) : (
        <>
          <NightSky />
          <Moon />
          <Owl awake={awake} />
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

function Rabbit({ awake }: { awake: boolean }) {
  return (
    <g stroke={LINE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="421" cy="212" r="18" fill="#fff" />
      <path d="M252 234C250 172 312 140 366 150 414 158 430 200 416 236 376 256 298 256 252 234Z" fill="#fffaf4" />
      <path d="M352 244C330 214 354 180 392 188 404 192 411 204 412 216 412 226 380 240 352 244Z" fill="#ffeee5" stroke="none" />
      <path d="M352 247C330 214 354 180 392 188" fill="none" />
      {/* Ears, resting back */}
      <path d="M240 168C232 122 262 84 302 78 308 112 288 152 262 168Z" fill="#fffaf4" />
      <path d="M250 154C248 126 266 102 290 94 290 116 278 142 262 154Z" fill="#ffc2d1" stroke="none" />
      <path d="M262 170C276 130 322 108 362 122 352 152 312 176 276 178Z" fill="#fffaf4" />
      <path d="M280 166C294 140 322 126 346 130 336 148 310 164 284 168Z" fill="#ffc2d1" stroke="none" />
      <path d="M208 200C208 172 230 158 256 158 284 158 304 174 304 202 304 228 284 240 256 240 228 240 208 228 208 200Z" fill="#fffaf4" />
      <g fill="#ffb3c4" stroke="none">
        <ellipse cx="223" cy="214" rx="9" ry="6" />
        <ellipse cx="283" cy="214" rx="9" ry="6" />
      </g>
      {awake ? (
        <g stroke="none">
          <ellipse cx="235" cy="200" rx="7" ry="9.500" fill={LINE} />
          <ellipse cx="271" cy="200" rx="7" ry="9.500" fill={LINE} />
          <circle cx="237.500" cy="196" r="2.800" fill="#fff" />
          <circle cx="273.500" cy="196" r="2.800" fill="#fff" />
        </g>
      ) : (
        <path d="M226 200q9 8 18 0M262 200q9 8 18 0" fill="none" />
      )}
      <path d="M249 211h8l-4 4.500z" fill="#f0708c" stroke="#f0708c" strokeWidth="2.500" />
      <path d="M253 217v3M245 221q4 4 8-1 4 5 8 1" fill="none" strokeWidth="2.800" />
      <path d="M222 244c-3-14 28-16 30-2 1 11-28 12-30 2zM264 246c-3-14 28-16 30-2 1 11-28 12-30 2z" fill="#fff" />
      <svg x="286" y="138" width="44" height="42" viewBox="-1 -1 26 26" fill="#ff9a62" strokeWidth="1.900">
        <use href="#bow" />
      </svg>
    </g>
  )
}

function Owl({ awake }: { awake: boolean }) {
  return (
    <g stroke={LINE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M258 122L250 74 296 92M382 122L390 74 344 92" fill="#f0a884" />
      <path d="M256 146C254 96 286 82 320 82 354 82 386 96 384 146 394 206 366 250 320 250 274 250 246 206 256 146Z" fill="#f7bd9b" />
      <path d="M320 168C350 168 362 192 358 214 354 236 340 246 320 246 300 246 286 236 282 214 278 192 290 168 320 168Z" fill="#fff3e6" stroke="none" />
      <path d="M298 204q7 8 14 0M313 204q7 8 14 0M328 204q7 8 14 0M305 220q7 8 14 0M321 220q7 8 14 0" fill="none" stroke="#f0a884" strokeWidth="3" />
      {/* Wings */}
      <path d="M257 152C232 182 238 228 276 240 288 210 280 172 257 152Z" fill="#f0a884" />
      <path d="M383 152C408 182 402 228 364 240 352 210 360 172 383 152Z" fill="#f0a884" />
      <path d="M252 196q10 7 21 3M255 214q9 6 19 3M388 196q-10 7-21 3M385 214q-9 6-19 3" fill="none" strokeWidth="2.800" />
      {/* Face */}
      <path d="M320 108C300 92 266 104 266 138 266 166 298 176 320 160 342 176 374 166 374 138 374 104 340 92 320 108Z" fill="#fff3e6" />
      <g fill="#ffb3c4" stroke="none">
        <ellipse cx="282" cy="156" rx="8" ry="5" />
        <ellipse cx="358" cy="156" rx="8" ry="5" />
      </g>
      <g stroke="none">
        <circle cx="295" cy="136" r="14" fill={LINE} />
        <circle cx="345" cy="136" r="14" fill={LINE} />
        <circle cx="300" cy="131" r="4.500" fill="#fff" />
        <circle cx="350" cy="131" r="4.500" fill="#fff" />
        <circle cx="290" cy="142" r="2.200" fill="#fff" />
        <circle cx="340" cy="142" r="2.200" fill="#fff" />
      </g>
      {!awake && (
        <path d="M279 138C279 116 311 116 311 138ZM329 138C329 116 361 116 361 138Z" fill="#ffd9c2" strokeWidth="3" />
      )}
      <path d="M313 146q7-5 14 0l-7 13z" fill="#ff9a62" strokeWidth="3" />
      <svg x="299" y="164" width="42" height="38" viewBox="-1 -1 26 26" fill="#ff9fb8" strokeWidth="1.900">
        <use href="#bow" />
      </svg>
      <path d="M292 248v7M300 249v8M308 249v7M332 249v7M340 249v8M348 248v7" stroke="#ff9a62" strokeWidth="6" />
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
