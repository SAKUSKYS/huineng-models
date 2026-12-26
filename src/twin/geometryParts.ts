import * as THREE from 'three'
import { rotorDrives } from './rotorMotion'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Point = [number, number, number]
export const pi = Math.PI
export const ink = 0x112330, graphite = 0x304657, steel = 0x627f96, alloy = 0xa1b8c7
export const white = 0xe1edf4, enamel = 0xbfd1dc, blue = 0x176396, aqua = 0x14b4ca
export const amber = 0xffb135, red = 0xce4935, ice = 0x87faff
export const sides = [-1, 1]

// A screen is located in the same frame as its panel. The viewer adds live
// textures only to bound devices. Catalogue exports never embed customer data.
export const screenFrames = new WeakMap<THREE.Group, THREE.Matrix4>()
export const dialFrames = new WeakMap<THREE.Group, THREE.Matrix4[]>()

// Batch static geometry per selectable assembly. Keep normals, per-vertex paint
// and indices only. Each returned mesh owns its buffers and material.
export class Parts {
  private batches = new Map<string, { positions: number[], normals: number[], colors: number[], indices: number[] }>()
  private cube = new THREE.BoxGeometry()
  private barrels = new Map<number, THREE.CylinderGeometry>()
  private indicator?: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>
  private pose = new THREE.Matrix4()
  private panel?: THREE.Matrix4
  private dials: THREE.Matrix4[] = []
  private rotors: THREE.Group[] = []

  // Capture the current shaft frame, including local tilt and nested scale.
  // Only the rotating assembly gets separate buffers. Its guard stays batched.
  rotor(axis: 'x' | 'y' | 'z', rpm: number, build: (r: Parts) => void, cooling = false) {
    const parts = new Parts()
    build(parts)
    const rotor = parts.finish()
    this.pose.decompose(rotor.position, rotor.quaternion, rotor.scale)
    rotorDrives.set(rotor, { axis, rpm, cooling })
    rotor.children.forEach(mesh => { mesh.castShadow = false })
    this.rotors.push(rotor)
  }

  markDial() {
    this.dials.push(this.pose.clone().multiply(new THREE.Matrix4().makeTranslation(0, .009, .059)))
  }

  markScreen() {
    this.panel = this.pose.clone().multiply(new THREE.Matrix4().makeTranslation(-.04, .032, .052))
  }

  at(x: number, y: number, z: number, rotation: Point, build: () => void, scale = 1) {
    const original = this.pose
    this.pose = original.clone().multiply(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      new THREE.Vector3(scale, scale, scale),
    ))
    build()
    this.pose = original
  }

  add(shape: THREE.BufferGeometry, paint: number, x = 0, y = 0, z = 0, scale: Point = [1, 1, 1], rotation: Point = [0, 0, 0]) {
    const kind = [ice, 0xf3ffff, 0xff6042].includes(paint) ? 'lamp'
      : [steel, graphite, alloy].includes(paint) ? 'metal' : 'coated'
    if (!this.batches.has(kind)) this.batches.set(kind, { positions: [], normals: [], colors: [], indices: [] })
    const batch = this.batches.get(kind)!
    const { position, normal } = shape.attributes
    const matrix = this.pose.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(...scale)))
    const nMatrix = new THREE.Matrix3().getNormalMatrix(matrix)
    const offset = batch.positions.length / 3
    const v = new THREE.Vector3(), color = new THREE.Color(paint)
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix)
      batch.positions.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyNormalMatrix(nMatrix)
      batch.normals.push(v.x, v.y, v.z)
      batch.colors.push(color.r, color.g, color.b)
    }
    const index = shape.index
    for (let i = 0; i < (index?.count ?? position.count); i++) batch.indices.push(offset + (index ? index.getX(i) : i))
  }

  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, bevel = 0) {
    if (bevel) this.add(new RoundedBoxGeometry(w, h, d, 1, bevel), c, x, y, z)
    else this.add(this.cube, c, x, y, z, [w, h, d])
  }

  cyl(c: number, x: number, y: number, z: number, radius: number, length: number, axis = 'y', segments = 16) {
    if (!this.barrels.has(segments)) this.barrels.set(segments, new THREE.CylinderGeometry(1, 1, 1, segments))
    this.add(this.barrels.get(segments)!, c, x, y, z, [radius, length, radius],
      [axis === 'z' ? pi / 2 : 0, 0, axis === 'x' ? -pi / 2 : 0])
  }

  rod(c: number, r: number, from: Point, to: Point, segments = 8) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
    const direction = b.clone().sub(a)
    const middle = a.lerp(b, .5)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())
    const e = new THREE.Euler().setFromQuaternion(q)
    this.at(middle.x, middle.y, middle.z, [e.x, e.y, e.z], () => this.cyl(c, 0, 0, 0, r, direction.length(), 'y', segments))
  }

  hose(c: number, r: number, ...points: Point[]) {
    const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)))
    this.add(new THREE.TubeGeometry(curve, 5 * points.length, r, 8), c)
  }

  rim(c: number, x: number, y: number, z: number, radius: number, tube: number, axis = 'y', segments = 32) {
    this.add(new THREE.TorusGeometry(radius, tube, 6, segments), c, x, y, z, [1, 1, 1],
      [axis === 'y' ? pi / 2 : 0, axis === 'x' ? pi / 2 : 0, 0])
  }

  pipe(c: number, radius: number, ...points: Point[]) {
    const path = new THREE.CurvePath<THREE.Vector3>()
    const p = points.map(point => new THREE.Vector3(...point))
    let start = p[0]
    for (let i = 1; i < p.length - 1; i++) {
      const bend = Math.min(radius * 2, start.distanceTo(p[i]) / 2, p[i].distanceTo(p[i + 1]) / 2)
      const before = p[i].clone().lerp(start, bend / start.distanceTo(p[i]))
      const after = p[i].clone().lerp(p[i + 1], bend / p[i].distanceTo(p[i + 1]))
      path.add(new THREE.LineCurve3(start, before))
      path.add(new THREE.QuadraticBezierCurve3(before, p[i], after))
      start = after
    }
    path.add(new THREE.LineCurve3(start, p[p.length - 1]))
    this.add(new THREE.TubeGeometry(path, Math.min(128, Math.ceil(path.getLength() / radius * 2)), radius, 10), c)
  }

  // Only this lens changes with telemetry. Bake the local frame into the
  // geometry so it follows assembly centering, including the scaled lamp rack.
  switchLamp(id: string, x: number, y: number, z: number, radius: number) {
    this.cyl(graphite, x, y, z, radius * 1.39, .042, 'z')
    this.cyl(alloy, x, y, z + .022, radius * 1.19, .012, 'z')
    const lens = new THREE.CylinderGeometry(radius, radius, .027, 24)
    lens.rotateX(pi / 2).translate(x, y, z + .037).applyMatrix4(this.pose)
    this.indicator = new THREE.Mesh(lens, new THREE.MeshBasicMaterial({ color: 0x87939f }))
    this.indicator.userData.switchIndicator = id
  }

  finish() {
    const group = new THREE.Group()
    for (const [name, data] of this.batches) {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(data.positions, 3))
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(data.normals, 3))
      geo.setAttribute('color', new THREE.Float32BufferAttribute(data.colors, 3))
      geo.setIndex(data.indices)
      const mat = name === 'lamp' ? new THREE.MeshBasicMaterial({ vertexColors: true })
        : new THREE.MeshStandardMaterial({ vertexColors: true, metalness: name === 'metal' ? .36 : .09, roughness: name === 'metal' ? .38 : .56 })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.castShadow = mesh.receiveShadow = name !== 'lamp'
      group.add(mesh)
    }
    for (const rotor of this.rotors) group.add(rotor)
    if (this.indicator) group.add(this.indicator)
    if (this.panel) screenFrames.set(group, this.panel)
    if (this.dials.length) dialFrames.set(group, this.dials)
    return group
  }
}

export function warning(p: Parts, x: number, y: number, z: number, size = 1) {
  p.at(x, y, z, [0, 0, pi], () => {
    p.cyl(ink, 0, 0, 0, .14, .009, 'z', 3)
    p.cyl(amber, 0, 0, .006, .115, .009, 'z', 3)
    for (const s of sides) p.at(s * .006, -s * .019, .012, [0, 0, -.45], () => p.box(ink, 0, 0, 0, .015, .051, .006))
    p.box(ink, 0, 0, .012, .039, .012, .005)
  }, size)
}

export function louver(p: Parts, x: number, y: number, z: number, w: number, h: number, n: number) {
  p.box(ink, x, y, z, w, h, .025)
  for (let i = 0; i < n; i++) p.box(steel, x, y - h / 2 + (i + .7) * h / n, z + .02, w * .98, h / n * .39, .037)
}

export function meter(p: Parts, x: number, y: number, z: number, scale = 1) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.box(graphite, 0, 0, 0, .49, .33, .053, .015)
    p.box(ink, 0, 0, .029, .45, .29, .016)
    p.markScreen()
    p.box(0x124865, -.04, .032, .04, .32, .175, .008)
    for (let i = 0; i < 3; i++) {
      p.box(ice, -.125 + .014 * i, .081 - .049 * i, .047, .1 + .028 * i, .011, .006)
      p.box(aqua, .073, .081 - .049 * i, .047, .045, .013, .006)
      p.cyl(i ? alloy : aqua, .17, .09 - i * .06, .048, .016, .013, 'z', 8)
    }
    for (let i = 0; i < 6; i++) p.box(i === 5 ? aqua : alloy, -.17 + i * .066, -.1, .045, .046, .03, .018)
  }, scale)
}

export function handle(p: Parts, x: number, y: number, z: number) {
  p.box(graphite, x, y, z, .055, .26, .022)
  for (const s of sides) p.box(ink, x, y + s * .092, z + .031, .032, .034, .072)
  p.box(steel, x, y, z + .06, .032, .207, .032)
  p.cyl(white, x, y - .09, z + .078, .011, .008, 'z', 8)
}

// Single-stroke lettering for small, fixed nameplates. Each pair is one
// point on a 4 × 6 grid. These faces share the existing panel batches.
const strokes: Record<string, string> = {
  '0': '103041453616050110 0145', B: '00063645443303 3342413000',
  C: '4536160501103041', D: '00062645412000', F: '000646 0333', G: '45361605011030414323',
  L: '060040', M: '0006224640', W: '0610233046', X: '0046 0640', Y: '062346 2320',
  H: '0006 4046 0343', V: '062046', I: '0040 2026 0646', N: '00064046',
  P: '00063645443303', T: '0646 2620', S: '46160504133342413000',
  A: '000416364440 0343', R: '00063645443303 1340', E: '46060040 0333',
  O: '103041453616050110', U: '060110304146', '-': '0343',
  '1': '05162620 0040', '2': '051636454413010040', '4': '360242 4046',
  '3': '063645443342413000 1333', '5': '460603334241301001',
}

export function nameplate(p: Parts, text: string, x: number, y: number, z: number, h: number, color = ink) {
  const w = h * (text.length * 1.17 + 1.25)
  p.box(color, x, y, z, w, h * 1.7, h * .16)
  for (const s of sides) p.cyl(alloy, x + s * (w / 2 - h * .32), y, z + h * .1, h * .115, h * .08, 'z', 6)
  lettering(p, text, x, y, z + h * .13, h, white)
}

export function dial(p: Parts, x: number, y: number, z: number, r: number) {
  p.cyl(steel, x, y, z, r, .5 * r, 'z', 28)
  p.cyl(white, x, y, z + .27 * r, .879 * r, r * .08, 'z', 28)
  for (let i = -5; i <= 5; i++) p.at(x, y, z + .32 * r, [0, 0, i * .42], () =>
    p.box(i < -3 ? red : graphite, 0, r * .68, 0, r * .068, r * .21, r * .025))
  p.cyl(graphite, x, y, z + .36 * r, .105 * r, r * .09, 'z', 8)
  p.at(x, y, z + .38 * r, [0, 0, .61], () => p.box(ink, 0, .224 * r, 0, .087 * r, .825 * r, .033 * r))
}

export function lettering(p: Parts, text: string, x: number, y: number, z: number, height: number, color: number) {
  const stroke = new THREE.PlaneGeometry()
  const unit = height / 6
  for (let i = 0; i < text.length; i++) {
    const origin = x + (i - (text.length - 1) / 2) * unit * 7
    for (const line of strokes[text[i]]?.split(' ') ?? []) {
      for (let j = 0; j + 3 < line.length; j += 2) {
        const ax = +line[j], ay = +line[j + 1], bx = +line[j + 2], by = +line[j + 3]
        const length = Math.hypot(bx - ax, by - ay)
        p.add(stroke, color, origin + ((ax + bx) / 2 - 2) * unit, y + ((ay + by) / 2 - 3) * unit, z,
          [(length + .72) * unit, 1.12 * unit, 1], [0, 0, Math.atan2(by - ay, bx - ax)])
      }
    }
  }
}

export function fan(p: Parts, x: number, y: number, z: number, size: number, cooling = false) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.cyl(steel, 0, 0, 0, 1, .124, 'y', 40)
    p.cyl(ink, 0, .072, 0, .915, .04, 'y', 40)
    p.rotor('y', 52, r => {
      for (let i = 0; i < 7; i++) r.at(0, .119, 0, [0, i * 2 * pi / 7, 0], () =>
        r.at(.516, 0, .08, [.245, -.365, 0], () => r.box(steel, 0, 0, 0, .718, .045, .27, .021)))
      r.cyl(alloy, 0, .149, 0, .196, .162)
    }, cooling)
    for (let i = 1; i <= 5; i++) p.add(new THREE.TorusGeometry(i * .174 + .064, .013, 5, 32), graphite, 0, .206, 0, [1, 1, 1], [pi / 2, 0, 0])
    for (let i = 0; i < 4; i++) p.at(0, .202, 0, [0, i * pi / 4, 0], () => p.box(graphite, 0, 0, 0, 1.94, .036, .031))
  }, size)
}
