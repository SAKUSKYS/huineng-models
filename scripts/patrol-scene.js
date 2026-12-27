// Three-dimensional, fixed-camera fixtures for the gateway. No site images or telemetry.
import * as T from 'three'
import { createAsset, devices } from '../src/twin/library/build'
import { createEquipment } from '../src/twin/equipment'
import { rotorDrives } from '../src/twin/rotorMotion'

export const layouts = {
  aisle: { sign: '01   高压配电室', bank: ['hv-isolation', 'hv-in', 'hv-metering', 'hv-bus-tie', 'hv-pt', 'hv-t1', 'hv-spare'], color: 0x267e8c, eye: [3.5, 3.32, 4.6], hero: 2, label: 'switchgear' },
  low: { sign: '02   低压配电室', bank: ['mcc-panel', 'in1', 'lv-bus-tie', 'capacitor-panel', 'svg-panel', 'out4', 'mcc-panel', 'apf-panel'], eye: [-3.7, 3.22, 4.28], color: 0x245778, hero: 4, label: 'switchgear', cart: true },
  supply: { sign: '03   双电源室', bank: ['ats-panel', 'in1', 'ats-panel', 'mcc-panel', 'lv-bus-tie'], eye: [-2.03, 2.95, 4.08], color: 0xb6342e, hero: 2, label: 'ats' },
  pump: { sign: '04   消防泵房', bank: ['fire-pump', 'fire-pump'], eye: [2.95, 3.15, 4.93], color: 0xb32a24, pipes: true, hero: 0, label: 'pump' },
  drive: { sign: '05   动力泵房', bank: ['out1', 'out1', 'mcc-panel'], eye: [-2.8, 2.84, 4.4], color: 0x126585, pipes: true, hero: 1, label: 'motor', cart: true },
  cooler: { sign: '06   制冷机房', bank: ['out3', 'out3'], eye: [2.9, 3.74, 4.32], color: 0x175574, pipes: true, hero: 0, label: 'chiller' },
  inverter: { sign: '07   逆变器室', bank: ['string-inverter', 'string-inverter', 'pv-combiner', 'string-inverter'], eye: [3.15, 3.08, 4.88], color: 0x076364, hero: 1, label: 'inverter' },
  solar: { sign: '08   光伏阵列', bank: ['solar-tracker', 'solar-tracker'], eye: [-3.9, 3.68, 5.22], color: 0x196c9c, yard: true, hero: 1, label: 'array', cart: true },
  storage: { sign: '09   储能变流室', bank: ['pcs', 'liquid-cabinet', 'pcs', 'liquid-cabinet'], eye: [3.35, 3.1, 4.75], color: 0x2a7062, hero: 1, label: 'storage', cart: true },
  rack: { sign: '10   电池舱', bank: ['battery-rack', 'battery-rack', 'battery-rack', 'battery-rack', 'battery-rack', 'battery-rack'], eye: [-3.52, 3.0, 4.19], color: 0x205d6a, hero: 3, label: 'rack' },
  bay: { sign: '11   变压器区', bank: ['transformer', 'transformer'], eye: [-3.25, 3.64, 5.06], color: 0x1a6366, yard: true, hero: 1, label: 'transformer' },
}

const { PI } = Math
const vector = (...v) => new T.Vector3(...v)
function part(parent, geometry, paint, x, y, z, shine = false) {
  const material = paint?.isMaterial ? paint : shine
    ? new T.MeshBasicMaterial({ color: paint })
    : new T.MeshStandardMaterial({ color: paint, roughness: .68, metalness: .17 })
  const mesh = new T.Mesh(geometry, material)
  parent.add(mesh)
  mesh.position.set(x, y, z)
  mesh.castShadow = !material.transparent && !shine
  mesh.receiveShadow = !shine
  return mesh
}
function box(p, paint, x, y, z, w, h, d, shine) {
  return part(p, new T.BoxGeometry(w, h, d), paint, x, y, z, shine)
}
function cylinder(p, paint, x, y, z, r, h, axis) {
  const m = part(p, new T.CylinderGeometry(r, r, h, 22), paint, x, y, z)
  if (axis === 'x') m.rotation.z = PI / 2
  if (axis === 'z') m.rotation.x = PI / 2
  return m
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function painted(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
function sign(parent, text, x, y, z, width, height, color, angle = 0) {
  const map = painted(Math.round(128 * width / height), 128, (ctx, w) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, 128)
    ctx.fillStyle = '#ecfbff'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.font = 'bold 76px Arial, "Microsoft YaHei", sans-serif'
    ctx.fillText(text, w / 2, 67, w - 48)
  })
  const m = new T.MeshStandardMaterial({ map, roughness: .74 })
  const panel = box(parent, m, x, y, z, width, height, .042)
  panel.rotation.y = angle
  return panel
}
function asset(id, target, width, maxHeight) {
  const def = devices.find(item => item.id === id)
  const obj = def ? createAsset(def).subject : createEquipment(id)
  const size = new T.Box3().setFromObject(obj).getSize(vector())
  obj.scale.setScalar(Math.min(width / size.x, maxHeight / size.y))
  target.add(obj)
  return obj
}
function contact(parent, x, z, w, d, darkness = .49) {
  const map = painted(96, 96, ctx => {
    const ramp = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
    ramp.addColorStop(0, '#071420ff')
    ramp.addColorStop(.52, '#0a171ec8')
    ramp.addColorStop(1, '#0b192700')
    ctx.fillStyle = ramp
    ctx.fillRect(0, 0, 96, 96)
  })
  const mesh = part(parent, new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map, transparent: true, opacity: darkness, depthWrite: false }), x, .012, z)
  mesh.rotation.x = -PI / 2
  return mesh
}
function extinguisher(parent, x, z) {
  const pair = group(parent, x, 0, z)
  for (const x of [-.122, .122]) {
    const red = 0xd52923
    cylinder(pair, red, x, .4, 0, .092, .57)
    cylinder(pair, 0x172025, x, .119, 0, .094, .044)
    part(pair, new T.SphereGeometry(.092, 14, 10), red, x, .672, 0).scale.y = .61
    cylinder(pair, 0xad8236, x, .744, 0, .036, .081)
    box(pair, 0x273235, x + .048, .793, 0, .16, .03, .052)
    box(pair, 0xf5e4c4, x, .451, .09, .108, .205, .014)
    box(pair, red, x, .51, .098, .088, .031, .01)
    cylinder(pair, 0x25323f, x - .095, .621, .023, .017, .3)
  }
  box(pair, 0x941a12, 0, .063, 0, .54, .122, .29)
  sign(pair, '灭火器', 0, .118, .15, .49, .151, '#be2429')
  contact(parent, x, z, .83, .49)
  return pair
}
function hall(scene, spec) {
  let seed = 128
  function rand() { seed = seed * 16807 % 2147483647; return seed / 2147483647 }
  const floor = painted(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = spec.yard ? '#929e9f' : '#677f83'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 16000; i++) {
      ctx.fillStyle = rand() < .51 ? '#2130320b' : '#ffffff0b'
      ctx.fillRect(rand() * w, rand() * h, rand() * 4, rand() * 4)
    }
    ctx.strokeStyle = '#1f364439'
    ctx.lineWidth = 2
    for (let i = 0; i <= w; i += 256) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke()
    }
  })
  floor.wrapS = floor.wrapT = T.RepeatWrapping
  floor.repeat.set(4, 3)
  box(scene, new T.MeshStandardMaterial({ map: floor, metalness: .15, roughness: .488 }),
    0, -.05, 0, 32, .1, 24).castShadow = false
  for (const z of [.13, 2.14]) box(scene, 0xffb82b, 0, .004, z, 20, .006, .071)
  for (let i = -8; i <= 8; i += 2) {
    for (const side of [-1, 1]) box(scene, 0xedeac9, i, .004, 1.09 + side * .11, .36, .005, .059).rotation.y = side * .68
  }
  for (let i = -30; i <= 30; i++) {
    box(scene, i % 2 === 0 ? 0xf7b92f : 0x273941, i * .24, .007, -.203, .179, .009, .337).rotation.y = -.73
  }
  if (spec.yard) {
    for (let i = -9; i < 10; i++) {
      const depth = -9 - rand() * 2
      const y = 1.5 + rand() * 3.3
      box(scene, 0x95b1c4, i * 2.28, y / 2, depth, 2.19, y, 2.52)
      for (let j = .6; j < y - .24; j += .62) box(scene, 0x58717f, i * 2.28, j, depth + 1.27, 1.92, .22, .04)
    }
    for (let i = -16; i <= 16; i++) {
      box(scene, 0x647384, i, .66, -5.3, .059, 1.32, .059)
      for (const y of [.45, 1.21]) box(scene, 0x829dad, i, y, -5.3, 1, .056, .044)
    }
    return
  }
  const metal = 0x556977
  for (const side of [-1, 0, 1]) {
    const wall = group(scene, side * 8.44, 0, side ? 2.31 : -3.86)
    wall.rotation.y = -side * PI / 2
    if (!side) wall.scale.x = 1.36
    box(wall, 0xc7d0cc, 0, 2.82, 0, 12.5, 5.7, .12).castShadow = false
    box(wall, spec.color, 0, .638, .072, 12.4, 1.276, .018)
    box(wall, spec.color, 0, 1.429, .072, 12.4, .12, .023)
    box(wall, metal, 0, .098, .074, 12.4, .196, .04)
    for (let i = -6; i <= 6; i += 3) {
      box(wall, 0x8e9fa5, i, 2.48, .112, .18, 4.96, .116)
      box(wall, 0xe2e9e5, i, 2.48, .184, .164, 4.96, .03)
    }
    for (const x of [-4.45, 4.45]) {
      box(wall, metal, x, 2.43, .081, 1.632, .853, .082)
      for (let i = -2; i <= 2; i++)
        box(wall, 0xdaf9ff, x + .309 * i, 2.43, .156, .286, .746, .046, true)
    }
    if (side) {
      box(wall, metal, -side * 1.16, 1.185, .123, 1.76, 2.37, .189)
      for (const k of [-1, 1]) {
        box(wall, 0x7d979e, -side * 1.16 + k * .423, 1.13, .217, .821, 2.27, .025)
        box(wall, 0xa1b5bf, -side * 1.16 + k * .09, 1.06, .25, .038, .255, .035)
      }
      sign(wall, '安全出口   →', -side * 1.16, 2.627, .16, 1.001, .254, '#028561')
    }
    for (let line = 0; line < 2; line++) {
      const y = 3.39 + line * .2
      cylinder(wall, 0xb62524, 0, y, .32, .064, 12.4, 'x')
      for (let i = -5; i <= 5; i += 2) cylinder(wall, metal, i, y, .32, .072, .075, 'x')
    }
  }
  for (let j = -2; j <= 2; j++) {
    box(scene, metal, j * 2, 3.88, 0, .387, .078, 7.2).castShadow = false
    box(scene, 0xf1fcff, j * 2, 3.834, 0, .34, .03, 7.1, true)
  }
  sign(scene, spec.sign, 0, 2.946, -3.645, 2.816, .452, '#124f6f')
  if (spec.pipes) {
    const color = spec.color
    for (const y of [1.54, 2.09]) {
      cylinder(scene, color, 0, y, -2.86, .141, 12.11, 'x')
      for (let j = -4; j <= 4; j += 2) {
        cylinder(scene, 0x7c9195, j, y, -2.86, .187, .117, 'x')
        cylinder(scene, color, j, y / 2, -2.86, .116, y)
      }
    }
  }
}

// A walking cycle with a planted stance foot. The swing foot lifts and rotates
// around the ankle. The knee is positioned using the two rigid segment lengths.
function inspector(scene) {
  const root = group(scene)
  const body = group(root)
  const navy = 0x174279, bright = 0xff821f, stripe = 0xdbe6d6, sole = 0x1b232a
  function capsule(g, paint, y, r, length) {
    return part(g, new T.CapsuleGeometry(r, length - 2 * r, 6, 12), paint, 0, y, 0)
  }
  capsule(body, navy, .25, .176, .558).scale.z = .749
  capsule(body, bright, .325, .184, .462).scale.z = .76
  for (const h of [.196, .293]) cylinder(body, stripe, 0, h, 0, .188, .043).scale.z = .766
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) box(body, stripe, s * .102, .409, f * .103, .047, .209, .032)
    box(body, navy, s * .095, .185, .127, .142, .12, .023)
  }
  const head = group(body, 0, .536, 0)
  cylinder(head, 0xc58f66, 0, .02, 0, .064, .091)
  capsule(head, 0xca9475, .139, .093, .222).scale.z = 1.05
  box(head, 0x223747, 0, .134, .073, .186, .052, .059)
  box(head, 0x2a3033, 0, .137, -.069, .135, .143, .081)
  const helmet = group(head, 0, .198, 0)
  cylinder(helmet, 0xf5b003, 0, .007, .019, .128, .02).scale.z = 1.16
  part(helmet, new T.SphereGeometry(.123, 18, 14, 0, PI * 2, 0, PI / 2), 0xffbb0f, 0, .016, 0).scale.z = 1.08
  box(helmet, 0xffd558, 0, .13, 0, .074, .022, .117)
  const pose = [-1, 1].map(s => {
    const hip = group(body, s * .087, 0, 0)
    const knee = group(hip, 0, -.431, 0)
    const foot = group(knee, 0, -.432, 0)
    capsule(hip, navy, -.199, .083, .532)
    capsule(knee, navy, -.198, .071, .496)
    cylinder(knee, stripe, 0, -.301, 0, .073, .038)
    box(foot, sole, 0, -.058, .053, .146, .1, .267)
    const upper = group(body, .191 * s, .421, 0)
    const elbow = group(upper, 0, -.269, .016)
    capsule(upper, navy, -.098, .071, .397)
    cylinder(upper, stripe, 0, -.148, 0, .073, .046)
    capsule(elbow, navy, -.107, .057, .307)
    capsule(elbow, sole, -.276, .054, .144)
    if (s === 1) {
      const pad = box(elbow, 0x203344, -.063, -.28, .071, .16, .031, .234)
      pad.rotation.x = .61
    }
    return (a, stride, rest) => {
      const t = (a + (s === 1 ? 0 : .5)) % 1
      const swing = t < .5 ? 0 : Math.sin(2 * PI * (t - .5))
      const reach = .292 * stride * (t < .5 ? 1 - 4 * t : -Math.cos(2 * PI * (t - .5)))
      const h = body.position.y - .108 - swing * stride * .127
      const bend = Math.acos(Math.min(1, Math.hypot(h, reach) / .863))
      hip.rotation.x = -Math.atan2(reach, h) - bend
      knee.rotation.x = 2 * bend
      foot.rotation.x = -hip.rotation.x - knee.rotation.x + swing * .32
      upper.rotation.x = reach * 1.18 - .142 - rest * .46
      elbow.rotation.x = -.253 - rest * .893
    }
  })
  const shadow = contact(scene, 0, 0, .91, .78)
  return { root, helmet, move(t) {
    const u = t - 6
    const moveTime = Math.max(0, Math.abs(u) - .93)
    const stride = Math.min(1, moveTime / .52)
    const rest = 1 - stride
    const x = Math.sign(u) * (moveTime - (1 - .5 * stride) * Math.min(moveTime, .52)) * 1.61
    const a = (x / 1.238 + 8) % 1
    root.position.set(x, 0, .75)
    shadow.position.set(x, .013, .75)
    root.rotation.y = PI / 2 + rest * 1.42
    body.position.y = .966 - stride * (.028 + .026 * Math.cos(4 * PI * a))
    head.rotation.x = .12 + rest * .29
    head.rotation.y = .19 + rest * .22 * Math.sin(t * 2)
    for (const joint of pose) joint(a, stride, rest)
  } }
}
function rover(scene) {
  const root = group(scene)
  const unit = asset('agv', root, .831, .51)
  unit.rotation.y = PI / 2
  cylinder(root, 0x394e5c, 0, .58, 0, .061, .9)
  box(root, 0xeff0da, 0, .999, 0, .285, .213, .248)
  cylinder(root, 0x163448, .14, 1.023, 0, .087, .065, 'x')
  const beacon = cylinder(root, 0xffb110, 0, 1.139, 0, .046, .084)
  const shadow = contact(scene, 0, 0, 1.729, 1.084)
  return { root, move(t) {
    root.position.set(1.462 * (t - 6), .022, .875)
    shadow.position.set(root.position.x, .013, .875)
    beacon.material.emissive.setHex((t * 3) % 1 < .45 ? 0xff6500 : 0x6e2701)
  } }
}
// Project each rigid part separately, including rotated limbs. Coordinates use
// the actual capture camera. Never infer screen-space boxes from a container.
function project(camera, object) {
  const point = vector()
  const lo = new T.Vector2(1, 1), hi = new T.Vector2(-1, -1)
  object.traverse(node => {
    if (!node.isMesh) return
    if (!node.geometry.boundingBox) node.geometry.computeBoundingBox()
    const { min, max } = node.geometry.boundingBox
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
      point.set(x, y, z).applyMatrix4(node.matrixWorld).project(camera)
      if (point.z > 1 || point.z < -1) continue
      lo.min(point)
      hi.max(point)
    }
  })
  const x = Math.max(0, Math.round((lo.x + 1) * 5000)), y = Math.max(0, Math.round((1 - hi.y) * 5000))
  const w = Math.min(10000, Math.round((hi.x + 1) * 5000)) - x
  const h = Math.min(10000, Math.round((1 - lo.y) * 5000)) - y
  if (w < 215 || h < 245) return
  return [Math.round(x + w / 2), Math.round(y + h / 2), w, h]
}

export function setup(name) {
  const spec = layouts[name]
  const scene = new T.Scene()
  const canvas = document.querySelector('canvas')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(960, 540, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const camera = new T.PerspectiveCamera(43, 16 / 9, .08, 56)
  camera.position.set(...spec.eye)
  camera.lookAt(0, spec.yard ? .953 : 1.196, -.729)
  camera.updateMatrixWorld()
  scene.background = new T.Color(0xb5daed)
  scene.fog = new T.FogExp2(spec.yard ? 0xc7dfef : 0xcadfe6, spec.yard ? .043 : .017)
  const key = new T.DirectionalLight(0xfffcf3, spec.yard ? 2.52 : 1.9)
  key.position.set(-4, 8.3, 3.25)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -7, top: 6, right: 7, bottom: -6, near: 1, far: 26 })
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -.00016
  key.shadow.normalBias = .009
  const fill = new T.DirectionalLight(0xc4ebff, 1.21)
  fill.position.set(3, 3, -5)
  scene.add(key, fill, new T.HemisphereLight(0xf1fcff, 0x93a7ac, 1.37))
  hall(scene, spec)
  const objects = {}, drives = []
  const pitch = (spec.bank.length < 4 ? 8.72 : 7.737) / spec.bank.length
  for (const [i, id] of spec.bank.entries()) {
    const x = pitch * (i - (spec.bank.length - 1) / 2)
    const eq = asset(id, scene, pitch - (spec.pipes || spec.yard ? .341 : .036), 2.532)
    const bounds = new T.Box3().setFromObject(eq)
    const { x: w, z: d } = bounds.getSize(vector())
    eq.position.set(x, name === 'inverter' ? .61 : .123, -.479 - .5 * d)
    if (name === 'inverter') {
      for (const dx of [-.33, .33]) box(scene, 0x7b898e, x + w * dx, .32, eq.position.z, .109, .619, .123)
      box(scene, 0x576b75, x, .572, eq.position.z, w, .079, d)
    }
    eq.traverse(node => {
      const drive = rotorDrives.get(node)
      if (drive) drives.push([node, drive.axis])
    })
    box(scene, 0x3f505d, x, .061, eq.position.z, w + .042, .122, d + .056)
    contact(scene, x, eq.position.z, w * 1.86, d * 1.86, .94)
    if (i === spec.hero) objects[spec.label] = eq
  }
  const side = Math.sign(spec.eye[0])
  if (!spec.yard) objects.extinguisher = extinguisher(scene, -side * 3.179, -.078)
  const walker = spec.cart ? rover(scene) : inspector(scene)
  objects[spec.cart ? 'rover' : 'person'] = walker.root
  if (walker.helmet) objects.helmet = walker.helmet
  return index => {
    walker.move(index / 12)
    for (const [node, axis] of drives) node.rotation[axis] = index * PI / 18
    renderer.render(scene, camera)
    const labels = {}
    for (const [key, node] of Object.entries(objects)) {
      const b = project(camera, node)
      if (b) labels[key] = b
    }
    return { image: canvas.toDataURL('image/jpeg', .945).split(',')[1], labels }
  }
}
