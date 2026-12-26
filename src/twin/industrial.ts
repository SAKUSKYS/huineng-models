import * as T from 'three'
import { Parts, pi, sides, ink, graphite, alloy, steel, enamel, white, amber, aqua, blue, red,
  warning, lettering, nameplate, dial, louver, meter, handle, fan } from './geometryParts'

const porcelain = 0x814731, copper = 0xc87a3e, teal = 0x147c91

// Side-mounted oil coolers with upper and lower headers. The transformer
// inside the existing power room is a different, dry-type assembly.
export function oilTransformer(p: Parts) {
  const tank = 0x718e99
  for (const s of sides) {
    p.box(graphite, s * 1.02, .254, 0, .22, .16, 1.96)
    for (const t of sides) {
      p.cyl(ink, s * 1.02, .124, t * .78, .124, .197, 'x')
      p.cyl(alloy, s * 1.02, .124, t * .78, .051, .245, 'x')
    }
  }
  p.box(tank, 0, 1.17, 0, 3.06, 1.69, 1.64, .093)
  for (const y of [.378, 1.958, 2.042]) p.box(steel, 0, y, 0, 3.24, .078, 1.78, .031)
  p.box(graphite, 0, 2, 0, 3.191, .016, 1.71)
  for (const s of sides) {
    for (let i = -6; i <= 6; i++) p.cyl(alloy, i * .249, 2.102, s * .813, .033, .049, 'y', 6)
    for (const t of sides) p.at(s * .964, 1.174, t * .938, [0, t === 1 ? 0 : pi, 0], () => {
      for (const y of [-.623, .623]) {
        p.cyl(steel, 0, y, .098, .069, 1.015, 'x')
        p.cyl(graphite, 0, y, -.035, .086, .243, 'z')
      }
      for (let i = -5; i <= 5; i++) {
        p.box(tank, .093 * i, 0, .097, .044, 1.27, .411)
        p.box(alloy, .093 * i, 0, .304, .034, 1.122, .019)
      }
      p.box(graphite, 0, -.272, .329, 1.038, .049, .036)
    })
    for (let i = -4; i <= 4; i++) p.box(tank, s * 1.712, 1.162, i * .152, .405, 1.278, .051)
    for (const y of [.566, 1.758]) p.cyl(steel, s * 1.636, y, 0, .072, 1.446, 'z')
    p.rim(graphite, s * 1.355, 2.15, .075, .101, .029, 'z', 20)
  }
  // Conservator, level gauge, connecting pipe and silica-gel breather.
  p.cyl(tank, 0, 2.888, -.762, .338, 2.633, 'x', 32)
  for (const s of sides) {
    p.box(steel, s * .924, 2.368, -.695, .093, .589, .322)
    p.cyl(graphite, s * .924, 2.888, -.762, .349, .079, 'x', 32)
    p.cyl(alloy, s * 1.312, 2.888, -.762, .341, .043, 'x', 32)
  }
  p.at(1.341, 2.888, -.762, [0, pi / 2, 0], () => dial(p, 0, 0, 0, .193))
  p.pipe(steel, .057, [-1.19, 2.612, -.766], [-1.19, 2.391, -.766], [-1.19, 2.391, -.226], [-1.19, 2.076, -.226])
  p.pipe(copper, .025, [1.161, 2.898, -1.051], [1.161, 2.898, -1.214], [1.729, 2.898, -1.214], [1.729, 1.919, -1.214])
  p.cyl(blue, 1.729, 1.747, -1.214, .091, .381)
  for (const y of [1.531, 1.943]) p.cyl(steel, 1.729, y, -1.214, .113, .068)
  const skirt = new T.CylinderGeometry(.054, .137, .077, 16)
  for (const hv of [true, false]) {
    const count = hv ? 3 : 4
    for (let i = 0; i < count; i++) p.at((i - (count - 1) / 2) * (hv ? .816 : .643), 2.081, hv ? .007 : .583, [0, 0, 0], () => {
      const h = hv ? .844 : .484
      p.cyl(steel, 0, .046, 0, .148, .092)
      p.cyl(porcelain, 0, h / 2, 0, .067, h)
      for (let j = 0; j < (hv ? 6 : 3); j++) p.add(skirt, porcelain, 0, .153 + j * .121, 0)
      p.cyl(copper, 0, h, 0, .054, .152)
      p.box(copper, 0, h + .082, .013, .121, .131, .052)
      p.cyl(alloy, 0, h + .093, .04, .033, .064, 'z', 6)
    })
  }
  dial(p, -.148, 1.701, .884, .168)
  p.pipe(copper, .019, [-.148, 1.844, .878], [-.148, 1.894, .878], [.238, 1.894, .878], [.238, 2.082, .878])
  warning(p, .06, 1.203, .838, 1.74)
  nameplate(p, 'TR-01', -.124, .758, .839, .079)
  p.cyl(steel, 1.516, .531, .935, .077, .442, 'z')
  p.box(red, 1.516, .654, 1.053, .207, .043, .042)
  p.cyl(copper, 1.516, .59, 1.053, .033, .133)
}

export function charger(p: Parts) {
  p.box(steel, 0, .067, 0, 1.565, .134, .953, .039)
  p.box(ink, 0, .203, 0, .787, .158, .564, .025)
  p.box(white, 0, 1.136, 0, .846, 1.809, .55, .081)
  p.box(blue, 0, 2.035, 0, .903, .074, .603, .036)
  p.box(graphite, 0, 1.437, .265, .672, 1.096, .068, .048)
  p.box(ink, 0, 1.506, .298, .614, .888, .024, .012)
  p.box(aqua, 0, 1.889, .314, .509, .017, .012)
  lettering(p, 'EV', 0, 1.781, .318, .082, white)
  meter(p, 0, 1.483, .321, 1.05)
  for (const s of sides) {
    // Strain relief, hanging rubber cable, holster, grip and trigger.
    const x = s * .46
    p.cyl(graphite, x, 1.795, 0, .072, .115, 'x')
    p.cyl(ink, x + s * .076, 1.795, 0, .047, .067, 'x')
    p.hose(ink, .028, [s * .546, 1.795, 0], [s * .694, 1.684, 0], [s * .738, .782, .076],
      [s * .68, .346, .224], [s * .498, .263, .411], [s * .274, .391, .475], [s * .23, .814, .526])
    p.at(s * .23, 1.035, .306, [0, 0, 0], () => {
      p.cyl(steel, 0, 0, .033, .089, .09, 'z')
      p.cyl(ink, 0, 0, .102, .068, .121, 'z')
      p.cyl(aqua, 0, 0, .128, .072, .026, 'z')
      p.rod(ink, .053, [0, 0, .152], [0, -.224, .224])
      p.rod(white, .037, [0, .018, .117], [0, -.041, .232])
      p.rod(white, .029, [0, -.041, .232], [0, -.156, .244])
      p.box(amber, 0, -.086, .124, .034, .062, .032)
      lettering(p, s > 0 ? 'B' : 'A', 0, .155, .022, .061, white)
    })
    p.at(s * .424, .649, 0, [0, s * pi / 2, 0], () => {
      louver(p, 0, 0, 0, .332, .473, 11)
      louver(p, 0, .765, 0, .332, .312, 7)
    })
    p.box(aqua, .352 * s, .651, .276, .019, .591, .009)
    // Protective bollards on the cast plinth.
    p.cyl(steel, .629 * s, .157, -.329, .104, .056)
    p.cyl(amber, .629 * s, .43, -.329, .057, .534)
    for (const y of [.524, .638]) p.cyl(ink, .629 * s, y, -.329, .058, .057)
  }
  p.cyl(amber, 0, 1.126, .325, .072, .026, 'z')
  p.cyl(red, 0, 1.126, .356, .045, .052, 'z')
  nameplate(p, 'DC-01', -.067, .712, .282, .038, blue)
  warning(p, 0, .49, .281, .815)
  p.at(0, 1.126, -.277, [0, pi, 0], () => {
    p.box(steel, 0, 0, 0, .679, 1.546, .021)
    p.box(enamel, 0, 0, .014, .654, 1.519, .021)
    for (const s of sides) louver(p, 0, s * .477, .035, .493, .324, 9)
    handle(p, .248, 0, .037)
    warning(p, 0, 0, .035, .862)
  })
}

// Loft elliptical sections along the blade. Chord, thickness, pitch and
// sweep taper independently. Paint the outboard bands on the loft itself.
function rotorBlade() {
  const sections = [
    [1.17, .533, .533, .6, 0], [1.92, .541, .506, .52, 0],
    [3.81, .889, .312, .42, -.234], [5.28, 1.034, .239, .34, -.362],
    [8.84, .908, .17, .21, -.291], [13.2, .682, .108, .14, -.142],
    [17.9, .528, .082, .084, .066], [19, .493, .078, .067, .144],
    [20.2, .428, .064, .046, .259], [21.9, .276, .044, .032, .49],
    [22.62, .082, .012, .024, .667], [22.68, .002, .002, .024, .69],
  ]
  const positions: number[] = [], indices: number[] = []
  const n = 14
  sections.forEach(([height, chord, thickness, twist, sweep], ring) => {
    for (let i = 0; i < n; i++) {
      const angle = i * 2 * pi / n
      const x = chord * Math.cos(angle), z = thickness * Math.sin(angle) * (1 + .43 * Math.cos(angle))
      positions.push(sweep + x * Math.cos(twist) - z * Math.sin(twist), height, z * Math.cos(twist) + x * Math.sin(twist))
      if (ring) {
        const a = (ring - 1) * n + i, b = (ring - 1) * n + (i + 1) % n
        indices.push(a, a + n, b, b, a + n, b + n)
      }
    }
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return [0, 6, 7, 8].map((start, i) => {
    const end = [6, 7, 8, sections.length - 1][i]
    const strip = new T.BufferGeometry()
    for (const attribute of ['position', 'normal']) {
      const vertices = geometry.getAttribute(attribute).array.slice(start * 3 * n, (end + 1) * 3 * n)
      strip.setAttribute(attribute, new T.BufferAttribute(vertices, 3))
    }
    strip.setIndex(indices.slice(start * 6 * n, end * 6 * n).map(index => index - start * n))
    return strip
  })
}

export function windTurbine(p: Parts) {
  const level = 33
  p.cyl(steel, 0, .195, 0, 3.132, .39, 'y', 48)
  p.cyl(enamel, 0, .584, 0, 2.423, .404, 'y', 48)
  p.cyl(graphite, 0, .863, 0, 1.779, .163, 'y', 40)
  for (let i = 0; i < 28; i++) p.at(0, .964, 0, [0, 2 * pi * i / 28, 0], () =>
    p.cyl(alloy, 1.599, 0, 0, .082, .186, 'y', 6))
  p.add(new T.CylinderGeometry(.831, 1.427, 31.48, 40), white, 0, 16.64, 0)
  for (const y of [1.4, 11.31, 21.61, 31.69]) p.cyl(alloy, 0, y, 0, 1.46 - .0189 * (y - .9), .132, 'y', 40)
  for (const [i, paint] of [blue, teal, aqua].entries()) p.cyl(paint, 0, 4.41 + i * .51, 0, 1.393 - i * .01, .451, 'y', 40)
  p.box(steel, 0, 2.68, 1.36, 1.12, 2.222, .195, .091)
  p.box(enamel, 0, 2.67, 1.46, .927, 2.026, .079, .038)
  handle(p, .286, 2.658, 1.522)
  warning(p, 0, 3.129, 1.51, 1.53)
  for (let i = 0; i < 5; i++) p.box(graphite, 0, .51 + i * .221, 3.023 - i * .337, 1.379, .226, .352)
  for (const s of sides) {
    p.rod(amber, .048, [s * .616, 1.61, 3.116], [s * .616, 2.48, 1.708])
    for (const i of [0, 4]) p.cyl(amber, .616 * s, 1.113 + i * .221, 3.116 - i * .35, .048, 1.011)
  }

  // Yaw bearing, nacelle ventilation and roof instruments.
  p.cyl(graphite, 0, 31.957, 0, 1.124, .519, 'y', 40)
  p.box(enamel, 0, level, -.864, 2.873, 2.331, 6.013, .478)
  p.box(white, 0, 34.028, -.864, 2.794, .539, 5.878, .226)
  for (const s of sides) p.at(s * 1.438, level, -.817, [0, s * pi / 2, 0], () => {
    p.box(blue, 0, -.495, 0, 4.998, .231, .041)
    louver(p, s * 1.739, .245, 0, 1.256, .808, 7)
    lettering(p, 'WT-01', -s * .812, .126, .013, .426, blue)
  })
  p.cyl(steel, 0, 34.854, -2.725, .069, 1.213)
  p.cyl(red, 0, 35.5, -2.725, .141, .216)
  p.rod(graphite, .042, [-.702, 35.149, -2.725], [.702, 35.149, -2.725])
  for (const s of sides) p.cyl(steel, .702 * s, 35.182, -2.725, .131, .122)
  p.cyl(graphite, 0, level, 2.084, 1.044, .767, 'z', 32)
  p.cyl(blue, 0, level, 2.362, 1.17, .176, 'z', 32)
  const blade = rotorBlade()
  p.at(0, level, 3.42, [-.067, 0, 0], () => {
    p.rotor('z', -11, r => {
      r.cyl(white, 0, 0, -.132, 1.242, 1.838, 'z', 36)
      r.add(new T.SphereGeometry(1, 32, 18), enamel, 0, 0, .708, [1.247, 1.247, 1.521])
      for (let i = 0; i < 3; i++) r.at(0, 0, 0, [0, 0, .215 + i * pi * 2 / 3], () => {
        r.cyl(alloy, 0, 1.064, 0, .669, .414, 'y', 24)
        r.cyl(graphite, 0, 1.306, 0, .599, .112, 'y', 24)
        blade.forEach((section, index) => r.add(section, index % 2 ? red : white))
      })
    })
  })
}

export function coolingTower(p: Parts) {
  const shell = 0x4aa0b0
  // Fan deck and curved FRP discharge shroud above the air intake louvers.
  for (let i = 0; i < 8; i++) p.at(0, 0, 0, [0, i * pi / 4, 0], () => {
    p.box(steel, 1.326, .088, 0, .412, .176, .416)
    p.box(graphite, 1.326, .406, 0, .17, .652, .191)
    p.rod(steel, .042, [1.327, .201, 0], [1.06, .632, -.786])
  })
  p.add(new T.CylinderGeometry(1.943, 1.374, .451, 48), teal, 0, .826, 0)
  p.cyl(shell, 0, 1.143, 0, 1.961, .207, 'y', 48)
  p.cyl(ink, 0, 1.945, 0, 1.744, 1.407, 'y', 48)
  for (let j = 0; j < 12; j++) p.add(new T.CylinderGeometry(1.794, 1.884, .078, 48), steel, 0, 1.29 + j * .113, 0)
  for (let j = 0; j < 16; j++) p.at(0, 0, 0, [0, j * pi / 8, 0], () => {
    p.box(enamel, 1.859, 1.913, 0, .115, 1.412, .081)
    p.rod(teal, .027, [1.937, 2.814, 0], [1.279, 3.756, 0])
  })
  p.cyl(shell, 0, 2.699, 0, 1.941, .245, 'y', 48)
  for (const y of [1.237, 2.575, 2.797]) p.rim(enamel, 0, y, 0, 1.937, .045, 'y', 48)
  p.add(new T.CylinderGeometry(1.27, 1.934, .937, 48), shell, 0, 3.287, 0)
  p.cyl(teal, 0, 3.938, 0, 1.28, .401, 'y', 48)
  p.rim(alloy, 0, 3.756, 0, 1.289, .027, 'y', 48)
  p.rim(white, 0, 4.146, 0, 1.255, .054, 'y', 48)
  fan(p, 0, 4.102, 0, 1.208)
  nameplate(p, 'CT-01', -.408, 2.692, 1.936, .123)
  p.pipe(blue, .146, [0, .706, 0], [0, .364, 0], [0, .364, 2.4])
  for (const z of [1.323, 1.59, 2.362]) p.cyl(steel, 0, .364, z, .222, .095, 'z', 24)
  p.cyl(steel, 0, .364, 2.414, .148, .016, 'z')
  p.cyl(ink, 0, .364, 2.428, .122, .017, 'z')
  p.cyl(copper, 0, .613, 1.456, .044, .312)
  p.rim(red, 0, .797, 1.456, .217, .029)
  for (const angle of [0, pi / 2]) p.at(0, .794, 1.456, [0, angle, 0], () => p.box(red, 0, 0, 0, .445, .038, .035))
  // Return riser with wall straps and service ladder.
  p.pipe(aqua, .124, [-2.22, .247, 1.18], [-2.22, .247, -.311], [-2.22, 2.685, -.311], [-1.752, 2.685, -.311])
  p.cyl(steel, -2.22, .247, 1.167, .178, .065, 'z', 24)
  p.cyl(ink, -2.22, .247, 1.209, .094, .019, 'z')
  for (const y of [.972, 2.297]) {
    p.box(graphite, -2.015, y, -.311, .492, .095, .09)
    p.cyl(alloy, -2.22, y, -.311, .166, .098)
  }
  p.at(0, 0, 0, [0, 1.127, 0], () => {
    for (const s of sides) {
      p.pipe(amber, .036, [s * .296, .032, 2.146], [s * .296, 3.65, 2.146], [s * .296, 3.65, 1.285])
      for (const y of [1.103, 2.695]) p.cyl(steel, s * .296, y, 2.025, .046, .313, 'z')
    }
    for (let i = 0; i < 10; i++) p.cyl(alloy, 0, .257 + i * .277, 2.146, .031, .578, 'x', 8)
  })
}

export function genset(p: Parts) {
  const engine = 0xe89720
  // Welded fuel tank and rubber engine mounts.
  p.box(graphite, 0, .212, 0, 4.76, .349, 1.393, .035)
  for (const s of sides) {
    p.box(ink, 0, .099, s * .645, 4.927, .198, .156)
    p.box(steel, 0, .368, s * .651, 4.927, .075, .162)
    for (const x of [-1.643, -.834, .984, 1.92]) {
      p.cyl(ink, x, .454, s * .451, .117, .136)
      p.box(alloy, x, .542, s * .451, .398, .048, .358)
    }
    for (const x of [-1.223, 1.223]) p.box(ink, x, .223, s * .701, .413, .173, .042)
  }
  // Alternator, terminal housing and controller.
  p.box(graphite, -1.329, .657, 0, 1.368, .202, 1.043)
  p.cyl(steel, -1.322, 1.093, 0, .541, 1.586, 'x', 32)
  for (let i = 0; i < 24; i++) p.at(-1.27, 1.093, 0, [i * pi / 12, 0, 0], () =>
    p.box(alloy, 0, .536, 0, 1.022, .076, .036))
  for (const x of [-2.024, -.661]) p.cyl(graphite, x, 1.093, 0, .57, .202, 'x', 32)
  p.at(-2.148, 1.091, 0, [0, -pi / 2, 0], () => louver(p, 0, 0, 0, .697, .764, 12))
  p.box(steel, -1.55, 1.739, .029, 1.049, .413, .81, .033)
  p.box(graphite, -1.55, 1.713, .475, 1.087, .586, .251, .046)
  meter(p, -1.692, 1.725, .617, 1.26)
  p.cyl(amber, -1.192, 1.795, .619, .088, .032, 'z')
  p.cyl(red, -1.192, 1.795, .656, .054, .057, 'z')
  warning(p, -1.192, 1.592, .61, .628)
  p.hose(ink, .039, [-1.97, 1.452, .479], [-2.084, 1.026, .633], [-2.096, .627, .517], [-2.146, .375, .377])
  nameplate(p, 'DG-01', -1.316, 1.071, .581, .117)

  // Inline six with individual rocker covers and injector lines.
  p.box(engine, .401, 1.152, 0, 1.931, 1.171, .883, .039)
  p.box(graphite, .401, 1.712, 0, 1.96, .084, .917)
  p.cyl(copper, .393, 1.107, .507, .041, 1.861, 'x')
  p.cyl(steel, .472, 1.539, -.655, .109, 1.779, 'x')
  p.at(.406, .934, -.451, [0, pi, 0], () => {
    for (const x of [-.632, 0, .632]) {
      p.box(0xb57021, x, 0, 0, .582, .414, .053)
      p.box(engine, x, 0, .032, .509, .341, .042)
      for (const s of sides) for (const t of sides) p.cyl(steel, x + s * .202, t * .124, .064, .028, .03, 'z', 6)
    }
  })
  for (let i = 0; i < 6; i++) {
    const x = -.401 + .317 * i
    p.box(amber, x, 1.818, 0, .295, .177, .843, .035)
    p.box(engine, x, 1.923, 0, .225, .055, .719)
    p.box(engine, x, 1.41, .455, .249, .331, .076)
    p.cyl(steel, x, 1.572, -.51, .076, .344, 'z')
    p.hose(graphite, .018, [x - .092, 1.115, .509], [x - .092, 1.328, .568], [x, 1.443, .568], [x, 1.678, .433])
    for (const s of sides) p.cyl(steel, x, 1.964, s * .284, .036, .031, 'y', 6)
  }
  for (const x of [-.282, -.006, .269]) {
    p.cyl(white, x, .827, .538, .109, .378)
    p.cyl(graphite, x, 1.01, .538, .121, .074)
    p.cyl(blue, x, .886, .538, .111, .047)
  }
  p.box(ink, 1.016, .669, .594, .861, .42, .314)
  p.box(graphite, 1.016, .896, .594, .894, .057, .338)
  for (const s of sides) {
    p.cyl(s > 0 ? red : steel, 1.016 + s * .286, .962, .61, .057, .073)
    p.hose(s > 0 ? red : ink, .022, [1.016 + s * .286, .974, .61], [1.016 + s * .359, 1.079, .537],
      [1.016 + s * .369, 1.197, .424])
  }

  // Radiator, fan shroud and protection screen.
  p.box(graphite, 1.986, 1.281, 0, .558, 1.782, 1.413, .047)
  p.at(2.252, 1.277, 0, [0, 0, -pi / 2], () => fan(p, 0, 0, 0, .623))
  p.box(engine, 1.975, 2.204, 0, .623, .094, 1.434, .031)
  p.cyl(steel, 2, 2.278, 0, .108, .054)
  for (const s of sides) {
    p.at(1.975, 1.396, .719 * s, [0, s > 0 ? 0 : pi, 0], () => louver(p, 0, 0, 0, .433, 1.139, 19))
    p.rod(steel, .039, [1.936, 1.991, s * .662], [.561, .448, s * .638])
  }
  p.pipe(ink, .093, [1.702, 1.934, .269], [1.435, 1.934, .269], [1.435, 1.382, .269], [1.304, 1.382, .269])
  // Elevated exhaust silencer and air cleaner.
  for (const x of [-.495, .964]) p.cyl(steel, x, 2.051, -.312, .033, .761)
  p.cyl(graphite, .215, 2.506, -.312, .213, 1.988, 'x', 28)
  for (const x of [-.498, .963]) p.cyl(alloy, x, 2.506, -.312, .224, .065, 'x', 28)
  p.pipe(steel, .076, [1.296, 1.558, -.651], [1.469, 1.558, -.651], [1.469, 2.506, -.651],
    [1.469, 2.506, -.312], [1.19, 2.506, -.312])
  p.pipe(steel, .078, [-.769, 2.506, -.312], [-1.181, 2.506, -.312], [-1.181, 2.955, -.312])
  p.cyl(ink, -1.181, 2.956, -.312, .061, .005)
  p.cyl(ink, .449, 2.126, .147, .164, 1.222, 'x', 24)
  for (const x of [-.056, .955]) p.cyl(steel, x, 2.126, .147, .168, .049, 'x')
  p.pipe(graphite, .099, [-.128, 2.125, .147], [-.376, 2.125, .147], [-.376, 1.901, .147])
}
