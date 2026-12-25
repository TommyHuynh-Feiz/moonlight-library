import { useEffect, useState } from 'react'
import { site } from '../content'
import type { Theme } from '../lib/useTheme'
import { Guardian } from './Guardian'

const KNOCKS = 3

/**
 * The top of every page on the main site: the name on the left, the rabbit on the right,
 * like the library. The rabbit also hides the way in.
 */
export function SiteHeader({ theme, onOpenDoor }: { theme: Theme; onOpenDoor: () => void }) {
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

  return (
    <header className="site-header">
      <div className="wrap">
        <div>
          <a className="site-name" href="#home">{site.name}</a>
          <p>{site.tagline}</p>
        </div>
        <button className="guardian" onClick={knock}
          aria-label={knocks === 0
            ? `A rabbit asleep inside the ${theme === 'light' ? 'sun' : 'moon'}`
            : `The rabbit is awake. ${knocks} of ${KNOCKS} stars are lit.`}>
          <Guardian theme={theme} awake={knocks > 0} lit={knocks} />
        </button>
      </div>
    </header>
  )
}
