import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import type { Point } from '../model'
import { dialFrames, screenFrames } from './geometryParts'
import { meterName, type MeterPage } from './meterReadings'
import { energyEquipment } from './catalog'

type Display = { id: string; screen: Mesh; draw: (page: MeterPage | undefined, live: Map<string, Point>) => boolean }

// Display scales only. They do not affect alarm limits, measurements or exports.
function attachDials(group: Group, id: string, screens: Display[]) {
  const frames = dialFrames.get(group)
  if (!frames) return
  const voltage = id === 'hv-pt'
  const channels = voltage ? ['uab', 'ubc', 'uca'] : frames.length === 3 ? ['ia', 'ib', 'ic'] : ['ia', 'ic']
  const max = voltage ? 12 : id.startsWith('hv-') ? 10 : id === 'in1' ? 250 : 200
  const unit = voltage ? 'kV' : 'A'
  for (const [i, frame] of frames.entries()) {
    const code = channels[i]
    const canvas = document.createElement('canvas')
    canvas.width = 224
    canvas.height = 200
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    const face = new PlaneGeometry(.235, .21)
    face.applyMatrix4(frame)
    const screen = new Mesh(face, new MeshBasicMaterial({map:texture, toneMapped:false}))
    screen.position.copy(group.children[0].position)
    screen.userData.instrument = id
    screen.name = id + '-' + code
    group.add(screen)
    let last = ''
    screens.push({ id, screen, draw(_page, live) {
      const reading = live.get(id + '.' + code)
      const n = reading?.unit === unit ? reading.value : null
      const state = String(n) + reading?.quality
      if (state === last) return false
      last = state
      ctx.fillStyle = '#e3edf1'
      ctx.fillRect(0,0,224,200)
      ctx.save()
      ctx.translate(112,165)
      ctx.fillStyle = '#163040'
      ctx.textAlign = 'center'
      ctx.font = 'bold 22px Arial'
      for (let mark=0; mark<=20; mark++) {
        ctx.save()
        ctx.rotate((mark / 20 - .5) * 1.51)
        ctx.fillRect(-1.5,-128,3,mark%5 ? 8 : 19)
        if (mark === 0 || mark === 20) ctx.fillText(mark ? String(max) : '0',0,-134)
        ctx.restore()
      }
      ctx.font = 'bold 28px Arial'
      ctx.fillText(code.slice(1).toUpperCase() + '  ' + unit, 0, -67)
      if (n != null && Number.isFinite(n)) {
        ctx.save()
        ctx.rotate((Math.max(0, Math.min(1,n/max)) - .5)*1.51)
        ctx.fillStyle = reading?.quality === 'alarm' ? '#ec2934' : '#a53d20'
        ctx.beginPath()
        ctx.moveTo(-4,8); ctx.lineTo(0,-120); ctx.lineTo(4,8)
        ctx.fill()
        ctx.restore()
      } else ctx.fillText('—', 0, -29)
      ctx.beginPath()
      ctx.arc(0,0,10,0,Math.PI*2)
      ctx.fill()
      ctx.restore()
      texture.needsUpdate = true
      return true
    }})
  }
}

// Overlays exist only in a live viewer and only on equipment registered
// in the current site. makeScene.dispose releases their textures on exit.
export function attachDisplays(subject: Group) {
  const screens: Display[] = []
  for (const group of [subject, ...subject.children]) {
    if (!(group instanceof Group)) continue
    const frame = screenFrames.get(group)
    const key = group.userData.twinId
    const id = energyEquipment.find(asset => asset.zone === key)?.id ?? key
    if (!id || !meterName(id)) continue
    if (!frame) { attachDials(group, id, screens); continue }
    const canvas = document.createElement('canvas')
    canvas.width = 448
    canvas.height = 244
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    const face = new PlaneGeometry(.324, .178)
    face.applyMatrix4(frame)
    const screen = new Mesh(face, new MeshBasicMaterial({ map: texture, toneMapped: false }))
    screen.position.copy(group.children[0].position)
    screen.userData.instrument = id
    screen.name = 'instrument-' + id
    group.add(screen)
    for (const part of group.children) {
      if (part.userData.switchIndicator === id) part.userData.instrument = id
    }
    let last: string | undefined
    function draw(page?: MeterPage) {
      if (!ctx) return false
      const rows = page?.rows ?? []
      const signature = rows.map(row => row.symbol + row.value + row.state).join('|')
      if (signature === last) return false
      last = signature
      const lit = rows.some(row => row.state !== 'empty')
      ctx.fillStyle = lit ? '#063143' : '#182637'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 53px Consolas, monospace'
      if (!rows.length) {
        ctx.textAlign = 'center'
        ctx.fillStyle = '#94a6bc'
        ctx.fillText('—', 224, 122)
      }
      for (const [i, row] of rows.entries()) {
        const y = 122 + (i - (rows.length - 1) / 2) * 78
        ctx.textAlign = 'left'
        ctx.fillStyle = lit ? '#73e0f2' : '#8597a7'
        ctx.fillText(row.symbol, 14, y, 105)
        ctx.fillStyle = row.state === 'alarm' ? '#ffab6a' : row.state === 'empty' ? '#9aa9b8' : '#b3fff4'
        ctx.textAlign = 'right'
        ctx.fillText(row.value, 434, y, 292)
      }
      texture.needsUpdate = true
      return true
    }
    screens.push({id, screen, draw})
    attachDials(group, id, screens)
  }
  return screens
}
