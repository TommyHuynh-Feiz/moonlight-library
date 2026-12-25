export const LINE = '#7a3346'

/** Lying on its side with its chin on its paws. Asleep, until somebody knocks. */
export function Rabbit({ awake }: { awake: boolean }) {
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
