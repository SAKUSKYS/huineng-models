import { alloy, amber, aqua, blue, enamel, graphite, ice, ink, nameplate, pi, red, sides, steel, white, type Parts } from '../geometryParts'
import type { Installation } from './build'
import { equipmentPad, pipeRack, rail, stripe, trench, workshop, yard } from './siteFixtures'

function materials(p: Parts) {
  yard(p, 0x8a9aa1)
  equipmentPad(p, -4.973, -1.879, 3.288, 3.431)
  equipmentPad(p, .116, -1.879, 3.655, 3.431)
  equipmentPad(p, 4.755, -1.879, 3.304, 3.431)
  equipmentPad(p, 4.755, 2.132, 3.304, 2.879)
  equipmentPad(p, -2.742, 2.132, 7.684, 2.879)
  pipeRack(p, [steel], 3.978)
  for (const x of [-2.794, 2.455]) {
    for (const s of sides) {
      const z = -1.939 + s * .349
      p.box(graphite, x, 2.153, z, .099, 4.306, .091)
      p.box(steel, x, .084, z, .278, .169, .234)
    }
    for (let i = 0; i < 7; i++) p.rod(amber, .037, [x, .55 * i, -1.939 + (i % 2 ? .349 : -.349)], [x, .55 * (i + 1), -1.939 + (i % 2 ? -.349 : .349)])
    p.box(steel, x, 4.274, -1.939, .236, .128, 1.097)
  }
  for (const s of sides) {
    const z = -1.939 + s * .282
    p.pipe(alloy, .157, [-4.973, 3.561, z], [-4.973, 4.497, z], [4.755, 4.497, z], [4.755, 3.431, z])
    for (const x of [-2.794, .167, 2.455]) p.cyl(steel, x, 4.497, z, .216, .128, 'x', 24)
  }
  trench(p, 0, .31, 13.14)
  rail(p, -2.742, 3.85, 7.417, .574)
}

function warehouse(p: Parts) {
  workshop(p)
  for (const x of [-4.88, 0, 4.88]) {
    stripe(p, x, -2.502, 4.192, 2.509)
    for (const s of sides) {
      const u = x + s * 2.043
      p.cyl(amber, u, .354, -1.216, .077, .708)
      for (const y of [.277, .521]) p.cyl(ink, u, y, -1.216, .08, .088)
    }
    p.box(0x164979, x, 4.191, -4.041, 1.493, .516, .053)
    nameplate(p, x === 0 ? 'B-02' : x < 0 ? 'A-01' : 'C-03', x, 4.191, -3.998, .207, blue)
  }
  stripe(p, 4.875, .896, 3.624, 2.92)
  for (const x of [-4, -2, 0, 2]) {
    p.box(white, x, .018, 2.322, .352, .016, .352)
    for (const d of sides) p.box(ink, x + d * .074, .029, 2.322 + d * .074, .129, .014, .129)
  }
  // Low marshalling lane and the charging point at its end.
  for (const z of [1.87, 2.75]) p.box(aqua, -.749, .016, z, 5.811, .008, .043)
  p.box(steel, -6.795, .33, .086, .398, .66, 1.591)
  p.box(ink, -6.57, .341, .086, .084, .44, 1.153)
  for (const z of [-.146, .318]) p.box(amber, -6.511, .326, z, .061, .268, .193)
}

function machines(p: Parts) {
  workshop(p)
  for (const [x, z, w, d] of [[-4.18, -2.261, 5.483, 2.903], [.644, -2.261, 2.873, 2.903],
    [4.921, -2.261, 4.137, 2.903], [-4.18, 1.094, 5.484, 2.841], [.644, 1.094, 2.873, 2.841], [4.921, 1.094, 4.137, 2.841]]) {
    equipmentPad(p, x, z, w, d)
  }
  trench(p, -.137, -.493, 13.842)
  for (const x of [-6.88, -1.203, 2.41, 6.891]) {
    p.box(blue, x, 1.07, -3.948, .187, 2.14, .216)
    p.box(amber, x, 1.787, -3.802, .471, .591, .175)
    p.cyl(red, x, 1.856, -3.687, .082, .114, 'z')
  }
  for (const x of [3.392, 6.446]) {
    for (const z of [.511, 1.687]) p.box(steel, x, .621, z, .129, .922, .117)
    p.box(blue, x, .471, 1.099, .089, .116, 1.253)
  }
  p.box(graphite, 4.921, 1.12, 1.099, 3.451, .136, 1.586)
  p.box(alloy, 4.921, 1.206, 1.099, 3.451, .036, 1.586)
}

// The panel uses one common backplate. Each rail-mounted device is a
// separate model and can be selected through the open front.
function automation(p: Parts) {
  p.box(graphite, 0, .223, 0, 6.744, .446, 2.14, .036)
  p.box(enamel, 0, 3.973, -.839, 6.592, 7.14, .293)
  for (const s of sides) {
    p.box(white, s * 3.247, 3.973, .052, .183, 7.14, 1.886)
    p.box(steel, s * 3.227, 3.967, 1.021, .214, 7.11, .107)
    for (const y of [1.031, 3.651, 6.862]) p.cyl(graphite, 3.366 * s, y, .987, .062, .339)
  }
  for (const y of [.477, 7.492]) p.box(enamel, 0, y, .049, 6.566, .157, 2.101)
  p.box(white, 0, 3.966, -.614, 6.18, 6.708, .133)
  for (let row = 0; row < 3; row++) {
    const y = 1.819 + row * 2.144
    p.box(steel, 0, y, -.438, 5.905, .398, .188)
    for (const s of sides) {
      p.box(alloy, 0, y + s * .213, -.269, 5.905, .063, .106)
      for (let j = -10; j <= 10; j++) p.box(ink, j * .268, y + s * .102, -.334, .104, .049, .052)
    }
    for (const x of [-2.804, 2.804]) {
      p.box(alloy, x, y, -.172, .287, 1.854, .463)
      for (let j = 0; j < 11; j++) p.box(steel, x, y + j * .152 - .765, .067, .227, .045, .038)
    }
  }
  for (const y of [.742, 2.859, 4.998, 7.126]) {
    p.box(steel, 0, y, -.147, 5.953, .213, .397)
    p.box(white, 0, y, .077, 5.99, .174, .061)
    for (let j = -16; j <= 16; j++) p.box(graphite, j * .169, y, .117, .061, .022, .031)
  }
  for (const x of [-1.756, -.402, .841, 1.94]) {
    for (let k = 0; k < 3; k++) {
      const z = .011 + k * .056
      p.hose([aqua, red, blue][k], .017, [x - .28, 4.912, z], [x - .18, 4.732, z + .049], [x + .041, 4.674, z + .087], [x, 4.427, z])
      p.hose([aqua, amber, blue][k], .019, [x, .822, z], [x + .103, .971, z + .057], [x + .213, 1.032, z + .035], [x + .178, 1.357, z])
    }
  }
  p.box(ice, 0, 7.31, .711, 3.738, .048, .178)
  for (const x of [-2.437, 2.437]) p.box(ink, x, .201, 1.071, 1.12, .188, .031)
}

export const factorySites: Installation[] = [
  { id: 'automation-panel', name: '自动化控制柜', build: automation, direction: [.233, .172, 1], layout: [
    { id: 'plc', name: 'PLC 主站', x: -1.197, y: 5.542, z: .016, width: 2.671, height: 1.443, depth: 1.144 },
    { id: 'ethernet-switch', name: '工业交换机', x: .894, y: 5.309, z: .073, height: 1.546, width: 1.153, depth: 1.113 },
    { id: 'iot-gateway', name: '物联网网关', x: 2.084, y: 5.289, z: .096, height: 1.556, width: 1.057, depth: 1.074 },
    { id: 'remote-io', name: '远程 I/O', x: -1.513, y: 3.512, z: .067, height: 1.313, width: 1.951, depth: 1.021 },
    { id: 'vfd', name: '变频器', x: .034, y: 3.129, z: .237, height: 1.641, width: 1.03, depth: 1.211 },
    { id: 'servo-drive', name: '伺服驱动器', x: 1.656, y: 3.155, z: .263, height: 1.582, width: 1.338, depth: 1.19 },
    { id: 'mccb', name: '塑壳断路器', x: -1.517, y: 1.022, z: .211, height: 1.512, width: 1.454, depth: 1.177 },
    { id: 'contactor', name: '交流接触器', x: 1.477, y: 1.097, z: .179, height: 1.428, width: 1.466, depth: 1.144 },
  ] },
  { id: 'machining', name: '金属加工车间', build: machines, direction: [.299, .79, 1], layout: [
    { id: 'cnc-lathe', name: '数控车床', x: -4.18, z: -2.261, width: 5.286, depth: 2.598, height: 2.544, y: .16 },
    { id: 'milling-machine', name: '立式铣床', x: .644, z: -2.261, height: 3.104, width: 2.67, depth: 2.599, y: .16 },
    { id: 'hydraulic-press', name: '液压机', x: 4.921, z: -2.261, height: 3.312, width: 3.841, depth: 2.562, y: .16 },
    { id: 'laser-cutter', name: '激光切割机', x: -4.18, z: 1.094, width: 5.137, depth: 2.637, y: .16, focus: '切割头' },
    { id: 'drill-press', name: '立式钻床', x: .644, z: 1.094, height: 2.381, width: 2.718, y: .16, focus: '立柱' },
    { id: 'grinder', name: '砂轮机', x: 4.921, z: 1.099, height: 1.204, depth: 1.466, width: 2.906, y: 1.224 },
  ] },
  { id: 'warehouse', name: '立体仓储中心', build: warehouse, direction: [.298, .727, 1], layout: [
    { id: 'pallet-rack', name: '货架 A', focus: '立柱', x: -4.88, z: -2.502, height: 3.594, width: 3.966, depth: 2.292 },
    { id: 'pallet-rack', name: '货架 B', focus: '立柱', x: 0, z: -2.502, height: 3.594, width: 3.966, depth: 2.292 },
    { id: 'pallet-rack', name: '货架 C', focus: '立柱', x: 4.88, z: -2.502, height: 3.594, width: 3.966, depth: 2.292 },
    { id: 'forklift', name: '电动叉车', focus: '起升门架', x: -4.019, z: .449, height: 2.512, width: 3.946, depth: 2.602 },
    { id: 'agv', name: '搬运 AGV', x: -.937, z: 2.165, width: 2.298, depth: 1.355 },
    { id: 'packing-machine', name: '缠绕包装机', x: 4.875, z: .896, width: 3.362, height: 3.047, depth: 2.643 },
  ] },
  { id: 'bulk-handling', name: '粉料处理工段', build: materials, direction: [.333, .783, 1], layout: [
    { id: 'silo', name: '粉料筒仓', x: -4.973, z: -1.879, height: 5.316, width: 3.14, y: .16 },
    { id: 'cyclone', name: '旋风分离器', x: .116, z: -1.879, height: 3.995, width: 3.516, y: .16 },
    { id: 'bag-filter', name: '除尘器', x: 4.755, z: -1.879, height: 3.889, width: 3.192, depth: 3.336, y: .16 },
    { id: 'screw-feeder', name: '螺旋输送机', x: -2.742, z: 2.132, width: 7.379, depth: 2.831, y: .16 },
    { id: 'mixing-tank', name: '搅拌反应釜', x: 4.755, z: 2.132, width: 3.065, height: 3.29, depth: 2.671, y: .16 },
  ] },
]
