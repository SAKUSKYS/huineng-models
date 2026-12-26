import * as T from 'three'
import { type Parts, pi, sides, ink, graphite, steel, alloy, enamel, white, amber, aqua,
  blue, red, warning, nameplate, dial, meter, louver } from '../geometryParts'
import type { AssetDefinition } from './types'

const brass = 0xd6a451, copper = 0xd28348, teal = 0x168991, vermilion = 0xe43828

// Vessel axis is local Y. The two spun heads share the barrel's tangent.
function vessel(p: Parts, color: number, r: number, length: number) {
  p.cyl(color, 0, 0, 0, r, length, 'y', 48)
  const head = new T.SphereGeometry(1, 48, 8, 0, 2 * pi, 0, pi / 2)
  for (const s of sides) {
    p.add(head, color, 0, s * length / 2, 0, [r, .54 * r, r], [s < 0 ? pi : 0, 0, 0])
    p.rim(color, 0, s * length / 2, 0, r, .016 * r, 'y', 48)
  }
}

function bolts(p: Parts, radius: number, z: number, size: number, count = 8, color = alloy) {
  for (let i = 0; i < count; i++) {
    const a = 2 * pi * (i + .5) / count
    p.cyl(color, radius * Math.cos(a), radius * Math.sin(a), z, size, size * 1.48, 'z', 6)
  }
}

// Open nozzle with a raised face. Local +Z points out of the equipment.
function nozzle(p: Parts, color: number, x: number, y: number, z: number, r: number, length: number) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.cyl(color, 0, 0, -length / 2, r, length, 'z', 24)
    p.cyl(color, 0, 0, 0, r * 1.72, r * .41, 'z', 32)
    p.cyl(alloy, 0, 0, .228 * r, r * 1.12, .08 * r, 'z', 24)
    p.cyl(ink, 0, 0, .28 * r, .852 * r, .04 * r, 'z', 24)
    bolts(p, r * 1.43, .22 * r, .147 * r, 8, graphite)
  })
}

function wheel(p: Parts, x: number, y: number, z: number, r: number, color: number) {
  p.rim(color, x, y, z, r, r * .119, 'y', 24)
  p.cyl(brass, x, y, z, .23 * r, .37 * r)
  for (let i = 0; i < 3; i++) p.at(x, y, z, [0, i * pi / 3, 0], () =>
    p.box(color, 0, 0, 0, 2 * r, .121 * r, .115 * r))
}

// Shaft at -Y, cooling grille at +Y. Unit radius includes the cooling fins.
function motor(p: Parts, paint: number) {
  p.cyl(paint, 0, 0, 0, .887, 2.36, 'y', 32)
  for (let i = 0; i < 26; i++) p.at(0, 0, 0, [0, i * pi / 13, 0], () =>
    p.box(paint, .916, 0, 0, .172, 2.07, .052))
  for (const s of sides) p.cyl(paint, 0, 1.138 * s, 0, 1.01, .158, 'y', 32)
  p.cyl(graphite, 0, 1.451, 0, .966, .483, 'y', 32)
  p.cyl(ink, 0, 1.704, 0, .808, .034, 'y', 32)
  for (let i = -4; i <= 4; i++) p.box(steel, 0, 1.742, i * .168, 2 * Math.sqrt(.7 - (i * .168) ** 2), .055, .061)
  p.box(paint, 0, .151, 1.036, 1.061, 1.088, .454, .066)
  p.box(graphite, 0, .151, 1.263, 1.104, 1.13, .048)
  p.box(paint, 0, .151, 1.334, 1.09, 1.123, .105)
  warning(p, 0, .151, 1.398, 2.56)
}

function compressor(p: Parts) {
  p.at(0, .665, 0, [0, 0, pi / 2], () => vessel(p, teal, .442, 2.312))
  for (const s of sides) {
    p.box(graphite, s * .938, .224, 0, .179, .259, .539, .026)
    p.cyl(steel, s * .938, .177, 0, .045, .801, 'z')
    for (const t of sides) {
      p.cyl(ink, s * .938, .177, t * .337, .177, .117, 'z', 24)
      p.cyl(alloy, s * .938, .177, t * .392, .109, .032, 'z')
      p.cyl(graphite, s * .938, .177, t * .417, .044, .042, 'z', 6)
    }
    p.pipe(steel, .036, [1.018, .944, s * .204], [1.275, 1.301, s * .204], [1.568, 1.301, s * .204])
    p.box(teal, s * .672, 1.09, 0, .173, .18, .573)
  }
  p.cyl(ink, 1.559, 1.301, 0, .054, .512, 'z')
  p.box(graphite, .051, 1.197, -.071, 1.99, .083, .84, .024)
  p.box(blue, .58, 1.276, 0, .484, .097, .514)
  p.at(.58, 1.544, 0, [pi / 2, pi, 0], () => motor(p, blue), .226)
  // Twin inclined finned cylinders and their common crankcase.
  p.at(-.443, 1.513, 0, [0, 0, 0], () => {
    p.box(steel, 0, -.099, 0, .585, .342, .441, .049)
    p.cyl(graphite, 0, 0, 0, .234, .501, 'z', 24)
    p.cyl(steel, 0, 0, .26, .192, .056, 'z', 24)
    bolts(p, .152, .299, .019, 6)
    p.cyl(brass, 0, 0, .302, .059, .053, 'z')
    for (const s of sides) p.at(0, 0, 0, [0, 0, -s * .64], () => {
      p.cyl(graphite, 0, .369, 0, .143, .472)
      for (let i = 0; i < 7; i++) p.cyl(steel, 0, .267 + i * .045, 0, .191, .022, 'y', 20)
      p.box(alloy, 0, .606, 0, .366, .11, .373, .029)
      for (let i = -3; i <= 3; i++) p.box(alloy, i * .05, .676, 0, .025, .066, .343)
      p.cyl(ink, s * .238, .609, 0, .115, .152, 'x')
      p.cyl(graphite, s * .277, .609, 0, .13, .036, 'x')
      p.cyl(brass, 0, .61, .218, .044, .089, 'z', 6)
    })
  })
  p.pipe(copper, .029, [-.807, 2.002, .239], [-.807, 2.002, .331], [-.08, 2.002, .331],
    [-.08, 2.002, .239])
  p.pipe(copper, .029, [-.807, 2.002, .331], [-1.058, 2.002, .331], [-1.058, 1.096, .194])
  p.cyl(brass, -1.058, 1.084, .194, .061, .147, 'y', 6)
  // Belt drive and a perforated rear guard.
  for (const [x, r] of [[-.443, .307], [.58, .134]]) {
    p.cyl(steel, x, 1.53, -.327, .061, .276, 'z')
    p.cyl(graphite, x, 1.53, -.425, r, .064, 'z', 28)
    for (const s of sides) p.rod(ink, .029, [-.443, 1.53 + s * .307, -.423], [.58, 1.53 + s * .134, -.423])
  }
  p.box(amber, -.019, 1.534, -.507, 1.637, .709, .067, .032)
  for (let i = -9; i <= 9; i++) p.box(graphite, -.019 + i * .08, 1.534, -.545, .039, .53, .014)
  p.box(ink, .093, 1.278, .344, .247, .258, .164, .031)
  p.cyl(red, .093, 1.437, .344, .069, .066)
  p.cyl(brass, .076, 1.083, .358, .043, .668, 'x')
  p.cyl(brass, .076, 1.045, .358, .034, .272)
  dial(p, .315, 1.177, .407, .123)
  nameplate(p, 'AIR-21', -.292, .665, .447, .106)
}

function receiver(p: Parts) {
  const paint = 0x408ba9
  p.at(0, 1.625, 0, [0, 0, 0], () => vessel(p, paint, .603, 2.053))
  for (let i = 0; i < 3; i++) p.at(0, 0, 0, [0, i * 2 * pi / 3 + .241, 0], () => {
    p.cyl(paint, 0, .266, .44, .082, .495)
    p.box(graphite, 0, .031, .441, .291, .062, .275, .012)
    for (const s of sides) p.cyl(alloy, s * .105, .076, .512, .023, .046, 'y', 6)
  })
  p.pipe(brass, .031, [0, .308, 0], [0, .147, 0], [.435, .147, .434])
  p.cyl(steel, .302, .145, .301, .034, .121)
  p.box(red, .302, .214, .301, .189, .03, .043)
  for (const s of sides) {
    p.at(0, 1.666 + .654 * s, 0, [0, s * 1.36, 0], () => nozzle(p, paint, 0, 0, .824, .099, .302))
    p.rim(steel, .376 * s, 2.907, 0, .095, .021, 'z')
  }
  p.cyl(steel, 0, 3, 0, .105, .105)
  p.cyl(brass, 0, 3.127, 0, .069, .227, 'y', 6)
  p.cyl(red, 0, 3.246, 0, .076, .081)
  p.cyl(brass, .082, 3.115, 0, .046, .182, 'x')
  p.rim(steel, 0, 3.32, 0, .055, .014, 'z')
  p.cyl(steel, -.141, 2.102, .639, .041, .172, 'z')
  p.cyl(brass, -.141, 2.101, .707, .059, .073, 'y', 6)
  p.cyl(brass, -.141, 2.201, .708, .035, .214, 'y', 6)
  dial(p, -.141, 2.385, .708, .169)
  nameplate(p, 'AIR-10', 0, 1.824, .61, .076)
  p.at(0, 1.073, 0, [0, .362, 0], () => {
    p.cyl(steel, 0, 0, .568, .277, .193, 'z', 36)
    p.cyl(graphite, 0, 0, .667, .303, .043, 'z', 36)
    p.cyl(paint, 0, 0, .709, .307, .052, 'z', 36)
    bolts(p, .263, .747, .026, 12)
    p.pipe(alloy, .024, [-.119, 0, .723], [-.119, 0, .816], [.119, 0, .816], [.119, 0, .723])
  })
}

function exchanger(p: Parts) {
  for (const z of [-.838, .838]) {
    p.box(blue, 0, 1.232, z, 1.455, 2.232, .15, .052)
    for (const s of sides) {
      p.box(blue, s * .515, .12, z, .218, .185, .149)
      p.box(graphite, s * .515, .036, z, .291, .072, .421)
      for (const t of sides) p.cyl(alloy, s * .515, .081, z + t * .159, .031, .045, 'y', 6)
    }
  }
  // A stack of pressed plates with dark gasket lines along both exposed edges.
  p.box(graphite, 0, 1.239, 0, 1.021, 1.93, 1.565)
  for (let i = -16; i <= 16; i++) p.box(i % 2 ? alloy : enamel, 0, 1.239, .046 * i, 1.067, 1.979, .033)
  for (const y of [.216, 2.276]) p.box(steel, 0, y, -.263, .136, .133, 2.483)
  p.box(blue, 0, 1.173, -1.384, .169, 2.333, .127)
  p.box(graphite, 0, .036, -1.384, .469, .072, .247)
  p.cyl(alloy, 0, 2.321, -.836, .103, .294, 'x')
  for (const s of sides) {
    for (const y of [.376, .95, 1.516, 2.091]) {
      p.cyl(steel, s * .628, y, 0, .036, 2.172, 'z')
      for (const t of sides) {
        p.cyl(graphite, s * .628, y, t * .932, .084, .039, 'z')
        p.cyl(alloy, s * .628, y, t * .985, .076, .077, 'z', 6)
      }
    }
    for (const y of [.572, 1.904]) {
      p.cyl(s < 0 ? red : aqua, s * .328, y, .962, .182, .115, 'z', 24)
      nozzle(p, steel, s * .328, y, 1.185, .142, .233)
    }
  }
  nameplate(p, 'HX-02', 0, 1.235, .922, .082)
}

function centrifugalFan(p: Parts) {
  const paint = 0x16799c
  p.box(graphite, 0, .071, -.402, 1.732, .142, 2.136, .029)
  for (const s of sides) for (const t of sides) {
    p.cyl(alloy, .768 * s, .165, -.402 + .958 * t, .041, .051, 'y', 6)
    p.cyl(ink, .768 * s, -.036, -.402 + .958 * t, .082, .095)
  }
  for (const s of sides) {
    p.rod(steel, .074, [.706 * s, .121, .112], [.391 * s, .673, .112])
    p.rod(steel, .074, [.706 * s, .121, -.285], [.391 * s, .673, -.285])
  }
  p.box(steel, 0, .498, -.91, .557, .732, .683, .047)
  p.box(blue, 0, .861, -.91, .672, .102, .82, .02)
  p.cyl(alloy, 0, 1.161, -.451, .095, .602, 'z')
  p.at(0, 1.161, -.93, [-pi / 2, 0, 0], () => motor(p, blue), .296)
  p.at(0, 1.161, 0, [0, 0, 0], () => {
    // Scroll section grows continuously into a rectangular discharge throat.
    const scroll = new T.Shape()
    scroll.moveTo(.577, 1.22)
    for (let i = 0; i <= 72; i++) {
      const a = i * pi / 36, r = .577 + .52 * i / 72
      scroll.lineTo(r * Math.cos(a), r * Math.sin(a))
    }
    scroll.lineTo(1.097, 1.22)
    scroll.closePath()
    for (let i = 1; i <= 15; i++) {
      const a = i * pi / 8, r = .524 + .52 * i / 16
      p.cyl(steel, r * Math.cos(a), r * Math.sin(a), .355, .02, .026, 'z', 6)
    }
    const eye = new T.Path()
    eye.absarc(0, 0, .451, 0, pi * 2, true)
    scroll.holes.push(eye)
    p.add(new T.ExtrudeGeometry(scroll, { depth: .698, bevelEnabled: false, curveSegments: 24 }), paint, 0, 0, -.349)
    p.cyl(graphite, 0, 0, -.319, .47, .083, 'z', 48)
    p.rotor('z', -32, r => {
      for (let i = 0; i < 12; i++) r.at(0, 0, .064, [0, 0, i * pi / 6], () =>
        r.at(.297, 0, 0, [0, 0, -.384], () => r.box(alloy, 0, 0, 0, .351, .029, .414)))
      r.cyl(steel, 0, 0, .087, .167, .558, 'z', 28)
      r.cyl(amber, 0, 0, .372, .119, .054, 'z', 24)
      r.cyl(graphite, 0, 0, .413, .055, .042, 'z', 6)
    })
    // Bell mouth and wire inlet guard, open through to the impeller.
    const profile = [[.451, .342], [.451, .445], [.467, .503], [.511, .545], [.549, .556],
      [.549, .524], [.494, .492], [.482, .442], [.482, .342]]
    p.add(new T.LatheGeometry(profile.reverse().map(([x, y]) => new T.Vector2(x, y)), 48), alloy, 0, 0, 0, [1, 1, 1], [pi / 2, 0, 0])
    p.rim(graphite, 0, 0, .369, .505, .037, 'z', 48)
    bolts(p, .509, .407, .021, 16)
    for (const r of [.155, .322, .494]) p.rim(graphite, 0, 0, .555, r, .011, 'z')
    for (let i = 0; i < 5; i++) p.at(0, 0, .556, [0, 0, i * pi / 5], () =>
      p.box(graphite, 0, 0, 0, 1.072, .016, .021))
    p.box(graphite, .837, 1.226, 0, .71, .063, .865, .018)
    p.box(ink, .837, 1.262, 0, .477, .014, .65)
    for (const s of sides) for (let i = -2; i <= 2; i++)
      p.cyl(alloy, .837 + s * .303, 1.268, i * .181, .023, .026, 'y', 6)
    nameplate(p, 'F-12', .752, .714, .355, .071)
  })
}

function waterTank(p: Parts) {
  // Flanged stainless panels with rounded, deep-drawn square bosses.
  const profile = new T.Shape()
  profile.moveTo(-.193, -.349)
  for (let i = 0; i < 4; i++) {
    const a = i * pi / 2
    profile.absarc(.193 * (i < 2 ? 1 : -1), .193 * (i === 0 || i === 3 ? -1 : 1), .156, a - pi / 2, a)
  }
  profile.closePath()
  const boss = new T.ExtrudeGeometry(profile, { depth: .02, bevelSize: .071, bevelThickness: .064, bevelSegments: 3, curveSegments: 3 })
  p.box(steel, 0, 1.236, 0, 3.99, 2.005, 2.99)
  function wall(cols: number) {
    for (let row = 0; row < 2; row++) for (let col = 0; col < cols; col++) {
      const x = col - (cols - 1) * .5, y = .736 + row
      p.box(alloy, x, y, 0, .979, .979, .046)
      p.add(boss, enamel, x, y, .029)
    }
    for (let i = 0; i <= cols; i++) p.box(alloy, i - cols * .5, 1.236, .034, .024, 2.041, .072)
    for (let i = 0; i <= 2; i++) p.box(alloy, 0, .236 + i, .037, cols + .04, .027, .079)
  }
  for (const s of sides) {
    p.at(0, 0, 1.5 * s, [0, s === 1 ? 0 : pi, 0], () => wall(4))
    p.at(2 * s, 0, 0, [0, s * pi / 2, 0], () => wall(3))
    p.box(graphite, 0, .061, 1.154 * s, 4.168, .122, .211)
  }
  for (let i = -2; i <= 2; i++) p.box(steel, i * .978, .18, 0, .132, .126, 3.17)
  for (let i = -1; i <= 1; i++) for (let j = 0; j < 4; j++)
    p.box(enamel, j - 1.5, 2.25, i, .982, .042, .982)
  p.cyl(steel, 1.461, 2.351, .883, .424, .178, 'y', 36)
  p.cyl(alloy, 1.461, 2.441, .883, .49, .066, 'y', 36)
  p.pipe(graphite, .027, [1.318, 2.461, .878], [1.318, 2.573, .878], [1.592, 2.573, .878], [1.592, 2.461, .878])
  p.pipe(alloy, .093, [-1.524, 2.235, -.82], [-1.524, 2.757, -.82], [-1.153, 2.757, -.82], [-1.153, 2.487, -.82])
  for (const s of sides) {
    const x = 1.479 + s * .241
    p.pipe(steel, .035, [x, .114, 1.846], [x, 2.876, 1.846], [x, 2.876, 1.44], [x, 2.242, 1.44])
    for (const y of [.236, 2.236]) p.cyl(steel, x, y, 1.688, .033, .351, 'z')
  }
  for (let i = 0; i < 9; i++) p.cyl(steel, 1.479, .286 + i * .245, 1.846, .029, .476, 'x')
  nozzle(p, steel, -.557, .625, 1.851, .127, .331)
  p.at(0, 0, -.771, [0, pi / 2, 0], () => nozzle(p, blue, 0, 1.868, 2.303, .111, .31))
  for (const y of [.419, 2.075]) p.cyl(steel, -1.548, y, 1.636, .061, .357, 'z')
  p.box(graphite, -1.548, 1.245, 1.764, .152, 1.665, .086)
  p.box(white, -1.548, 1.245, 1.811, .11, 1.544, .016)
  p.box(aqua, -1.567, .994, 1.821, .06, 1.016, .016)
  for (let i = 0; i <= 20; i++) p.box(ink, -1.511, .503 + i * .074, 1.834, i % 5 ? .032 : .072, .012, .013)
}

function firePump(p: Parts) {
  const paint = vermilion
  p.box(graphite, 0, .078, 0, 3.131, .156, 1.812, .032)
  for (const s of sides) {
    p.cyl(paint, -.053, .514, .719 * s, .131, 3.295, 'x', 28)
    for (const t of sides) p.at(-.053, .514, .719 * s, [0, t * pi / 2, 0], () =>
      nozzle(p, red, 0, 0, 1.671, .131, .081))
    for (const x of [-1.297, 1.284]) p.box(steel, x, .289, .719 * s, .103, .293, .169)
  }
  for (const x of [-.976, .058]) p.at(x, 0, 0, [0, 0, 0], () => {
    p.box(red, 0, .216, 0, .677, .126, .582, .031)
    p.cyl(paint, 0, .474, 0, .285, .418, 'y', 32)
    p.cyl(red, 0, .737, 0, .204, .201, 'y', 24)
    p.cyl(steel, 0, .996, 0, .211, .41, 'y', 24)
    p.cyl(graphite, 0, 1.272, 0, .136, .243)
    for (const s of sides) {
      p.cyl(paint, s * .193, 1.264, 0, .048, .276)
      p.cyl(red, 0, 1.099 + s * .275, 0, .269, .076, 'y', 24)
      p.cyl(paint, 0, .514, s * .422, .091, .549, 'z')
      for (const z of [.306, .573]) p.cyl(red, 0, .514, z * s, .161, .057, 'z', 24)
      p.cyl(red, 0, .516, .448 * s, .135, .162, 'z')
      p.cyl(paint, 0, .674, .448 * s, .073, .243)
      p.cyl(brass, 0, .831, .448 * s, .031, .152)
      wheel(p, 0, .923, .448 * s, .162, ink)
    }
    p.at(0, 1.708, 0, [0, 0, 0], () => motor(p, paint), .26)
    p.cyl(brass, .308, .901, 0, .022, .492)
    p.cyl(brass, .243, .659, 0, .022, .157, 'x')
    dial(p, .308, 1.179, .007, .11)
  })
  p.at(1.043, 1.201, 0, [0, 0, 0], () => vessel(p, red, .408, 1.157))
  for (const s of sides) {
    p.box(red, 1.043 + s * .255, .387, 0, .081, .463, .28)
    p.box(steel, 1.043 + s * .255, .179, 0, .202, .049, .389)
  }
  p.cyl(graphite, 1.043, 1.213, 0, .418, .067, 'y', 40)
  p.cyl(brass, 1.043, 2.019, 0, .049, .098, 'y', 6)
  p.pipe(red, .056, [1.043, .496, 0], [1.043, .286, 0], [1.043, .286, -.719], [1.043, .461, -.719])
  nameplate(p, 'FP-02', 1.043, 1.539, .406, .065)
  p.cyl(brass, .619, .808, .718, .039, .412)
  dial(p, .619, 1.103, .718, .152)
}

function boiler(p: Parts) {
  const paint = 0x175789
  for (const s of sides) {
    p.box(graphite, s * .672, .099, 0, .177, .198, 3.055)
    p.box(steel, 0, .274, s * .899, 1.614, .235, .167)
    for (const t of sides) p.box(steel, t * .636, .462, s * .899, .222, .349, .162)
  }
  p.cyl(enamel, 0, 1.237, 0, .964, 2.63, 'z', 56)
  for (let i = -2; i <= 2; i++) p.cyl(steel, 0, 1.237, i * .628, .976, .053, 'z', 56)
  for (const s of sides) p.at(0, 1.237, s * 1.305, [0, s < 0 ? pi : 0, 0], () => {
    p.cyl(graphite, 0, 0, .046, .974, .125, 'z', 56)
    p.cyl(paint, 0, 0, .133, .941, .105, 'z', 56)
    p.rim(blue, 0, 0, .187, .766, .029, 'z', 48)
    bolts(p, .865, .204, .032, 24)
    for (const t of sides) {
      p.box(steel, .815 * t, 0, .155, .308, .119, .157, .017)
      p.cyl(alloy, .921 * t, 0, .179, .066, .267)
    }
    nameplate(p, 'B-01', 0, .531, .196, .096)
  })
  // Burner fan, air intake and side gas train below the inspection port.
  p.cyl(steel, 0, .962, 1.588, .365, .22, 'z', 36)
  p.cyl(ink, 0, .962, 1.731, .254, .372, 'z', 28)
  p.cyl(vermilion, -.17, .962, 1.991, .344, .481, 'z', 36)
  p.box(vermilion, .128, .982, 1.993, .559, .643, .479, .085)
  p.cyl(graphite, -.17, .962, 2.245, .255, .073, 'z', 32)
  louver(p, -.17, .962, 2.285, .359, .318, 8)
  warning(p, .232, 1.036, 2.244, .898)
  p.pipe(amber, .046, [.343, .852, 1.987], [.712, .852, 1.987], [.712, .503, 1.987], [1.111, .503, 1.987])
  p.cyl(brass, .712, .673, 1.987, .083, .147, 'y', 6)
  p.box(ink, .822, .68, 1.987, .121, .151, .17)
  p.cyl(steel, -.472, 1.487, 1.546, .122, .146, 'z', 24)
  p.cyl(ink, -.472, 1.487, 1.625, .084, .032, 'z', 24)
  p.cyl(amber, -.472, 1.487, 1.645, .051, .019, 'z')
  p.cyl(graphite, 0, 2.493, -.923, .242, .837, 'y', 32)
  p.at(0, 2.935, -.923, [-pi / 2, 0, 0], () => nozzle(p, steel, 0, 0, 0, .239, .221))
  p.cyl(paint, 0, 2.33, .033, .182, .368, 'y', 24)
  p.cyl(brass, 0, 2.541, .033, .075, .18, 'y', 6)
  wheel(p, 0, 2.656, .033, .211, red)
  p.cyl(brass, 0, 2.354, 1.025, .049, .382, 'y', 6)
  dial(p, 0, 2.661, 1.025, .191)
  p.at(.982, 1.404, .505, [0, pi / 2, 0], () => {
    p.box(steel, 0, 0, 0, .707, .813, .418, .043)
    p.box(white, 0, 0, .228, .671, .785, .063, .027)
    meter(p, 0, .137, .267, 1.021)
    for (let i = -1; i <= 1; i++) p.cyl([aqua, amber, red][i + 1], .183 * i, -.186, .286, .057, .07, 'z')
  })
}

function conveyor(p: Parts) {
  for (const s of sides) {
    p.cyl(steel, s * 1.896, .941, 0, .145, 1.031, 'z', 32)
    p.cyl(ink, s * 1.896, .941, 0, .157, .923, 'z', 32)
    p.box(ink, 0, .941 + s * .145, 0, 3.796, .024, .925)
    p.box(steel, 0, .953, s * .526, 4.164, .207, .078)
    for (const y of [.855, 1.055]) p.box(alloy, 0, y, s * .526, 4.183, .024, .127)
    for (const t of sides) {
      p.box(graphite, t * 1.896, .941, s * .57, .287, .183, .061, .025)
      p.cyl(steel, t * 1.896, .941, s * .619, .091, .071, 'z')
      p.cyl(alloy, t * 1.896, .941, s * .661, .047, .042, 'z', 6)
    }
    p.box(amber, 0, 1.322, s * .454, 4.017, .071, .042, .014)
    for (let i = -2; i <= 2; i++) {
      p.pipe(steel, .024, [.855 * i, 1.311, s * .454], [.855 * i, 1.311, s * .55], [.855 * i, 1.029, s * .55])
      p.box(graphite, .855 * i, 1.037, s * .548, .091, .109, .117)
    }
  }
  for (let i = -8; i <= 8; i++) {
    p.box(0x3b5460, i * .227, 1.111, 0, .042, .028, .85)
    if (i % 2 === 0) {
      p.cyl(steel, i * .216, 1.008, 0, .062, 1.031, 'z')
      for (const s of sides) p.cyl(graphite, i * .216, .964, s * .573, .031, .032, 'z', 6)
    }
  }
  for (const x of [-1.611, 0, 1.611]) {
    p.box(steel, x, .38, 0, .108, .105, 1.028)
    for (const s of sides) {
      p.box(alloy, x, .541, s * .504, .101, .777, .098)
      p.cyl(graphite, x, .116, s * .504, .029, .137)
      p.cyl(ink, x, .034, s * .504, .092, .068)
      if (x) p.rod(steel, .039, [x, .34, .504 * s], [.706 * x, .876, .504 * s])
    }
  }
  // Right-angle gear drive, local stop button and paired photoeyes.
  p.box(blue, 1.797, .871, .733, .383, .413, .299, .049)
  p.cyl(blue, 1.896, .941, .886, .157, .166, 'z', 24)
  p.cyl(alloy, 1.896, .941, .977, .068, .056, 'z')
  p.at(1.406, .847, .749, [0, 0, pi / 2], () => motor(p, blue), .168)
  p.box(amber, -.639, .948, .612, .281, .21, .129, .03)
  p.cyl(red, -.639, .948, .718, .076, .099, 'z')
  for (const s of sides) {
    p.box(blue, .855, 1.402, .537 * s, .129, .156, .107, .018)
    p.cyl(aqua, .855, 1.421, .479 * s, .042, .039, 'z')
  }
}

function robot(p: Parts) {
  const paint = 0xf68018, accent = 0xffa126
  p.box(graphite, -.467, .074, 0, 1.294, .148, 1.171, .053)
  for (const s of sides) for (const t of sides) p.cyl(alloy, -.467 + s * .52, .164, t * .461, .05, .067, 'y', 6)
  p.cyl(paint, -.467, .247, 0, .517, .204, 'y', 36)
  p.cyl(ink, -.467, .372, 0, .465, .089, 'y', 36)
  p.add(new T.CylinderGeometry(.318, .474, .313, 36), paint, -.467, .561, 0)
  p.box(paint, -.467, .715, 0, .568, .361, .579, .074)

  function pivot(x: number, y: number, z: number, r: number, depth: number) {
    p.cyl(paint, x, y, z, r, depth, 'z', 32)
    for (const s of sides) p.at(x, y, z + s * depth / 2, [0, s < 0 ? pi : 0, 0], () => {
      p.cyl(graphite, 0, 0, .018, r * .824, .062, 'z', 32)
      p.cyl(steel, 0, 0, .062, r * .53, .043, 'z', 24)
      p.cyl(ink, 0, 0, .089, r * .334, .035, 'z', 24)
      bolts(p, r * .682, .061, .084 * r)
    })
  }
  // Shoulder link is offset from the elbow gearbox. Cast ribs and a recessed
  // service panel follow the taper from the shoulder to the upper bearing.
  pivot(-.467, .805, 0, .349, .801)
  pivot(-1.103, 2.112, 0, .305, .759)
  const link = new T.Shape()
  link.moveTo(-.282, 0)
  link.lineTo(-.206, 1.471)
  link.lineTo(.214, 1.471)
  link.lineTo(.239, .525)
  link.lineTo(.286, 0)
  link.closePath()
  p.at(-.467, .805, 0, [0, 0, .453], () => {
    p.add(new T.ExtrudeGeometry(link, { depth: .352, bevelSize: .031, bevelThickness: .036, bevelSegments: 3 }), paint, 0, 0, -.132)
    p.box(accent, 0, .742, .256, .352, .768, .053, .026)
    p.box(paint, 0, .742, .284, .263, .677, .019)
    warning(p, 0, .762, .305, .975)
    p.cyl(graphite, .334, .571, -.212, .088, .899)
    p.cyl(alloy, .334, 1.097, -.212, .048, .414)
    for (const y of [.23, 1.294]) p.cyl(steel, .244, y, -.217, .064, .263, 'x')
  })
  // Hollow forearm and roll joint, pitched wrist and tool flange.
  p.at(-1.103, 2.112, 0, [0, 0, -.139], () => {
    p.box(paint, .434, 0, -.018, .869, .476, .475, .079)
    p.cyl(graphite, .867, 0, 0, .251, .131, 'x', 32)
    p.add(new T.CylinderGeometry(.16, .247, .748, 32), paint, 1.283, 0, 0, [1, 1, 1], [0, 0, -pi / 2])
    p.cyl(ink, 1.651, 0, 0, .169, .087, 'x', 28)
    p.box(paint, 1.807, 0, 0, .28, .322, .344, .04)
    nameplate(p, 'R-06', .545, 0, .225, .069)
  })
  pivot(.793, 1.846, 0, .221, .427)
  p.at(.793, 1.846, 0, [0, 0, .251], () => {
    p.cyl(paint, 0, -.214, 0, .154, .288, 'y', 24)
    p.cyl(graphite, 0, -.385, 0, .17, .107, 'y', 24)
    p.cyl(alloy, 0, -.472, 0, .187, .083, 'y', 24)
    p.box(graphite, 0, -.597, 0, .531, .176, .267, .035)
    for (const s of sides) {
      p.box(alloy, s * .186, -.769, 0, .098, .211, .177)
      p.box(steel, s * .153, -.91, 0, .161, .107, .179)
      p.box(ink, s * .073, -.904, 0, .028, .142, .173)
      p.cyl(alloy, s * .189, -.593, .134, .029, .04, 'z', 6)
    }
  })
  p.hose(ink, .051, [-.741, .433, -.158], [-1.107, .841, -.159], [-1.536, 1.836, -.175],
    [-1.309, 2.489, -.122], [-.732, 2.459, -.08], [-.494, 2.242, -.08])
  p.hose(graphite, .039, [-.58, 2.259, .113], [-.205, 2.413, .119], [.557, 2.26, .082], [.779, 2.017, .067])
  for (const x of [-.594, .727]) p.box(steel, x, x < 0 ? 2.274 : 2.043, .094, .134, .114, .151, .018)
}

export const plantAssets: AssetDefinition[] = [
  {
    id: 'compressor', name: '活塞式空压机', category: '厂务设备', build: compressor,
    parts: {
      双缸压缩机头: [-.062, 1.969, .262], 驱动电机: [.58, 1.544, .393], 压力表: [.315, 1.177, .45],
      储气筒: [.414, .662, .442], 移动轮: [.938, .177, .439],
    },
  },
  {
    id: 'air-receiver', name: '立式储气罐', category: '厂务设备', build: receiver,
    parts: {
      安全阀: [0, 3.236, .073], 压力表: [-.141, 2.385, .773], 出气法兰: [.836, 2.32, .184],
      罐体: [.399, 1.705, .452], 检修人孔: [.29, 1.073, .768], 排污阀: [.302, .222, .316],
    },
  },
  {
    id: 'plate-exchanger', name: '板式换热器', category: '厂务设备', build: exchanger,
    parts: {
      固定压紧板: [.342, 1.296, .913], 换热板片: [.534, 1.242, -.323],
      夹紧螺杆: [.628, .95, 1.084], 热侧接口: [-.328, 1.904, 1.227], 冷侧接口: [.328, .572, 1.227],
    },
  },
  {
    id: 'centrifugal-fan', name: '离心风机', category: '厂务设备', build: centrifugalFan,
    parts: {
      蜗壳: [.59, .764, .349], 进风护网: [.324, 1.161, .554], 叶轮轮毂: [.026, 1.118, .399],
      出风法兰: [1.111, 2.418, .384], 安装底座: [.588, .071, .666],
    },
  },
  {
    id: 'water-tank', name: '不锈钢拼装水箱', category: '厂务设备', build: waterTank,
    parts: {
      冲压板: [.501, 1.736, 1.613], 液位计: [-1.548, 1.245, 1.835], 出水法兰: [-.557, .625, 1.888],
      检修爬梯: [1.479, 1.021, 1.873], 检修盖: [1.461, 2.477, .896], 通气管: [-1.327, 2.847, -.783],
    },
  },
  {
    id: 'fire-pump', name: '消防泵组', category: '厂务设备', build: firePump,
    parts: {
      主泵电机: [-.976, 1.748, .36], 备用泵: [-.057, 1.052, .176], 隔离阀: [-.974, .923, .618],
      稳压罐: [1.18, 1.389, .384], 压力表: [.619, 1.103, .779], 进水总管: [.077, .514, .85],
    },
  },
  {
    id: 'boiler', name: '卧式工业锅炉', category: '厂务设备', build: boiler,
    parts: {
      锅筒: [.943, 1.412, -.577], 燃烧器: [-.17, .962, 2.302], 压力表: [0, 2.661, 1.101],
      主汽阀: [.14, 2.669, .211], 排烟口: [.174, 2.993, -.72], 控制箱: [1.303, 1.541, .505],
    },
  },
  {
    id: 'conveyor', name: '皮带输送机', category: '生产设备', build: conveyor,
    parts: {
      输送带: [-.318, 1.098, .194], 从动滚筒: [-1.896, .941, .681], 减速电机: [1.382, .847, .983],
      光电传感器: [.855, 1.402, .592], 急停按钮: [-.639, .948, .768], 支架: [.04, .461, .555],
    },
  },
  {
    id: 'robot-arm', name: '六轴工业机械臂', category: '生产设备', build: robot,
    parts: {
      回转底座: [-.332, .251, .497], 肩关节: [-.467, .805, .506], 大臂: [-.797, 1.486, .313],
      肘关节: [-1.103, 2.112, .487], 腕关节: [.793, 1.846, .32], 末端夹爪: [1.169, 1.007, .089],
    },
  },
]
