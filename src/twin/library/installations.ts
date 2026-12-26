import { alloy, amber, aqua, blue, graphite, ice, ink, nameplate, pi, red, sides, steel, white, type Parts } from '../geometryParts'
import type { Installation } from './build'

import { equipmentPad, fenced, workshop, yard } from './siteFixtures'
import { energySites } from './energySites'
import { utilitySites } from './utilitySites'
import { factorySites } from './factorySites'

function parking(p: Parts) {
  yard(p, 0x476075)
  equipmentPad(p, 3.43, -2.858, 6.02, 2.05)
  for (const x of [1.85, 4.736]) {
    p.box(0x277e73, x, .012, .865, 2.475, .019, 3.85)
    for (const s of sides) {
      p.box(white, x + s * 1.245, .026, .865, .067, .02, 3.85)
      p.box(amber, x + s * .705, .088, -.151, .72, .141, .175)
      p.box(ink, x + s * .705, .098, -.137, .323, .142, .179)
      p.cyl(amber, x + s * .81, .317, -.876, .065, .634)
      for (const y of [.25, .49]) p.cyl(ink, x + s * .81, y, -.876, .068, .103)
    }
    p.rim(white, x, .039, 1.192, .613, .025)
    for (const s of sides) p.at(x + s * .059, .038, 1.192 - .199 * s, [0, -.575, 0], () => p.box(white, 0, 0, 0, .14, .026, .565))
    p.box(white, x, .038, 1.192, .484, .028, .103)
  }
  for (let i = -5; i <= 5; i++) p.box(white, i * 1.3, .008, 3.572, .74, .016, .083)
  // A compact EV sits between the carport's columns. Keep the second bay clear.
  p.at(-4.974, .115, .762, [0, 0, 0], () => {
    p.box(0xe9edf2, 0, .624, 0, 1.645, .716, 3.911, .206)
    p.box(ink, 0, 1.056, -.146, 1.519, .733, 2.343, .24)
    p.box(white, 0, 1.421, -.148, 1.34, .101, 1.906, .046)
    p.box(graphite, 0, .389, 1.94, 1.086, .167, .087)
    p.box(0x139a70, 0, .56, 1.986, .384, .124, .032)
    for (const s of sides) {
      p.box(ice, s * .507, .757, 1.935, .445, .109, .055, .022)
      p.box(white, s * .764, 1.138, -.33, .056, .464, .124)
      p.box(0xafd1df, s * .91, 1.053, .715, .234, .158, .281, .04)
      for (const z of [-1.24, 1.24]) {
        p.cyl(ink, s * .796, .337, z, .338, .208, 'x', 24)
        p.cyl(alloy, s * .911, .337, z, .209, .032, 'x', 18)
        p.cyl(steel, s * .937, .337, z, .086, .026, 'x')
      }
    }
  })
}

function switchyard(p: Parts) {
  yard(p, 0x96a5b1)
  equipmentPad(p, -3.65, -2.37, 4.86, 2.17)
  equipmentPad(p, 3.34, -2.31, 4.11, 2.54)
  equipmentPad(p, -3.65, 1.32, 4.86, 2.45)
  equipmentPad(p, 3.34, 1.32, 4.11, 2.45)
  for (const x of [-.68, -.07, .54]) {
    p.box(steel, x, .036, -.11, .591, .07, 8.6)
    for (let j = -6; j <= 6; j++) p.box(graphite, x, .074, j * .636, .565, .011, .021)
  }
  // Incoming portal, suspension strings, and the three sagging phase conductors.
  for (const x of [-5.935, -1.365]) {
    for (const s of sides) p.box(graphite, x + s * .162, 2.47, -3.711, .077, 4.94, .302)
    for (let i = 0; i < 10; i++) p.rod(steel, .027,
      [x + .159 * (i % 2 ? 1 : -1), i * .486, -3.56], [x + .159 * (i % 2 ? -1 : 1), (i + 1) * .486, -3.56])
    p.box(steel, x, .147, -3.711, .571, .294, .486)
  }
  for (const y of [4.839, 5.138]) p.box(steel, -3.65, y, -3.71, 5.38, .089, .254)
  for (let i = 0; i < 14; i++) p.rod(graphite, .027,
    [-6.261 + i * .372, 4.839 + (i % 2) * .299, -3.609], [-6.261 + (i + 1) * .372, 5.138 - (i % 2) * .299, -3.609])
  p.box(steel, -3.65, 2.127, -3.715, 4.562, .149, .146)
  for (let i = -1; i <= 1; i++) {
    const x = -3.65 + i * 1.49
    p.cyl(graphite, x, 4.442, -3.71, .042, .827)
    for (let q = 0; q < 8; q++) p.cyl(0x467c89, x, 4.16 + q * .078, -3.71, .138, .047)
    p.box(graphite, x, 2.19, -3.49, .142, .127, .569)
    p.cyl(steel, x, 2.55, -3.253, .066, .683)
    for (let j = 0; j < 6; j++) p.cyl(0x88432f, x, 2.329 + j * .083, -3.253, .116, .054)
    p.box(alloy, x, 2.876, -3.253, .191, .068, .19)
    p.hose(ink, .026, [x, 4.043, -3.71], [x, 3.761, -3.195], [x, 3.306, -3.09], [x, 2.907, -3.253])
  }
  for (const x of [-5.53, -1.77, 1.72, 4.96]) {
    p.cyl(red, x, .346, 2.838, .053, .692)
    for (const y of [.345, .564]) p.cyl(white, x, y, 2.838, .055, .105)
    p.cyl(graphite, x, .022, 2.838, .158, .043)
  }
  for (const x of [-3.65, 3.34]) p.box(red, x, .599, 2.838, 3.19, .047, .047)
}
function production(p: Parts) {
  workshop(p)
  // Light curtains straddle the pick-and-place line. The aisle stays open.
  for (const x of [-4.63, 4.63]) {
    for (const z of [-.802, 1.845]) {
      p.box(graphite, x, .076, z, .343, .152, .343)
      p.box(amber, x, 1.108, z, .148, 2.198, .156)
      p.box(ink, x, 1.673, z + (z > 0 ? -.093 : .093), .121, .84, .041)
      p.cyl(ice, x, 2.258, z, .073, .133)
    }
    p.box(graphite, x, 2.19, .516, .149, .146, 2.867)
  }
  for (const x of [-6.62, 6.62]) {
    p.box(blue, x, .1, 1.04, 1.178, .2, 1.31)
    for (let k = 0; k < 4; k++) {
      p.box(0xb8844a, x, .331 + k * .326, 1.04, 1.071, .293, 1.196)
      p.box(0xf4cd89, x, .358 + k * .326, 1.04, .154, .302, 1.207)
      p.box(white, x + .323, .325 + k * .326, 1.644, .244, .122, .009)
    }
  }
  for (const x of [-2.49, 2.49]) {
    equipmentPad(p, x, -1.818, 2.721, 2.272)
    p.box(amber, x, .012, 1.855, 3.898, .016, .071)
    for (let i = -5; i <= 5; i++) p.at(x + i * .34, .011, 2.142, [0, -.592, 0], () => p.box(amber, 0, 0, 0, .128, .016, .584))
  }
  for (const x of [-4.627, 4.627]) p.at(x, 0, -2.331, [0, pi / 2, 0], () => fenced(p, 2.928, 1.601))
  for (const x of [-3.163, 0, 3.163]) {
    p.box(blue, x, 1.584, -4.159, 3.038, .736, .16)
    for (let i = 0; i < 4; i++) p.box(i ? alloy : ice, x, 1.371 + i * .14, -4.065, 2.641 - .177 * i, .058, .031)
  }
}
function compressorRoom(p: Parts) {
  workshop(p)
  equipmentPad(p, -3.796, .994, 5.01, 2.241)
  equipmentPad(p, 2.27, .994, 5.01, 2.241)
  equipmentPad(p, -3.796, -2.508, 4.88, 2.053)
  equipmentPad(p, 2.27, -2.508, 4.88, 2.053)
  for (const x of [-6.67, -.69, 5.66]) {
    p.box(steel, x, 1.852, -3.622, .153, 3.704, .145)
    for (const y of [3.034, 3.634]) p.box(graphite, x, y, -3.369, .168, .09, .604)
    p.box(amber, x, .204, -3.622, .182, .398, .182)
  }
  for (const s of sides) {
    const y = 3.479 + s * .302
    p.cyl(s > 0 ? aqua : blue, -.421, y, -3.301, .131, 13.598, 'x', 20)
    for (const x of [-7.221, 6.379]) p.cyl(graphite, x, y, -3.301, .183, .087, 'x', 20)
    for (const x of [-6.67, -.69, 5.66]) p.cyl(alloy, x, y, -3.301, .153, .084, 'x', 20)
  }
  for (const x of [-3.796, 2.27]) {
    p.pipe(blue, .095, [x - 1.131, 3.779, -3.301], [x - 1.131, 2.363, -3.301], [x - 1.131, 2.363, -2.507])
    p.pipe(steel, .08, [x, .761, .792], [x, .761, -.757], [x, .346, -.757], [x, .346, -2.572],
      [x - 1.08, .346, -2.572], [x - 1.08, .764, -2.572])
    for (const z of [-1.784, -.099]) p.cyl(graphite, x, z < -1 ? .351 : .761, z, .126, .104, 'z')
  }
  for (const x of [-6.75, 5.561]) {
    p.cyl(red, x, .495, 2.235, .174, .97, 'y', 24)
    p.cyl(ink, x, 1.015, 2.235, .076, .128)
    p.box(red, x, 1.068, 2.235, .286, .046, .081)
    p.box(white, x, .606, 2.403, .2, .173, .022)
  }
  nameplate(p, 'AIR-01', -2.148, 2.131, -4.071, .158)
}

export const installations: Installation[] = [
  ...energySites, ...utilitySites, ...factorySites,
  { id: 'solar-depot', name: '光储充一体站', build: parking, direction: [.37, .79, 1], layout: [
    { id: 'solar-carport', name: '光伏车棚', x: -3.668, z: -.201 },
    { id: 'liquid-cabinet', name: '液冷储能柜', x: 1.788, z: -2.843, height: 2.19, y: .16 },
    { id: 'box-substation', name: '箱式变电站', x: 4.756, z: -2.896, width: 3.094, y: .16 },
    { id: 'charger', name: '直流充电桩 1', x: 1.85, z: -.718, height: 1.913, y: .024 },
    { id: 'charger', name: '直流充电桩 2', x: 4.736, z: -.718, height: 1.913, y: .024 },
  ] },
  { id: 'switchyard', name: '户外变电站', build: switchyard, direction: [.54, .78, 1], layout: [
    { id: 'isolator', name: '隔离开关', focus: '支柱绝缘子', x: -3.65, z: -2.37, width: 4.28, y: .16 },
    { id: 'ring-main', name: '环网柜', x: 3.34, z: -2.31, height: 2.42, y: .16 },
    { id: 'transformer', name: '油浸式变压器', x: -3.65, z: 1.32, height: 2.81, y: .16 },
    { id: 'current-transformer', name: '电流互感器', x: 2.39, z: 1.32, height: 2.43, y: .16 },
    { id: 'surge-arrester', name: '避雷器', x: 4.232, z: 1.32, height: 2.43, y: .16 },
  ] },
  { id: 'robot-cell', name: '机器人输送产线', build: production, layout: [
    { id: 'conveyor', name: '进料输送机', x: -2.579, z: .49, width: 5.14 },
    { id: 'conveyor', name: '出料输送机', x: 2.579, z: .49, width: 5.14 },
    { id: 'robot-arm', name: '左侧机械臂', x: -2.49, z: -1.818, height: 3.468, y: .16 },
    { id: 'robot-arm', name: '右侧机械臂', x: 2.49, z: -1.818, height: 3.468, y: .16 },
    { id: 'out2', name: '照明控制柜', x: -5.999, z: -2.359, height: 2.921 },
  ] },
  { id: 'air-station', name: '压缩空气站', build: compressorRoom, layout: [
    { id: 'compressor', name: '空压机 1', x: -3.796, z: .994, width: 3.868, y: .16 },
    { id: 'compressor', name: '空压机 2', x: 2.27, z: .994, width: 3.868, y: .16 },
    { id: 'air-receiver', name: '储气罐 1', x: -4.927, z: -2.508, height: 3.016, y: .16 },
    { id: 'air-receiver', name: '储气罐 2', x: 1.139, z: -2.508, height: 3.016, y: .16 },
    { id: 'plate-exchanger', name: '板式换热器', x: -2.736, z: -2.508, height: 2.03, yaw: pi / 2, y: .16 },
    { id: 'centrifugal-fan', name: '离心风机', x: 3.357, z: -2.508, width: 1.851, y: .16 },
  ] },
]
