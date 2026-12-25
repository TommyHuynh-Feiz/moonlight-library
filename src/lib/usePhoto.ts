import { createContext, useContext, useEffect, useState } from 'react'
import { fetchPhoto, photoAddress } from './github'

/** The key, on the owner's device. null for visitors, who get the public photos. */
export const PhotoKey = createContext<string | null>(null)

/** The address to show a cover photo from. undefined while a private one is loading. */
export function usePhoto(photo: string | undefined) {
  const key = useContext(PhotoKey)
  const direct = photo ? photoAddress(photo, key) : undefined
  const [loaded, setLoaded] = useState<{ photo: string; address: string }>()

  useEffect(() => {
    if (!photo || direct !== null || !key) return
    let current = true
    fetchPhoto(photo, key)
      .then((address) => { if (current) setLoaded({ photo, address }) })
      .catch(() => {}) // The plain cover color stays.
    return () => { current = false }
  }, [photo, direct, key])

  return direct ?? (loaded?.photo === photo ? loaded?.address : undefined)
}
