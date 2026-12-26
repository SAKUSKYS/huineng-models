// Regenerate transparent device thumbnails and WebGL-free previews from the local models.
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = join(root, 'public', 'twin-preview')
const tiles = join(root, 'public', 'twin-tiles')
await Promise.all([out, tiles].map(dir => mkdir(dir, { recursive: true })))
const server = await createServer({
  root, configFile: false, appType: 'custom',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false },
  optimizeDeps: { include: ['three', 'three/addons/utils/BufferGeometryUtils.js'] },
  plugins: [{ name: 'preview-page', configureServer(dev) {
    dev.middlewares.use('/render-twin', (_, res) => {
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
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/render-twin')
  await page.exposeFunction('saveModelPreview', async (id, image, tile) => {
    await Promise.all([writeFile(join(out, id + '.webp'), Buffer.from(image, 'base64')),
      writeFile(join(tiles, id + '.webp'), Buffer.from(tile, 'base64'))])
  })
  const count = await page.evaluate(async ids => {
    const { makeScene, rendererFor, viewKey } = await import('/src/twin/scene.ts')
    const { modelLibrary, modelView } = await import('/src/twin/modelLibrary.ts')
    const canvas = document.querySelector('canvas')
    const renderer = rendererFor(canvas)
    const tile = document.createElement('canvas')
    const ctx = tile.getContext('2d')
    const models = ids.length ? modelLibrary.filter(model => ids.includes(model.id)) : modelLibrary
    if (ids.some(id => !models.some(model => model.id === id))) throw new Error('Unknown model ID')
    for (const view of models.map(modelView)) {
      const frame = makeScene(view)
      const width = frame.single ? 700 : 1500
      const height = frame.single ? 700 : 960
      renderer.setSize(width, height)
      frame.fit(width, height, frame.single ? 1.065 : 1.06)
      frame.grid.visible = false
      // The square crop cuts off long floor shadows and leaves a dark edge on tiles.
      if (frame.single) frame.shadow.visible = false
      renderer.shadowMap.needsUpdate = true
      renderer.render(frame.scene, frame.camera)
      tile.width = frame.single ? 288 : 352
      tile.height = Math.round(tile.width * height / width)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(canvas, 0, 0, tile.width, tile.height)
      await window.saveModelPreview(viewKey(view), canvas.toDataURL('image/webp', .93).split(',')[1],
        tile.toDataURL('image/webp', .88).split(',')[1])
      frame.dispose()
    }
    renderer.dispose()
    return models.length
  }, process.argv.slice(2))
  console.log('Rendered', count, 'local previews and tiles')
} finally {
  await browser?.close()
  await server.close()
}
