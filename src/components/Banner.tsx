import { useEffect, useState } from 'react'
import type { Theme } from '../lib/useTheme'
import { Guardian } from './Guardian'

const KNOCKS = 3

/** The picture at the top of every page. It also hides the way into the library. */
export function Banner({ theme, onOpenDoor }: { theme: Theme; onOpenDoor: () => void }) {
  const [knocks, setKnocks] = useState(0)

  // Falls asleep again if the knocking stops.
  useEffect(() => {
    if (knocks === 0) return
    const timer = setTimeout(() => setKnocks(0), 4000)
    return () => clearTimeout(timer)
  }, [knocks])

  function knock() {
    if (knocks + 1 < KNOCKS) return setKnocks(knocks + 1)
    setKnocks(0)
    onOpenDoor()
  }

  const day = theme === 'light'
  const animal = day ? 'rabbit' : 'owl'
  return (
    <div className="banner">
      <button className="guardian" onClick={knock}
        aria-label={knocks === 0
          ? day ? 'A rabbit asleep inside the sun' : 'A sleepy owl resting on the moon'
          : `The ${animal} is awake. ${knocks} of ${KNOCKS} stars are lit.`}>
        <Guardian theme={theme} awake={knocks > 0} lit={knocks} />
      </button>
    </div>
  )
}
