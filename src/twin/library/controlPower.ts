import { LatheGeometry, Vector2 } from 'three'
import {
  type Parts, pi, sides, ink, graphite, alloy, steel, enamel, white, blue, amber, red, ice,
  lettering, nameplate, warning, fan, louver, dial,
} from '../geometryParts'
import { badge, digits, lamps, lcd, mint, rail, screw, sideBadge, teal, terminals } from './controlParts'
import type { AssetDefinition } from './types'

const copper = 0xca814f
const phases = [amber, 0x279d62, red]

function breaker(p: Parts) {
  p.box(ink, 0, 1.598, -.296, 2.268, 3.192, .754, .057)
  p.box(graphite, 0, 1.598, .212, 2.311, 2.423, .664, .071)
  for (const s of sides) {
    const y = 1.598 + s * 1.267
    for (let i = 0; i < 3; i++) {
      const x = .744 * (i - 1)
      p.box(copper, x, y + .036 * s, .097, .471, .568, .13, .013)
      p.cyl(steel, x, y + .037 * s, .199, .186, .099, 'z')
      p.cyl(alloy, x, y + .037 * s, .276, .134, .122, 'z', 6)
      p.cyl(ink, x, y + .037 * s, .336, .073, .012, 'z', 6)
      p.box(phases[i], x, y - s * .167, .549, .391, .067, .027)
    }
    for (const x of [-1.086, -.373, .373, 1.086]) p.box(ink, x, y, .166, .099, .656, .968, .021)
    for (const t of sides) screw(p, s * .949, 1.599 + t * .809, .541, .058)
    p.box(steel, s * .756, 1.801, .551, .444, .864, .038, .018)
    badge(p, s * .756, 1.801, .576, .38, .766)
  }
  p.box(enamel, 0, 1.706, .601, .949, 1.692, .216, .061)
  p.box(ink, 0, 1.707, .698, .599, 1.128, .094, .041)
  p.cyl(steel, 0, 1.659, .721, .242, .544, 'x', 28)
  p.at(0, 1.659, .805, [-.57, 0, 0], () => {
    p.box(ink, 0, 0, .293, .471, .227, .641, .035)
    p.box(red, 0, 0, .636, .751, .311, .232, .042)
    for (let j = -1; j <= 1; j++) p.box(0x9d2a15, 0, j * .071, .754, .669, .026, .019)
  })
  lettering(p, 'ON', 0, 2.397, .715, .121, red)
  lettering(p, 'OFF', 0, 1.012, .715, .106, teal)
  p.cyl(amber, .787, 1.142, .584, .118, .118, 'z')
  nameplate(p, 'MCCB-400', 0, .683, .558, .088)
  for (let i = 0; i < 6; i++) p.box(ink, 1.158, 2.357 - .112 * i, .18, .019, .064, .491)
}

function contactor(p: Parts) {
  rail(p, 2.508, 1.318, -.849)
  p.box(ink, 0, 1.318, -.377, 1.991, 2.633, .649, .059)
  p.box(steel, 0, 1.318, .061, 1.907, 2.466, .451, .048)
  for (const s of sides) {
    const y = 1.318 + s * .99
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * .647
      p.box(enamel, x, y, .309, .616, .617, .643, .051)
      p.cyl(ink, x, y, .635, .192, .024, 'z', 20)
      screw(p, x, y, .653, .128)
      p.box(ink, x, y + s * .309, .25, .373, .019, .313)
      p.box(copper, x, y + s * .317, .356, .341, .014, .051)
      lettering(p, s > 0 ? 'ABC'[j] : 'UVW'[j], x, y - s * .234, .637, .072, graphite)
    }
    p.box(white, s * .893, 1.318, .169, .401, 1.358, 1.171, .033)
    for (const t of sides) {
      p.box(steel, s * .893, 1.318 + t * .418, .786, .276, .367, .098)
      screw(p, s * .893, 1.318 + t * .439, .84, .089)
    }
    lettering(p, s === -1 ? 'A1' : 'A2', s * .892, 1.317, .761, .089, ink)
  }
  p.box(enamel, 0, 1.318, .503, 1.37, 1.463, .766, .068)
  p.box(blue, 0, 1.318, .877, 1.218, 1.256, .116, .046)
  lettering(p, 'AC-4', 0, 1.784, .942, .131, white)
  p.box(ink, 0, 1.301, .948, .823, .526, .068, .024)
  p.box(teal, 0, 1.301, 1.016, .683, .411, .163, .046)
  for (let i = -2; i <= 2; i++) p.box(graphite, .107 * i, 1.301, 1.096, .037, .303, .031)
  p.box(amber, 0, .882, .943, .392, .102, .017)
}

function ups(p: Parts) {
  p.box(graphite, 0, 1.762, 0, 1.988, 3.265, 2.241, .084)
  for (const s of sides) {
    for (const t of sides) {
      p.cyl(ink, s * .791, .121, t * .791, .121, .224, 'x')
      p.cyl(steel, s * .791, .121, t * .791, .053, .244, 'x')
    }
    p.at(s * .993, 1.775, 0, [0, s * pi / 2, 0], () => {
      p.box(steel, 0, 0, 0, 2.078, 3.074, .036, .018)
      for (const t of sides) louver(p, 0, t * 1.078, .021, 1.727, .456, 7)
      badge(p, .309, 0, .026, .868, .653)
    })
    p.at(0, 1.858 + s * .761, -1.128, [-pi / 2, 0, 0], () => fan(p, 0, 0, 0, .707))
  }
  p.box(ink, 0, 1.77, 1.15, 1.868, 3.166, .222, .065)
  p.box(enamel, 0, 2.663, 1.261, 1.837, 1.34, .154, .061)
  p.box(graphite, 0, 2.699, 1.353, 1.512, .867, .116, .048)
  p.box(lcd, -.161, 2.71, 1.419, .986, .601, .016)
  digits(p, '220', -.16, 2.822, 1.434, .236)
  for (let i = 0; i < 8; i++) p.box(i < 6 ? mint : steel, -.539 + i * .108, 2.547, 1.434, .088, .115, .01)
  p.cyl(teal, .542, 2.812, 1.434, .143, .052, 'z')
  p.rim(ice, .542, 2.812, 1.462, .083, .013, 'z', 18)
  lamps(p, .425, 2.536, 1.432, 3, .117)
  lettering(p, 'UPS', 0, 2.118, 1.345, .143, ink)
  for (let j = 0; j < 2; j++) {
    const y = .683 + j * .856
    p.box(graphite, 0, y, 1.257, 1.786, .819, .099, .027)
    louver(p, 0, y, 1.313, 1.487, .589, 10)
    for (const s of sides) {
      p.box(ink, s * .654, y, 1.382, .084, .511, .097, .016)
      for (const t of sides) screw(p, s * .81, y + t * .264, 1.308)
    }
  }
  p.at(0, .436, -1.124, [0, pi, 0], () => terminals(p, 0, 0, 0, 7, .209, graphite))
}

function busduct(p: Parts) {
  // Overlapping joint covers clamp the laminated bars between folded aluminium channels.
  p.box(graphite, 0, 1.101, 0, 3.593, 1.368, .977, .036)
  for (let j = 0; j < 4; j++) {
    const y = .602 + j * .332
    p.box(copper, 0, y, 0, 4.968, .129, .687, .016)
    for (const s of sides) {
      p.box([...phases, blue][j], 1.884 * s, y, 0, .182, .154, .746)
      for (const t of sides) {
        p.cyl(ink, s * 2.259, y + .064, t * .183, .082, .011)
        p.rim(steel, s * 2.259, y + .066, t * .183, .082, .012, 'y', 12)
      }
    }
  }
  for (const s of sides) {
    p.box(alloy, 0, 1.101 + s * .723, 0, 3.713, .142, 1.252, .026)
    p.box(steel, 0, 1.101, .521 * s, 3.598, 1.357, .091)
    for (let i = 0; i < 6; i++) p.box(alloy, 0, .56 + i * .217, .594 * s, 3.607, .094, .093)
    for (const t of sides) {
      p.box(steel, 0, 1.101 + s * .663, .629 * t, 3.714, .267, .059)
      p.box(alloy, 0, 1.101 + s * .792, .441 * t, 3.714, .066, .124)
    }
    p.box(blue, 0, 1.101, .684 * s, .994, 1.621, .101, .035)
    p.box(blue, 0, 1.101 + s * .842, 0, 1.011, .106, 1.427, .022)
    for (const t of sides) {
      p.cyl(steel, 0, 1.101 + t * .53, .753 * s, .151, .076, 'z', 24)
      p.cyl(enamel, 0, 1.101 + t * .53, .829 * s, .107, .118, 'z', 6)
    }
    p.box(steel, 1.337 * s, .178, 0, .311, .109, 1.765)
    p.box(graphite, 1.337 * s, .298, 0, .296, .13, 1.251)
    for (const t of sides) p.cyl(alloy, s * 1.337, .263, t * .754, .076, .086, 'y', 6)
  }
  warning(p, 0, 1.117, .742, 1.831)
}

function poleTransformer(p: Parts) {
  p.cyl(enamel, 0, 1.479, 0, 1.049, 2.576, 'y', 52)
  for (const y of [.197, 2.672]) p.rim(steel, 0, y, 0, 1.056, .059, 'y', 48)
  p.cyl(steel, 0, 2.817, 0, 1.126, .117, 'y', 48)
  p.cyl(enamel, 0, 2.891, 0, 1.102, .073, 'y', 48)
  for (const s of sides) {
    p.box(graphite, s * .516, .113, 0, .157, .198, 1.481)
    p.box(steel, 0, 1.493 + s * .824, -1.111, .817, .266, .286)
    p.box(alloy, 0, 1.493 + s * .824, -1.281, 1.292, .298, .111)
    p.rim(steel, s * .864, 2.984, -.141, .149, .042, 'z', 20)
    for (let j = 0; j < 9; j++) p.at(0, 1.44, 0, [0, s * (.871 + j * .191), 0], () =>
      p.box(alloy, 0, 0, 1.168, .086, 1.931, .393, .039))
    p.at(s * .532, 2.912, -.198, [0, 0, 0], () => {
      p.cyl(steel, 0, .068, 0, .249, .12, 'y', 24)
      p.cyl(0x81402a, 0, .478, 0, .114, .842)
      for (let j = 0; j < 5; j++) {
        p.add(new LatheGeometry([new Vector2(.109, 0), new Vector2(.218, -.029), new Vector2(.229, .016),
          new Vector2(.113, .086)], 22), 0x874635, 0, .177 + j * .144, 0)
      }
      p.cyl(steel, 0, .943, 0, .149, .159, 'y', 8)
      p.cyl(copper, 0, 1.08, 0, .091, .189)
      p.cyl(alloy, 0, 1.106, 0, .061, .28, 'z', 6)
    })
  }
  for (let i = -1; i <= 1; i++) p.at(0, 2.141, 0, [0, i * .478, 0], () => {
    p.cyl(steel, 0, 0, 1.064, .204, .111, 'z')
    for (let j = 0; j < 3; j++) p.cyl(white, 0, 0, 1.149 + j * .082, j === 1 ? .112 : .173, .088, 'z')
    p.cyl(copper, 0, 0, 1.416, .097, .212, 'z')
    p.cyl(alloy, 0, 0, 1.511, .066, .323, 'y', 6)
  })
  p.box(steel, 0, 1.414, 1.047, .742, .653, .121, .022)
  warning(p, 0, 1.499, 1.113, 1.749)
  nameplate(p, '10-04', 0, 1.231, 1.118, .081)
  dial(p, .44, .754, .989, .193)
  p.cyl(steel, 0, .423, 1.136, .091, .322, 'z')
  p.cyl(red, 0, .552, 1.219, .116, .054)
}

function reel(p: Parts) {
  const wood = 0xc68748
  p.cyl(wood, 0, 1.659, 0, .641, 1.837, 'x', 36)
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * .149
    p.rim(ink, x, 1.659, 0, 1.184, .079, 'x', 48)
    // The inner layers are exposed at both drum cheeks.
    if (!i || i === 11) for (let j = 0; j < 3; j++) p.rim(ink, x, 1.659, 0, .724 + .151 * j, .079, 'x', 40)
  }
  for (const s of sides) {
    p.cyl(wood, s * .993, 1.659, 0, 1.621, .181, 'x', 56)
    p.rim(steel, s * .993, 1.659, 0, 1.606, .079, 'x', 56)
    for (let j = -5; j <= 5; j++) {
      const h = Math.sqrt(1.57 ** 2 - (.277 * Math.abs(j) + .118) ** 2)
      p.box(j % 2 ? 0xe5ad68 : 0xd59851, s * 1.096, 1.659, j * .277, .039, 2 * h, .268)
    }
    p.cyl(graphite, s * 1.126, 1.659, 0, .487, .086, 'x', 32)
    p.cyl(alloy, s * 1.193, 1.659, 0, .301, .116, 'x', 32)
    p.cyl(ink, s * 1.259, 1.659, 0, .193, .021, 'x', 24)
    for (let j = 0; j < 8; j++) p.at(s * 1.134, 1.659, 0, [j * pi / 4, 0, 0], () => {
      p.cyl(steel, 0, .719, 0, .102, .074, 'x')
      p.cyl(alloy, s * .069, .719, 0, .073, .087, 'x', 6)
      p.cyl(steel, 0, 1.412, 0, .046, .051, 'x', 8)
    })
  }
  sideBadge(p, 1.119, 2.694, .18, .772, .431)
  p.hose(ink, .079, [.821, 1.875, 1.164], [.793, 1.421, 1.245], [.64, .536, 1.376], [.661, .139, 1.623], [1.205, .086, 1.845], [1.806, .086, 1.849])
  p.cyl(amber, 1.687, .086, 1.849, .086, .105, 'x')
  p.cyl(copper, 1.867, .086, 1.849, .053, .143, 'x')
}

function motor(p: Parts) {
  const paint = 0x226ea5
  p.cyl(blue, -.169, 1.249, 0, .921, 2.299, 'x', 48)
  for (let i = 0; i < 36; i++) p.at(-.169, 1.249, 0, [i * pi / 18, 0, 0], () =>
    p.box(paint, 0, .984, 0, 2.182, .198, .062, .019))
  for (const s of sides) {
    p.cyl(paint, -.169 + s * 1.126, 1.249, 0, 1.047, .148, 'x', 44)
    p.box(blue, -.169 + s * .839, .087, 0, .346, .174, 2.153, .037)
    for (const t of sides) {
      p.box(paint, -.169 + s * .839, .353, t * .613, .292, .424, .478, .047)
      p.cyl(ink, -.169 + s * .839, .177, t * .955, .072, .021)
    }
  }
  p.cyl(graphite, -1.513, 1.249, 0, 1.034, .596, 'x', 44)
  p.cyl(steel, -1.822, 1.249, 0, .937, .066, 'x', 40)
  p.at(-1.857, 1.249, 0, [0, 0, pi / 2], () => fan(p, 0, 0, 0, .876))
  for (let i = 0; i < 28; i++) p.at(-1.539, 1.249, 0, [i * pi / 14, 0, 0], () =>
    p.box(ink, 0, 1.031, 0, .359, .027, .108))
  p.cyl(paint, 1.064, 1.249, 0, .892, .217, 'x', 40)
  for (let j = 0; j < 8; j++) p.at(1.171, 1.249, 0, [j * pi / 4, 0, 0], () => {
    p.box(blue, 0, .61, 0, .146, .497, .102, .027)
    p.cyl(alloy, .024, .814, 0, .071, .176, 'x', 6)
  })
  p.cyl(blue, 1.241, 1.249, 0, .492, .233, 'x', 32)
  p.cyl(steel, 1.414, 1.249, 0, .341, .162, 'x', 32)
  p.cyl(alloy, 1.927, 1.249, 0, .219, .968, 'x', 32)
  p.cyl(graphite, 2.414, 1.249, 0, .059, .016, 'x')
  p.box(steel, 1.979, 1.468, 0, .678, .089, .113, .019)
  p.box(blue, -.479, 2.259, 0, 1.024, .532, 1.029, .069)
  p.box(graphite, -.479, 2.523, 0, 1.052, .048, 1.06)
  p.box(paint, -.479, 2.601, 0, 1.091, .128, 1.094, .037)
  for (const s of sides) {
    for (const t of sides) p.cyl(alloy, -.479 + s * .421, 2.677, t * .423, .054, .052, 'y', 6)
    p.cyl(steel, -.479 + s * .247, 2.371, .579, .129, .214, 'z', 6)
    p.cyl(ink, -.479 + s * .247, 2.371, .688, .081, .022, 'z')
  }
  p.rim(steel, .494, 2.427, 0, .159, .051, 'z')
  p.cyl(steel, .494, 2.247, 0, .112, .183, 'y', 6)
  p.box(steel, -.184, 1.276, 1.089, .962, .535, .065, .017)
  badge(p, -.184, 1.276, 1.124, .873, .454)
}

export const distributionAssets: AssetDefinition[] = [
  { id: 'mccb', name: '塑壳断路器', category: '配电设备', build: breaker, parts: {
    进线端子: [-.744, 2.902, .342], 相间隔板: [.373, 2.981, .651], 分合闸手柄: [0, 2.073, 1.436],
    脱扣试验按钮: [.787, 1.142, .643], 出线端子: [0, .294, .342],
  } },
  { id: 'contactor', name: '交流接触器', category: '配电设备', build: contactor, parts: {
    主回路进线端: [.647, 2.308, .732], 线圈端子: [-.893, 1.757, .895], 衔铁操作块: [.019, 1.301, 1.108],
    吸合指示窗: [0, .882, .954], 主回路出线端: [.647, .328, .732],
  } },
  { id: 'ups', name: '不间断电源', category: '配电设备', build: ups, parts: {
    输出电压显示屏: [-.16, 2.822, 1.434], 开机键: [.542, 2.812, 1.462], 电池抽屉: [.656, 1.539, 1.434],
    进风格栅: [-.253, .68, 1.349], 侧面散热口: [1.026, 2.827, -.073],
  } },
  { id: 'busduct', name: '密集型母线槽', category: '配电设备', build: busduct, parts: {
    铜排接头: [2.238, 1.663, .073], 相色标识: [1.886, 1.273, .369], 接头压板: [0, 1.107, .752],
    紧固螺栓: [0, 1.631, .887], 铝合金外壳: [-1.061, 1.43, .649], 支撑底座: [1.337, .227, .799],
  } },
  { id: 'pole-transformer', name: '柱上变压器', category: '配电设备', build: poleTransformer, parts: {
    高压套管: [.532, 3.548, .034], 低压接线柱: [0, 2.141, 1.579], 油箱顶盖: [-.131, 2.929, .832],
    散热片: [1.337, 1.547, .211], 油温表: [.44, .754, 1.067], 放油阀: [0, .552, 1.313],
  } },
  { id: 'cable-reel', name: '电缆盘', category: '配电设备', build: reel, parts: {
    电缆绕组: [-.215, 1.849, 1.241], 木质侧盘: [1.112, 2.258, .866], 轴孔: [1.268, 1.66, 0],
    加固钢圈: [1.004, 1.65, 1.68], 出线端: [1.919, .112, 1.88],
  } },
  { id: 'motor', name: '三相异步电动机', category: '配电设备', build: motor, parts: {
    接线盒: [-.51, 2.651, .176], 风扇护罩: [-1.512, 1.353, 1.042], 机壳散热筋: [.48, 1.787, .935],
    轴承端盖: [1.346, 1.546, .294], 输出轴: [2.12, 1.298, .213], 安装底脚: [.671, .143, 1.075],
  } },
]
