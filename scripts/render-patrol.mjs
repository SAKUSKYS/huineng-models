// Rebuild the original, silent fixed-camera scenes. Run at the assembled project root.
// node scripts/render-patrol.mjs [--preview] [aisle ...] && python scripts/encode_patrol.py
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const preview = process.argv.includes('--preview')
const out = join(root, '.qa', preview ? 'patrol-preview' : 'patrol-frames')
const server = await createServer({
  root, configFile: false, appType: 'custom', cacheDir: '.qa/patrol-vite', publicDir: false,
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: ['three', 'three/addons/geometries/RoundedBoxGeometry.js'] },
  plugins: [{ name: 'patrol-page', configureServer(dev) {
    dev.middlewares.use('/render', (_, res) => {
      res.setHeader('Content-Type', 'text/html')
      res.end('<!doctype html><canvas></canvas>')
    })
  }}],
})
let browser
try {
  await server.listen()
  browser = await chromium.launch(process.env.HUINENG_TEST_BROWSER
    ? { executablePath: process.env.HUINENG_TEST_BROWSER } : { channel: 'msedge' })
  const page = await browser.newPage()
  page.setDefaultTimeout(0)
  page.on('pageerror', err => console.error(err.message))
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/render')
  const names = await page.evaluate(async () => Object.keys((await import('/scripts/patrol-scene.js')).layouts))
  const selected = process.argv.slice(2).filter(s => s !== '--preview')
  for (const name of selected.length ? selected : names) {
    if (!names.includes(name)) throw Error('Unknown camera')
    const dir = join(out, name)
    await mkdir(dir, { recursive: true })
    await page.reload()
    await page.evaluate(async name => {
      window.view = (await import('/scripts/patrol-scene.js')).setup(name)
    }, name)
    const tracks = []
    for (const index of preview ? [72, 39] : Array.from({ length: 144 }, (_, i) => i)) {
      const { image, labels } = await page.evaluate(i => window.view(i), index)
      await writeFile(join(dir, index + '.jpg'), Buffer.from(image, 'base64'))
      tracks.push(labels)
    }
    await writeFile(join(dir, 'tracks.json'), JSON.stringify(tracks))
    console.log(name, tracks.length, 'frames')
  }
} finally {
  await browser?.close()
  await server.close()
}
