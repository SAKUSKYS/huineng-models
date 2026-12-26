import * as THREE from 'three'

type Asset = 'factory' | 'power' | 'solar' | 'storage'
type Part = 'box' | 'wall' | 'glass' | 'round' | 'trunk' | 'leaves' | 'paint' | 'shade' | 'light'
type Instance = { matrix: THREE.Matrix4; color: number }
const pi = Math.PI
const white = 0xf5fafc, silver = 0xc6d4df, steel = 0x7e94aa, blue = 0x2e668f
const navy = 0x254263, dark = 0x172938, yellow = 0xffad20, mint = 0x22bbad
const windowColors = [0x23648f, 0x225277, 0x337aa0, 0x215987, 0x275675]

// Vertex tinting keeps the lower edges of large panels in shade.
function tintedBox(top: number, bottom: number) {
  const geometry = new THREE.BoxGeometry()
  const positions = geometry.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < positions.count; i++) {
    const color = new THREE.Color(positions.getY(i) > 0 ? top : bottom)
    colors.push(...color.toArray())
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

// A small, texture-free contact shadow with a soft edge for roofs, vehicles and planters.
function shadowPlane() {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const steps = 20
  for (const [radius, alpha] of [[0, .75], [.55, .65], [.76, .4], [1, 0]]) {
    for (let i = 0; i < steps; i++) {
      const a = 2 * pi * i / steps
      const edge = (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v)) * radius / 2
      const n = positions.length / 3
      const next = i === steps - 1 ? n - i : n + 1
      positions.push(edge(Math.cos(a)), 0, edge(Math.sin(a)))
      colors.push(1, 1, 1, alpha)
      if (n >= steps) indices.push(n - steps, next, n, n - steps, next - steps, next)
    }
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4))
  return geometry
}

export function createCampus(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Campus'
  let seed = 4817
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const pick = (colors: number[]) => colors[Math.floor(random() * colors.length)]

  const cube = new THREE.BoxGeometry()
  const geometry = {
    box: cube, wall: tintedBox(0xffffff, 0xb3bfcc), glass: tintedBox(0xe3fdff, 0x536693),
    round: new THREE.CylinderGeometry(.5, .5, 1, 14),
    trunk: new THREE.CylinderGeometry(.26, .5, 1, 7),
    leaves: new THREE.IcosahedronGeometry(.5, 1),
    shade: shadowPlane(), paint: cube, light: cube,
  }
  const matte = new THREE.MeshStandardMaterial({ roughness: .8 })
  const material = {
    box: matte, round: matte, trunk: matte, paint: matte,
    wall: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .68 }),
    glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .29, metalness: .1 }),
    leaves: new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }),
    shade: new THREE.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false }),
    light: new THREE.MeshBasicMaterial(),
  }

  // Batch separately for each interactive asset, retaining one hit target per system.
  const batches = new Map<THREE.Group, Map<Part, Instance[]>>()
  let parts: Map<Part, Instance[]>
  function section(id?: Asset) {
    const group = new THREE.Group()
    group.name = id ?? 'Grounds'
    if (id) group.userData.twinId = id
    parts = new Map()
    batches.set(group, parts)
    root.add(group)
  }
  let frame = new THREE.Matrix4()
  function local(x: number, y: number, z: number, yaw: number, build: () => void, pitch = 0) {
    const parent = frame
    const rotation = new THREE.Euler(pitch, yaw, 0, 'YXZ')
    frame = new THREE.Matrix4().makeRotationFromEuler(rotation).setPosition(x, y, z).premultiply(parent)
    build()
    frame = parent
  }
  function box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, part: Part = 'box', roll = 0) {
    const matrix = new THREE.Matrix4().makeRotationZ(roll)
    matrix.scale(new THREE.Vector3(w, h, d)).setPosition(x, y, z).premultiply(frame)
    if (!parts.has(part)) parts.set(part, [])
    parts.get(part)!.push({ matrix, color })
  }
  const shade = (x: number, y: number, z: number, w: number, d: number) =>
    box(0x061526, x, y + .014, z, w, 1, d, 'shade')
  const paint = (color: number, x: number, z: number, w: number, d: number, y = 0) =>
    box(color, x, y + .011, z, w, .018, d, 'paint')
  function row(count: number, step: number, draw: (offset: number, i: number) => void) {
    for (let i = 0; i < count; i++) draw((i - (count - 1) / 2) * step, i)
  }

  function curb(x: number, z: number, w: number, d: number, color: number, h = .17) {
    box(0xbac7cc, x, h / 2, z, w, h, d, 'wall')
    box(color, x, h, z, w - .38, .05, d - .38, 'paint')
  }
  function railing(length: number, h = 1.45) {
    const n = Math.floor(length / 3)
    box(steel, 0, .18, 0, length, .36, .25)
    for (const y of [.42, h]) box(silver, 0, y, 0, length, .09, .1)
    row(n + 1, length / n, x => box(silver, x, h / 2, 0, .17, h + .13, .17))
    row(n * 6, length / (n * 6), x => box(0x587284, x, h / 2 + .2, 0, .055, h - .4, .055))
  }
  function trees(x: number, z: number, size = 1) {
    const h = (4.1 + random() * 2.3) * size
    const spread = (3.05 + random()) * size
    shade(x, .2, z, Math.min(spread * 1.45, 4.9), Math.min(spread * 1.5, 4.9))
    box(0x675442, x, h * .32, z, .34 * size, h * .64, .34 * size, 'trunk')
    const tone = pick([0x427f51, 0x619549, 0x2c785b, 0x4b975a, 0x638f48])
    for (let i = 0; i < 5; i++) {
      const a = i * pi / 2 + random() * .65
      const r = i ? spread * .22 : 0
      const w = spread * (.52 + random() * .27)
      const color = new THREE.Color(tone).multiplyScalar(i ? .66 + random() * .5 : 1.35)
      box(color.getHex(), x + Math.cos(a) * r, h * (i ? .48 + random() * .2 : .77),
        z + Math.sin(a) * r, w, h * (.42 + random() * .19), w, 'leaves', (random() - .5) * .6)
    }
  }
  function hedge(length: number) {
    const n = Math.ceil(length / .7)
    box(0x345e48, 0, .55, 0, length, .75, .9, 'wall')
    row(n, length / n, x => box(pick([0x529653, 0x428957, 0x689f4f]),
      x, .81, 0, 1.12, .67 + random() * .34, 1.05, 'leaves'))
  }
  function lamp(x: number, z: number, yaw = 0) {
    local(x, 0, z, yaw, () => {
      box(steel, 0, .5, 0, .39, 1, .39, 'round')
      box(silver, 0, 3, 0, .14, 6, .14, 'round')
      box(silver, 0, 5.95, .7, .11, .12, 1.5)
      box(white, 0, 6, 1.55, .46, .18, .99)
      box(0xffecb2, 0, 5.89, 1.57, .41, .07, .95, 'light')
    })
  }

  section()
  // Layered platform with an inset luminous reveal.
  box(0x122f4d, 0, -2.08, 0, 118.3, 1.12, 80.3, 'wall')
  box(0x3c85b0, 0, -1.59, 0, 119, .23, 81, 'light')
  box(0x325777, 0, -.88, 0, 119.8, 1.24, 81.8, 'wall')
  box(0xb0c5d3, 0, -.28, 0, 120, .28, 82)
  box(0x4d6072, 0, -.11, 0, 119.7, .22, 81.7, 'paint')

  for (const side of [-1, 1]) {
    curb(side * 58, 0, 3.7, 81.7, 0x629452)
    local(side * 59.45, .15, 0, pi / 2, () => railing(80))
    row(11, 7.45, z => trees(side * 57.4, z + random(), .88 + random() * .25))
    row(4, 20, z => lamp(side * 56.6, z, -side * pi / 2))
    row(17, 3.95, z => paint(white, side * 54.2, z, .12, 1.85))
  }
  function verge(x: number, z: number, w: number, sign: number) {
    curb(x, z, w, 4, 0x679c56)
    local(x, .16, z + sign * 1.53, 0, () => railing(w))
    const n = Math.round(w / 6.4)
    row(n, w / n, (a, i) => {
      if (i % 4 !== 2) trees(x + a, z - .35 * sign, sign > 0 ? .92 : 1.1)
      local(x + a, 0, z + .72 * sign, 0, () => hedge(w / n - .6))
    })
  }
  verge(0, -38.7, 112, -1)
  verge(-27.25, 38.7, 57.5, 1)
  verge(36, 38.7, 40, 1)
  row(25, 4.1, x => paint(white, x, -34.35, 2, .12))
  row(23, 4.45, x => {
    if (x < 4 || x > 18) paint(white, x, 33.8, 2.1, .13)
  })
  row(15, 4, z => {
    if (z < -4 || z > 5) paint(yellow, 11.9, z, .16, 2.5)
  })
  row(7, 4, x => paint(white, x + 33, -.3, 2.2, .12))
  row(12, 4, x => paint(white, x - 22, 19.4, 2.2, .12))
  function crossing(x: number, z: number, yaw: number) {
    local(x, 0, z, yaw, () => row(9, .82, a => paint(white, a, 0, .39, 2)))
  }
  crossing(11.9, 6.3, 0)
  crossing(11.9, 28, 0)
  crossing(19.5, -.3, pi / 2)
  crossing(3, 19.4, pi / 2)
  function arrow(x: number, z: number, yaw: number) {
    local(x, 0, z, yaw, () => {
      paint(white, 0, -.18, .23, 2.67)
      for (const s of [-1, 1]) {
        local(s * .34, .003, .77, -s * .61, () => paint(white, 0, 0, .23, 1.37))
      }
    })
  }
  arrow(9.9, 23.8, 0)
  arrow(13.9, 12.1, pi)
  arrow(27.3, -2.3, -pi / 2)
  arrow(45.5, 1.5, pi / 2)
  arrow(-8, 21.25, pi / 2)
  arrow(52.4, 19, 0)
  arrow(-42.5, 32.97, -pi / 2)
  for (const side of [-1, 1]) {
    row(8, 9.26, z => local(side * 58.65, 0, z, pi / 2, () => hedge(7.6)))
  }
  for (const x of [-48, -24, 0, 22, 48]) lamp(x, 37, pi)
  for (const z of [-28, -7, 11, 24]) lamp(z > 12 ? 6.4 : 7.6, z, pi / 2)
  for (const z of [5, 29]) lamp(49.7, z, -pi / 2)

  // Front portal with a security pavilion and two barrier arms.
  local(11, 0, 38, 0, () => {
    for (const s of [-1, 1]) {
      box(navy, 5 * s, 2.54, 0, .62, 5.08, 1.84, 'wall')
      box(yellow, 5 * s, 2.34, .94, .17, 4.67, .08)
      box(white, 2.6 * s, .96, 0, 3.8, .17, .13)
      row(4, .94, i => box(0xe0593a, 2.6 * s + i, .96, 0, .45, .2, .15))
      box(yellow, s * 4.48, .58, 0, .47, 1.16, .53)
    }
    box(white, 0, 5.05, 0, 11.3, .47, 2.35)
    box(blue, 0, 5.3, 0, 11.55, .18, 2.5)
    box(silver, 0, .12, 0, 1.24, .24, 4.67)
    box(navy, -7.4, 1.53, 0, 4, 3, 3)
    box(0x3882a6, -7.4, 1.95, 0, 4.12, 1.35, 3.12, 'glass')
    box(white, -7.4, 3.08, 0, 4.71, .26, 3.71)
  })

  function wheels(x: number, y: number, z: number, r: number) {
    for (const s of [-1, 1]) {
      box(0x122132, s * x, y, z, r * 2, .28, r * 2, 'round', pi / 2)
      box(silver, s * (x + .15), y, z, r * 1.12, .08, r * 1.12, 'round', pi / 2)
    }
  }
  function car(color: number) {
    shade(0, 0, 0, 3.14, 5.88)
    box(dark, 0, .42, 0, 1.76, .38, 4.23)
    box(color, 0, .69, 0, 1.92, .56, 4.35, 'wall')
    box(0x2d455f, 0, 1.13, -.19, 1.77, .64, 2.32, 'glass')
    for (const sign of [-1, 1]) {
      local(0, 1.1, -.18 + sign * 1.2, 0, () =>
        box(0x44617b, 0, 0, 0, 1.75, .9, .16, 'glass'), -sign * .78)
      box(color, .88 * sign, 1.18, -.17, .086, .6, .11)
      box(white, .68 * sign, .77, 2.18, .42, .18, .06, 'light')
      box(0xff5034, .63 * sign, .78, -2.18, .58, .2, .06, 'light')
      wheels(.85, .34, sign * 1.35, .34)
    }
    box(color, 0, 1.45, -.18, 1.79, .14, 1.95)
  }
  row(10, 3, (a, i) => {
    const x = a - 9.4
    paint(white, x - 1.5, 26.5, .1, 5.4)
    paint(yellow, x, 29.2, 2.92, .11)
    box(dark, x, .1, 28.38, 1.92, .2, .22)
    if (![3, 6, 7].includes(i)) local(x, 0, 26.46, i % 3 ? pi : 0,
      () => car([white, navy, 0x3b8fca, white, silver, white, white, navy, 0xd45d38, dark][i]))
  })
  paint(white, 5.6, 26.5, .1, 5.4)
  curb(-9.4, 30.4, 30.4, 1.58, 0x659454)
  row(5, 6, a => local(a - 9.4, 0, 30.4, 0, () => hedge(5.6)))
  local(14.1, 0, -13, pi, () => car(white))
  local(31, 0, 35.1, pi / 2, () => car(0x418dcc))

  function truck(color: number) {
    shade(0, 0, 0, 4.1, 9.64)
    box(dark, 0, .76, 0, 2.41, .6, 7.49)
    box(white, 0, 2.27, -1.16, 2.65, 2.65, 5.4, 'wall')
    box(silver, 0, 3.62, -1.16, 2.71, .13, 5.45)
    for (const s of [-1, 1]) {
      box(blue, 1.33 * s, 1.68, -1.16, .055, .28, 5.4)
      row(10, .5, a => box(silver, 1.33 * s, 2.71, a - 1.16, .065, 1.56, .07))
    }
    box(color, 0, 1.49, 2.81, 2.55, 1.69, 2.21)
    box(0x284565, 0, 2.62, 2.79, 2.51, .94, 2.12, 'glass')
    box(color, 0, 3.11, 2.79, 2.64, .22, 2.23)
    box(navy, 0, 1.47, 3.93, 1.57, .59, .1)
    for (const s of [-1, 1]) {
      box(white, s * .98, 1.3, 3.93, .38, .25, .11, 'light')
      box(dark, s * 1.38, 2.59, 3.74, .17, .52, .27)
    }
    for (const z of [-2.97, -1.77, 2.82]) wheels(1.14, .52, z, .52)
  }
  local(-30, 0, 13.5, 0, () => truck(0x3085c8))
  local(-14, 0, 13.5, 0, () => truck(yellow))

  // Continuous curtain walls, recessed sills and external fins.
  function ribbon(width: number, height: number, elevation: number, count: number) {
    box(navy, 0, elevation, .08, width + .25, height + .3, .22)
    row(count, width / count, x => {
      box(pick(windowColors), x, elevation, .2, width / count - .09, height, .11, 'glass')
      box(steel, x - width / count / 2, elevation, .27, .075, height + .17, .11)
    })
    box(white, 0, elevation + height / 2 + .13, .25, width + .45, .21, .52)
    box(steel, 0, elevation - height / 2 - .14, .21, width + .36, .16, .48)
  }
  function grille(x: number, y: number, z: number, w: number, h: number) {
    box(dark, x, y, z, w, h, .14)
    const n = Math.max(3, Math.round(h / .32))
    row(n, h / n, a => box(steel, x, y + a, z + .095, w - .14, .1, .09))
  }
  function chiller(x: number, y: number, z: number) {
    shade(x, y, z, 5.7, 3.9)
    box(navy, x, y + .21, z, 4.1, .42, 2.3)
    box(silver, x, y + .82, z, 4.28, 1.15, 2.49, 'wall')
    grille(x, y + .81, z + 1.24, 3.77, .81)
    for (const side of [-1, 1]) {
      const a = x + side
      box(white, a, y + 1.44, z, 1.85, .18, 1.85, 'round')
      box(dark, a, y + 1.55, z, 1.58, .1, 1.58, 'round')
      box(steel, a, y + 1.63, z, .43, .09, .43, 'round')
      row(5, .245, v => box(steel, a + v, y + 1.61, z, .06, .04, 1.46))
    }
  }
  function coolingPipes(x: number, y: number, connections: number[], side: 1 | -1) {
    const end = connections[connections.length - 1] + 1.9
    for (const s of [-1, 1]) {
      const pipeX = x + side * (3.9 + s * .36)
      const first = connections[0] + s * .36
      local(pipeX, y + .35, (first + end) / 2, pi / 2, () =>
        box(steel, 0, 0, 0, .25, end - first, .25, 'round', pi / 2))
      for (const z of connections) {
        box(steel, (x + pipeX) / 2, y + .35, z + s * .36, .25, Math.abs(pipeX - x), .25, 'round', pi / 2)
        box(silver, pipeX, y + .35, z + s * .36, .36, .36, .36, 'round')
      }
      box(steel, pipeX, y + .17, end, .27, .43, .27, 'round')
    }
  }
  function trim(w: number, d: number, y: number) {
    for (const s of [-1, 1]) {
      box(silver, 0, y + .23, s * d / 2, w, .52, .24)
      box(silver, s * w / 2, y + .23, 0, .24, .52, d)
      box(white, 0, y + .51, s * d / 2, w + .34, .09, .36)
      box(white, s * w / 2, y + .51, 0, .36, .09, d)
    }
  }
  function emblem(x: number, y: number, z: number, scale: number) {
    row(3, 1.05 * scale, (a, i) => box(i ? yellow : white, x + a, y, z, .67 * scale, 2.3 * scale, .14, 'box', -.38))
  }

  // Administration wing leaves an unobstructed view into the loading court.
  local(-39, 0, 26.9, 0, () => {
    curb(0, 0, 25.4, 10.8, 0x96a9b4)
    shade(0, .2, 0, 25.2, 10.6)
    box(white, 0, 3.7, 0, 22, 7.4, 8.1, 'wall')
    for (const sign of [-1, 1]) {
      local(0, 0, sign * 4.05, sign > 0 ? 0 : pi, () => {
        ribbon(21.5, 2.07, 5.57, 13)
        ribbon(21.5, 2.16, 2.03, 13)
      })
      local(11 * sign, 0, 0, sign * pi / 2, () => {
        ribbon(7.62, 2.07, 5.57, 5)
        ribbon(7.62, 2.16, 2.03, 5)
      })
    }
    box(white, 0, 3.73, 0, 23.12, .44, 9.21)
    box(white, 0, 7.48, 0, 23.2, .44, 9.3)
    box(steel, 0, 7.72, 0, 22.67, .06, 8.7)
    trim(22.7, 8.75, 7.73)
    chiller(-7, 7.75, 0)
    chiller(-1.6, 7.75, 0)
    coolingPipes(-1.6, 7.75, [0], 1)
    box(silver, 7.19, 8.12, -.5, 4.09, .8, 4.5, 'wall')
    box(white, 7.19, 8.55, -.5, 4.38, .17, 4.79)
    row(5, .8, a => box(steel, 7.19 + a, 8.67, -.5, .13, .08, 4.41))
    box(navy, 5.8, 4.45, 4, 4.33, 8.5, 1.7, 'wall')
    box(0x418fb1, 5.8, 1.72, 4.93, 3.05, 3.13, .16, 'glass')
    box(white, 5.8, 3.44, 5.13, 5, .33, 2.35)
    emblem(5.8, 6.38, 4.88, .8)
  })

  section('factory')
  local(-22, 0, -11, 0, () => {
    curb(0, 0, 60, 41.7, 0x8094a6)
    shade(0, .2, 0, 60, 41.6)
    box(white, 0, 6.7, 0, 57.8, 13.4, 39.8, 'wall')
    box(steel, 0, .68, 0, 58.06, 1.35, 40.1)
    box(navy, 0, 12.96, 0, 58.37, .54, 40.23)
    box(white, 0, 13.48, 0, 58.85, .55, 40.77)
    box(0xb1c3d0, 0, 13.79, 0, 58.49, .1, 40.44)
    trim(58.48, 40.37, 13.84)
    for (const sign of [-1, 1]) {
      local(0, 0, 19.9 * sign, sign > 0 ? 0 : pi, () => {
        row(7, 8, (x, i) => local(x, 0, 0, 0, () => {
          ribbon(7.34, 2.42, 9.43, 5)
          if (sign > 0) return
          box(white, -4, 6.62, .2, .46, 12.1, .52, 'wall')
          if (i % 2 === 0) {
            grille(0, 4.24, .19, 5.45, 2.9)
          } else {
            box(blue, 0, 2.23, .24, 3.9, 4.29, .28, 'wall')
            box(steel, 0, 2.25, .4, .15, 4.29, .12)
            box(yellow, 0, 4.74, .73, 4.5, .23, 1.51)
          }
        }))
      })
      local(sign * 28.9, 0, 0, sign * pi / 2, () => {
        row(5, 7.84, x => local(x, 0, 0, 0, () => {
          ribbon(7.12, 2.42, 9.43, 5)
          ribbon(7.12, 1.84, 4.34, 5)
          box(white, -3.92, 6.7, .17, .35, 12.1, .43, 'wall')
          row(6, 1.11, a => box(silver, a, 6.7, 0, .09, 11.8, .07))
        }))
      })
    }
    local(0, 0, 19.9, 0, () => {
      row(7, 8, (x, i) => local(x, 0, 0, 0, () => {
        row(6, 1.18, a => box(silver, a, 6.7, .01, .09, 11.8, .08))
        box(white, -4, 6.62, .2, .46, 12.1, .52, 'wall')
        if (i === 0 || i === 6) {
          box(blue, 0, 6.58, .36, 7.3, 12.54, .66, 'wall')
          if (i === 6) emblem(0, 9.22, .72, 1.13)
          else grille(0, 9.39, .74, 5.42, 2.43)
          grille(0, 4.3, .74, 5.38, 2.93)
          return
        }
        box(navy, 0, 3.11, .1, 5.78, 6.22, .39)
        box(steel, 0, 2.87, .34, 4.92, 5.74, .17, 'wall')
        row(10, .5, a => box(silver, 0, 2.9 + a, .45, 4.86, .1, .08))
        box(white, 0, 6.29, 1.16, 6.93, .25, 2.53)
        box(yellow, 0, 6.22, 2.41, 6.93, .35, .15)
        for (const s of [-1, 1]) {
          box(yellow, 2.9 * s, .78, 1.23, .22, 1.56, .22, 'round')
          box(dark, 2.9 * s, 1.1, 1.23, .24, .26, .24, 'round')
          paint(yellow, 2.94 * s, 4.47, .13, 6.95)
        }
      }))
    })
    // Raised standing seams, ridge vents and a dedicated service corridor.
    row(61, .94, x => box(0xd6e1e8, x, 13.9, 0, .13, .16, 39.79))
    for (const z of [-11, 0, 11]) {
      shade(12.2, 13.85, z, 3.9, 11.45)
      box(steel, 12.2, 14.08, z, 2.45, .43, 9.9)
      box(0x6dacc4, 12.2, 14.37, z, 2.18, .23, 9.7, 'glass')
      row(6, 1.86, a => box(white, 12.2, 14.54, z + a, 2.45, .16, .13))
    }
    const units = [-15.4, -10.9, -6.4]
    coolingPipes(22, 13.98, units, -1)
    for (const z of units) chiller(22, 13.98, z)
    for (const z of [.3, 5.8, 11.3, 16.6]) {
      box(steel, 22.3, 14.23, z, 2.57, .56, 2.57, 'round')
      box(navy, 22.3, 14.71, z, 2.26, .71, 2.26, 'round')
      box(white, 22.3, 15.13, z, 2.81, .21, 2.81, 'round')
    }
  })

  section('solar')
  // Tilted tables with a service gap between the two banks.
  for (const x of [-39.55, -20.75]) {
    row(6, 5.92, z => local(x, 0, z - 11, 0, () => {
      shade(0, 13.85, 0, 19.1, 6.6)
      row(4, 5.45, a => {
        box(steel, a, 14.48, -1.8, .2, 1.22, .2)
        box(steel, a, 14.29, 1.8, .2, .84, .2)
      })
      local(0, 14.88, 0, 0, () => {
        box(0x8bb3d6, 0, 0, 0, 17.85, .2, 4.28)
        row(10, 1.77, a => {
          box(pick([0x0b3774, 0x143d7b, 0x124884]), a, .118, 0, 1.654, .071, 4.14)
          box(0x3169a3, a, .16, 0, .057, .023, 4.14, 'paint')
        })
        row(7, .518, (a, i) => box(i === 3 ? 0x88add0 : 0x4077ad, 0, .18, a, 17.76, .022, i === 3 ? .1 : .04, 'paint'))
      }, .108)
    }))
  }

  section('power')
  local(33, 0, -18, 0, () => {
    curb(0, 0, 34, 25, 0x99aab7)
    shade(-3.5, .2, -.5, 26, 23.6)
    box(white, -3.5, 4.51, -.5, 24.3, 9.02, 21.6, 'wall')
    box(blue, -3.5, 1.54, -.5, 24.57, 3.08, 21.86, 'wall')
    box(navy, -3.5, 8.53, -.5, 24.69, .47, 21.96)
    box(white, -3.5, 9.06, -.5, 25.09, .65, 22.34)
    box(0xb2c4cf, -3.5, 9.39, -.5, 24.55, .11, 21.89)
    local(-3.5, 0, -.5, 0, () => {
      trim(24.77, 22.02, 9.45)
      row(17, 1.36, x => box(silver, x, 9.48, 0, .12, .13, 21.5))
      const units = [-6.47, -.85, 4.77]
      for (const z of units) chiller(-7, 9.54, z)
      coolingPipes(-7, 9.54, units, 1)
      box(steel, 6.15, 10.41, -5.71, 6.5, 1.8, 6.1, 'wall')
      box(white, 6.15, 11.4, -5.71, 6.9, .3, 6.54)
      grille(6.15, 10.48, -2.62, 5.7, 1.16)
      for (const s of [-1, 1]) {
        local(s * 12.15, 0, 0, s * pi / 2, () => {
          ribbon(19.14, 1.49, 6.81, 11)
          row(4, 5, x => grille(x, 3.66, .15, 3.77, 1.75))
        })
      }
      local(0, 0, -10.8, pi, () => {
        ribbon(22.39, 1.49, 6.81, 12)
        row(4, 5.62, x => grille(x, 3.66, .2, 4.05, 1.86))
      })
      local(0, 0, 10.8, 0, () => {
        ribbon(22.39, 1.49, 6.81, 12)
        row(4, 5.6, x => {
          box(navy, x, 2.59, .21, 4.59, 4.83, .43)
          for (const sign of [-1, 1]) {
            box(steel, x + sign * 1.02, 2.39, .48, 1.95, 4.48, .21, 'wall')
            grille(x + sign * 1.02, 1.26, .62, 1.53, 1.31)
            box(yellow, x + sign * 1.02, 3.23, .62, .59, .52, .08)
          }
          box(yellow, x, 5.07, .66, 4.87, .2, 1.49)
        })
      })
    })

    // Two externally cooled transformers with bus bars and insulators.
    for (const z of [-6, 4.2]) local(12.7, 0, z, 0, () => {
      shade(0, .2, 0, 7, 8.73)
      box(steel, 0, .51, 0, 5.48, .6, 7.34)
      box(navy, 0, 2.34, 0, 3.59, 3.07, 6.12, 'wall')
      box(silver, 0, 3.99, 0, 4.53, .34, 6.4)
      row(14, .39, a => box(0x758b9d, 1.96, 2.39, a, .88, 2.77, .15))
      for (const x of [-1.27, 1.27]) {
        row(3, 2, a => {
          box(0x664741, x, 5.12, a, .29, 2, .29, 'round')
          row(5, .29, i => box(0x495870, x, 5.15 + i, a, .57, .16, .57, 'round'))
        })
        box(0xcf8a53, x, 6.11, 0, .14, .17, 4.35)
      }
    })
    local(16.85, .21, 0, pi / 2, () => railing(24))
  })

  section('storage')
  local(33, 0, 17, 0, () => {
    curb(0, 0, 34, 25.9, 0x96a9b5)
    for (const s of [-1, 1]) local(s * 16.56, .2, 0, pi / 2, () => railing(24.9, 1.19))
    for (const z of [-8.06, 0, 8.06]) {
      paint(yellow, 0, z + 2.79, 30.47, .15, .2)
      row(3, 10.31, x => local(x, 0, z, 0, () => {
        shade(0, .2, 0, 10.4, 6.19)
        box(steel, 0, .55, 0, 8.98, .69, 4.55, 'wall')
        box(navy, 0, .98, 0, 8.74, .27, 4.33)
        box(white, 0, 3.05, 0, 8.51, 3.92, 4.18, 'wall')
        box(white, 0, 5.09, 0, 8.75, .26, 4.42)
        box(mint, 0, 4.77, 0, 8.64, .35, 4.29)
        row(9, .88, a => box(silver, a, 5.26, 0, .13, .1, 3.94))
        row(4, 1.46, a => {
          const dx = a - 1.05
          box(steel, dx, 2.85, 2.1, 1.43, 3.24, .11)
          box(white, dx, 2.85, 2.16, 1.29, 3.04, .09, 'wall')
          box(navy, dx + .47, 2.71, 2.24, .08, .53, .07)
        })
        grille(3.04, 2.97, 2.12, 1.74, 2.88)
        local(0, 0, -2.09, pi, () => {
          row(3, 2.75, a => grille(a, 3.89, .05, 2.06, .83))
          row(9, .87, a => box(silver, a, 2.29, .04, .13, 2.2, .12))
        })
        for (const s of [-1, 1]) local(s * 4.26, 0, 0, s * pi / 2, () => {
          grille(0, 3.77, .05, 3.46, .93)
          grille(0, 1.94, .05, 3.46, .93)
          box(yellow, 0, 2.87, .05, .59, .49, .11)
        })
        for (const s of [-1, 1]) {
          box(yellow, s * 4.31, .87, 2.68, .21, 1.42, .21, 'round')
          box(dark, s * 4.31, 1.21, 2.68, .23, .27, .23, 'round')
        }
      }))
    }
  })

  const color = new THREE.Color()
  for (const [group, buckets] of batches) {
    for (const [part, instances] of buckets) {
      const mesh = new THREE.InstancedMesh(geometry[part], material[part], instances.length)
      mesh.name = group.name + '-' + part
      mesh.castShadow = !['paint', 'shade', 'light'].includes(part)
      mesh.receiveShadow = part !== 'shade' && part !== 'light'
      if (part === 'shade') mesh.raycast = () => {}
      instances.forEach((instance, i) => {
        mesh.setMatrixAt(i, instance.matrix)
        mesh.setColorAt(i, color.setHex(instance.color))
      })
      group.add(mesh)
    }
  }
  return root
}
