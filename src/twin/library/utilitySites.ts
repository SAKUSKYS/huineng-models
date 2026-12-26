import { alloy, amber, aqua, blue, enamel, graphite, ink, red, sides, steel, white, type Parts } from '../geometryParts'
import type { Installation } from './build'
import { equipmentPad, pipeRack, rail, stripe, trench, workshop, yard } from './siteFixtures'

function riser(p: Parts, color: number, x: number, h: number, bottom: number, z: number) {
  p.pipe(color, .09, [x, h, -3.855], [x, h, z], [x, bottom, z])
  for (const y of [h - .382, bottom + .21]) {
    p.cyl(steel, x, y, z, .14, .086)
    p.cyl(alloy, x, y + .046, z, .144, .025)
  }
}

function cleanWater(p: Parts) {
  workshop(p)
  pipeRack(p, [blue, aqua, alloy], 3.783)
  equipmentPad(p, -4.774, -2.115, 3.942, 2.393)
  equipmentPad(p, 2.603, -2.115, 7.334, 2.393)
  equipmentPad(p, -4.771, 1.079, 3.938, 1.986)
  equipmentPad(p, 2.604, 1.079, 7.321, 1.986)
  trench(p, 0, -.411, 13.741)
  for (const x of [-5.672, -3.887, .193, 4.514]) riser(p, blue, x, 3.783, 2.099, -2.418)
  p.pipe(aqua, .143, [-2.15, 3.486, -3.855], [-2.15, 3.486, -2.324], [-2.15, .388, -2.324], [-2.15, .388, 1.087], [-.411, .388, 1.087])
  for (const z of [-2.326, 1.099]) p.cyl(steel, -2.15, .134, z, .205, .257)
  for (const x of [3.956, 5.915]) p.box(steel, x, .375, 1.091, .201, .43, .667)
  for (const s of sides) p.box(white, 4.901, .59, 1.091 + s * .223, 2.316, .102, .134)
}

function treatment(p: Parts) {
  yard(p, 0x7b929f)
  // Recessed service channels and short maintenance bridges.
  for (const [x, z, w, d] of [[-4.171, -1.982, 5.652, 3.761], [1.426, -1.982, 4.318, 3.83],
    [5.514, -1.982, 2.737, 3.829], [-4.171, 2.257, 5.632, 3.301], [1.426, 2.257, 4.318, 3.311]]) {
    p.box(graphite, x, .039, z, w, .071, d)
    p.box(0x27869c, x, .079, z, w - .192, .044, d - .191)
    for (const s of sides) {
      p.box(enamel, x, .082, z + s * (d / 2 - .063), w, .166, .126)
      p.box(enamel, x + s * (w / 2 - .063), .082, z, .126, .163, d)
    }
  }
  for (const z of [-2.002, 2.199]) rail(p, -4.424, z + 1.823, 4.847, .561)
  rail(p, 1.414, 4.035, 4.301, .598)
  p.box(steel, 0, .077, .271, 14.507, .157, .506)
  for (let i = -24; i <= 24; i++) p.box(alloy, i * .288, .167, .271, .164, .028, .466)
  equipmentPad(p, 5.449, 2.292, 2.744, 2.51)
  for (const z of [-2, 2.03]) {
    p.pipe(blue, .082, [2.69, .077, z], [2.69, .604, z], [4.76, .604, z], [4.76, .103, z])
    for (const x of [3.37, 4.1]) p.cyl(alloy, x, .604, z, .124, .078, 'x')
  }
}

function heating(p: Parts) {
  workshop(p)
  pipeRack(p, [red, aqua, blue], 3.913)
  for (const z of [-2.278, 1.008]) {
    equipmentPad(p, -3.717, z, 6.199, 2.581)
    equipmentPad(p, 3.531, z, 6.086, 2.581)
  }
  for (const [x, paint, h] of [[-5.317, red, 3.913], [-2.414, blue, 3.333], [1.636, red, 3.913], [5.014, blue, 3.333]]) {
    riser(p, paint, x, h, .257, -3.416)
  }
  for (const s of sides) {
    const x = -.121 + .224 * s
    p.pipe(s > 0 ? red : blue, .132, [x, .841, -3.808], [x, .841, -2.314], [x, .327, -2.314], [x, .327, 2.042], [x, .327, 2.493], [x, .076, 2.493])
    for (const z of [-1.272, .152, 1.529]) {
      p.cyl(steel, x, .324, z, .183, .124, 'z')
      p.box(graphite, x, .082, z, .33, .154, .132)
    }
  }
  trench(p, 0, -.609, 14.467)
}

function fireRoom(p: Parts) {
  workshop(p)
  pipeRack(p, [red, red], 3.615)
  equipmentPad(p, -3.67, -1.996, 6.004, 3.536)
  equipmentPad(p, 3.625, -2.079, 5.621, 2.79)
  for (const x of [-3.732, 3.628]) {
    equipmentPad(p, x, 1.657, 5.376, 1.937)
    p.pipe(red, .113, [x, .777, .946], [x, .777, .162], [x, .412, .162], [x, .412, -1.511])
    for (const y of [3.615, 3.325]) {
      const u = x + (y > 3.5 ? -2.81 : 2.72)
      riser(p, red, u, y, .031, -1.926)
    }
  }
  for (const s of sides) {
    p.cyl(red, s * .276, 1.496, .321, .115, 2.992)
    p.cyl(alloy, s * .276, .18, .321, .189, .115)
    p.cyl(amber, s * .276, 1.321, .321, .13, .083)
    p.pipe(red, .115, [s * .276, 2.646, .321], [s * .276, 3.325, .321], [s * .276, 3.325, -3.855])
  }
  stripe(p, 0, .295, 1.344, 1.042)
  p.box(ink, 3.808, 1.799, -4.109, 2.427, 1.148, .069)
  for (let k = -1; k <= 1; k++) p.box(white, 3.808, 1.799 + .253 * k, -4.065, 1.967, .084, .019)
}

export const utilitySites: Installation[] = [
  { id: 'water-works', name: '反渗透净水站', build: cleanWater, direction: [.294, .681, 1], layout: [
    { id: 'sand-filter', name: '过滤罐 1', x: -5.672, z: -2.116, height: 3.053, width: 1.784, y: .16 },
    { id: 'sand-filter', name: '过滤罐 2', x: -3.887, z: -2.116, height: 3.053, width: 1.784, y: .16 },
    { id: 'ro-skid', name: '反渗透机组', x: 2.607, z: -2.116, height: 2.914, width: 6.819, depth: 2.28, y: .16 },
    { id: 'dosing-unit', name: '加药装置', x: -4.771, z: 1.079, width: 3.459, height: 2.096, depth: 1.895, y: .16 },
    { id: 'uv-disinfector', name: '紫外消毒器', x: 1.356, z: 1.094, width: 3.77, depth: 1.738, y: .16 },
    { id: 'water-meter', name: '流量计', x: 4.905, z: 1.094, width: 1.779, height: 1.632, y: .64 },
  ] },
  { id: 'wastewater', name: '污水处理厂', build: treatment, direction: [.346, 1.048, 1], layout: [
    { id: 'aeration-basin', name: '曝气池', x: -4.171, z: -1.982, width: 5.404, depth: 3.495, y: .102 },
    { id: 'clarifier', name: '沉淀池', x: 1.426, z: -1.982, width: 3.471, depth: 3.471, y: .102 },
    { id: 'bar-screen', name: '格栅除污机', x: 5.514, z: -1.982, width: 2.386, depth: 3.51, height: 3.292, y: .102 },
    { id: 'screw-press', name: '污泥脱水机', x: -4.171, z: 2.257, width: 5.249, depth: 2.924, y: .102 },
    { id: 'submersible-pump', name: '排污泵', x: 1.426, z: 2.257, height: 2.058, y: .102 },
    { id: 'centrifugal-fan', name: '鼓风机', x: 5.449, z: 2.292, width: 2.455, depth: 2.308, y: .16 },
  ] },
  { id: 'hvac-center', name: '暖通能源站', build: heating, direction: [.298, .774, 1], layout: [
    { id: 'heat-pump', name: '空气源热泵', x: -3.717, z: -2.111, height: 2.719, width: 4.973, depth: 2.367, y: .16 },
    { id: 'manifold', name: '集分水器', focus: '支路阀门', x: 3.531, z: -2.107, width: 5.227, height: 2.81, depth: 2.387, y: .16 },
    { id: 'screw-chiller', name: '冷水机组', x: -3.717, z: 1.008, width: 5.953, height: 2.624, depth: 2.442, y: .16 },
    { id: 'cooling-pump', name: '循环泵 1', x: 1.671, z: 1.008, height: 1.983, width: 1.615, y: .16 },
    { id: 'cooling-pump', name: '循环泵 2', x: 3.503, z: 1.008, height: 1.983, width: 1.615, y: .16 },
    { id: 'expansion-tank', name: '膨胀罐', x: 5.651, z: 1.008, height: 2.358, width: 1.463, y: .16 },
  ] },
  { id: 'fire-room', name: '消防供水泵房', build: fireRoom, direction: [.252, .739, 1], layout: [
    { id: 'water-tank', name: '消防水箱', x: -3.67, z: -1.996, width: 5.298, depth: 3.418, y: .16 },
    { id: 'gate-valve', name: '明杆闸阀', x: 2.156, z: -2.033, height: 2.583, width: 2.594, y: .16 },
    { id: 'cooling-pump', name: '管道循环泵', x: 4.893, z: -2.063, height: 2.357, width: 2.616, y: .16 },
    { id: 'fire-pump', name: '消防泵组 1', x: -3.732, z: 1.657, width: 4.36, depth: 1.867, height: 2.41, y: .16 },
    { id: 'fire-pump', name: '消防泵组 2', x: 3.628, z: 1.657, width: 4.36, depth: 1.867, height: 2.41, y: .16 },
  ] },
]
