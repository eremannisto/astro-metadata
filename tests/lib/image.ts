import sharp from "sharp"

/**
 * Returns the size of a PNG image and the color of its top-left pixel.
 */
export async function readPng(body: Buffer) {
  const image = sharp(body)
  const { width, height, format } = await image.metadata()
  const { data } = await image.extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer({
    resolveWithObject: true,
  })
  const [red, green, blue, alpha] = data
  return { width, height, format, corner: { red, green, blue, alpha } }
}

/**
 * Returns the images of an ICO file: the size in the ICO directory, and the real size of the
 * PNG image. Throws for a file without an ICO header.
 */
export async function readIco(body: Buffer): Promise<{ size: number; width?: number }[]> {
  if (body.readUInt16LE(0) !== 0 || body.readUInt16LE(2) !== 1) throw new Error("Not an ICO file")

  const count = body.readUInt16LE(4)
  const entries = Array.from({ length: count }, (_, index) => {
    const entry = 6 + index * 16
    const length = body.readUInt32LE(entry + 8)
    const offset = body.readUInt32LE(entry + 12)
    return { size: body[entry] || 256, png: body.subarray(offset, offset + length) }
  })
  return Promise.all(
    entries.map(async (entry) => {
      const { width, height } = await sharp(entry.png).metadata()
      if (width !== height) throw new Error(`The ICO image is not square: ${width}x${height}`)
      return { size: entry.size, width }
    })
  )
}
