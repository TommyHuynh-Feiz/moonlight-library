// The browser only gives a site about 5 MB of storage, and one phone photo can
// be bigger than that. So each photo is redrawn small before it is saved.
const LONGEST_SIDE = 560

/** Turns a picked file into a small JPEG data URL. Throws if it is not a readable image. */
export async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()

    const { naturalWidth: width, naturalHeight: height } = image
    const scale = Math.min(1, LONGEST_SIDE / Math.max(width, height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))

    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is not available')
    // JPEG has no transparency, so see-through areas become white, not black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.8)
  } finally {
    URL.revokeObjectURL(url)
  }
}
