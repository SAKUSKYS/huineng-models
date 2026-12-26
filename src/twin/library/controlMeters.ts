import { CylinderGeometry, LatheGeometry, Vector2 } from 'three'
import {
  type Parts, pi, sides, ink, graphite, alloy, steel, enamel, white, blue, amber, aqua, red, ice,
  lettering, nameplate, louver, handle,
} from '../geometryParts'
import { digits, jack, lamps, lcd, mint, screw, sideBadge, teal, terminals } from './controlParts'
import type { AssetDefinition } from './types'

function powerMeter(p: Parts) {
  p.box(steel, 0, 1.223, -.672, 2.121, 2.12, 1.302, .08)
  for (const s of sides) {
    p.box(ink, s * 1.134, 1.219, -.52, .165, .487, .272, .042)
    p.cyl(alloy, s * 1.145, 1.219, -.603, .056, 1.027, 'z')
    p.box(amber, s * 1.142, 1.219, -.344, .191, .456, .139, .04)
    if (s > 0) for (let i = 0; i < 9; i++) p.box(ink, (i - 4) * .193, 2.282, -.766, .091, .019, .794)
    p.at(0, 1.224 + s * .722, -1.329, [0, pi, 0], () => terminals(p, 0, 0, 0, 8, .232))
  }
  p.box(ink, 0, 1.223, .019, 2.449, 2.449, .259, .081)
  p.box(graphite, 0, 1.223, .141, 2.363, 2.363, .125, .061)
  p.box(ink, 0, 1.376, .204, 2.164, 1.753, .039, .019)
  p.box(lcd, 0, 1.381, .229, 1.979, 1.553, .016)
  for (const [j, value] of ['2291', '2306', '2298'].entries()) {
    const y = 1.907 - j * .513
    const color = [amber, mint, 0xff6042][j]
    lettering(p, 'ABC'[j], -.765, y, .244, .183, color)
    digits(p, value, -.019, y, .243, .354)
    p.cyl(ice, .239, y - .151, .245, .023, .009, 'z')
    lettering(p, 'V', .768, y, .245, .181, color)
    if (j < 2) p.box(steel, 0, y - .254, .239, 1.819, .021, .009)
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * .493
    p.box(i === 3 ? teal : steel, x, .319, .226, .366, .226, .099, .042)
    if (i === 1 || i === 2) p.at(x, .319, .28, [0, 0, i === 1 ? 0 : pi], () => p.cyl(white, 0, 0, 0, .072, .013, 'z', 3))
    else lettering(p, i ? 'E' : 'M', x, .319, .283, .122, white)
  }
}

function relay(p: Parts) {
  p.box(steel, 0, 1.396, -.934, 2.447, 2.369, 1.933, .068)
  sideBadge(p, 1.221, 1.278, -.928, .941, .798)
  for (const s of sides) {
    for (let i = 0; i < 12; i++) p.box(ink, (i - 5.5) * .168, 2.581, -.924 + s * .526, .081, .012, .427)
    p.at(1.22, 1.396 + s * .852, -.958, [0, pi / 2, 0], () => louver(p, 0, 0, 0, 1.561, .293, 5))
    p.box(graphite, s * 1.457, 1.396, .008, .298, 2.742, .093, .041)
    for (const t of sides) screw(p, s * 1.482, 1.396 + t * 1.037, .057, .075)
    p.at(s * 1.445, 1.398, .082, [0, 0, 0], () => handle(p, 0, 0, 0), 3.561)
  }
  p.at(0, 0, -1.912, [0, pi, 0], () => {
    for (let i = 0; i < 5; i++) terminals(p, 0, .471 + i * .448, 0, 10, .218, i < 2 ? graphite : teal)
  })
  p.box(enamel, 0, 1.396, .098, 2.724, 2.784, .241, .069)
  p.box(blue, 0, 2.568, .224, 2.592, .261, .026)
  lettering(p, 'PROTECTION', -.442, 2.561, .243, .118, white)
  p.box(graphite, -.31, 1.811, .233, 1.804, 1.108, .094, .033)
  p.box(lcd, -.31, 1.811, .281, 1.603, .907, .021)
  for (let j = 0; j < 4; j++) {
    const y = 2.093 - j * .191
    p.box(aqua, -.753, y, .295, .454, .069, .013)
    digits(p, ['1024', '5000', '0124', '2200'][j], .077, y, .303, .122)
  }
  for (let j = 0; j < 6; j++) {
    const y = 2.278 - .188 * j
    p.cyl(graphite, .808, y, .241, .071, .063, 'z')
    p.cyl(j === 0 ? mint : j === 4 ? amber : ink, .808, y, .278, .049, .024, 'z')
    p.box(steel, 1.078, y, .226, .28, .042, .028)
  }
  for (const s of sides) {
    p.cyl(graphite, .693, .683 + s * .29, .268, .119, .092, 'z')
    p.cyl(graphite, .693 + s * .293, .683, .268, .119, .092, 'z')
    p.box(s < 0 ? red : teal, -.834, .698 + s * .234, .272, .522, .286, .138, .041)
    lettering(p, s < 0 ? 'OFF' : 'ON', -.834, .698 + s * .234, .349, .083, white)
  }
  p.cyl(blue, .693, .683, .273, .143, .121, 'z')
  jack(p, -.139, .693, .225, 1.487)
}

// Threaded conduit entry and compression nut on either side of the field housing.
function entry(p: Parts, x: number, y: number, z: number, wire: boolean) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.cyl(graphite, 0, 0, 0, .184, .201, 'x')
    p.cyl(alloy, .132, 0, 0, .194, .16, 'x', 6)
    p.cyl(steel, .226, 0, 0, .14, .097, 'x')
    p.cyl(alloy, .342, 0, 0, .163, .152, 'x', 8)
    p.cyl(ink, .421, 0, 0, .104, .042, 'x')
    if (wire) p.hose(ink, .078, [.419, 0, 0], [.581, 0, 0], [.773, -.134, 0], [.834, -.412, -.042], [.846, -1.094, -.157])
  })
}

function pressure(p: Parts) {
  p.cyl(blue, 0, 2.154, 0, .766, 1.164, 'z', 40)
  for (const s of sides) {
    p.cyl(graphite, 0, 2.154, s * .443, .801, .056, 'z', 40)
    p.cyl(teal, 0, 2.154, s * .583, .828, .241, 'z', 40)
    for (let j = 0; j < 20; j++) p.at(0, 2.154, s * .581, [0, 0, j * pi / 10], () =>
      p.box(teal, 0, .821, 0, .114, .078, .217, .014))
  }
  entry(p, .781, 2.154, 0, true)
  p.cyl(blue, -.789, 2.154, 0, .222, .273, 'x')
  p.cyl(steel, -.967, 2.154, 0, .172, .108, 'x', 6)
  p.cyl(alloy, 0, 2.154, .699, .703, .075, 'z', 40)
  p.cyl(ink, 0, 2.154, .739, .639, .031, 'z', 40)
  p.box(0x99c9b0, 0, 2.231, .759, .992, .421, .023, .011)
  digits(p, '0215', 0, 2.238, .775, .298, ink)
  p.cyl(ink, -.215, 2.113, .775, .019, .011, 'z')
  lettering(p, 'MPA', 0, 1.876, .761, .116, enamel)
  for (const s of sides) p.cyl(s > 0 ? aqua : steel, s * .176, 1.717, .772, .054, .037, 'z')
  p.cyl(steel, 0, 1.37, 0, .342, .502, 'y', 28)
  p.cyl(alloy, 0, 1.051, 0, .456, .188, 'y', 32)
  p.cyl(steel, 0, .753, 0, .427, .441, 'y', 32)
  for (const y of [.557, .928]) p.rim(alloy, 0, y, 0, .427, .033)
  p.cyl(alloy, 0, .443, 0, .297, .221, 'y', 6)
  p.cyl(steel, 0, .183, 0, .171, .363)
  for (let j = 0; j < 7; j++) p.cyl(alloy, 0, .037 + j * .043, 0, .189, .021)
  nameplate(p, 'PT-10', 0, .735, .439, .081)
}

function radar(p: Parts) {
  p.cyl(steel, 0, 2.838, 0, .617, .946, 'y', 40)
  p.cyl(amber, 0, 2.934, 0, .648, .721, 'y', 40)
  p.cyl(graphite, 0, 3.308, 0, .687, .061, 'y', 40)
  p.cyl(amber, 0, 3.427, 0, .721, .214, 'y', 40)
  for (let j = 0; j < 20; j++) p.at(0, 3.421, 0, [0, j * pi / 10, 0], () =>
    p.box(amber, 0, 0, .722, .103, .179, .067))
  p.cyl(ink, 0, 3.549, 0, .524, .048, 'y', 32)
  p.at(0, 3.576, 0, [-pi / 2, 0, 0], () => {
    p.box(lcd, 0, 0, 0, .754, .439, .021)
    digits(p, '0481', 0, 0, .019, .209)
  })
  entry(p, .662, 2.911, 0, true)
  nameplate(p, 'LT-01', 0, 2.933, .656, .115)
  p.cyl(alloy, 0, 2.208, 0, .34, .396, 'y', 6)
  p.cyl(steel, 0, 1.887, 0, .394, .316, 'y', 32)
  p.cyl(alloy, 0, 1.692, 0, 1.118, .163, 'y', 48)
  p.cyl(graphite, 0, 1.592, 0, .855, .047, 'y', 48)
  for (let i = 0; i < 8; i++) p.at(0, 1.694, 0, [0, i * pi / 4, 0], () => {
    p.cyl(steel, 0, .116, .946, .108, .079, 'y', 6)
    p.cyl(graphite, 0, -.127, .946, .071, .127)
  })
  p.cyl(steel, 0, 1.382, 0, .281, .42, 'y', 28)
  p.add(new LatheGeometry([new Vector2(.242, 1.193), new Vector2(.782, .031),
    new Vector2(.829, .031), new Vector2(.273, 1.193)], 44), alloy)
  p.rim(steel, 0, .039, 0, .807, .044, 'y', 44)
}

function gas(p: Parts) {
  p.box(steel, 0, 2.092, -.742, 2.354, .471, .139, .063)
  for (const s of sides) {
    for (const t of sides) p.cyl(ink, s * 1.034, 2.092 + t * .106, -.669, .069, .017, 'z')
    p.box(amber, s * .685, 2.092, -.536, .271, .406, .363, .04)
  }
  p.cyl(amber, 0, 2.092, -.069, .901, 1.161, 'z', 32)
  entry(p, .917, 2.093, 0, false)
  p.cyl(amber, -1.007, 2.092, 0, .232, .338, 'x', 8)
  p.cyl(steel, -1.202, 2.092, 0, .174, .118, 'x', 6)
  p.cyl(graphite, 0, 2.092, .516, .941, .07, 'z', 32)
  p.cyl(amber, 0, 2.092, .652, .973, .251, 'z', 32)
  for (let j = 0; j < 8; j++) p.at(0, 2.092, .779, [0, 0, j * pi / 4], () => {
    screw(p, 0, .835, 0, .066)
    p.box(amber, 0, .948, -.116, .152, .139, .193, .015)
  })
  p.cyl(graphite, 0, 2.092, .803, .686, .092, 'z', 40)
  p.cyl(ink, 0, 2.092, .856, .609, .024, 'z', 40)
  digits(p, '000', 0, 2.146, .879, .328, mint)
  lettering(p, 'LEL', 0, 2.502, .872, .133, white)
  lamps(p, -.169, 1.829, .877, 3, .169)
  p.cyl(steel, 0, 1.136, 0, .31, .412, 'y', 6)
  p.cyl(graphite, 0, .857, 0, .397, .213, 'y', 24)
  p.cyl(alloy, 0, .491, 0, .321, .621, 'y', 24)
  for (let j = 0; j < 10; j++) p.cyl(steel, 0, .256 + .049 * j, 0, .331, .021, 'y', 24)
  for (let j = 0; j < 8; j++) p.at(0, .462, 0, [0, j * pi / 4, 0], () => p.box(graphite, 0, 0, .412, .072, .696, .086))
  p.rim(graphite, 0, .124, 0, .411, .066)
  p.cyl(amber, 0, 2.967, 0, .332, .226)
  p.cyl(graphite, 0, 3.107, 0, .373, .124)
  p.cyl(red, 0, 3.341, 0, .296, .384, 'y', 28)
  for (let i = 0; i < 5; i++) p.rim(0xff6042, 0, 3.197 + i * .067, 0, .298, .014, 'y', 24)
  p.cyl(steel, 0, 3.559, 0, .309, .056)
}

function camera(p: Parts) {
  p.cyl(steel, 0, .091, 0, 1.074, .182, 'y', 40)
  for (let i = 0; i < 8; i++) p.at(0, .206, 0, [0, i * pi / 4, 0], () => p.cyl(alloy, 0, 0, .927, .074, .081, 'y', 6))
  p.cyl(white, 0, .372, 0, .784, .399, 'y', 40)
  p.cyl(graphite, 0, .609, 0, .759, .102, 'y', 40)
  p.cyl(enamel, 0, .751, 0, .816, .226, 'y', 40)
  p.box(white, 0, 1.296, 0, 1.057, 1.121, 1.082, .135)
  p.cyl(white, 0, 1.851, 0, .516, 1.041, 'z', 32)
  p.cyl(graphite, 0, 1.851, 0, .367, 1.561, 'x', 32)
  nameplate(p, 'IR-02', 0, 1.349, .549, .086)
  for (const s of sides) {
    const r = s > 0 ? .477 : .381
    p.at(s * 1.288, 1.851, 0, [.074, 0, 0], () => {
      p.box(enamel, 0, 0, -.133, 1.261, 1.233, 2.105, .165)
      p.box(graphite, 0, 0, .952, 1.214, 1.173, .23, .109)
      p.box(white, 0, .652, .099, 1.422, .123, 2.707, .053)
      for (const t of sides) {
        p.box(white, .665 * t, .488, .099, .091, .322, 2.687, .027)
        for (const a of sides) screw(p, t * .493, a * .468, 1.076, .034)
      }
      p.cyl(ink, 0, 0, 1.124, r, .234, 'z', 40)
      p.rim(steel, 0, 0, 1.237, r * .926, .034, 'z', 40)
      p.cyl(s > 0 ? 0x694233 : blue, 0, 0, 1.248, r * .759, .034, 'z', 36)
      p.rim(s > 0 ? amber : aqua, 0, 0, 1.266, r * .621, .018, 'z', 32)
      p.cyl(ink, 0, 0, 1.268, r * .502, .033, 'z', 32)
      p.cyl(s > 0 ? amber : ice, -.073, .094, 1.289, .042, .013, 'z', 12)
      if (s === -1) for (let i = 0; i < 16; i++) p.cyl(0x931f21, Math.cos(i * pi / 8) * .481, Math.sin(i * pi / 8) * .481, 1.081, .044, .039, 'z')
      if (s === 1) sideBadge(p, .631, .046, -.371, .783, .38)
      p.cyl(steel, 0, 0, -1.202, .145, .153, 'z', 8)
    })
    p.hose(ink, .073, [s * 1.288, 1.94, -1.231], [s * 1.278, 1.866, -1.538], [s * .971, 1.251, -1.564], [s * .377, 1.109, -.512])
  }
}

function smoke(p: Parts) {
  p.cyl(enamel, 0, .144, 0, 1.537, .288, 'y', 64)
  p.cyl(steel, 0, .318, 0, 1.432, .094, 'y', 56)
  p.cyl(white, 0, .432, 0, 1.481, .174, 'y', 64)
  p.cyl(graphite, 0, .73, 0, 1.211, .473, 'y', 56)
  for (let j = 0; j < 7; j++) p.cyl(ink, 0, .56 + j * .054, 0, 1.231, .028, 'y', 48)
  for (let j = 0; j < 36; j++) p.at(0, .732, 0, [0, j * pi / 18, 0], () => {
    p.at(0, 0, 1.294, [-.328, .192, 0], () => p.box(white, 0, 0, 0, j % 6 ? .079 : .169, .561, .203))
  })
  p.add(new CylinderGeometry(1.019, 1.339, .237, 56), white, 0, 1.043, 0)
  p.rim(enamel, 0, 1.131, 0, .969, .053, 'y', 48)
  p.cyl(white, 0, 1.173, 0, .89, .081, 'y', 48)
  p.cyl(steel, 0, 1.217, 0, .471, .047, 'y', 40)
  p.cyl(enamel, 0, 1.243, 0, .424, .056, 'y', 40)
  p.at(0, 1.275, 0, [-pi / 2, 0, 0], () => lettering(p, 'TEST', 0, 0, 0, .129, steel))
  for (const s of sides) p.at(0, 0, s * 1.389, [0, s < 0 ? pi : 0, 0], () => {
    p.box(enamel, 0, .708, -.024, .24, .467, .144, .038)
    p.cyl(graphite, 0, .708, .056, .098, .042, 'z')
    p.cyl(0xff6042, 0, .708, .082, .074, .033, 'z')
  })
}

export const monitorAssets: AssetDefinition[] = [
  { id: 'power-meter', name: '多功能电力仪表', category: '监测仪表', build: powerMeter, parts: {
    三相电压显示屏: [.139, 1.38, .246], 相别指示: [-.765, 1.912, .243], 功能键: [.738, .319, .282],
    面板固定夹: [1.233, 1.219, -.351], 散热槽: [-.196, 2.287, -.767],
  } },
  { id: 'protection-relay', name: '微机保护装置', category: '监测仪表', build: relay, parts: {
    液晶显示屏: [-.214, 1.793, .304], 保护动作指示灯: [.808, 1.526, .289], 分合闸按键: [-.834, .464, .348],
    调试网口: [-.139, .693, .349], 导航键: [.693, .683, .337], 抽拉把手: [1.445, 1.398, .352],
  } },
  { id: 'pressure-transmitter', name: '压力变送器', category: '监测仪表', build: pressure, parts: {
    液晶表头: [.071, 2.23, .777], 电缆密封套: [1.117, 2.223, .139], 传感器座: [.065, 1.052, .451],
    压力接口: [.065, .183, .168],
  } },
  { id: 'radar-level', name: '雷达液位计', category: '监测仪表', build: radar, parts: {
    显示窗: [0, 3.588, 0], 电子仓: [.037, 2.948, .664], 接线密封套: [1.024, 2.969, .133],
    安装法兰: [-.348, 1.761, .974], 喇叭天线: [.169, .423, .613],
  } },
  { id: 'gas-detector', name: '可燃气体探测器', category: '监测仪表', build: gas, parts: {
    报警灯: [.057, 3.353, .299], 气体浓度显示窗: [0, 2.146, .881], 进线口: [1.349, 2.093, .055],
    烧结过滤网: [.128, .485, .298], 防护罩: [.288, .154, .359],
  } },
  { id: 'thermal-camera', name: '双光热成像云台', category: '监测仪表', build: camera, parts: {
    可见光镜头: [-1.288, 1.756, 1.28], 热成像镜头: [1.288, 1.756, 1.28], 遮阳罩: [1.218, 2.523, .456],
    俯仰支架: [0, 1.349, .563], 水平旋转座: [.027, .609, .754],
  } },
  { id: 'smoke-detector', name: '点型感烟探测器', category: '监测仪表', build: smoke, parts: {
    自检按钮: [.01, 1.271, .014], 报警指示灯: [0, .708, 1.487], 进烟格栅: [1.096, .706, .852],
    安装底座: [-.461, .146, 1.463],
  } },
]
