import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, SphereGeometry } from 'three'
import { type Parts, pi, sides, ink, steel, graphite, white, blue, amber, red, alloy, enamel,
  warning, dial, nameplate, handle, louver } from '../geometryParts'
import { taper, drive, flange, brace, brass, teal, orange, consolePanel } from './processParts'
import type { AssetDefinition } from './types'

function legs(p: Parts, span: number, h: number, color: number) {
  for (const s of sides) for (const t of sides) {
    const x = s * span, z = t * span
    p.box(color, x, h / 2, z, .107, h, .107)
    p.box(steel, x, .032, z, .232, .064, .221)
    for (const v of sides) p.cyl(graphite, x + .079 * v, .069, z + .068 * v, .021, .023, 'y', 6)
    p.box(color, x, h, z, .198, .084, .198)
  }
}

function mixer(p: Parts) {
  legs(p, .494, 1.047, steel)
  const cap = new SphereGeometry(1, 48, 10, 0, 2 * pi, 0, pi / 2)
  for (const s of sides) {
    p.add(cap, alloy, 0, 1.664 + s * .694, 0, [.804, .344, .804], [s < 0 ? pi : 0, 0, 0])
    p.cyl(steel, 0, 1.664 + s * .694, 0, .843, .064, 'y', 48)
    p.cyl(teal, 0, 1.664 + s * .482, 0, .831, .067, 'y', 48)
    p.cyl(steel, s * .918, 1.665 + s * .369, 0, .084, .333, 'x')
    p.at(.964 * s, 1.665 + s * .369, 0, [0, 0, -pi / 2 * s], () => flange(p, 0, .132, 0, .091))
  }
  p.cyl(enamel, 0, 1.662, 0, .817, 1.374, 'y', 48)
  for (let i = 0; i < 20; i++) p.cyl(graphite, .818 * Math.cos(i * pi / 10), 2.399, .818 * Math.sin(i * pi / 10), .023, .041, 'y', 6)
  p.cyl(teal, 0, 2.709, 0, .233, .169)
  p.cyl(alloy, 0, 2.878, 0, .069, .297)
  for (const s of sides) p.box(steel, s * .149, 2.861, 0, .053, .259, .179)
  p.box(teal, 0, 3.051, 0, .468, .201, .431, .029)
  drive(p, 0, 3.431, 0, .213, blue)
  p.at(-.313, 2.603, .421, [.373, 0, .303], () => {
    p.cyl(steel, 0, 0, 0, .215, .286, 'y', 28)
    p.cyl(graphite, 0, .151, 0, .272, .058, 'y', 32)
    p.cyl(alloy, 0, .192, 0, .247, .048, 'y', 32)
    p.pipe(ink, .019, [-.081, .21, 0], [-.081, .302, 0], [.081, .302, 0], [.081, .21, 0])
    for (let i = 0; i < 6; i++) p.cyl(brass, .231 * Math.cos(i * pi / 3), .208, .231 * Math.sin(i * pi / 3), .026, .073, 'y', 6)
  })
  p.cyl(brass, .456, 2.652, .287, .029, .268)
  dial(p, .456, 2.817, .311, .128)
  p.cyl(steel, .381, 2.691, -.429, .098, .331)
  flange(p, .381, 2.852, -.429, .102)
  p.pipe(steel, .034, [.431, 1.209, .636], [.431, 1.209, .867], [.431, 2.133, .867], [.431, 2.133, .636])
  p.cyl(0x23b6ca, .431, 1.657, .867, .049, .742)
  for (let i = 0; i < 9; i++) p.box(ink, .431, 1.318 + i * .087, .917, i % 2 ? .043 : .082, .013, .008)
  nameplate(p, 'V-1200', 0, 1.723, .824, .082)
  p.pipe(steel, .081, [0, .694, 0], [0, .307, 0], [0, .307, .873])
  flange(p, 0, .307, .879, .089, 'z')
  p.cyl(brass, 0, .309, .577, .116, .214, 'z')
  p.box(red, .094, .462, .577, .257, .041, .061)
  p.cyl(steel, 0, .419, .577, .025, .104)
}

function silo(p: Parts) {
  legs(p, .579, 1.862, blue)
  for (const s of sides) {
    brace(p, steel, [.579 * s, .139, -.579], [.579 * s, 1.316, .579], .048)
    brace(p, steel, [.579 * s, .139, .579], [.579 * s, 1.316, -.579], .048)
    brace(p, blue, [.579 * s, 1.166, .579], [.205 * s, 1.83, .579], .066)
  }
  p.cyl(blue, 0, 1.894, 0, .892, .177, 'y', 48)
  taper(p, alloy, 0, 1.256, 0, .816, .153, 1.131)
  p.cyl(steel, 0, .624, 0, .161, .166)
  p.box(blue, 0, .483, 0, .431, .129, .429)
  p.box(graphite, 0, .421, 0, .458, .037, .451)
  p.cyl(steel, 0, .348, 0, .17, .148)
  p.cyl(alloy, .364, .479, 0, .045, .426, 'x')
  p.cyl(blue, .626, .479, 0, .069, .291, 'x')
  p.cyl(white, 0, 3.038, 0, .866, 2.19, 'y', 48)
  for (let i = 0; i < 6; i++) p.rim(i === 5 ? blue : alloy, 0, 2.032 + i * .418, 0, .867, .015, 'y', 48)
  taper(p, enamel, 0, 4.234, 0, .303, .88, .217)
  p.cyl(blue, 0, 4.358, 0, .316, .063, 'y', 32)
  p.cyl(steel, 0, 4.513, 0, .198, .266)
  p.cyl(blue, 0, 4.655, 0, .242, .057)
  // Roof guard, ladder stiles and fall protection hoops.
  for (const y of [4.431, 4.636]) p.rim(amber, 0, y, 0, .782, .019)
  for (let i = 0; i < 10; i++) p.cyl(amber, .782 * Math.cos(i * pi / 5), 4.407, .782 * Math.sin(i * pi / 5), .019, .457)
  for (const s of sides) p.cyl(steel, .664 + s * .154, 2.467, .792, .024, 4.317)
  for (let i = 0; i < 21; i++) p.cyl(alloy, .664, .387 + i * .19, .792, .019, .336, 'x')
  for (let i = 0; i < 6; i++) {
    const y = 2.004 + i * .452
    p.rim(amber, .664, y, 1.019, .261, .016)
    p.rod(steel, .023, [.664, y, .793], [.44, y, .672])
  }
  for (const s of sides) p.cyl(amber, .664 + s * .207, 3.133, 1.17, .014, 2.282)
  p.pipe(blue, .061, [-.786, .623, .923], [-.786, .623, .601], [-.786, 4.317, .601], [-.376, 4.317, .311], [-.376, 4.22, .311])
  for (const y of [.922, 1.916, 2.895, 3.862]) {
    p.cyl(steel, -.786, y, .601, .082, .052)
    p.rod(steel, .029, [-.786, y, .601], [-.567, y, .49])
  }
  flange(p, -.786, .623, .943, .069, 'z')
  nameplate(p, 'S-40', 0, 3.067, .87, .116, blue)
}

// A two-sided helicoid spans the shaft and casing at constant pitch.
function flights(p: Parts) {
  const xyz: number[] = [], indices: number[] = []
  for (let i = 0; i <= 256; i++) {
    const angle = i * pi / 16
    for (const r of [.064, .229]) xyz.push(-1.541 + 3.082 * i / 256, r * Math.cos(angle), r * Math.sin(angle))
    if (!i) continue
    const a = 2 * i - 2, b = a + 1, c = a + 2, d = a + 3
    indices.push(a, b, c, b, d, c)
  }
  for (const face of [indices, [...indices].reverse()]) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geo.setIndex(face)
    geo.computeVertexNormals()
    p.add(geo, alloy)
  }
}

function screw(p: Parts) {
  p.at(0, 1.161, 0, [0, 0, .198], () => {
    p.cyl(steel, 0, 0, 0, .077, 3.437, 'x')
    flights(p)
    // The removable inspection cover is absent over the central run.
    p.add(new CylinderGeometry(.257, .257, 3.086, 32, 1, true, -pi / 2, pi), teal, 0, 0, 0, [1, 1, 1], [pi / 2, 0, pi / 2])
    p.add(new CylinderGeometry(.25, .25, 3.086, 32, 1, true, pi / 2, -pi), steel, 0, 0, 0, [1, 1, 1], [pi / 2, 0, pi / 2])
    for (const s of sides) {
      p.box(teal, 0, -.173, s * .207, 3.094, .055, .136)
      p.cyl(teal, s * 1.363, 0, 0, .262, .447, 'x', 36)
      for (const x of [1.581, 1.146]) p.cyl(steel, s * x, 0, 0, .289, .046, 'x', 36)
      p.cyl(graphite, 1.637 * s, 0, 0, .124, .118, 'x')
    }
    p.box(steel, -1.801, 0, 0, .279, .419, .417, .048)
    drive(p, -2.245, 0, 0, .19, blue, [0, 0, pi / 2])
    p.cyl(graphite, -1.336, .283, 0, .173, .223)
    taper(p, teal, -1.336, .554, 0, .471, .16, .417)
    p.cyl(steel, -1.336, .774, 0, .494, .052, 'y', 40)
    p.cyl(ink, -1.336, .802, 0, .436, .009, 'y', 40)
    p.cyl(steel, 1.353, -.393, 0, .169, .37)
    p.at(1.353, -.582, 0, [pi, 0, 0], () => flange(p, 0, 0, 0, .161))
  })
  for (const [x, h] of [[-1.137, .708], [1.111, 1.16]]) {
    p.box(steel, x, .053, 0, .257, .106, 1.003)
    for (const s of sides) brace(p, graphite, [x, .088, .389 * s], [x, h, .161 * s], .093)
    p.box(steel, x, h, 0, .221, .1, .562)
  }
  for (const s of sides) p.box(steel, 0, .092, .374 * s, 2.329, .083, .074)
}

function dustCollector(p: Parts) {
  legs(p, .689, 1.378, graphite)
  p.at(0, 1.014, 0, [0, pi / 4, 0], () => p.add(new CylinderGeometry(1.069, .248, .763, 4), teal))
  p.box(steel, 0, .592, 0, .437, .103, .436)
  p.cyl(teal, 0, .397, 0, .163, .459)
  p.cyl(steel, 0, .391, 0, .174, .519, 'x')
  drive(p, .503, .39, 0, .133, blue, [0, 0, -pi / 2])
  p.box(graphite, 0, 1.41, 0, 1.609, .116, 1.602)
  // Front service bay is open on one side to reveal four filter sleeves.
  p.box(enamel, 0, 2.111, -.697, 1.498, 1.383, .123)
  for (const s of sides) p.box(enamel, s * .699, 2.111, 0, .116, 1.368, 1.423)
  for (const x of [-.479, -.159, .161, .481]) for (const z of [-.299, .259]) {
    p.cyl(white, x, 2.153, z, .119, 1.197, 'y', 24)
    for (let i = 0; i < 4; i++) p.cyl(alloy, x, 1.596 + i * .369, z, .127, .032)
    for (const s of sides) p.cyl(alloy, x + s * .076, 2.153, z + .094, .009, 1.099)
  }
  p.box(enamel, -.381, 2.089, .696, .747, 1.314, .119, .028)
  for (const y of [1.61, 2.546]) p.box(steel, -.699, y, .763, .116, .041, .045)
  handle(p, -.111, 2.077, .762)
  nameplate(p, 'D-100', -.381, 2.504, .764, .061)
  p.box(steel, 0, 2.762, 0, 1.596, .092, 1.597)
  p.box(teal, 0, 2.979, 0, 1.528, .372, 1.528)
  p.box(steel, 0, 3.181, 0, 1.609, .077, 1.606)
  p.cyl(blue, 0, 2.933, .886, .1, 1.484, 'x', 24)
  for (const x of [-.522, -.175, .175, .522]) {
    p.pipe(alloy, .039, [x, 2.99, .886], [x, 3.384, .886], [x, 3.384, .432], [x, 3.192, .432])
    p.cyl(brass, x, 3.157, .886, .069, .137)
    p.box(graphite, x, 3.174, .953, .092, .098, .081)
  }
  p.cyl(teal, 1.024, 1.764, -.136, .234, .62, 'x', 32)
  flange(p, 1.343, 1.764, -.136, .229, 'x')
  p.cyl(teal, .132, 3.339, -.301, .244, .321, 'y', 32)
  flange(p, .132, 3.506, -.301, .239)
}

function cyclone(p: Parts) {
  legs(p, .533, 2.032, steel)
  for (const s of sides) {
    p.box(steel, .533 * s, 2.059, 0, .143, .112, 1.173)
    brace(p, graphite, [.533 * s, .151, -.533], [.533 * s, 1.382, .536], .049)
  }
  taper(p, orange, 0, 1.242, 0, .667, .137, 1.616)
  p.cyl(graphite, 0, .426, 0, .204, .061)
  p.cyl(steel, 0, .284, 0, .136, .258)
  p.cyl(orange, 0, 2.621, 0, .668, 1.139, 'y', 48)
  for (const y of [2.067, 3.203]) {
    p.cyl(graphite, 0, y, 0, .712, .057, 'y', 48)
    for (let i = 0; i < 16; i++) p.cyl(alloy, .686 * Math.cos(i * pi / 8), y + .029, .686 * Math.sin(i * pi / 8), .018, .041, 'y', 6)
  }
  p.cyl(steel, 0, 3.469, 0, .292, .511, 'y', 36)
  flange(p, 0, 3.733, 0, .286)
  // The inlet follows a tangent to the barrel rather than crossing its axis.
  p.box(orange, .674, 2.808, .482, 1.357, .534, .366)
  p.box(steel, 1.346, 2.808, .482, .077, .669, .501)
  p.box(ink, 1.389, 2.808, .482, .013, .484, .327)
  for (const s of sides) for (const t of sides) p.cyl(graphite, 1.399, 2.808 + s * .283, .482 + t * .201, .022, .043, 'x', 6)
  p.box(steel, .841, 2.809, .481, .048, .572, .408)
  nameplate(p, 'CY-10', -.011, 2.322, .674, .092)
  p.pipe(steel, .026, [-.404, 1.957, .478], [-.451, 1.953, .631], [-.451, 2.504, .631])
  dial(p, -.451, 2.529, .642, .109)
}

function centrifuge(p: Parts) {
  for (const x of [-.762, .839]) for (const s of sides) {
    p.cyl(graphite, x, .081, .643 * s, .131, .162)
    p.cyl(alloy, x, .165, .643 * s, .103, .069)
  }
  p.box(teal, .159, .289, 0, 2.237, .217, 1.617, .061)
  p.cyl(steel, -.117, .543, 0, .521, .334, 'y', 40)
  p.cyl(alloy, -.117, .961, 0, .804, .763, 'y', 48)
  p.cyl(teal, -.117, 1.332, 0, .836, .086, 'y', 48)
  p.cyl(ink, -.117, 1.384, 0, .733, .036, 'y', 48)
  p.cyl(steel, -.117, 1.413, 0, .644, .054, 'y', 48)
  p.cyl(graphite, -.117, 1.447, 0, .589, .021, 'y', 48)
  p.cyl(alloy, -.117, 1.488, 0, .151, .11)
  p.cyl(steel, -.117, 1.57, 0, .072, .074, 'y', 6)
  for (let i = 0; i < 24; i++) p.at(-.117, 1.455, 0, [0, i * pi / 12, 0], () => {
    for (let j = 0; j < 3; j++) p.cyl(ink, .274 + j * .125, .007, 0, .031, .013, 'y', 10)
    p.box(alloy, .635, .064, 0, .019, .203, .011)
  })
  p.rim(alloy, -.117, 1.618, 0, .636, .029, 'y', 48)
  p.rim(alloy, -.117, 1.528, 0, .636, .013, 'y', 48)
  // Lifted lid rotates around the rear hinge. Seal and sight glass face forward.
  p.cyl(graphite, -.117, 1.428, -.804, .074, .82, 'x')
  p.at(-.117, 1.428, -.804, [-1.733, 0, 0], () => {
    p.cyl(teal, 0, 0, .804, .817, .092, 'y', 48)
    p.cyl(enamel, 0, -.052, .804, .757, .029, 'y', 48)
    p.rim(graphite, 0, -.072, .804, .695, .023, 'y', 48)
    p.cyl(steel, 0, -.091, .842, .236, .067, 'y', 32)
    p.cyl(0x245069, 0, -.129, .842, .178, .022, 'y', 32)
    p.pipe(steel, .029, [-.185, 0, 1.551], [-.185, 0, 1.758], [.185, 0, 1.758], [.185, 0, 1.551])
  })
  drive(p, .962, .901, -.332, .258, teal)
  p.box(enamel, .959, .776, .382, .442, .77, .464, .048)
  consolePanel(p, .959, .904, .639, .617)
  p.cyl(steel, -.208, .697, .852, .097, .344, 'z')
  flange(p, -.208, .697, 1.026, .098, 'z')
  for (const s of sides) {
    p.box(graphite, -.117 + s * .439, 1.268, .689, .102, .271, .086)
    p.box(orange, -.117 + s * .439, 1.287, .744, .051, .211, .051)
  }
}

function kiln(p: Parts) {
  for (const x of [-1.267, 1.303]) {
    p.box(steel, x, .148, 0, .681, .296, 1.813, .029)
    for (const s of sides) {
      p.box(graphite, x, .328, s * .543, .599, .112, .578)
      p.cyl(steel, x, .531, s * .548, .235, .433, 'x', 28)
      for (const t of sides) {
        p.box(blue, x + t * .262, .451, s * .548, .087, .189, .303)
        p.cyl(blue, x + t * .262, .529, s * .548, .149, .092, 'x')
        p.cyl(alloy, x + t * .314, .529, s * .548, .072, .024, 'x')
      }
    }
  }
  p.at(0, 1.269, 0, [0, 0, -.024], () => {
    p.cyl(0xb36244, 0, 0, 0, .641, 4.428, 'x', 48)
    for (let i = -5; i <= 5; i++) p.rim(0x813f2c, .396 * i, 0, 0, .641, .014, 'x', 48)
    for (const s of sides) {
      const x = s * 1.286
      p.cyl(graphite, x, 0, 0, .686, .413, 'x', 48)
      p.cyl(alloy, x, 0, 0, .696, .293, 'x', 48)
      p.cyl(steel, s * 2.149, 0, 0, .688, .139, 'x', 48)
    }
    p.cyl(0xb28262, 2.225, 0, 0, .599, .069, 'x', 48)
    p.cyl(0x452f2c, 2.263, 0, 0, .474, .02, 'x', 48)
    for (let i = 0; i < 24; i++) p.at(2.263, 0, 0, [i * pi / 12, 0, 0], () => p.box(0x764c37, 0, .538, 0, .014, .118, .014))
    p.cyl(graphite, -.278, 0, 0, .759, .271, 'x', 56)
    for (let i = 0; i < 44; i++) p.at(-.278, 0, 0, [i * pi / 22, 0, 0], () => p.box(steel, 0, .781, 0, .245, .073, .057))
  })
  p.box(graphite, .126, .151, 1.023, 1.281, .302, .629)
  p.box(blue, .02, .481, 1.049, .31, .384, .446, .037)
  p.cyl(steel, -.311, .589, .782, .099, .347, 'x')
  p.cyl(graphite, -.278, .589, .782, .228, .229, 'x')
  for (let i = 0; i < 13; i++) p.at(-.278, .589, .782, [i * pi * 2 / 13, 0, 0], () => p.box(steel, 0, .234, 0, .221, .062, .051))
  drive(p, .461, .53, 1.05, .209, blue, [0, 0, -pi / 2])
  p.box(steel, -2.441, .986, 0, .506, 1.971, 1.406, .063)
  taper(p, graphite, -2.468, 2.143, 0, .451, .191, .389)
  p.cyl(alloy, -2.468, 2.349, 0, .458, .052, 'y', 32)
  p.cyl(ink, -2.468, 2.384, 0, .397, .021, 'y', 32)
  warning(p, -2.437, 1.312, .716)
  louver(p, -2.438, .597, .709, .326, .462, 7)
}

export const chemicalAssets: AssetDefinition[] = [
  { id: 'mixing-tank', name: '搅拌反应釜', category: '工艺设备', build: mixer, parts: {
    搅拌电机: [0, 3.473, .204], 人孔盖: [-.373, 2.805, .532], 压力表: [.456, 2.817, .352],
    液位计: [.431, 1.665, .917], 釜体夹套: [-.184, 1.434, .795], 出料口: [0, .307, .893],
  } },
  { id: 'silo', name: '粉料筒仓', category: '工艺设备', build: silo, parts: {
    仓顶通气帽: [0, 4.638, .219], 筒仓直段: [0, 3.068, .883], 爬梯护笼: [.664, 2.911, 1.28],
    锥形料斗: [0, 1.199, .45], 卸料阀: [0, .491, .206], 气力进料管: [-.786, .623, .953],
  } },
  { id: 'screw-feeder', name: '螺旋输送机', category: '工艺设备', build: screw, parts: {
    驱动电机: [-2.203, .734, .207], 进料斗: [-1.472, 1.455, .329], 螺旋叶片: [.097, 1.162, .193],
    出料管: [1.431, 1.022, .161], 支架: [-1.137, .396, .309],
  } },
  { id: 'bag-filter', name: '袋式除尘器', category: '工艺设备', build: dustCollector, parts: {
    喷吹气包: [-.314, 2.94, .986], 检修门: [-.417, 2.156, .756], 滤袋: [.161, 2.106, .378],
    含尘气入口: [1.383, 1.764, -.136], 集灰斗: [.138, 1.057, .497], 卸灰器: [.083, .399, .172],
  } },
  { id: 'cyclone', name: '旋风分离器', category: '工艺设备', build: cyclone, parts: {
    排气管: [0, 3.527, .289], 切向进气口: [1.394, 2.808, .482], 筒体: [.111, 2.312, .671],
    锥体: [.059, 1.363, .436], 排灰口: [0, .292, .133],
  } },
  { id: 'centrifuge', name: '离心机', category: '工艺设备', build: centrifuge, parts: {
    观察窗: [-.117, 2.292, -.821], 转鼓: [-.104, 1.54, .633], 驱动电机: [.979, 1.162, -.084],
    操作面板: [.959, .979, .722], 排液管: [-.208, .697, 1.041],
  } },
  { id: 'kiln', name: '回转窑', category: '工艺设备', build: kiln, parts: {
    窑尾进料斗: [-2.452, 2.217, .379], 筒体: [-.899, 1.347, .634], 大齿圈: [-.274, 1.39, .761],
    主传动电机: [.478, .526, 1.31], 轮带: [1.283, 1.344, .688], 窑口耐火衬: [2.264, 1.231, .539],
  } },
]


