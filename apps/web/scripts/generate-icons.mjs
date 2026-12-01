// Generates the PNG icons the manifest and iOS need from public/logo.svg.
// Run with `npm run icons --workspace @alaksan/web` after changing the logo.
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const publicDir = path.join(root, 'public')
const outDir = path.join(publicDir, 'icons')

const logoSvg = await readFile(path.join(publicDir, 'logo.svg'))
await mkdir(outDir, { recursive: true })

const render = (size) => sharp(logoSvg, { density: 512 }).resize(size, size, { fit: 'contain' })

await render(192).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'icon-192.png'))
await render(512).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'icon-512.png'))
await render(180).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'apple-touch-icon.png'))

// Maskable: full-bleed square, mark inside the 80% safe circle.
const mark = await render(340).png().toBuffer()
await sharp({
  create: { width: 512, height: 512, channels: 4, background: '#0a0a0a' },
})
  .composite([{ input: mark, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(outDir, 'icon-maskable-512.png'))

console.log('icons written to public/icons')
