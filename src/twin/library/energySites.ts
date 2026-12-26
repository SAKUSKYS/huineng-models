import { ConeGeometry, DodecahedronGeometry } from 'three'
import { alloy, amber, blue, enamel, graphite, ink, pi, red, sides, steel, white, type Parts } from '../geometryParts'
import type { Installation } from './build'
import { equipmentPad, pipeRack, rail, slab, trench, workshop, yard } from './siteFixtures'

function solar(p: Parts) {
  yard(p, 0x5c8876)
  p.box(0x9ba7a3, 1.37, .015, 0, 1.205, .024, 8.9)
  p.box(0x9ba7a3, 0, .014, 3.586, 14.86, .026, 1.54)
  for (const x of [-6.006, -3.479, -.951]) {
    for (const z of [-2.463, .127]) p.box(0xb5b9b1, x, .031, z, .486, .062, .486)
  }
  p.box(0xb5b9b1, -.806, .031, 2.263, 1.626, .062, 1.315)
  // Service path from the weather station to both drive units.
  p.box(0x94a39b, .362, .012, .006, .623, .024, 5.655)
  for (const z of [-2.463, .127]) p.box(0x94a39b, .685, .012, z, .583, .022, .46)
  for (let i = 0; i < 9; i++) {
    const x = -6.418 + i * .52
    p.box(0x40735d, x, .049, 2.391, .422, .098, .225, .048)
    p.box(0x719464, x + .048, .106, 2.35, .304, .101, .179, .048)
  }
  for (const x of [3.49, 5.828]) {
    equipmentPad(p, x, 1.46, 1.96, 1.423)
    for (const s of sides) {
      p.box(steel, x + s * .457, 1.052, 1.088, .089, 1.83, .106)
      p.box(alloy, x + s * .457, .207, 1.088, .205, .096, .323)
      p.pipe(s === 1 ? red : ink, .032, [x + s * .24, .121, 1.51], [x + s * .24, .507, 1.51], [x + s * .243, .783, 1.452])
    }
    for (const y of [.997, 1.646]) p.box(steel, x, y, 1.095, 1.449, .08, .104)
  }
  equipmentPad(p, 4.403, -2.066, 4.129, 2.296)
  for (let i = 0; i < 14; i++) {
    p.box(white, -6.773 + i * 1.028, .032, 3.59, .498, .011, .063)
    for (const z of [-3.771, -1.147]) p.box(0x47735c, -6.396 + i * .495, .031, z, .319, .071, .204, .034)
  }
  trench(p, 4.639, .164, 4.75)
}

function storage(p: Parts) {
  yard(p, 0x748797)
  for (const s of sides) {
    equipmentPad(p, 3.375 * s, -2.208, 6.244, 2.849)
    equipmentPad(p, 4.372 * s, 1.609, 3.966, 2.138)
    for (let i = 0; i < 10; i++) p.box(white, 3.375 * s - 2.639 + i * .58, .009, 3.521, .298, .017, .093)
    rail(p, 5.536 * s, 3.076, 1.62, .641)
    const x = s * 6.853
    p.cyl(red, x, .675, -.14, .127, 1.243)
    for (const y of [.228, .905, 1.174]) p.cyl(white, x, y, -.14, .139, .062)
    p.cyl(red, x, .929, -.14, .094, .612, 'x')
    p.cyl(alloy, x, 1.353, -.14, .049, .091)
    p.rim(red, x, 1.399, -.14, .131, .026)
  }
  equipmentPad(p, 0, 1.586, 3.934, 2.19)
  trench(p, 0, -.212, 12.671)
  for (const z of [-.491, .087]) p.box(amber, 0, .007, z, 12.637, .014, .057)
}

// A compact topographic diorama. Dimensions are deliberately compressed
// between turbines so all five independent models remain inspectable.
function wind(p: Parts) {
  slab(p, 0x63927a)
  const tree = new ConeGeometry(1, 1, 8)
  const crown = new DodecahedronGeometry(1)
  const groves = [[-6.72, 2.14], [-6.43, -3.72], [1.41, 3.18], [6.245, -3.52], [6.73, .12]]
  groves.forEach(([x, z], g) => {
    for (let i = 0; i < 8; i++) {
      const u = x + Math.sin(i * 2.38) * (.075 + i * .079)
      const v = z + Math.cos(i * 2.38) * (.075 + i * .078)
      const scale = .69 + .26 * Math.sin(i + g)
      p.cyl(0x5d463a, u, .182, v, .037, .364)
      if (i % 3) {
        p.add(tree, 0x1e6050, u, .465, v, [.316 * scale, .644 * scale, .316 * scale])
        p.add(tree, 0x368566, u, .635, v, [.222 * scale, .674 * scale, .222 * scale])
      } else p.add(crown, 0x84ac59, u, .488, v, [.333 * scale, .384 * scale, .333 * scale])
    }
  })
  for (const [x, z] of [[-4.661, -1.648], [.782, -.591]]) {
    p.cyl(0xa1a8a0, x, .033, z, .752, .066, 'y', 32)
    p.box(0xc6bfab, x, .012, (z + 1.578) / 2, .614, .024, 1.578 - z)
    for (let i = 0; i < 3; i++) p.box(0x538669, x - 1.504, .059, z - .813 + i * .418, 1.036, .118, .287, .043)
  }
  p.box(0xc6bfab, 0, .017, 1.653, 14.991, .034, .844)
  for (let i = 0; i < 18; i++) p.box(white, i * .827 - 7, .041, 1.653, .389, .009, .047)
  equipmentPad(p, 4.856, 2.999, 3.193, 1.584)
  equipmentPad(p, 4.884, -1.704, 1.97, 1.926)
  // Break up the ridge line while leaving the blades, tower and road clear.
  const ridge = new DodecahedronGeometry(1, 0)
  const terrain = ridge.getAttribute('position')
  for (let i = 0; i < terrain.count; i++) terrain.setY(i, Math.max(-.1, terrain.getY(i)))
  ridge.computeVertexNormals()
  for (const [x, z, rx, ry, rz, tint] of [
    [-4.442, -3.598, 1.813, .795, .871, 0x447958],
    [-2.212, -3.418, 1.946, 1.54, 1.062, 0x42745d],
    [-.938, -3.142, 1.479, 1.103, 1.256, 0x518260],
    [1.289, -3.329, 1.793, 1.262, 1.162, 0x48755e],
    [2.709, -3.516, 1.229, .756, .893, 0x588966],
  ]) {
    p.add(ridge, tint, x, .05, z, [rx, ry, rz])
    p.add(ridge, 0x709969, x - rx * .29, .022, z + rz * .612, [rx * .756, ry * .593, rz * .559])
  }
}

function backup(p: Parts) {
  workshop(p)
  pipeRack(p, [red, steel], 3.721)
  for (const x of [-3.38, 3.38]) {
    equipmentPad(p, x, .946, 5.984, 2.527)
    p.box(graphite, x, 2.181, -4.137, 2.714, 1.57, .136)
    for (let i = 0; i < 11; i++) p.box(steel, x, 1.494 + i * .138, -4.013, 2.481, .059, .141)
    for (const dx of [-1.279, 1.279]) p.box(enamel, x + dx, 2.21, -3.953, .084, 1.52, .093)
    for (const dx of [-2.5, 2.5]) p.box(amber, x + dx, .016, 2.366, .389, .029, .09)
    const exhaust = x - 1.125
    p.pipe(steel, .103, [exhaust, 3.438, -4.293], [exhaust, 3.438, .649], [exhaust, 2.957, .649])
    p.cyl(graphite, exhaust, 3.438, -2.359, .208, 1.23, 'z')
    for (const z of [-2.991, -1.729]) p.cyl(alloy, exhaust, 3.438, z, .226, .063, 'z')
    for (const y of [3.015, 3.243]) p.cyl(alloy, exhaust, y, .649, .127, .058)
  }
  for (const x of [-6.666, 6.666]) {
    p.cyl(red, x, .46, 1.998, .149, .919)
    p.cyl(ink, x, .966, 1.998, .052, .104)
    p.box(red, x, 1.022, 1.998, .263, .053, .055)
  }
  trench(p, 0, -.801, 12.66)
}

export const energySites: Installation[] = [
  { id: 'pv-field', name: '地面光伏电站', build: solar, direction: [.36, .925, 1], layout: [
    { id: 'solar-tracker', name: '跟踪阵列 1', x: -3.4, z: -2.376, width: 6.517, y: .062, target: [0, .704, 0] },
    { id: 'solar-tracker', name: '跟踪阵列 2', x: -3.4, z: .214, width: 6.517, y: .062, target: [0, .704, 0] },
    { id: 'weather-station', name: '气象站', x: -.891, z: 2.263, height: 2.424, y: .062, focus: '数据采集箱' },
    { id: 'box-substation', name: '箱式变电站', x: 4.403, z: -2.066, width: 3.873, y: .16 },
    { id: 'string-inverter', name: '组串逆变器', x: 3.49, z: 1.429, width: 1.48, y: .758 },
    { id: 'pv-combiner', name: '汇流箱', x: 5.828, z: 1.516, width: 1.864, y: .794, focus: '直流断路器' },
  ] },
  { id: 'battery-park', name: '电化学储能站', build: storage, direction: [.29, .743, 1], layout: [
    { id: 'storage', name: '储能舱 1', x: -3.375, z: -2.208, width: 5.991, y: .16 },
    { id: 'storage', name: '储能舱 2', x: 3.375, z: -2.208, width: 5.991, y: .16 },
    { id: 'liquid-cabinet', name: '液冷一体柜', x: -4.372, z: 1.609, height: 2.164, depth: 2.1, y: .16 },
    { id: 'pcs', name: '变流器', x: -.843, z: 1.609, height: 2.318, width: 1.694, y: .16 },
    { id: 'battery-rack', name: '电池簇', x: 1.017, z: 1.609, height: 2.318, width: 1.541, y: .16 },
    { id: 'dry-transformer', name: '干式变压器', x: 4.372, z: 1.609, width: 2.962, y: .16 },
  ] },
  { id: 'wind-farm', name: '山地风电场', build: wind, direction: [.34, .492, 1], layout: [
    { id: 'wind', name: '风机 1', x: -4.398, z: -1.536, height: 6.969, y: .066, target: [-.046, .587, 0] },
    { id: 'wind', name: '风机 2', x: 1.014, z: -.492, height: 6.155, y: .066, target: [-.046, .587, 0] },
    { id: 'pylon', name: '输电铁塔', x: 4.884, z: -1.704, height: 4.56, y: .16, focus: '塔身' },
    { id: 'box-substation', name: '升压箱变', x: 4.856, z: 2.999, width: 2.849, y: .16 },
    { id: 'weather-station', name: '气象站', x: -2.98, z: 3.173, height: 1.78, focus: '数据采集箱' },
  ] },
  { id: 'standby-power', name: '应急电源机房', build: backup, direction: [.294, .756, 1], layout: [
    { id: 'genset', name: '发电机组 1', x: -3.38, z: .946, width: 4.694, y: .16 },
    { id: 'genset', name: '发电机组 2', x: 3.38, z: .946, width: 4.694, y: .16 },
    { id: 'battery-rack', name: '备用电池簇', x: -1.623, z: -2.733, height: 2.541 },
    { id: 'ups', name: '不间断电源', x: 0, z: -2.733, height: 2.397, width: 1.36 },
    { id: 'ring-main', name: '配电柜组', x: 2.363, z: -2.733, height: 2.261 },
  ] },
]
