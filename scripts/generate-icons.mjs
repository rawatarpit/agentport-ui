import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Rasterises the approved Gateway symbol into clean square favicon sizes.
 * The four polygons and their colours are copied from the supplied SVG; no new
 * geometry is introduced. Supersampled point-in-polygon coverage gives crisp
 * edges without a raster dependency, and the PNG/ICO writers use node:zlib only.
 */
const WINGS = [
  { fill: [0x17, 0x4b, 0xe8], points: [[40, 76], [128, 28], [128, 82], [88, 104], [88, 169], [40, 195]] },
  { fill: [0x4f, 0x86, 0xf7], points: [[128, 28], [216, 76], [216, 195], [168, 169], [168, 104], [128, 82]] },
  { fill: [0x2f, 0x68, 0xef], points: [[40, 76], [128, 28], [128, 82], [88, 104]] },
  { fill: [0x78, 0xa2, 0xfa], points: [[128, 28], [216, 76], [168, 104], [128, 82]] },
]

function inside(x, y, points) {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

const SCALE = 8

function raster(size) {
  const rows = []
  for (let y = 0; y < size; y += 1) {
    const row = Buffer.alloc(size * 4)
    for (let x = 0; x < size; x += 1) {
      const totals = [0, 0, 0, 0]
      for (let sy = 0; sy < SCALE; sy += 1) {
        for (let sx = 0; sx < SCALE; sx += 1) {
          const px = ((x + (sx + 0.5) / SCALE) / size) * 256
          const py = ((y + (sy + 0.5) / SCALE) / size) * 256
          let colour = null
          for (const wing of WINGS) if (inside(px, py, wing.points)) colour = wing.fill
          if (colour) {
            totals[0] += colour[0]
            totals[1] += colour[1]
            totals[2] += colour[2]
            totals[3] += 255
          }
        }
      }
      const samples = SCALE * SCALE
      const coverage = totals[3] / (255 * samples)
      const offset = x * 4
      // Uncovered samples stay transparent; premultiply-free straight alpha.
      row[offset] = coverage > 0 ? Math.round(totals[0] / (samples * coverage)) : 0
      row[offset + 1] = coverage > 0 ? Math.round(totals[1] / (samples * coverage)) : 0
      row[offset + 2] = coverage > 0 ? Math.round(totals[2] / (samples * coverage)) : 0
      row[offset + 3] = Math.round(totals[3] / samples)
    }
    rows.push(row)
  }
  return rows
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const label = Buffer.from(type, 'ascii')
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([label, data])))
  return Buffer.concat([length, label, data, checksum])
}

function png(size) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit depth
  header[9] = 6 // RGBA
  const raw = Buffer.concat(raster(size).map((row) => Buffer.concat([Buffer.from([0]), row])))
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function ico(images) {
  const count = images.length
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(count, 4)
  let offset = 6 + count * 16
  const entries = []
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16)
    entry[0] = size === 256 ? 0 : size
    entry[1] = size === 256 ? 0 : size
    entry[2] = 0
    entry[3] = 0
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(data.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += data.length
    entries.push(entry)
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)])
}

const out = join(process.cwd(), 'public', 'icons')
mkdirSync(out, { recursive: true })
const sizes = [16, 32, 48]
const images = sizes.map((size) => {
  const data = png(size)
  writeFileSync(join(out, `favicon-${size}.png`), data)
  return { size, data }
})
writeFileSync(join(out, 'apple-touch-icon.png'), png(180))
writeFileSync(join(out, 'favicon.ico'), ico(images))
console.log(`Generated ${sizes.join(', ')}px favicons and multi-size ICO in public/icons`)
