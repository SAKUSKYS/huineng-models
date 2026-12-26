import { type Parts, pi, sides, alloy, amber, ink, white, steel, blue, red, graphite, enamel, aqua, ice,
  nameplate, louver, meter, warning } from '../geometryParts'
import { brace, rubber, orange, drive, beacon, consolePanel, teal } from './processParts'
import type { AssetDefinition } from './types'

function forklift(p: Parts) {
  p.box(graphite, -.326, .406, 0, 2.107, .363, 1.186, .128)
  p.box(amber, -.962, .703, 0, 1.059, .703, 1.244, .191)
  p.box(amber, -.382, .601, 0, .779, .559, 1.189, .069)
  p.box(ink, -.738, 1.039, 0, .713, .139, 1.021, .061)
  p.box(steel, .231, .43, .578, .477, .061, .337)
  for (const s of sides) {
    for (const [x, r] of [[-.998, .288], [.563, .387]]) {
      p.cyl(rubber, x, r, s * .562, r, .23, 'z', 32)
      p.cyl(steel, x, r, s * .685, .639 * r, .039, 'z', 24)
      p.cyl(amber, x, r, s * .711, .456 * r, .034, 'z', 24)
      for (let i = 0; i < 6; i++) p.cyl(graphite, x + .31 * r * Math.cos(i * pi / 3), r + .31 * r * Math.sin(i * pi / 3), s * .738, .021, .023, 'z', 6)
    }
    p.box(amber, .544, .828, s * .527, .907, .079, .389, .034)
    // Roof cage with a raked windscreen pillar and rear work lights.
    brace(p, graphite, [-.833, .947, .503 * s], [-.733, 2.155, .503 * s], .091)
    brace(p, graphite, [.669, .847, .503 * s], [.403, 2.155, .503 * s], .091)
    p.box(graphite, -.165, 2.173, .505 * s, 1.401, .121, .109)
    p.box(white, .559, 2.167, .507 * s, .049, .085, .081)
    p.box(red, -1.453, .902, .416 * s, .049, .098, .201)
    // Twin mast rails, lift rams, chain sheaves and fork carriage.
    p.box(ink, .96, 1.224, s * .423, .139, 2.249, .111)
    p.box(steel, 1.043, 1.375, s * .341, .094, 2.192, .072)
    p.cyl(graphite, .932, .706, s * .271, .064, 1.042)
    p.cyl(alloy, .932, 1.782, s * .271, .037, 1.189)
    p.cyl(steel, 1.037, 2.271, s * .164, .085, .064, 'z')
    for (const x of [.965, 1.117]) p.box(ink, x, 1.44, s * .164, .027, 1.699, .042)
    p.box(graphite, 1.22, .487, s * .351, .089, .733, .147)
    p.box(graphite, 1.83, .151, s * .351, 1.304, .069, .147, .017)
  }
  for (const x of [-.789, .462]) p.box(graphite, x, 2.173, 0, .099, .097, 1.089)
  for (let i = -2; i <= 2; i++) p.box(graphite, -.166, 2.187, .187 * i, 1.303, .064, .064)
  for (const y of [.339, .792, 1.187]) p.box(steel, 1.143, y, 0, .091, .087, 1.143)
  for (let i = -3; i <= 3; i++) p.box(steel, 1.145, .99, i * .177, .058, .399, .037)
  p.box(graphite, .994, 2.396, 0, .136, .119, .821)
  p.box(rubber, -.306, .973, 0, .488, .175, .638, .079)
  p.at(-.574, 1.258, 0, [0, 0, .143], () => p.box(rubber, 0, 0, 0, .162, .664, .583, .071))
  p.rod(steel, .046, [.54, .529, 0], [.31, 1.234, 0])
  p.at(.31, 1.234, 0, [0, 0, .334], () => {
    p.rim(ink, 0, 0, 0, .197, .024)
    p.box(ink, 0, 0, 0, .069, .044, .381)
  })
  for (const x of [.121, .219]) p.cyl(graphite, x, .904, .391, .027, .533)
  beacon(p, -.728, 2.208, -.426)
  nameplate(p, 'E-20', -.391, .704, .601, .079)
}

function agv(p: Parts) {
  for (const s of sides) {
    p.cyl(rubber, 0, .157, s * .643, .157, .157, 'z', 28)
    p.cyl(steel, 0, .157, s * .732, .092, .024, 'z')
    for (const t of sides) p.cyl(ink, .854 * t, .084, s * .45, .084, .108, 'z')
  }
  p.box(graphite, 0, .199, 0, 2.309, .209, 1.326, .093)
  p.box(amber, 0, .382, 0, 2.467, .251, 1.463, .105)
  p.box(enamel, 0, .529, 0, 2.443, .126, 1.438, .062)
  p.cyl(ink, 0, .613, 0, .642, .07, 'y', 56)
  p.cyl(steel, 0, .659, 0, .589, .062, 'y', 56)
  for (let i = 0; i < 8; i++) p.at(0, .701, 0, [0, pi / 4 * i, 0], () => {
    p.box(rubber, .406, 0, 0, .283, .052, .208, .023)
    p.cyl(alloy, .206, -.005, 0, .024, .024, 'y', 6)
  })
  p.cyl(graphite, 0, .69, 0, .143, .048)
  for (const s of sides) {
    p.box(ink, 1.157 * s, .288, 0, .195, .281, .698, .071)
    p.box(steel, 1.216 * s, .161, 0, .197, .048, .643)
    p.cyl(graphite, 1.23 * s, .286, 0, .131, .178)
    p.cyl(aqua, 1.23 * s, .301, 0, .139, .056)
    p.box(ink, .816 * s, .383, .72, .541, .132, .058, .026)
    p.box(ice, .815 * s, .39, .751, .419, .037, .012)
    p.cyl(amber, .986 * s, .602, .488 * s, .102, .037)
    p.cyl(red, .986 * s, .652, .488 * s, .069, .076)
  }
  meter(p, .21, .389, .743, .645)
  nameplate(p, 'AGV', -.225, .383, .744, .081)
  for (let i = 0; i < 4; i++) p.box(steel, -.888 + .068 * i, .601, .023, .028, .021, .415)
}

// Open fork pockets, deck boards and banded cartons.
function loadPallet(p: Parts, x: number, y: number, z: number, layers: number) {
  p.at(x, y, z, [0, 0, 0], () => {
    for (let i = -1; i <= 1; i++) {
      p.box(0xad743b, .384 * i, .055, 0, .098, .111, .862)
      p.box(0xc98c53, 0, .017, .353 * i, .909, .034, .097)
    }
    for (let i = -3; i <= 3; i++) p.box(0xd2a064, 0, .129, i * .128, .934, .046, .108)
    for (let i = 0; i < layers; i++) for (const s of sides) for (const t of sides) {
      p.box(i % 2 ? 0xd4a46a : 0xe3b680, .218 * s, .305 + i * .311, .21 * t, .429, .306, .417, .007)
      p.box(0xb8854b, .218 * s, .46 + i * .311, .21 * t, .046, .006, .418)
      if (t > 0) p.box(white, .218 * s + .069, .311 + i * .311, .421, .133, .073, .009)
    }
    for (const s of sides) {
      for (const t of sides) p.box(teal, .301 * s, .111 + .1555 * layers, .428 * t, .024, .083 + .311 * layers, .014)
      p.box(teal, .301 * s, .154 + .311 * layers, 0, .024, .015, .862)
    }
  })
}

function rack(p: Parts) {
  for (const x of [-1.148, 0, 1.148]) {
    for (const s of sides) {
      p.box(blue, x, 1.553, s * .481, .085, 3.106, .083)
      p.box(steel, x, .023, s * .481, .194, .046, .177)
      p.box(amber, x, .202, s * .535, .126, .376, .061)
      for (let i = 0; i < 22; i++) p.box(ink, x, .463 + i * .121, s * .525, .027, .053, .009)
    }
    for (let i = 0; i < 5; i++) brace(p, steel, [x, .179 + i * .561, i % 2 ? -.479 : .479],
      [x, .74 + i * .561, i % 2 ? .479 : -.479], .046)
    for (const y of [.18, 2.982]) p.box(blue, x, y, 0, .065, .059, .962)
  }
  for (let i = 0; i < 3; i++) for (const s of sides) {
    const x = .574 * s, y = .143 + i * 1.043
    for (const t of sides) {
      p.box(orange, x, y, t * .479, 1.071, .124, .086)
      p.box(alloy, x + t * .261, y + .043, 0, .063, .043, .91)
      for (const u of sides) p.box(orange, x + .501 * u, y, t * .479, .073, .161, .094)
    }
    nameplate(p, (s > 0 ? 'B-' : 'A-') + i, x, y, .529, .05)
    if (i !== 1 || s < 0) loadPallet(p, x, y + .067, 0, s < 0 && i === 2 ? 1 : 2)
  }
}

function roller(p: Parts) {
  for (const x of [-1.736, 0, 1.736]) {
    for (const s of sides) {
      p.box(steel, x, .469, s * .548, .113, .773, .079)
      p.cyl(graphite, x, .041, s * .548, .103, .063)
      p.cyl(alloy, x, .09, s * .548, .041, .065)
      brace(p, steel, [x, .434, s * .549], [x + (x > 0 ? -.42 : .42), .843, s * .549], .068)
      p.box(graphite, x, 1.027, s * .637, .047, .401, .046)
    }
    p.box(steel, x, .307, 0, .081, .071, 1.112)
  }
  for (const s of sides) {
    p.box(blue, 0, .881, s * .582, 4.369, .191, .091)
    p.cyl(alloy, 0, 1.212, s * .633, .033, 4.38, 'x')
  }
  for (let i = -11; i <= 11; i++) {
    p.cyl(i % 4 === 0 ? steel : alloy, .188 * i, .941, 0, .084, 1.099, 'z', 20)
    p.cyl(graphite, .188 * i, .921, 0, .044, 1.283, 'z')
  }
  p.box(orange, .989, .843, .684, .988, .227, .11, .025)
  p.box(graphite, 1.231, .605, .551, .297, .412, .318)
  drive(p, 1.673, .559, .559, .156, blue, [0, 0, -pi / 2])
  p.box(amber, -1.461, .869, .704, .211, .201, .179, .018)
  p.cyl(red, -1.461, .869, .811, .074, .099, 'z')
  loadPallet(p, -.607, 1.029, 0, 1)
}

function gantry(p: Parts) {
  for (const s of sides) {
    p.box(orange, s * 1.864, .291, 0, .339, .222, 1.934, .038)
    for (const t of sides) {
      p.cyl(graphite, s * 1.864, .142, t * .798, .142, .34, 'x', 24)
      p.cyl(alloy, s * 1.864, .142, t * .798, .072, .371, 'x')
      brace(p, amber, [s * 1.868, .364, t * .699], [s * 1.823, 2.971, t * .113], .194, .212)
      brace(p, orange, [s * 1.841, 2.242, t * .27], [s * 1.163, 2.972, t * .131], .091)
    }
    p.box(amber, s * 1.843, 1.123, 0, .169, .115, 1.087)
    p.box(orange, s * 1.819, 2.952, 0, .457, .147, .671)
    p.box(red, s * 2.07, 3.132, 0, .052, .271, .451)
  }
  p.box(amber, 0, 3.187, 0, 4.083, .377, .386)
  for (const y of [2.977, 3.397]) p.box(orange, 0, y, 0, 4.146, .059, .537)
  for (let i = -5; i <= 5; i++) p.box(orange, i * .361, 3.187, .213, .043, .365, .051)
  nameplate(p, '10T', -.915, 3.191, .246, .111)
  p.box(graphite, .374, 2.916, 0, .844, .161, .737)
  for (const x of [.113, .636]) for (const s of sides) {
    p.cyl(graphite, x, 3.066, s * .274, .092, .138, 'z')
    p.cyl(alloy, x, 3.066, s * .352, .052, .048, 'z')
    p.box(steel, x, 2.996, s * .336, .148, .212, .041)
  }
  p.cyl(steel, .313, 2.684, 0, .17, .686, 'x', 24)
  for (let i = 0; i < 14; i++) p.cyl(ink, .079 + i * .04, 2.684, 0, .184, .025, 'x', 20)
  drive(p, .898, 2.684, 0, .136, blue, [0, 0, -pi / 2])
  for (const s of sides) p.rod(ink, .015, [.327 + s * .217, 2.681, .17], [.327 + s * .087, 1.598, .075])
  p.box(amber, .327, 1.561, .081, .319, .247, .119, .048)
  p.cyl(graphite, .327, 1.563, .145, .083, .032, 'z')
  p.hose(steel, .043, [.327, 1.46, .081], [.327, 1.357, .081], [.442, 1.217, .081], [.296, 1.12, .081], [.19, 1.255, .081])
  p.box(enamel, -1.873, 1.321, .597, .384, .511, .23, .026)
  warning(p, -1.873, 1.332, .719)
  p.hose(rubber, .023, [-1.871, 1.52, .661], [-1.811, 2.923, .134], [-.68, 2.398, .066], [-.009, 2.762, .071])
}

function lift(p: Parts) {
  p.box(graphite, 0, .216, 0, 2.337, .196, 1.181, .044)
  p.box(orange, 0, .354, 0, 2.39, .147, 1.254)
  for (const s of sides) {
    for (const t of sides) {
      p.cyl(rubber, t * .911, .16, s * .573, .16, .183, 'z', 24)
      p.cyl(alloy, t * .911, .16, s * .681, .095, .043, 'z')
    }
    for (let i = 0; i < 2; i++) {
      const y = .488 + i * .684
      for (const t of sides) {
        brace(p, orange, [-.892 * t, y, s * (.452 + t * .054)], [.892 * t, y + .684, s * (.452 + t * .054)], .129, .092)
        for (const v of [0, 1]) p.cyl(steel, (v ? .892 : -.892) * t, y + .684 * v, s * .454, .072, .271, 'z')
      }
      p.cyl(graphite, 0, y + .342, .452 * s, .101, .271, 'z')
      p.cyl(alloy, 0, y + .342, .593 * s, .067, .039, 'z')
    }
    p.rod(steel, .065, [-.781, .406, .202 * s], [-.206, 1.011, .202 * s])
    p.rod(alloy, .036, [-.206, 1.011, .202 * s], [.132, 1.367, .202 * s])
  }
  for (const y of [.827, 1.512]) p.cyl(steel, 0, y, 0, .052, .881, 'z')
  p.box(graphite, 0, 1.915, 0, 2.518, .179, 1.283)
  for (const s of sides) {
    p.box(amber, 0, 2.071, s * .616, 2.509, .149, .052)
    for (const x of [-1.213, 0, 1.213]) p.box(amber, x, 2.392, s * .613, .048, .794, .048)
    for (const y of [2.391, 2.785]) {
      p.box(amber, s * 1.211, y, 0, .046, .046, 1.267)
      p.box(amber, 0, y, s * .613, 2.468, .048, .044)
    }
  }
  p.box(ink, .852, 2.669, .605, .377, .24, .189, .024)
  p.cyl(red, .953, 2.817, .606, .057, .09)
  p.rod(steel, .019, [.761, 2.769, .611], [.699, 2.911, .611])
  p.cyl(ink, .695, 2.913, .611, .037, .069)
  warning(p, -.826, 1.913, .646, .681)
}

function packer(p: Parts) {
  p.box(teal, -.211, .104, 0, 2.822, .208, 1.248, .089)
  p.cyl(teal, .413, .117, 0, 1.087, .201, 'y', 56)
  p.cyl(graphite, .413, .235, 0, 1.044, .079, 'y', 56)
  p.cyl(steel, .413, .293, 0, 1.017, .056, 'y', 56)
  for (let i = 0; i < 16; i++) p.at(.413, .321, 0, [0, i * pi / 8, 0], () => p.box(amber, .943, 0, 0, .133, .012, .171))
  loadPallet(p, .413, .327, 0, 5)
  for (let i = 0; i < 3; i++) p.box(0xe7e9de, .413, .611 + i * .202, 0, .898, .178, .869, .037)
  p.box(teal, -1.342, 1.511, -.168, .452, 2.617, .632, .051)
  p.box(graphite, -1.342, 2.797, -.168, .479, .149, .663, .032)
  p.box(ink, -1.108, 1.514, -.171, .027, 2.326, .462)
  for (const z of [-.328, -.03]) p.cyl(alloy, -1.049, 1.513, z, .039, 2.357)
  for (const y of [.771, 1.636]) p.box(orange, -.802, y, -.093, .658, .071, .612)
  p.box(orange, -1.033, 1.21, -.371, .207, .991, .157)
  p.cyl(white, -.791, 1.205, -.046, .179, .726, 'y', 32)
  p.cyl(steel, -.791, 1.205, -.046, .057, 1.072)
  for (const z of [-.11, .131]) p.cyl(alloy, -.531, 1.203, z, .052, .861)
  brace(p, enamel, [-.497, 1.121, .155], [.016, 1.121, .429], .016, .276)
  consolePanel(p, -1.343, 1.845, .202, .742)
  louver(p, -1.341, .556, .154, .312, .364, 6)
  beacon(p, -1.339, 2.866, -.18)
}

export const logisticsAssets: AssetDefinition[] = [
  { id: 'forklift', name: '电动叉车', category: '物流设备', build: forklift, parts: {
    平衡重: [-1.189, .812, .619], 护顶架: [-.484, 2.173, .554], 驱动轮: [.563, .387, .721],
    起升门架: [.96, 1.725, .479], 货叉: [2.121, .164, .419],
  } },
  { id: 'agv', name: '潜伏式AGV', category: '物流设备', build: agv, parts: {
    顶升托盘: [.067, .694, .431], 激光雷达: [1.307, .301, .109], 急停按钮: [.986, .681, .489],
    运行指示灯: [-.823, .39, .757], 驱动轮: [0, .151, .74],
  } },
  { id: 'pallet-rack', name: '重型货架', category: '物流设备', build: rack, parts: {
    立柱: [0, 2.607, .526], 承重横梁: [-.682, 1.186, .529], 斜撑: [1.165, 1.581, 0],
    木托盘: [.573, .338, .436], 防撞护脚: [-1.148, .207, .562],
  } },
  { id: 'roller-line', name: '滚筒输送线', category: '物流设备', build: roller, parts: {
    输送滚筒: [.752, 1.024, .264], 侧导轨: [-1.311, 1.213, .655], 减速电机: [1.679, .575, .738],
    急停开关: [-1.461, .866, .858], 支撑架: [0, .471, .589],
  } },
  { id: 'gantry-crane', name: '门式起重机', category: '物流设备', build: gantry, parts: {
    主梁: [-.929, 3.201, .248], 电动葫芦: [.415, 2.698, .181], 吊钩: [.333, 1.143, .109],
    支腿: [1.856, 1.769, .491], 大车走轮: [1.923, .139, .929], 控制箱: [-1.879, 1.321, .723],
  } },
  { id: 'scissor-lift', name: '剪叉升降台', category: '物流设备', build: lift, parts: {
    操纵台: [.855, 2.68, .701], 护栏: [-.694, 2.78, .623], 作业平台: [-.562, 1.919, .633],
    剪叉铰轴: [0, .831, .611], 行走轮: [.93, .16, .699],
  } },
  { id: 'packing-machine', name: '缠绕包装机', category: '物流设备', build: packer, parts: {
    升降立柱: [-1.34, 2.421, .146], 操作面板: [-1.337, 1.94, .303], 膜卷: [-.796, 1.337, .128],
    旋转托盘: [.652, .298, .954], 底座: [-1.062, .107, .621],
  } },
]

