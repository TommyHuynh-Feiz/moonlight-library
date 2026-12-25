/** The header picture: a white cat reading on a crescent moon. Pure drawing, no logic. */
export function MoonCat() {
  return (
    <svg
      className="art"
      viewBox="40 10 340 310"
      role="img"
      aria-label="A white cat with a pink bow reading a book on a golden crescent moon"
    >
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff0a8" />
          <stop offset="1" stopColor="#ffc83d" />
        </linearGradient>
      </defs>
      <circle cx="210" cy="165" r="150" fill="#ffc4de" />
      <circle cx="210" cy="165" r="118" fill="#ffd9ea" />
      <path d="M250 50A130 130 0 1 0 310 240 105 105 0 1 1 250 50z" fill="url(#g)" />
      <path d="M82 220A130 130 0 0 0 310 240 118 118 0 0 1 82 220z" fill="#f0a62b" opacity=".45" />
      <path d="M280 240c44 4 52-32 32-46" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      <path d="M211 262c-8-52 12-78 37-78s45 26 37 78z" fill="#fff" />
      <path d="M262 188c20 14 27 38 23 74h-18c6-30 4-54-5-74z" fill="#f6d3e6" />
      <path d="M212 120l3-42 28 22zM284 120l-3-42-28 22z" fill="#fff" />
      <path d="M219 106l1-17 13 11zM277 106l-1-17-13 11z" fill="#ff8fc0" />
      <ellipse cx="248" cy="137" rx="44" ry="38" fill="#fff" />
      <path d="M285 117c13 25 2 54-31 58 20-12 30-32 31-58z" fill="#f6d3e6" />
      <g fill="#561040">
        <ellipse cx="231" cy="142" rx="7.500" ry="10" />
        <ellipse cx="265" cy="142" rx="7.500" ry="10" />
      </g>
      <g fill="#fff">
        <circle cx="233.500" cy="138" r="3" />
        <circle cx="267.500" cy="138" r="3" />
        <circle cx="229" cy="147" r="1.600" />
        <circle cx="263" cy="147" r="1.600" />
      </g>
      <g fill="#ff9cc8">
        <ellipse cx="219" cy="155" rx="7" ry="4" />
        <ellipse cx="277" cy="155" rx="7" ry="4" />
      </g>
      <path
        d="M242 156q3 4 6 0 3 4 6 0"
        fill="none"
        stroke="#561040"
        strokeWidth="2.400"
        strokeLinecap="round"
      />
      <svg x="239" y="106" width="18" height="18" viewBox="0 0 24 24" fill="#ffc83d">
        <use href="#star" />
      </svg>
      <svg x="222" y="168" width="52" height="46" viewBox="0 0 24 24" fill="#e0428f">
        <use href="#bow" />
      </svg>
      <circle cx="248" cy="188" r="4.500" fill="#ffd45c" />
      <g fill="#fff">
        <ellipse cx="229" cy="262" rx="17" ry="11" />
        <ellipse cx="267" cy="262" rx="17" ry="11" />
      </g>
      <path
        d="M262 266v-6M268 266v-6M227 266v-6M233 266v-6"
        stroke="#f3a5c8"
        strokeWidth="2.200"
        strokeLinecap="round"
      />
      <path d="M200 212q26-10 48 6 22-16 48-6v42q-26-8-48 6-22-14-48-6z" fill="#c4186c" />
      <path d="M206 210q22-7 42 7v36q-20-12-42-6zM290 210q-22-7-42 7v36q20-12 42-6z" fill="#fffaf0" />
      <path
        d="M213 221q14-3 27 4M213 231q14-3 27 4M283 221q-14-3-27 4M283 231q-14-3-27 4"
        stroke="#f3a5c8"
        strokeWidth="2.500"
        fill="none"
      />
      <ellipse cx="205" cy="236" rx="10" ry="8" fill="#fff" />
      <ellipse cx="291" cy="236" rx="10" ry="8" fill="#fff" />
      <g fill="#fff">
        <svg className="tw" x="58" y="40" width="38" height="38" viewBox="0 0 24 24">
          <use href="#spark" />
        </svg>
        <svg className="tw b" x="322" y="60" width="44" height="44" viewBox="0 0 24 24">
          <use href="#spark" />
        </svg>
        <svg className="tw" x="340" y="250" width="26" height="26" viewBox="0 0 24 24">
          <use href="#spark" />
        </svg>
        <svg className="tw b" x="150" y="130" width="24" height="24" viewBox="0 0 24 24">
          <use href="#spark" />
        </svg>
      </g>
      <svg x="50" y="252" width="34" height="34" viewBox="0 0 24 24" fill="#ff5fa6">
        <use href="#heart" />
      </svg>
      <svg x="300" y="18" width="24" height="24" viewBox="0 0 24 24" fill="#ff5fa6">
        <use href="#heart" />
      </svg>
    </svg>
  )
}

/** The scalloped cloud edge along the bottom of the header. */
export function CloudEdge() {
  return (
    <svg className="cloud" viewBox="0 0 1200 46" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#ffe6f1"
        d="M0 46V26Q50-4 110 22 170-10 240 20 300 2 350 24 420-12 500 18 560 0 620 24 690-10 760 20 820 0 880 24 950-10 1020 18 1080 0 1130 22 1170 6 1200 20V46z"
      />
    </svg>
  )
}
