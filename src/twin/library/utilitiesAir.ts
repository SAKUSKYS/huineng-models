import { CylinderGeometry, RingGeometry, Shape, ExtrudeGeometry } from 'three'
import { type Parts, pi, sides, ink, graphite, steel, alloy, enamel, white, amber,
  blue, red, nameplate, dial, meter, handle, warning, fan, louver } from '../geometryParts'
import { body, brass, copper, cobalt, drive, frame, port, taper, teal, wheel } from './utilitiesParts'
import type { AssetDefinition } from './types'

// Four flanged sides leave the duct passage open, including from the back.
function duct(p: Parts, w: number, h: number, d: number) {
  for (const s of sides) {
    p.box(alloy, s * (w / 2 + .024), 0, 0, .048, h, d)
    p.box(alloy, 0, s * (h / 2 + .024), 0, w + .096, .048, d)
    for (const t of sides) {
      p.box(steel, 0, s * (h / 2 + .063), t * d / 2, w + .252, .126, .041)
      p.box(steel, s * (w / 2 + .063), 0, t * d / 2, .126, h, .041)
      for (const k of [-1, 0, 1]) {
        p.cyl(graphite, w * .48 * k, s * (h / 2 + .063), t * (d / 2 + .024), .027, .033, 'z', 6)
        p.cyl(graphite, s * (w / 2 + .063), h * .415 * k, t * (d / 2 + .024), .027, .033, 'z', 6)
      }
    }
  }
}

function airHandler(p: Parts) {
  frame(p, 4.827, 1.836)
  p.box(steel, 0, 1.116, 0, 4.791, 1.9, 1.791)
  for (const s of sides) {
    for (const [x, w] of [[-1.807, 1.099], [-.674, 1.069], [.468, 1.105], [1.72, 1.274]]) {
      p.box(white, x, 1.112, s * .904, w, 1.762, .106, .017)
      p.box(enamel, x, 2.079, 0, w, .087, 1.758, .018)
      p.box(teal, x, 1.849, s * .961, w, .079, .018)
    }
    p.box(blue, 0, 2.042, s * .909, 4.894, .1, .122)
    p.box(blue, s * 2.401, 1.132, s * .909, .098, 1.889, .122)
  }
  louver(p, -1.801, 1.076, .968, .853, .982, 11)
  for (const x of [-.69, 1.72]) {
    handle(p, x + .349, 1.084, .968)
    for (const y of [.572, 1.526]) p.box(steel, x - .47, y, .974, .088, .173, .051)
    p.cyl(steel, x - .045, 1.304, .974, .199, .061, 'z', 32)
    p.cyl(ink, x - .045, 1.304, 1.006, .159, .012, 'z', 32)
    p.cyl(0x22576a, x - .045, 1.304, 1.014, .125, .007, 'z', 32)
  }
  nameplate(p, 'AHU-1', 1.696, .66, .962, .103, teal)
  for (const s of sides) {
    port(p, s > 0 ? red : blue, .362, 1.133 + s * .462, 1.326, .094, .429)
    p.cyl(steel, .362, 1.133 + s * .462, .99, .169, .078, 'z')
  }
  dial(p, .71, 1.192, .989, .119)
  p.pipe(alloy, .047, [.643, .395, .91], [.643, .395, 1.247], [.643, .104, 1.247],
    [.981, .104, 1.247], [.981, .216, 1.247], [1.285, .216, 1.247])
  p.at(2.571, 1.127, 0, [0, pi / 2, 0], () => {
    duct(p, 1.267, 1.193, .458)
    louver(p, 0, 0, -.125, 1.257, 1.184, 9)
  })
}

function coil(p: Parts) {
  p.box(alloy, 0, .575, -.417, 3.918, 1.045, 1.058, .023)
  p.box(steel, 0, .107, -.279, 4.124, .167, 1.477, .048)
  p.box(ink, 0, .652, .119, 3.692, .746, .034)
  for (let i = -42; i <= 42; i++) p.box(steel, i * .043, .652, .145, .017, .73, .047)
  for (const s of sides) {
    for (const z of [-.794, .099]) {
      p.box(steel, s * 2.062, 1.065, z, .297, .059, .259)
      p.cyl(ink, s * 2.127, 1.097, z, .049, .009)
    }
    port(p, brass, 2.349, .654 + s * .281, -.679, .093, .502, 'x')
    p.at(s * .813, .649, .685, [0, 0, 0], () => {
      p.cyl(enamel, 0, 0, 0, .501, 1.097, 'x', 40)
      p.box(enamel, 0, -.217, -.362, 1.096, .569, .437)
      for (const t of sides) {
        p.cyl(steel, t * .548, 0, 0, .517, .067, 'x', 40)
        p.cyl(ink, t * .584, 0, 0, .438, .017, 'x', 40)
        p.rotor('x', 18, r => {
          for (let i = 0; i < 24; i++) r.at(t * .602, 0, 0, [i * pi / 12, 0, 0], () =>
            r.box(alloy, 0, .349, 0, .039, .148, .034))
          r.cyl(graphite, t * .614, 0, 0, .159, .056, 'x')
        })
      }
    })
  }
  p.cyl(blue, 0, .649, .685, .254, .391, 'x', 32)
  p.cyl(steel, 0, .649, .685, .078, .531, 'x')
  p.box(white, 1.758, .696, .261, .417, .656, .382, .037)
  warning(p, 1.758, .739, .458)
  p.hose(ink, .022, [0, .649, .874], [0, .19, 1.011], [1.558, .146, .998], [1.782, .446, .386])
  p.cyl(white, 2.21, .112, .249, .074, .362, 'x')
  p.cyl(ink, 2.394, .112, .249, .058, .012, 'x')
}

function heatPump(p: Parts) {
  frame(p, 3.322, 1.532)
  p.box(white, 0, 1.305, 0, 3.301, 2.282, 1.492, .077)
  p.box(graphite, 0, 2.424, 0, 3.332, .099, 1.549, .036)
  p.box(white, 0, 2.496, 0, 3.384, .079, 1.591, .026)
  for (const s of sides) {
    p.box(ink, s * .677 - .262, 1.415, .753, 1.288, 1.791, .036)
    for (let i = -15; i <= 15; i++) p.box(steel, s * .677 - .262 + i * .04, 1.415, .778, .016, 1.764, .026)
    for (let i = -3; i <= 3; i++) p.box(graphite, s * .677 - .262, 1.415 + i * .221, .79, 1.28, .032, .032)
    fan(p, s * .788, 2.551, 0, .671)
    p.at(s * 1.652, 1.521, 0, [0, s * pi / 2, 0], () => louver(p, 0, 0, 0, 1.18, 1.434, 18))
  }
  p.box(enamel, 1.351, 1.413, .765, .502, 1.824, .081, .018)
  meter(p, 1.352, 1.947, .819, .757)
  handle(p, 1.479, 1.221, .82)
  warning(p, 1.279, .796, .815, .85)
  nameplate(p, 'HP-12', -.921, .333, .749, .118, teal)
  for (const s of sides) port(p, s > 0 ? red : blue, 1.874, .485, s * .292, .099, .292, 'x')
}

function chiller(p: Parts) {
  frame(p, 4.393, 2.186)
  for (const s of sides) {
    const z = s * .519
    p.cyl(s > 0 ? graphite : teal, 0, .838, z, .499, 3.835, 'x', 40)
    for (const t of sides) {
      p.cyl(steel, 1.888 * t, .838, z, .553, .193, 'x', 40)
      port(p, teal, t * 2.052, .838, z, .354, .202, t > 0 ? 'x' : '-x', true)
      port(p, steel, t * 2.461, .871, z, .184, .511, t > 0 ? 'x' : '-x')
      p.box(steel, t * 1.463, .31, z, .151, .349, .921)
      p.cyl(steel, t * 1.463, .838, z, .514, .119, 'x', 32)
    }
    p.box(steel, s * .625, 1.342, 0, .213, .138, 1.562)
  }
  p.box(teal, 0, 1.508, 0, 1.829, .201, .633)
  p.cyl(teal, .326, 1.869, 0, .418, 1.755, 'x', 40)
  for (let i = 0; i < 9; i++) p.cyl(teal, .196 + i * .108, 1.869, 0, .452, .057, 'x', 36)
  p.cyl(steel, 1.223, 1.869, 0, .36, .122, 'x', 32)
  drive(p, teal, -1.047, 1.869, 0, .373, pi / 2)
  p.box(white, -.788, 1.815, .806, 1.011, .917, .392, .036)
  meter(p, -.843, 1.908, 1.021, 1.136)
  warning(p, -.481, 1.576, 1.012, .727)
  p.pipe(graphite, .143, [-.27, 2.111, 0], [-.27, 2.589, 0], [.491, 2.589, 0],
    [.491, 2.589, .601], [.491, 1.133, .601])
  p.cyl(steel, .491, 1.628, .601, .174, .082)
  p.pipe(copper, .083, [1.229, 1.871, 0], [1.625, 1.871, 0], [1.625, 1.871, -.521], [1.625, 1.211, -.521])
  for (const x of [.948, 1.296]) {
    p.cyl(brass, x, 1.431, .71, .042, .379)
    dial(p, x, 1.669, .716, .123)
  }
  nameplate(p, 'CH-1', .521, .842, 1.021, .15, teal)
}

function axial(p: Parts) {
  for (const s of sides) {
    p.box(graphite, s * .796, .062, 0, .323, .122, 1.164)
    p.box(teal, s * .796, .376, 0, .111, .618, .757)
  }
  p.at(0, 1.282, 0, [0, 0, 0], () => {
    const tube = new CylinderGeometry(1, 1, 1, 56, 1, true)
    p.add(tube, teal, 0, 0, 0, [1.097, 1.216, 1.097], [pi / 2, 0, 0])
    const liner = tube.clone()
    const index = liner.getIndex()!
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      index.setX(i, index.getX(i + 1))
      index.setX(i + 1, a)
    }
    liner.computeVertexNormals()
    p.add(liner, graphite, 0, 0, 0, [1.04, 1.216, 1.04], [pi / 2, 0, 0])
    for (const s of sides) {
      p.add(new RingGeometry(1.039, 1.181, 56), teal, 0, 0, s * .608, [1, 1, 1], [0, s < 0 ? pi : 0, 0])
      p.rim(teal, 0, 0, s * .599, 1.168, .023, 'z', 56)
      for (let i = 0; i < 12; i++) p.at(0, 0, s * .621, [0, 0, pi * i / 6], () =>
        p.cyl(alloy, 1.111, 0, 0, .035, .044, 'z', 6))
    }
    p.cyl(graphite, 0, 0, -.234, .287, .691, 'z', 36)
    for (let i = 0; i < 4; i++) p.at(0, 0, -.364, [0, 0, i * pi / 2], () =>
      p.box(steel, .607, 0, 0, .9, .046, .138))
    const blade = new Shape()
    blade.moveTo(.159, -.082)
    blade.quadraticCurveTo(.551, -.324, .964, -.271)
    blade.quadraticCurveTo(1.038, -.127, .969, .071)
    blade.quadraticCurveTo(.661, .043, .164, .123)
    blade.closePath()
    const foil = new ExtrudeGeometry(blade, { depth: .039, bevelEnabled: false, curveSegments: 9 })
    p.rotor('z', -55, r => {
      for (let i = 0; i < 7; i++) r.at(0, 0, .285, [0, 0, i * 2 * pi / 7], () =>
        r.add(foil, alloy, 0, 0, 0, [1, 1, 1], [.584, 0, 0]))
      r.cyl(steel, 0, 0, .26, .247, .403, 'z', 32)
      r.cyl(amber, 0, 0, .472, .179, .042, 'z', 32)
    })
    for (let i = 1; i <= 5; i++) p.rim(graphite, 0, 0, .594, .192 * i, .012, 'z', 48)
    for (let i = 0; i < 4; i++) p.at(0, 0, .571, [0, 0, pi / 8 + i * pi / 4], () =>
      p.box(graphite, 0, 0, 0, 2.143, .019, .022))
    p.box(teal, 1.118, .051, 0, .252, .454, .392, .031)
    warning(p, 1.146, .065, .199, .727)
  })
}

function damper(p: Parts) {
  p.at(0, 1.026, 0, [0, 0, 0], () => {
    duct(p, 2.64, 1.8, .638)
    for (let i = -2; i <= 2; i++) {
      const y = i * .36
      p.cyl(graphite, .077, y, 0, .042, 2.958, 'x')
      p.at(0, y, 0, [i % 2 ? -.672 : .672, 0, 0], () => {
        p.box(enamel, 0, 0, 0, 2.616, .364, .049, .017)
        p.box(steel, 0, 0, .032, 2.593, .057, .037)
        p.box(ink, 0, .178, 0, 2.599, .025, .066)
      })
      p.rod(brass, .03, [1.498, y, 0], [1.498, y + .079, i % 2 ? -.128 : .128])
      p.cyl(steel, 1.517, y + .079, i % 2 ? -.128 : .128, .041, .097, 'x')
    }
    for (const s of sides) p.cyl(steel, 1.526, .082, s * .128, .019, s > 0 ? 1.468 : .743)
    p.box(graphite, 1.661, .141, 0, .226, .75, .453, .023)
    p.box(0xf78b23, 1.792, .187, 0, .134, .638, .442, .028)
    p.cyl(ink, 1.876, 0, 0, .141, .09, 'x')
    p.cyl(alloy, 1.928, 0, 0, .087, .034, 'x', 6)
    p.hose(ink, .026, [1.725, -.177, 0], [1.764, -.597, .135], [1.662, -.813, .063], [1.513, -.814, -.374])
  })
}

function circulation(p: Parts) {
  p.box(graphite, 0, .065, 0, 1.286, .131, .937, .039)
  for (const s of sides) {
    port(p, teal, s * 1.206, .551, 0, .238, 1.045, s > 0 ? 'x' : '-x')
    for (const t of sides) p.cyl(alloy, s * .542, .152, t * .351, .053, .064, 'y', 6)
  }
  p.cyl(teal, 0, .451, 0, .484, .652, 'y', 40)
  taper(p, teal, 0, .849, 0, .318, .486, .198)
  p.cyl(graphite, 0, .965, 0, .366, .066, 'y', 32)
  p.cyl(steel, 0, 1.195, 0, .136, .423)
  for (let i = 0; i < 4; i++) p.at(0, 1.19, 0, [0, pi / 4 + i * pi / 2, 0], () =>
    p.box(teal, .277, 0, 0, .106, .435, .094))
  p.cyl(teal, 0, 1.424, 0, .411, .107, 'y', 32)
  drive(p, cobalt, 0, 1.996, 0, .384)
  p.cyl(brass, .768, .919, 0, .027, .329)
  dial(p, .768, 1.131, .034, .132)
  nameplate(p, 'P-2', 0, .508, .489, .091)
  p.cyl(brass, 0, .254, .502, .058, .091, 'z', 6)
}

function expansion(p: Parts) {
  const ruby = 0xb82b36
  p.at(0, 1.377, 0, [0, 0, 0], () => body(p, ruby, .817, 1.281))
  for (const y of [1.319, 1.429]) p.rim(ruby, 0, y, 0, .808, .044, 'y', 48)
  p.cyl(steel, 0, 1.374, 0, .839, .044, 'y', 48)
  for (let i = 0; i < 3; i++) p.at(0, 0, 0, [0, 2 * pi * i / 3, 0], () => {
    p.box(ruby, 0, .334, -.587, .181, .629, .114)
    p.box(graphite, 0, .037, -.614, .281, .074, .291)
  })
  p.cyl(brass, 0, 2.502, 0, .079, .157, 'y', 6)
  p.cyl(ink, 0, 2.602, 0, .061, .083)
  p.cyl(steel, 0, .292, 0, .314, .114, 'y', 32)
  p.pipe(steel, .086, [0, .295, 0], [0, .166, 0], [0, .166, .907])
  port(p, steel, 0, .166, .977, .094, .217)
  p.cyl(brass, 0, .275, .709, .029, .219)
  dial(p, 0, .455, .736, .121)
  nameplate(p, 'V-100', 0, 1.768, .822, .118)
}

function manifold(p: Parts) {
  for (const s of sides) {
    p.box(graphite, s * 1.495, .053, 0, .334, .106, 1.024)
    p.box(steel, s * 1.495, .925, -.302, .119, 1.794, .121)
    for (const y of [.291, 1.317]) p.box(steel, s * 1.495, y, 0, .128, .092, .716)
  }
  for (const s of sides) {
    const y = 1.083 + s * .514, paint = s > 0 ? red : blue
    p.cyl(paint, 0, y, 0, .254, 3.766, 'x', 40)
    for (const t of sides) p.cyl(steel, t * 1.495, y, 0, .268, .103, 'x', 32)
    port(p, paint, 2.198, y, 0, .162, .379, 'x')
    port(p, steel, -1.933, y, 0, .174, .112, '-x', true)
    for (let i = -2; i <= 2; i++) {
      const x = .567 * i
      port(p, steel, x, y, .815, .093, .631)
      p.cyl(brass, x, y, .513, .128, .179, 'z', 8)
      p.cyl(brass, x, y + .171, .513, .036, .159)
      wheel(p, paint, x, y + .266, .513, .14)
    }
    p.cyl(brass, 1.688, y + .327, 0, .029, .217)
    dial(p, 1.688, y + .481, .039, .133)
  }
}

function humidifier(p: Parts) {
  p.box(steel, 0, 1.264, -.401, 1.852, 2.528, .091)
  for (const s of sides) {
    p.box(enamel, s * .888, 1.264, .019, .077, 2.528, .929)
    p.box(enamel, 0, 1.264 + s * 1.224, .019, 1.837, .077, .929)
  }
  p.box(white, .594, 1.264, .023, .613, 2.401, .889, .023)
  meter(p, .585, 1.796, .48, .955)
  warning(p, .585, 1.217, .482, 1.112)
  louver(p, .594, .411, .477, .429, .349, 6)
  p.cyl(white, -.284, 1.109, .053, .461, 1.253, 'y', 40)
  taper(p, white, -.284, .401, .053, .461, .217, .166)
  taper(p, enamel, -.284, 1.816, .053, .334, .461, .179)
  for (const y of [.497, 1.696]) p.cyl(steel, -.284, y, .053, .476, .047, 'y', 40)
  for (let i = -1; i <= 1; i++) {
    const x = -.284 + i * .198
    p.cyl(brass, x, 1.948, .257, .057, .123, 'y', 6)
    p.hose([red, amber, graphite][i + 1], .024, [x, 1.956, .26], [x, 2.151 + .068 * i, .268],
      [.155, 2.181 + .068 * i, .32], [.316, 2.078 + .073 * i, .32])
  }
  p.cyl(graphite, -.284, 2.286, -.052, .113, .799)
  for (const y of [1.996, 2.552]) p.cyl(alloy, -.284, y, -.052, .125, .068)
  port(p, steel, -.284, 2.747, -.052, .107, .129, 'y')
  p.cyl(teal, -.284, .234, .056, .137, .234)
  p.pipe(blue, .036, [-.284, .238, .055], [-.661, .238, .055], [-.661, -.203, .055])
  p.cyl(steel, -.284, .018, .056, .079, .389)
  nameplate(p, 'EH-2', -.284, 1.177, .517, .103, teal)
}

function ductHeater(p: Parts) {
  p.at(0, .956, 0, [0, 0, 0], () => {
    duct(p, 2.617, 1.66, 1.201)
    for (const s of sides) {
      p.box(steel, s * .656, 0, 0, .056, 1.659, .729)
      for (let i = -1; i <= 1; i++) {
        const y = i * .551, z = s * .245
        p.pipe(copper, .049, [1.426, y - .135, z], [-1.153, y - .135, z], [-1.153, y + .135, z], [1.426, y + .135, z])
        for (const t of sides) {
          p.cyl(white, 1.214, y + t * .135, z, .087, .234, 'x')
          for (let k = -9; k <= 9; k++) p.cyl(steel, k * .107, y + t * .135, z, .104, .016, 'x', 12)
        }
      }
    }
    p.box(enamel, 1.638, 0, 0, .591, 1.617, .989, .026)
    p.box(white, 1.645, 0, .506, .606, 1.633, .062, .017)
    warning(p, 1.654, .213, .541, 1.267)
    p.cyl(graphite, 1.642, -.319, .553, .109, .078, 'z')
    p.cyl(red, 1.642, -.319, .615, .085, .072, 'z')
    for (const z of [-.293, 0, .293]) {
      p.cyl(steel, 1.781, .889, z, .077, .177, 'y', 6)
      p.cyl(ink, 1.781, .986, z, .058, .066)
    }
    p.box(graphite, 0, .946, 0, .479, .163, .296, .024)
    p.cyl(brass, 0, .714, 0, .025, .338)
    p.hose(ink, .022, [.231, .969, 0], [.602, 1.024, 0], [1.481, 1.063, 0], [1.781, .999, 0])
  })
}

const category = '暖通设备'
export const airAssets: AssetDefinition[] = [
  { id: 'ahu', name: '组合式空气处理机组', category, build: airHandler, parts: {
    回风百叶: [-1.806, 1.076, .994], 过滤段检修门: [-.761, 1.308, 1.017],
    盘管进水口: [.366, .668, 1.334], 压差表: [.71, 1.193, 1.029],
    风机段观察窗: [1.679, 1.311, 1.018], 送风法兰: [2.812, 1.741, .613],
  } },
  { id: 'fan-coil', name: '风机盘管', category, build: coil, parts: {
    离心风机: [-.877, .715, 1.176], 双轴电机: [0, .667, .945], 接线盒: [1.765, .741, .461],
    盘管接头: [2.352, .937, -.679], 凝水出口: [2.399, .112, .252],
  } },
  { id: 'heat-pump', name: '空气源热泵', category, build: heatPump, parts: {
    顶出风机: [.794, 2.701, .015], 翅片换热器: [-.894, 1.337, .783], 控制面板: [1.352, 1.947, .856],
    侧面进风口: [1.687, 1.276, 0], 热水出口: [1.876, .484, .292],
  } },
  { id: 'screw-chiller', name: '水冷螺杆冷水机', category, build: chiller, parts: {
    螺杆压缩机: [.907, 1.951, .398], 控制柜: [-.842, 1.911, 1.076], 吸气管: [.487, 2.419, .743],
    蒸发器: [.504, .82, 1.033], 冷冻水接口: [2.466, .871, .52], 冷却水接口: [2.464, .875, -.522],
  } },
  { id: 'axial-fan', name: '轴流风机', category, build: axial, parts: {
    叶轮: [.478, 1.206, .279], 轮毂: [.04, 1.313, .496], 防护网: [-.763, 1.281, .598],
    风筒: [.848, 1.969, -.112], 接线盒: [1.158, 1.332, .198], 支脚: [.801, .069, .585],
  } },
  { id: 'air-damper', name: '电动风阀', category, build: damper, parts: {
    调节叶片: [-.644, 1.073, .066], 阀轴: [.678, .668, .047], 法兰框: [-.602, 1.987, .34],
    连杆: [1.525, 1.822, .127], 电动执行器: [1.798, 1.28, .226],
  } },
  { id: 'cooling-pump', name: '立式管道循环泵', category, build: circulation, parts: {
    驱动电机: [.21, 2.279, .301], 联轴器: [0, 1.182, .137], 泵壳: [0, .516, .498],
    进口法兰: [-1.169, .552, .359], 出口法兰: [1.205, .547, .251], 出口压力表: [.767, 1.132, .083],
  } },
  { id: 'expansion-tank', name: '隔膜膨胀罐', category, build: expansion, parts: {
    充气阀: [0, 2.58, .055], 气室外壳: [.531, 1.831, .622], 罐体接缝: [.611, 1.374, .578],
    水室外壳: [-.264, 1.022, .774], 压力表: [0, .456, .778], 接管法兰: [0, .166, .984],
  } },
  { id: 'manifold', name: '集分水器', category, build: manifold, parts: {
    供水总管: [-1.335, 1.65, .238], 回水总管: [-.342, .627, .254], 支路阀门: [.568, 1.863, .516],
    支路法兰: [.567, .567, .821], 供水压力表: [1.688, 2.075, .085], 回水口: [2.207, .57, .012],
  } },
  { id: 'humidifier', name: '电极式加湿器', category, build: humidifier, parts: {
    蒸汽出口: [-.28, 2.747, -.045], 电极接线端: [-.48, 1.952, .316], 蒸汽发生筒: [-.288, 1.179, .527],
    控制屏: [.587, 1.797, .522], 排水阀: [-.288, .236, .19],
  } },
  { id: 'duct-heater', name: '风管电加热器', category, build: ductHeater, parts: {
    翅片电热管: [.334, 1.091, .301], 支撑板: [-.63, .971, .352], 温控器: [0, 1.901, .149],
    接线端子箱: [1.653, 1.173, .547], 复位按钮: [1.641, .636, .65],
  } },
]


