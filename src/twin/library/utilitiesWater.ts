import { SphereGeometry } from 'three'
import { type Parts, pi, sides, ink, graphite, steel, alloy, enamel, white, amber, aqua,
  blue, red, ice, nameplate, dial, meter, handle } from '../geometryParts'
import { body, brass, cobalt, drive, frame, level, port, taper, teal, wheel } from './utilitiesParts'
import type { AssetDefinition } from './types'

function reverseOsmosis(p: Parts) {
  frame(p, 3.84, 1.34)
  for (const s of sides) {
    p.box(steel, .42 + s * 1.12, 1.12, -.48, .088, 2.04, .088)
    p.box(steel, .42 + s * 1.12, .14, 0, .103, .096, 1.25)
    p.cyl(blue, .42 + s * 1.39, 1.26, -.31, .056, 1.42)
    for (const y of [.65, 1.26, 1.87]) {
      p.box(steel, .42 + s * 1.12, y - .205, -.14, .085, .07, .73)
      p.cyl(alloy, .42 + s * 1.12, y, -.114, .207, .073, 'x', 32)
      p.cyl(cobalt, .42 + s * 1.29, y, -.114, .211, .117, 'x', 32)
      p.cyl(steel, .42 + s * 1.35, y, -.114, .158, .021, 'x', 24)
      p.pipe(blue, .048, [.42 + s * 1.33, y, -.114], [.42 + s * 1.39, y, -.114], [.42 + s * 1.39, y, -.31])
    }
  }
  for (const y of [.65, 1.26, 1.87]) {
    p.cyl(white, .42, y, -.114, .198, 2.53, 'x', 32)
    nameplate(p, 'RO-12', .44, y, .086, .076, teal)
  }
  p.box(graphite, -1.466, .201, 0, .562, .104, 1.26)
  p.cyl(blue, -1.47, .352, 0, .24, .21)
  p.cyl(alloy, -1.47, .772, 0, .183, .68)
  for (let i = 0; i <= 7; i++) p.cyl(steel, -1.47, .45 + i * .093, 0, .194, .018)
  p.cyl(blue, -1.47, 1.196, 0, .214, .241)
  drive(p, cobalt, -1.47, 1.585, 0, .209)
  port(p, blue, -1.47, .356, .57, .09, .44)
  p.pipe(blue, .061, [-1.47, .351, -.1], [-1.47, .351, -.31], [-.97, .351, -.31], [-.97, .62, -.31])
  port(p, teal, 1.81, .319, .55, .085, .86)
  p.cyl(teal, 1.81, .45, -.31, .052, .35)
  p.box(steel, -.42, .63, .49, .07, 1.05, .072)
  p.box(enamel, -.42, 1.545, .49, .818, 1.24, .18, .035)
  meter(p, -.42, 1.875, .586)
  for (const s of sides) {
    dial(p, -.42 + s * .19, 1.49, .6, .123)
    p.cyl(s > 0 ? red : aqua, -.42 + s * .19, 1.152, .597, .059, .065, 'z')
  }
}

function filter(p: Parts) {
  p.at(0, 1.495, 0, [0, 0, 0], () => body(p, teal, .859, 1.638))
  for (const s of sides) for (const t of sides) {
    p.cyl(teal, s * .48, .301, t * .48, .089, .596)
    p.cyl(graphite, s * .48, .024, t * .48, .149, .047)
  }
  port(p, teal, 0, 2.907, 0, .222, .171, 'y', true)
  p.rim(alloy, 0, 2.967, 0, .082, .014, 'z')
  port(p, steel, 0, 1.455, .989, .201, .19, 'z', true)
  p.pipe(alloy, .023, [-.122, 1.45, .997], [-.122, 1.45, 1.07], [.122, 1.45, 1.07], [.122, 1.45, .997])
  for (const s of sides) {
    const y = 1.426 + s * .717
    p.pipe(graphite, .079, [.41, y, .65], [.41, y, 1.062], [1.258, y, 1.062])
    port(p, steel, 1.313, y, 1.062, .083, .162, 'x')
    p.cyl(blue, 1.032, y, 1.062, .126, .128, 'x')
    p.cyl(brass, 1.032, y + .167, 1.062, .034, .143)
    wheel(p, red, 1.032, y + .249, 1.062, .143)
    p.cyl(brass, .19, y + .107, .907, .026, .283)
    p.cyl(brass, .19, y, .802, .034, .246, 'z')
    dial(p, .19, y + .232, .936, .112)
  }
  p.cyl(graphite, .72, 1.426, 1.062, .073, 1.44)
  for (const y of [1.18, 1.603]) {
    p.cyl(blue, .72, y, 1.062, .114, .158)
    p.box(amber, .816, y, 1.184, .258, .048, .057)
  }
  level(p, -.417, 1.56, .884, 1.14)
}

function dosing(p: Parts) {
  frame(p, 2.93, 1.68)
  p.box(steel, 0, .173, 0, 2.89, .042, 1.64)
  for (const s of sides) {
    const x = s * .68
    p.cyl(white, x, .765, -.19, .594, 1.117, 'y', 40)
    taper(p, white, x, 1.401, -.19, .472, .594, .163)
    for (const y of [.25, .43, 1.167, 1.31]) p.rim(enamel, x, y, -.19, .589, .025)
    p.cyl(teal, x + s * .265, 1.516, -.05, .148, .072, 'y', 24)
    p.cyl(steel, x - s * .111, 1.544, -.283, .202, .164)
    drive(p, blue, x - s * .111, 1.832, -.283, .154)
    level(p, x + s * .298, .82, .444, .806)
    nameplate(p, s < 0 ? 'PAC' : 'PAM', x, .91, .406, .082, teal)
    p.box(graphite, x, .252, .595, .433, .095, .393)
    p.box(s > 0 ? amber : blue, x, .433, .586, .382, .29, .322, .034)
    p.cyl(graphite, x, .43, .768, .121, .072, 'z')
    p.cyl(alloy, x, .43, .818, .087, .041, 'z')
    p.cyl(graphite, x, .435, .807, .041, .394)
    p.pipe(steel, .024, [x, .24, .807], [x - .259, .24, .807], [x - .259, .34, .807], [x - .259, .34, .25])
    p.pipe(teal, .026, [x, .61, .807], [x, .713, .807], [s * 1.358, .713, .807], [s * 1.358, 1.32, .807])
    port(p, steel, s * 1.358, 1.35, .807, .047, .1, 'y')
    p.cyl(brass, s * 1.358, 1.01, .807, .062, .093, 'y', 6)
    p.box(red, s * 1.358, 1.018, .873, .18, .04, .04)
  }
}

function uv(p: Parts) {
  frame(p, 3.28, 1.066)
  p.cyl(alloy, 0, .674, 0, .414, 2.929, 'x', 48)
  for (const s of sides) {
    p.box(steel, s * .983, .253, 0, .146, .208, .99)
    p.cyl(steel, s * .983, .674, 0, .431, .108, 'x', 40)
    p.cyl(steel, s * 1.446, .674, 0, .451, .112, 'x', 40)
    p.cyl(graphite, s * 1.462, .674, 0, .456, .018, 'x', 40)
    port(p, alloy, s * 1.096, 1.442, 0, .151, .405, 'y')
    for (let i = 0; i < 8; i++) {
      const a = pi * i / 4
      p.cyl(white, s * 1.533, .674 + .399 * Math.cos(a), .399 * Math.sin(a), .023, .072, 'x', 6)
    }
    for (let i = 0; i < 5; i++) {
      const y = .674 + .22 * Math.cos(2 * pi * i / 5), z = .22 * Math.sin(2 * pi * i / 5)
      p.cyl(graphite, s * 1.561, y, z, .077, .125, 'x', 8)
      p.cyl(0x5442ad, s * 1.65, y, z, .055, .109, 'x')
      p.hose(ink, .016, [s * 1.69, y, z], [s * 1.828, y, z - .12], [s * 1.687, .763, -.501],
        [s * .37, 1.086, -.417], [s * .32, 1.37, -.177])
    }
  }
  p.box(steel, 0, 1.115, 0, .654, .119, .27)
  p.box(enamel, 0, 1.496, 0, 1.052, .688, .411, .034)
  meter(p, -.157, 1.526, .213)
  for (let i = 0; i < 5; i++) p.cyl(ice, .298, 1.669 - i * .086, .214, .023, .029, 'z')
  p.cyl(steel, .376, .674, .463, .107, .168, 'z')
  p.cyl(0x5442ad, .376, .674, .553, .092, .048, 'z')
  p.hose(graphite, .017, [.376, .674, .558], [.645, .681, .598], [.737, 1.261, .284], [.506, 1.301, 0])
  nameplate(p, 'UV-1', -.419, .674, .417, .122, 0x5442ad)
}

function sewagePump(p: Parts) {
  for (let i = 0; i < 3; i++) p.at(0, 0, 0, [0, 2 * pi * i / 3, 0], () => {
    p.box(graphite, 0, .146, .479, .137, .29, .091)
    p.box(graphite, 0, .031, .479, .205, .061, .197)
  })
  p.cyl(graphite, 0, .193, 0, .391, .152, 'y', 32)
  p.cyl(blue, 0, .446, 0, .604, .392, 'y', 40)
  taper(p, blue, 0, .693, 0, .453, .602, .117)
  p.cyl(steel, 0, .29, 0, .631, .054, 'y', 40)
  p.pipe(blue, .18, [0, .448, .388], [.815, .448, .388], [.815, 1.003, .388])
  port(p, blue, .815, 1.032, .388, .186, .236, 'y')
  p.cyl(blue, 0, 1.264, 0, .449, 1.119, 'y', 40)
  for (const y of [.772, 1.769]) {
    p.cyl(graphite, 0, y, 0, .481, .086, 'y', 32)
    for (let i = 0; i < 8; i++) p.at(0, y, 0, [0, i * pi / 4, 0], () => {
      p.cyl(blue, .467, 0, 0, .053, .117)
      p.cyl(alloy, .467, .075, 0, .04, .043, 'y', 6)
    })
  }
  for (let i = 1; i < 16; i++) p.at(0, 1.252, 0, [0, i * pi / 8, 0], () =>
    p.box(blue, 0, 0, .467, .031, .875, .066))
  taper(p, blue, 0, 1.898, 0, .335, .455, .162)
  p.pipe(graphite, .049, [-.282, 1.939, 0], [-.282, 2.309, 0], [.282, 2.309, 0], [.282, 1.939, 0])
  p.cyl(brass, .068, 2.009, -.212, .09, .126, 'y', 6)
  p.hose(ink, .036, [.068, 2.054, -.212], [.12, 2.38, -.23], [.65, 2.217, -.419], [.711, .434, -.369],
    [1.066, .069, -.285], [1.222, .046, -.664])
  nameplate(p, 'W-12', 0, 1.269, .459, .088)
}

function screwPress(p: Parts) {
  frame(p, 4.17, 1.481)
  for (const s of sides) {
    for (const t of sides) p.box(steel, s * 1.758, .446, t * .635, .089, .628, .089)
    p.box(steel, s * 1.758, .406, 0, .095, .081, 1.321)
  }
  p.box(alloy, -.202, .682, 0, 3.586, .287, 1.392, .029)
  port(p, steel, -.408, .665, .896, .093, .287)
  p.box(steel, -1.512, 1.285, 0, .935, .958, 1.107)
  p.box(enamel, -1.512, 1.786, 0, .994, .062, 1.151)
  drive(p, cobalt, -1.51, 2.041, 0, .162)
  port(p, teal, -1.512, 1.314, .794, .126, .302)
  p.at(.255, 1.309, 0, [0, 0, .225], () => {
    p.box(steel, -.104, -.315, 0, 2.535, .069, 1.263)
    for (const s of sides) {
      const z = s * .313
      p.cyl(graphite, 0, 0, z, .224, 2.639, 'x', 32)
      for (let i = 0; i < 45; i++) p.cyl(i % 2 ? alloy : enamel, -1.205 + i * .054, 0, z, .258, .035, 'x', 24)
      for (const t of sides) p.cyl(steel, 0, t * .195, z + s * .201, .027, 2.643, 'x')
      p.box(blue, 1.393, 0, z, .307, .498, .491, .046)
      drive(p, blue, 1.772, 0, z, .177, -pi / 2)
      p.cyl(teal, 0, .417, z, .033, 2.651, 'x')
      for (let i = -4; i <= 4; i++) p.cyl(brass, i * .264, .368, z, .026, .081)
    }
    for (const x of [-1.173, .08, 1.21]) p.box(steel, x, .044, 0, .069, .812, 1.293)
  })
  p.at(1.741, .988, 0, [0, 0, -.537], () => {
    p.box(alloy, 0, 0, 0, 1.084, .046, 1.247)
    for (const s of sides) p.box(alloy, 0, .109, s * .601, 1.084, .208, .042)
  })
  for (const s of sides) p.box(steel, 1.348, 1.014, s * .578, .092, .638, .077)
  nameplate(p, 'SP-2', .816, .691, .706, .092)
}

function basin(p: Parts) {
  p.box(steel, 0, .063, 0, 5.32, .126, 3.412)
  p.box(0x168fa6, 0, .475, 0, 5.104, .71, 3.214)
  for (const s of sides) {
    p.box(enamel, s * 2.571, .539, 0, .151, .881, 3.36)
    p.box(enamel, 0, .539, s * 1.604, 5.02, .881, .15)
    p.box(alloy, 0, .964, s * 1.604, 5.303, .077, .216)
    for (let i = -2; i <= 2; i++) p.box(alloy, i * .981, .498, s * 1.701, .125, .854, .093)
  }
  // Air laterals end below the waterline. Small bright caps mark each diffuser plume.
  p.cyl(blue, 0, 1.182, -1.54, .109, 5.342, 'x')
  port(p, blue, 2.78, 1.182, -1.54, .113, .24, 'x')
  const bubble = new SphereGeometry(1, 8, 5)
  for (let i = -2; i <= 2; i++) {
    const x = .957 * i
    p.pipe(alloy, .053, [x, 1.182, -1.54], [x, 1.182, -.99], [x, .57, -.99])
    p.cyl(brass, x, 1.182, -1.263, .081, .129, 'z')
    p.box(red, x + .057, 1.278, -1.263, .231, .056, .064)
    p.box(steel, x, 1.063, -1.544, .083, .162, .127)
    for (let j = -1; j <= 1; j++) {
      const z = j * .766 + .213
      p.rim(aqua, x, .833, z, .304, .012)
      for (let k = 0; k < 16; k++) {
        const a = 2.4 * k + i + j, r = .074 * Math.sqrt(k)
        const size = .044 + .021 * Math.sin(1.6 * k)
        p.add(bubble, k % 3 ? 0x82e5ed : white, x + r * Math.cos(a), .838 + .038 * (k % 3),
          z + r * Math.sin(a), [size, size, size])
      }
    }
  }
  port(p, teal, -1.511, .582, 1.924, .159, .324)
  for (const x of [1.351, 1.801]) p.pipe(amber, .029, [x, .155, 1.872], [x, 1.396, 1.872],
    [x, 1.396, 1.563], [x, .951, 1.563])
  for (let i = 0; i < 5; i++) p.cyl(amber, 1.576, .203 + i * .217, 1.872, .022, .457, 'x')
}

function screen(p: Parts) {
  frame(p, 1.984, 1.862)
  for (const s of sides) {
    p.box(steel, s * .781, 1.443, -.693, .093, 2.612, .101)
    p.rod(steel, .045, [s * .781, .141, -.693], [s * .781, 1.933, -.175])
  }
  p.at(0, 1.66, 0, [-.436, 0, 0], () => {
    for (const s of sides) {
      p.box(teal, s * .746, 0, 0, .13, 3.437, .357)
      p.box(alloy, s * .746, 0, .183, .154, 3.445, .041)
      p.cyl(steel, 0, s * 1.566, 0, .166, 1.697, 'x', 28)
      for (const t of sides) p.cyl(graphite, t * .837, s * 1.566, 0, .101, .112, 'x')
    }
    for (let i = -8; i <= 8; i++) p.box(alloy, i * .079, 0, .103, .04, 3.102, .098)
    for (let i = -3; i <= 3; i++) {
      p.box(graphite, 0, .444 * i, .176, 1.407, .057, .055)
      for (let j = -8; j <= 8; j++) p.box(amber, .079 * j, .444 * i, .243, .041, .041, .12)
    }
    p.box(teal, 0, 1.593, 0, 1.693, .391, .478, .043)
    nameplate(p, 'BS-1', 0, 1.587, .247, .113)
    p.box(blue, 1.008, 1.596, 0, .32, .421, .395, .046)
    drive(p, cobalt, 1.009, 2.033, 0, .182)
  })
  p.at(0, 2.373, -.984, [.569, 0, 0], () => {
    p.box(alloy, 0, 0, 0, 1.388, .055, 1.104)
    for (const s of sides) p.box(steel, s * .668, .127, 0, .051, .254, 1.104)
  })
}

function clarifier(p: Parts) {
  p.cyl(steel, 0, .061, 0, 3.134, .122, 'y', 80)
  p.cyl(enamel, 0, .458, 0, 3.071, .703, 'y', 80)
  p.cyl(0x247e94, 0, .811, 0, 2.927, .047, 'y', 80)
  p.rim(alloy, 0, .834, 0, 3.011, .084, 'y', 80)
  p.rim(steel, 0, .858, 0, 2.639, .042, 'y', 80)
  p.cyl(teal, 0, .928, 0, .719, .205, 'y', 48)
  p.cyl(0x155369, 0, 1.031, 0, .664, .01, 'y', 48)
  p.cyl(steel, 0, 1.118, 0, .342, .529, 'y', 32)
  p.box(graphite, 0, 1.295, 0, 6.202, .149, .57)
  for (const s of sides) {
    p.box(steel, s * 2.974, 1.142, 0, .389, .178, .666)
    for (const t of sides) p.cyl(ink, s * 2.974, 1.022, t * .191, .117, .265, 'x')
    for (const y of [1.593, 1.84]) p.cyl(amber, 0, y, s * .264, .019, 6.177, 'x')
    for (let i = -6; i <= 6; i++) p.cyl(amber, i * .51, 1.584, s * .264, .017, .532)
    for (let i = -5; i <= 5; i++) p.rod(steel, .022, [i * .497, 1.233, s * .208],
      [(i + .5) * .497, .766, s * .208])
    p.box(teal, 0, .916, s * .212, 5.029, .167, .037)
  }
  p.box(blue, 0, 1.528, 0, .485, .33, .439, .039)
  drive(p, blue, 0, 1.956, 0, .191)
  port(p, teal, 0, .467, 3.47, .188, .548)
  p.box(steel, -2.977, .819, -1.141, .522, .089, 2.302)
  for (const x of [-3.188, -2.775]) p.box(steel, x, .421, -2.169, .064, .834, .076)
  p.box(enamel, -2.984, 1.217, -2.078, .457, .729, .298)
  handle(p, -2.839, 1.182, -1.923)
}

function flowMeter(p: Parts) {
  for (const s of sides) {
    port(p, cobalt, s * 1.172, .664, 0, .408, .829, s > 0 ? 'x' : '-x')
    p.cyl(steel, s * .537, .664, 0, .574, .064, 'x', 40)
    p.cyl(alloy, s * .818, .664, 0, .421, .034, 'x', 40)
  }
  p.cyl(cobalt, 0, .664, 0, .558, 1.061, 'x', 48)
  p.box(cobalt, 0, 1.207, 0, .408, .144, .332, .037)
  p.cyl(alloy, 0, 1.368, 0, .118, .281)
  p.cyl(steel, 0, 1.417, 0, .136, .044, 'y', 8)
  p.cyl(cobalt, 0, 1.861, 0, .391, .627, 'z', 40)
  for (const s of sides) {
    p.cyl(graphite, 0, 1.861, s * .312, .42, .127, 'z', 40)
    p.cyl(steel, s * .418, 1.861, -.063, .097, .175, 'x', 6)
    p.cyl(ink, s * .519, 1.861, -.063, .073, .084, 'x')
    p.cyl(steel, 0, .664, s * .576, .129, .103, 'z', 8)
    p.cyl(brass, 0, .664, s * .64, .073, .043, 'z', 6)
  }
  p.cyl(white, 0, 1.861, .381, .372, .026, 'z', 40)
  meter(p, 0, 1.861, .403, 1.17)
  nameplate(p, 'FM', 0, .967, .489, .071)
}

function gate(p: Parts) {
  for (const s of sides) port(p, blue, s * 1.043, .631, 0, .396, .938, s > 0 ? 'x' : '-x')
  p.add(new SphereGeometry(1, 40, 20), blue, 0, .655, 0, [.581, .617, .536])
  p.box(blue, 0, 1.026, 0, .662, .488, .997, .15)
  for (const s of sides) {
    p.box(blue, 0, 1.278 + s * .062, 0, .878, .104, 1.215, .037)
    for (const t of sides) for (const z of [-.496, 0, .496]) {
      p.cyl(alloy, t * .345, 1.279 + .133 * s, z, .051, .061, 'y', 6)
    }
    p.pipe(blue, .064, [0, 1.453, s * .386], [0, 1.651, s * .386],
      [0, 2.121, s * .221], [0, 2.121, 0])
  }
  p.box(ink, 0, 1.279, 0, .853, .021, 1.194)
  taper(p, blue, 0, 1.491, 0, .186, .371, .224)
  p.cyl(brass, 0, 1.673, 0, .146, .177, 'y', 8)
  p.cyl(alloy, 0, 2.191, 0, .061, .976)
  for (let i = 0; i < 24; i++) p.cyl(steel, 0, 1.781 + i * .038, 0, .067, .013)
  p.cyl(blue, 0, 2.138, 0, .17, .202)
  wheel(p, red, 0, 2.358, 0, .687)
  nameplate(p, 'DN-100', 0, .729, .533, .083)
}

const category = '水处理设备'
export const waterAssets: AssetDefinition[] = [
  { id: 'ro-skid', name: '反渗透水处理机组', category, build: reverseOsmosis, parts: {
    高压泵: [-1.47, 1.565, .298], 操作屏: [-.421, 1.875, .625], 压力表: [-.225, 1.491, .64],
    膜压力容器: [.785, 1.873, .079], 端盖: [1.78, 1.269, -.061], 产水口: [1.81, .317, .557],
  } },
  { id: 'sand-filter', name: '多介质过滤罐', category, build: filter, parts: {
    装料口: [.17, 2.905, .208], 进水阀: [1.023, 2.39, 1.06], 压力表: [.19, 2.375, .969],
    液位计: [-.417, 1.577, .919], 检修人孔: [0, 1.451, 1.074], 出水法兰: [1.314, .709, 1.063],
  } },
  { id: 'dosing-unit', name: '加药装置', category, build: dosing, parts: {
    搅拌电机: [-.573, 1.832, -.064], 溶药桶: [-.692, .919, .417], 计量泵: [.677, .437, .839],
    液位计: [.978, .92, .48], 加药管: [1.358, 1.349, .83],
  } },
  { id: 'uv-disinfector', name: '紫外消毒器', category, build: uv, parts: {
    进水法兰: [-1.097, 1.443, 0], 反应腔: [-.465, .674, .42], 紫外强度探头: [.375, .68, .579],
    灯管接头: [1.705, .742, .209], 控制箱: [0, 1.51, .236], 出水口: [1.097, 1.443, 0],
  } },
  { id: 'submersible-pump', name: '潜水排污泵', category, build: sewagePump, parts: {
    吊环: [0, 2.311, .049], 电源线: [.655, 2.215, -.387], 潜水电机: [.122, 1.237, .442],
    排水口: [.817, 1.032, .388], 泵壳: [-.068, .472, .594],
  } },
  { id: 'screw-press', name: '叠螺污泥脱水机', category, build: screwPress, parts: {
    絮凝搅拌机: [-1.508, 2.045, .231], 进泥口: [-1.509, 1.316, .801], 叠螺筒: [.628, 1.398, .567],
    滤液出口: [-.409, .665, .903], 减速电机: [1.986, 1.705, .558], 排泥槽: [2.118, .882, .62],
  } },
  { id: 'aeration-basin', name: '曝气池', category, build: basin, parts: {
    供气总管: [2.764, 1.181, -1.508], 支管阀门: [-1.913, 1.283, -1.259],
    曝气区: [.023, .862, .227], 进水口: [-1.508, .586, 1.928], 检修梯: [1.577, .856, 1.883],
  } },
  { id: 'bar-screen', name: '格栅除污机', category, build: screen, parts: {
    驱动电机: [1.01, 3.586, -.606], 传动罩: [0, 3.207, -.439], 耙齿: [.236, 1.775, .267],
    栅条: [-.234, 1.127, .413], 支撑立柱: [.785, 1.095, -.654],
  } },
  { id: 'clarifier', name: '辐流沉淀池', category, build: clarifier, parts: {
    中心驱动: [0, 1.96, .269], 工作桥: [1.505, 1.302, .278], 周边滚轮: [2.978, 1.028, .302],
    溢流堰: [1.419, .876, 2.222], 排泥口: [0, .467, 3.484],
  } },
  { id: 'water-meter', name: '电磁流量计', category, build: flowMeter, parts: {
    转换器: [0, 1.859, .456], 电缆接头: [.536, 1.863, -.021], 励磁线圈外壳: [-.266, .718, .554],
    电极座: [0, .665, .658], 测量管法兰: [1.174, .632, .344],
  } },
  { id: 'gate-valve', name: '明杆闸阀', category, build: gate, parts: {
    手轮: [.64, 2.385, .368], 明杆: [.016, 1.959, .065], 阀盖: [.29, 1.339, .613],
    阀体: [.104, .727, .54], 连接法兰: [1.051, .655, .495],
  } },
]


