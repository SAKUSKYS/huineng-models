import {
  type Parts, sides, ink, graphite, steel, alloy, white, enamel, red, blue, amber,
  handle, meter, dial, warning, louver, lettering,
} from '../geometryParts'
import { badge, terminals } from './controlParts'
import { shell, fascia, shelf, phases, lampRow, brass, resin, sea, selector, conductor } from './switchboardParts'
import type { AssetDefinition } from './types'

function post(p: Parts, x: number, y: number, z: number, length: number) {
  p.cyl(resin, x, y, z, .044, length, 'z')
  for (let i = -2; i <= 2; i++) p.cyl(0xb45138, x, y, z + i * length * .16, .067, .024, 'z')
  for (const s of sides) p.cyl(alloy, x, y, z + s * length * .5, .053, .034, 'z', 12)
}

function toe(p: Parts, w: number) {
  fascia(p, w, .132, .35, enamel)
  warning(p, -.324 * w, .225, .026, .514)
  louver(p, .104 * w, .236, .027, .49 * w, .116, 5)
}

function metering(p: Parts) {
  shell(p, 1.01, 1.08, 'HV-M', blue, true)
  toe(p, 1.01)
  fascia(p, 1.01, 1.29, 1.972)
  for (const s of sides) {
    const x = s * .186
    p.box(steel, x, 1.696, .046, .279, .376, .055, .014)
    p.box(white, x, 1.696, .075, .252, .352, .033)
    p.box(ink, x, 1.737, .101, .206, .103, .023)
    p.box(0x87b7b6, x, 1.737, .116, .177, .073, .011)
    p.cyl(graphite, x + .068, 1.631, .097, .027, .018, 'z')
    p.cyl(blue, x + .068, 1.631, .111, .019, .012, 'z')
    badge(p, x - .042, 1.625, .099, .104, .075)
    p.box(graphite, x, 1.536, .105, .237, .05, .051)
    for (let i = -2; i <= 2; i++) p.box(alloy, x + i * .042, 1.536, .135, .023, .026, .012)
    terminals(p, x, 1.399, .037, 6, .046, s < 0 ? steel : blue)
  }
  handle(p, .413, 1.729, .029)
  p.hose(brass, .004, [.372, 1.605, .032], [.404, 1.53, .084], [.427, 1.583, .092], [.41, 1.626, .075])
  p.cyl(red, .402, 1.533, .086, .019, .029, 'z', 10)
  for (const y of [.372, .832, 1.266]) shelf(p, 1.01, y, .94)
  phases.forEach((color, i) => {
    const x = (i - 1) * .272
    p.box(graphite, x, .433, -.321, .235, .082, .438)
    p.box(resin, x, .58, -.321, .214, .227, .382, .021)
    p.cyl(resin, x, .727, -.266, .061, .122)
    p.cyl(brass, x, .799, -.266, .048, .034)
    badge(p, x, .562, -.119, .136, .079)
    p.box(steel, x, .913, -.345, .227, .138, .342)
    p.cyl(resin, x, 1.048, -.387, .112, .36, 'z', 24)
    p.rim(0xd0673c, x, 1.048, -.205, .085, .025, 'z', 18)
    p.box(brass, x, 1.048, -.429, .072, .042, .724)
    p.box(color, x, 1.134, -.081, .076, .041, .032)
    p.box(brass, x, 1.144, -.081, .072, .218, .026)
    p.cyl(alloy, x, 1.056, -.059, .023, .021, 'z', 6)
    conductor(p, color, [[x + .051, .917, -.165], [x + .06, .91, -.078], [x + .074, .847, -.064],
      [x + .094, .676, -.103], [x + .084, .616, -.147]], .008)
  })
}

function isolation(p: Parts) {
  shell(p, .945, 1.12, 'HV-IS', sea, true)
  toe(p, .945)
  fascia(p, .945, 1.546, 1.972)
  lampRow(p, -.238, 1.788, .023)
  selector(p, .238, 1.761, .029, 1.25)
  // Engraved open blade legend on the control panel.
  p.box(ink, 0, 1.75, .027, .215, .319, .021)
  for (const s of sides) {
    p.box(white, 0, 1.75 + s * .102, .041, .009, .093, .007)
    p.cyl(amber, 0, 1.75 + s * .061, .049, .015, .014, 'z', 12)
    p.box(alloy, s * .391, .622, -.401, .039, .287, .695)
    p.box(steel, s * .391, .532, -.082, .039, .201, .075)
  }
  p.rod(white, .009, [0, 1.69, .048], [.067, 1.803, .048])
  for (const y of [.737, 1.344]) p.box(steel, 0, y, -.79, .802, .155, .105)
  for (const s of sides) p.box(steel, s * .351, 1.04, -.922, .057, .855, .28)
  phases.forEach((color, i) => {
    const x = (i - 1) * .244
    for (const y of [.737, 1.344]) {
      post(p, x, y, -.56, .369)
      p.box(brass, x, y, -.344, .086, .107, .063)
      p.box(color, x, y + .084, -.357, .072, .049, .029)
      for (const s of sides) p.box(brass, x + s * .031, y, -.27, .018, .084, .131)
    }
    p.cyl(alloy, x, .737, -.25, .029, .123, 'x', 10)
    p.at(x, .737, -.25, [.412, 0, 0], () => {
      p.box(brass, 0, .302, 0, .044, .62, .064)
      p.box(alloy, 0, .583, 0, .049, .066, .066)
    })
    p.rod(resin, .026, [x, .544, -.545], [x, .981, -.146])
    p.cyl(steel, x, .981, -.146, .038, .1, 'x')
  })
  p.cyl(steel, 0, .544, -.545, .039, .82, 'x')
  p.rod(steel, .023, [0, .428, -.191], [0, .544, -.545])
  p.box(graphite, 0, .435, -.122, .785, .172, .187, .009)
  for (const s of sides) p.cyl(alloy, s * .233, .436, -.024, .048, .035, 'z', 8)
  lettering(p, 'IS', 0, .436, -.024, .062, white)
}

function tie(p: Parts) {
  shell(p, 1.04, 1.344, 'HV-BT', blue, true)
  toe(p, 1.04)
  fascia(p, 1.04, 1.5, 1.972)
  meter(p, -.152, 1.734, .044, .815)
  lampRow(p, .231, 1.831, .027)
  selector(p, .228, 1.652, .032)
  for (const y of [.445, .797, 1.477]) shelf(p, 1.04, y, 1.19)
  for (const s of sides) {
    p.box(steel, s * .337, .567, -.434, .068, .075, .866)
    for (const z of [-.725, -.182]) {
      p.cyl(graphite, s * .347, .534, z, .073, .045, 'x')
      p.cyl(alloy, s * .347, .534, z, .028, .064, 'x', 8)
    }
  }
  p.box(white, 0, .724, -.227, .824, .255, .48, .019)
  for (const x of [-.308, .308]) handle(p, x, .723, .018)
  p.box(graphite, 0, .724, .021, .342, .157, .029)
  lampRow(p, -.064, .723, .04, .077, [red, sea])
  p.cyl(steel, .088, .723, .046, .047, .024, 'z', 12)
  p.box(ink, .088, .723, .061, .031, .031, .009)
  phases.forEach((color, i) => {
    const x = (i - 1) * .262
    p.cyl(resin, x, 1.14, -.361, .081, .573)
    for (let j = -3; j <= 3; j++) p.cyl(0xb95237, x, 1.15 + j * .049, -.361, .103, .018)
    for (const y of [.934, 1.352]) {
      p.cyl(brass, x, y, -.686, .052, .673, 'z')
      p.cyl(color, x, y, -.819, .056, .08, 'z')
      post(p, x, y, -1.091, .286)
      p.cyl(alloy, x, y, -.361, .092, .087)
    }
    p.box(alloy, x, 1.446, -.361, .137, .035, .124)
  })
}

function riser(p: Parts) {
  shell(p, .733, .962, 'BUS-R', sea, true)
  toe(p, .733)
  fascia(p, .733, 1.742, 1.972)
  lampRow(p, 0, 1.861, .027, .128)
  for (const y of [.563, 1.265, 1.617]) {
    p.box(steel, 0, y, -.786, .598, .107, .244)
    for (const i of [-1, 0, 1]) post(p, i * .157, y, -.473, .39)
  }
  phases.forEach((color, i) => {
    const x = (i - 1) * .157
    p.box(brass, x, 1.09, -.246, .075, 1.57, .022)
    for (const y of [.563, 1.265, 1.617]) {
      p.box(alloy, x, y, -.227, .111, .066, .019)
      p.cyl(graphite, x, y, -.211, .022, .018, 'z', 6)
      p.box(color, x, y + .082, -.246, .08, .071, .028)
    }
    p.box(color, x, .946, -.246, .081, .213, .027)
    lettering(p, 'ABC'[i], x, .946, -.228, .051, ink)
    p.box(brass, x, 1.814, -.512, .075, .025, .549)
    p.box(brass, x, .417, -.182, .075, .024, .147)
    p.cyl(steel, x, .446, -.13, .024, .039, 'y', 6)
  })
  p.box(steel, 0, .728, -.093, .667, .089, .042)
  warning(p, 0, .729, -.065, .458)
}

function auxiliary(p: Parts) {
  shell(p, 1.187, 1.164, 'ST-T', blue, true)
  toe(p, 1.187)
  fascia(p, 1.187, 1.681, 1.972)
  dial(p, -.303, 1.822, .044, .094)
  lampRow(p, 0, 1.844, .028, .092)
  meter(p, .318, 1.829, .041, .538)
  for (const y of [.374, 1.252]) shelf(p, 1.187, y, 1.01)
  for (const y of [.471, 1.123]) {
    p.box(graphite, 0, y, -.431, .955, .122, .268)
    for (const s of sides) {
      p.box(steel, 0, y, -.431 + s * .154, 1.025, .109, .038)
      for (const x of [-.44, -.164, .164, .44]) p.cyl(alloy, x, y, -.431 + s * .179, .022, .034, 'z', 6)
    }
  }
  p.box(steel, 0, 1.448, -.783, 1.113, .386, .062)
  phases.forEach((color, i) => {
    const x = (i - 1) * .333
    p.cyl(red, x, .807, -.432, .142, .546, 'y', 24)
    for (const y of [.561, 1.044]) p.cyl(resin, x, y, -.432, .151, .035, 'y', 24)
    p.box(resin, x, .803, -.285, .107, .433, .056, .013)
    for (let j = 0; j < 3; j++) p.cyl(brass, x, .669 + j * .073, -.245, .019, .027, 'z', 8)
    conductor(p, color, [[x, .952, -.242], [x, 1.048, -.197], [x, 1.186, -.22], [x, 1.288, -.375]])
    p.cyl(white, x, 1.468, -.365, .045, .353)
    for (const y of [1.324, 1.61]) {
      post(p, x, y, -.59, .324)
      p.cyl(brass, x, y, -.365, .054, .066)
      p.cyl(color, x, y, -.365, .055, .019)
    }
  })
  badge(p, 0, .471, -.248, .174, .088)
}

export const highVoltage: AssetDefinition[] = [
  { id: 'hv-metering', name: '10 kV 高压计量柜', category: '配电设备', build: metering, parts: {
    主副电能表: [-.18, 1.75, .115], 铅封: [.4, 1.53, .08], 计量接线盒: [-.17, 1.4, .066],
    电流互感器: [.262, 1.045, -.182], 电压互感器: [0, .593, -.12],
  } },
  { id: 'hv-isolation', name: '10 kV 高压隔离柜', category: '配电设备', build: isolation, parts: {
    接线示意图: [0, 1.76, .044], 操作旋钮: [.237, 1.761, .094], 绝缘支柱: [.244, 1.345, -.52],
    动触刀: [-.244, 1.028, -.127], 联动主轴: [.07, .543, -.54], 操动机构: [0, .435, -.022],
  } },
  { id: 'hv-bus-tie', name: '10 kV 高压母联柜', category: '配电设备', build: tie, parts: {
    保护装置: [-.153, 1.737, .078], 分合选择开关: [.227, 1.65, .094], 固封极柱: [-.232, 1.127, -.272],
    触臂: [.262, .934, -.637], 手车推进孔: [.087, .724, .066],
  } },
  { id: 'bus-riser', name: '母线提升柜', category: '配电设备', build: riser, parts: {
    带电指示器: [0, 1.866, .054], 母排固定夹: [-.157, 1.264, -.207], 绝缘支柱: [.157, .562, -.487],
    提升铜排: [0, .951, -.225], 下接排: [-.157, .441, -.126],
  } },
  { id: 'auxiliary-transformer', name: '站用变柜', category: '配电设备', build: auxiliary, parts: {
    电压表: [-.306, 1.817, .08], 高压熔断器: [.34, 1.459, -.332], 站用变压器绕组: [-.333, .827, -.26],
    分接端子: [0, .713, -.219], 铁芯夹件: [.342, .471, -.26],
  } },
]
