import { useEffect } from 'react'

/** The spell that opens the library. It calls `onDone` when it has finished. */
export function MagicCircle({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(onDone, calm ? 0 : 1300)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="spell" role="status" aria-label="The door is opening">
      <svg viewBox="-110 -110 220 220" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle r="104" strokeWidth="3" />
        <circle r="96" />
        <circle r="58" />
        <circle r="52" />
        {[0, 45].map((turn) => <rect key={turn} x="-68" y="-68" width="136" height="136" transform={`rotate(${turn})`} />)}
        <g fill="currentColor" stroke="none">
          <svg x="-20" y="-21" width="40" height="40" viewBox="0 0 24 24"><use href="#star" /></svg>
          <svg x="-50" y="-14" width="26" height="26" viewBox="0 0 24 24"><use href="#sun" /></svg>
          <svg x="25" y="-13" width="24" height="24" viewBox="0 0 24 24"><use href="#moon" /></svg>
          {Array.from({ length: 8 }, (_, index) => (
            <g key={index} transform={`rotate(${index * 45})`}>
              <svg x="-7" y="-90" width="14" height="14" viewBox="0 0 24 24"><use href="#spark" /></svg>
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
