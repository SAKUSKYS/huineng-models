import { CatmullRomCurve3, LatheGeometry, TubeGeometry, Vector2, Vector3 } from 'three'
import {
  type Parts, pi, sides, ink, graphite, alloy, steel, enamel, white, amber, aqua, blue, red,
  warning, lettering, nameplate, dial, louver, meter, handle,
} from '../geometryParts'
import type { AssetDefinition } from './types'
import { badge, screw } from './controlParts'

const copper = 0xd18a49, porcelain = 0x82412c, teal = 0x087e83
const phases = [amber, 0x259968, red]

// Turn a continuous profile with downward-sloping sheds and a rolled outer lip.
function bushing(p: Parts, color: number, x: number, y: number, z: number,
  h: number, r: number, count: number, alternate = 1, segments = 20) {
  const section = [new Vector2(0, 0), new Vector2(r * .53, 0)]
  for (let i = 0; i < count; i++) {
    const radius = r * (i % 2 ? alternate : 1)
    const row = (a: number, b: number) => section.push(new Vector2(a, h * (i + b) / count))
    row(.53 * r, .32)
    row(.97 * radius, .08)
    row(radius, .24)
    row(.94 * radius, .36)
    row(.53 * r, .72)
  }
  section.push(new Vector2(.53 * r, h), new Vector2(0, h))
  p.add(new LatheGeometry(section, segments), color, x, y, z)
}

function flange(p: Parts, x: number, y: number, z: number, radius: number, count = 8) {
  p.cyl(steel, x, y, z, radius, radius * .24, 'y', 32)
  for (let i = 0; i < count; i++) p.at(x, y, z, [0, 2 * pi * i / count, 0], () =>
    p.cyl(alloy, radius * .85, radius * .14, 0, radius * .068, radius * .15, 'y', 6))
}

function dryTransformer(p: Parts) {
  const resin = 0xb73c28, edge = 0x892718
  for (const s of sides) {
    p.box(steel, s, .225, 0, .204, .15, 1.41)
    for (const t of sides) {
      p.cyl(graphite, s, .107, t * .56, .107, .15, 'x')
      p.cyl(alloy, s, .107, t * .56, .042, .227, 'x', 6)
      p.box(alloy, s, .286, .558 * t, .237, .035, .305)
      p.cyl(graphite, s, .316, .617 * t, .031, .026, 'y', 6)
    }
    // Laminated yokes between paired steel channels.
    const y = 1.375 + s * .932
    for (let j = -2; j <= 2; j++)
      p.box(graphite, 0, y, j * .081, 2.76 - .078 * Math.abs(j), .281, .079)
    for (const t of sides) {
      p.box(steel, 0, y, t * .232, 2.97, .254, .061)
      for (const f of sides) p.box(alloy, 0, y + f * .119, t * .303, 2.97, .032, .173)
      for (const x of [-1.36, -1, -.5, 0, .5, 1, 1.36])
        p.cyl(enamel, x, y, t * .278, .035, .052, 'z', 6)
    }
    p.rim(steel, s * 1.34, 2.51, .268, .091, .026, 'z', 20)
    for (const t of sides) {
      p.cyl(steel, s * .5, 1.375, t * .267, .023, 2.196)
      for (const k of sides) {
        p.cyl(graphite, s * .5, 1.375 + k * 1.066, t * .267, .061, .016, 'y', 10)
        p.cyl(alloy, s * .5, 1.375 + k * 1.094, t * .267, .043, .042, 'y', 6)
      }
    }
  }
  for (const [i, color] of phases.entries()) p.at(i - 1, 0, 0, [0, 0, 0], () => {
    p.cyl(graphite, 0, 1.375, 0, .187, 1.64)
    p.cyl(copper, 0, 1.375, 0, .331, 1.475, 'y', 32)
    p.cyl(resin, 0, 1.375, 0, .443, 1.365, 'y', 40)
    for (const s of sides) {
      // Recessed cooling spacers and the raised edges of the resin mould.
      for (const d of [.397, .573]) p.cyl(0xae351f, 0, 1.375 + d * s, 0, .451, .031, 'y', 40)
      p.box(0xa22f1c, .374 * s, 1.375, .232, .05, 1.251, .044)
      p.cyl(edge, 0, 1.375 + s * .655, 0, .458, .065, 'y', 40)
      p.cyl(resin, 0, 1.375 + s * .695, 0, .454, .028, 'y', 40)
      for (const t of sides) p.box(ink, t * .206, 1.375 + s * .761, 0, .124, .113, .733)
    }
    // Cast tap boss with six threaded studs and two bridging straps.
    p.box(resin, 0, 1.375, .433, .271, 1.348, .105, .025)
    for (const s of sides) {
      for (let j = -1; j <= 1; j++) {
        const y = 1.345 + j * .143
        p.cyl(edge, s * .07, y, .501, .052, .049, 'z')
        p.cyl(copper, s * .07, y, .526, .039, .013, 'z', 12)
        p.cyl(alloy, s * .07, y, .543, .028, .055, 'z', 6)
      }
      p.box(copper, s * .07, 1.345 + s * .071, .531, .062, .188, .02)
    }
    p.cyl(copper, 0, 1.917, .556, .049, .182, 'z')
    p.box(copper, 0, 2.071, .633, .139, .369, .039)
    p.cyl(alloy, 0, 1.917, .673, .046, .055, 'z', 6)
    p.box(color, 0, 2.157, .633, .148, .067, .051)
    p.cyl(ink, 0, 2.21, .655, .022, .007, 'z')
    p.box(copper, 0, 2.416, -.349, .214, .642, .065)
    p.box(copper, 0, 2.12, -.266, .211, .043, .169)
    p.box(color, 0, 2.57, -.349, .223, .071, .073)
    for (const s of sides) {
      p.cyl(alloy, s * .056, 2.663, -.314, .035, .012, 'z', 12)
      p.cyl(ink, s * .056, 2.663, -.305, .023, .009, 'z')
    }
    // A second cast terminal and a short insulated return over the blower.
    p.cyl(edge, 0, .87, .495, .086, .111, 'z')
    p.cyl(copper, 0, .87, .586, .047, .123, 'z')
    p.box(copper, 0, .837, .645, .08, .149, .037)
    p.cyl(alloy, 0, .87, .676, .036, .035, 'z', 6)
    p.hose(0x80452e, .029, [0, .782, .645], [.103, .689, .608], [.413, .648, .477],
      [.457, .647, .299], [.421, .646, -.114], [.253, .645, -.238])
    lettering(p, 'ABC'[i], 0, 1.688, .491, .104, white)
    for (const s of sides) p.at(0, .456, .516 * s, [0, s > 0 ? 0 : pi, 0], () => {
      p.box(steel, 0, 0, 0, .913, .232, .304, .021)
      p.cyl(graphite, -.374, 0, .017, .133, .136, 'x')
      p.cyl(alloy, -.374, 0, .145, .064, .043, 'z', 12)
      p.cyl(graphite, -.374, 0, .168, .032, .023, 'z', 8)
      louver(p, .071, 0, .156, .676, .154, 5)
      for (let j = -2; j <= 2; j++) p.box(alloy, .071 + j * .133, 0, .187, .013, .175, .021)
    })
  })
  nameplate(p, 'SCB-10', 0, 2.305, .322, .079)
  // Temperature controller fixed to the end of the upper clamp, with a
  // retained low-voltage harness running down the outside of the coils.
  p.box(steel, 1.493, 2.286, 0, .077, .263, .636)
  p.box(enamel, 1.564, 2.142, .016, .159, .514, .567, .019)
  p.at(1.653, 2.142, .016, [0, pi / 2, 0], () => {
    meter(p, 0, .059, .009, .826)
    louver(p, 0, -.151, .003, .366, .082, 4)
  })
  p.cyl(steel, 1.545, 1.851, .183, .052, .086, 'y', 8)
  p.hose(ink, .025, [1.545, 1.85, .183], [1.536, 1.686, .182], [1.488, 1.479, .181],
    [1.488, .699, .181], [1.496, .512, .237], [1.434, .481, .448])
  for (const y of [.748, 1.501]) p.box(alloy, 1.469, y, .181, .106, .037, .066)
  badge(p, -.934, 2.304, .312, .308, .143)
}

function ringMain(p: Parts) {
  p.box(graphite, 0, .084, 0, 2.73, .168, 1.276)
  p.box(steel, 0, 1.361, -.288, 2.694, 2.415, .666)
  p.box(steel, 0, 1.89, .272, 2.694, 1.365, .494)
  p.box(enamel, 0, 2.608, 0, 2.74, .088, 1.295, .019)
  for (const s of sides) {
    for (const t of sides) p.rim(steel, s * 1.177, 2.689, t * .442, .068, .021, 'z', 16)
    p.at(s * 1.347, 0, -.045, [0, s * pi / 2, 0], () => {
      p.box(enamel, 0, 1.363, 0, 1.136, 2.4, .04)
      for (const y of [.433, 2.298]) louver(p, 0, y, .026, .88, .233, 7)
      for (const t of sides) p.box(alloy, t * .391, 1.371, .032, .04, 1.25, .033)
      badge(p, 0, 1.603, .029, .388, .295)
      for (const x of [-.505, .505]) for (let j = 0; j < 5; j++) screw(p, x, .269 + j * .551, .022, .014)
    })
  }
  for (let i = 0; i < 3; i++) p.at((i - 1) * .898, 0, 0, [0, 0, 0], () => {
    // Independent roof pressure flaps and rear service covers.
    p.box(steel, 0, 2.66, -.025, .68, .024, .756)
    p.box(white, 0, 2.679, -.025, .628, .02, .71)
    for (const s of sides) {
      p.cyl(steel, s * .21, 2.692, -.368, .024, .153, 'x', 10)
      p.cyl(graphite, s * .244, 2.692, .285, .021, .018, 'y', 6)
    }
    p.at(0, 0, -.638, [0, pi, 0], () => {
      p.box(enamel, 0, 1.361, 0, .882, 2.347, .039)
      for (const y of [.506, 2.251]) louver(p, 0, y, .028, .69, .247, 6)
      for (const s of sides) for (const y of [.273, 1.361, 2.438])
        p.cyl(steel, s * .372, y, .029, .023, .022, 'z', 6)
    })
    p.box(graphite, 0, 1.888, .564, .897, 1.355, .121)
    for (const s of sides) p.box(steel, s * .423, .695, .343, .048, 1.081, .583)
    if (i === 2) cableBay(p)
    else {
      p.box(enamel, 0, .69, .627, .879, 1.035, .073, .011)
      p.box(graphite, 0, 1.079, .681, .318, .049, .048)
      for (const s of sides) {
        p.cyl(alloy, s * .369, 1.1, .671, .025, .026, 'z', 6)
        p.cyl(steel, -.417, .681 + s * .366, .663, .015, .118, 'y', 8)
      }
      p.cyl(steel, .322, .787, .684, .043, .041, 'z', 10)
      p.box(ink, .322, .787, .708, .013, .042, .009)
      louver(p, 0, .413, .671, .675, .216, 6)
      warning(p, 0, .761, .671, 1.213)
    }
    p.box(white, 0, 2.27, .633, .881, .556, .073)
    p.box(teal, 0, 2.467, .677, .881, .148, .027)
    lettering(p, ['IN-01', 'IN-02', 'OUT-1'][i], -.156, 2.469, .695, .065, white)
    if (i === 2) meter(p, -.121, 2.195, .686, .966)
    else {
      dial(p, -.211, 2.195, .687, .144)
      nameplate(p, 'RMU', .109, 2.194, .68, .051)
    }
    p.box(graphite, .323, 2.195, .691, .11, .272, .033)
    for (let k = 0; k < 3; k++) p.cyl(phases[k], .323, 2.276 - k * .081, .719, .026, .03, 'z')
    // Continuous bus mimic with load switch, earth switch and keyed drives.
    p.box(0x244255, 0, 1.603, .643, .879, .744, .066)
    p.box(white, 0, 1.886, .682, .898, .019, .009)
    for (const [y, h] of [[1.832, .115], [1.463, .306]]) p.box(white, -.166, y, .682, .021, h, .009)
    p.box(white, -.087, 1.559, .682, .166, .019, .009)
    p.at(.066, 1.501, .684, [0, 0, .813], () => p.box(white, 0, 0, 0, .021, .169, .01))
    for (let k = 0; k < 3; k++) p.box(white, .131, 1.392 - k * .035, .682, .153 - k * .045, .014, .009)
    for (const [x, y] of [[-.166, 1.696], [.131, 1.43]]) p.cyl(alloy, x, y, .692, .032, .023, 'z')
    p.at(-.166, 1.614, .707, [0, 0, i === 1 ? .69 : 0], () =>
      p.box(i === 1 ? aqua : red, 0, .081, 0, .036, .171, .017))
    for (const y of [1.474, 1.761]) {
      p.cyl(alloy, .289, y, .701, .093, .067, 'z')
      p.cyl(ink, .289, y, .737, .077, .025, 'z')
      p.cyl(steel, .289, y, .759, .045, .027, 'z', 6)
      p.box(ink, .289, y, .776, .013, .052, .008)
      for (const s of sides) p.cyl(steel, .289 + s * .095, y + .061, .692, .013, .032, 'z', 6)
    }
    for (const y of [1.37, 1.759]) {
      p.box(ink, -.321, y, .681, .133, .082, .013)
      p.box(y > 1.5 ? amber : enamel, -.321, y, .692, .087, .032, .011)
    }
  })
}

// Open view of the feeder's screened terminations. The other two cable
// compartments retain their interlocked metalwork.
function cableBay(p: Parts) {
  p.box(graphite, 0, .69, .058, .831, 1.053, .036)
  p.box(steel, 0, 1.171, .34, .81, .089, .553)
  p.box(alloy, 0, .522, .21, .816, .083, .102)
  p.box(copper, 0, .303, .53, .841, .048, .029)
  for (const [i, color] of phases.entries()) {
    const x = (i - 1) * .245
    p.cyl(ink, x, .503, .343, .047, .711, 'y', 12)
    p.cyl(graphite, x, .843, .343, .079, .401)
    p.cyl(color, x, .72, .343, .083, .047)
    p.cyl(graphite, x, .979, .334, .093, .473, 'z')
    p.cyl(steel, x, .979, .579, .085, .032, 'z')
    p.cyl(ink, x, .979, .614, .059, .056, 'z', 6)
    p.cyl(color, x, .979, .646, .022, .01, 'z', 12)
    p.cyl(0x994638, x, .523, .343, .112, .115)
    p.cyl(alloy, x, .523, .343, .115, .032)
    p.hose(teal, .011, [x, .628, .386], [x + .084, .597, .457], [x + .081, .421, .485], [x + .06, .302, .547])
    p.cyl(alloy, x + .06, .302, .553, .021, .033, 'z', 6)
  }
}

function boxSubstation(p: Parts) {
  const roof = 0x20618c, trim = 0x244762
  p.box(steel, 0, .146, 0, 5.66, .292, 2.864, .028)
  p.box(trim, 0, .336, 0, 5.49, .155, 2.702)
  p.box(enamel, 0, 1.638, 0, 5.358, 2.45, 2.545)
  // Raised rain cap over the transformer bay. Narrow ventilation slots are
  // sheltered by the overhang, with a flashing skirt following each slope.
  p.box(trim, 0, 3.324, 0, 1.424, .343, .797)
  p.box(roof, 0, 3.543, 0, 1.622, .103, .973, .022)
  p.box(trim, 0, 3.607, 0, 1.644, .033, .985)
  for (const s of sides) {
    p.at(0, 3.392, s * .404, [0, s > 0 ? 0 : pi, 0], () => louver(p, 0, 0, 0, 1.288, .183, 4))
    p.at(s * .716, 3.389, 0, [0, s * pi / 2, 0], () => louver(p, 0, 0, 0, .677, .18, 4))
    p.at(0, 3.256, s * .443, [s * .3, 0, 0], () => p.box(alloy, 0, 0, 0, 1.469, .044, .161))
    p.box(trim, s * 1.875, 3.313, 0, 2.225, .098, .183, .031)
    for (const t of sides) p.box(trim, s * 2.635, 1.634, t * 1.238, .169, 2.476, .187)
    // Gable infill with independent sheet seams on the two roof slopes.
    p.at(s * 2.678, 0, 0, [0, s * pi / 2, 0], () => {
      for (let j = -11; j <= 11; j++) {
        const h = .47 - .034 * Math.abs(j)
        p.box(roof, j * .112, 2.792 + h / 2, 0, .112, h, .04)
      }
      for (const t of sides) {
        p.box(steel, t * .552, 1.59, .021, 1.029, 2.104, .051)
        louver(p, t * .552, 1.59, .064, .945, 2.011, 24)
        p.box(alloy, t * .552, 1.59, .112, .039, 2, .038)
        for (const y of [.577, 1.593, 2.612]) p.cyl(steel, 1.087 * t, y, .049, .023, .043, 'z', 6)
        p.at(.815 * t, 3.049, .058, [0, 0, -.3 * t], () => p.box(trim, 0, 0, 0, 1.702, .139, .109))
      }
      louver(p, 0, 2.963, .048, .798, .144, 3)
    })
    p.at(0, 3.035, s * .77, [s * .3, 0, 0], () => {
      p.box(roof, 0, 0, 0, 5.923, .131, 1.636)
      for (let i = -14; i <= 14; i++) p.box(trim, i * .208, .079, 0, .032, .043, 1.644)
    })
    p.box(trim, 0, 2.793, s * 1.542, 5.946, .16, .091)
    p.at(0, 0, s * 1.273, [0, s > 0 ? 0 : pi, 0], () => {
      for (let i = 0; i < 3; i++) {
        const x = s * (i - 1) * 1.694
        p.box(trim, x, 1.603, .026, 1.62, 2.292, .053)
        for (const t of sides) {
          const dx = x + t * .396
          p.box(white, dx, 1.601, .067, .772, 2.238, .079, .012)
          for (const y of [.729, 1.607, 2.448]) p.cyl(steel, x + t * .789, y, .117, .024, .135)
          louver(p, dx, .893, .111, .622, .54, 7)
          if (i === 1) louver(p, dx, 2.081, .111, .622, .896, 12)
          else if (t === -1) warning(p, dx, 1.95, .116, 1.474)
          else {
            // Hooded viewing hatch on the HV door, metering aperture on LV.
            p.box(trim, dx, 1.973, .122, .486, .437, .066)
            p.box(ink, dx, 1.97, .161, .407, .353, .023)
            p.box(steel, dx, 2.214, .173, .523, .052, .205)
            if (i === 2) meter(p, dx, 1.967, .185, .792)
            else {
              p.box(0x3b596c, dx, 1.972, .176, .388, .31, .009)
              for (let j = -1; j <= 1; j++) {
                p.box(graphite, dx + j * .121, 1.972, .187, .016, .306, .015)
                p.box(graphite, dx, 1.972 + j * .096, .19, .394, .011, .017)
              }
            }
          }
        }
        if (i !== 1) badge(p, x - .394, 1.461, .12, .266, .189)
        p.cyl(steel, x - .049, 1.615, .134, .017, 2.082, 'y', 8)
        for (const y of [.641, 1.449, 2.432]) p.box(trim, x - .049, y, .142, .076, .088, .05)
        handle(p, x + .124, 1.444, .12)
        nameplate(p, ['HV', 'TR', 'LV'][i], x, 2.514, .143, .112, trim)
        p.box(steel, x, 2.663, .137, 1.56, .053, .145)
      }
      for (const t of sides) {
        // Straight downpipes with socket elbows avoid tessellating the long riser as a curve.
        const x = t * 2.69
        p.rod(trim, .044, [x, 2.804, .254], [x, 2.528, .113], 12)
        p.cyl(trim, x, 1.466, .113, .044, 2.122, 'y', 12)
        p.rod(trim, .044, [x, .413, .113], [x, .315, .311], 12)
        for (const y of [.434, 2.518]) p.cyl(trim, x, y, .113, .056, .098, 'y', 12)
        for (const y of [.711, 2.243]) p.cyl(alloy, t * 2.69, y, .112, .058, .057)
      }
    })
  }
  for (let j = 0; j < 2; j++) {
    p.box(alloy, 0, .094 + j * .094, 1.566 - j * .167, 5.09, .188 + j * .188, .74 - j * .332)
    const z = 1.894 - j * .333
    p.box(graphite, 0, .19 + .188 * j, z, 5.062, .012, .081)
    for (let k = -5; k <= 5; k++) p.box(amber, .465 * k, .199 + .188 * j, z, .193, .009, .082)
  }
}

function vacuumBreaker(p: Parts) {
  const resin = 0x963a21
  p.box(steel, 0, .282, 0, 2.625, .284, 1.892, .027)
  p.box(alloy, 0, .441, 0, 2.69, .069, 1.931)
  p.box(enamel, 0, 1.114, -.618, 2.46, 1.311, .667, .059)
  p.box(blue, 0, 1.685, -.62, 2.498, .209, .701, .043)
  for (const s of sides) {
    p.box(graphite, s * 1.318, .331, 0, .044, .172, 1.869)
    p.box(alloy, s * 1.362, .348, 0, .077, .054, .731)
    for (const z of [-.259, .259]) p.cyl(steel, s * 1.404, .346, z, .029, .038, 'x', 6)
    for (const z of [-.641, .641]) {
      p.cyl(graphite, s * 1.331, .179, z, .179, .149, 'x')
      p.cyl(alloy, s * 1.403, .179, z, .127, .048, 'x')
      p.cyl(steel, s * 1.442, .179, z, .057, .043, 'x', 6)
    }
    p.box(ink, s * .891, .279, .957, .517, .109, .027)
    p.box(amber, s * .891, .286, .998, .218, .064, .093)
    p.at(1.233 * s, 1.117, -.616, [0, s * pi / 2, 0], () => {
      louver(p, 0, .299, 0, .459, .159, 5)
      if (s < 0) badge(p, 0, -.099, .005, .375, .419)
      else driveWindow(p)
    })
    p.rim(steel, s, 1.84, -.606, .085, .024, 'z', 16)
  }
  p.cyl(graphite, 0, .275, .988, .108, .106, 'z')
  p.cyl(ink, 0, .275, 1.047, .067, .019, 'z', 6)
  p.rim(alloy, 0, .275, 1.039, .092, .011, 'z', 18)
  for (const s of sides) {
    for (const x of [.314, .508, 1.231]) screw(p, x * s, .284, .951, .022)
    p.box(steel, .884 * s, .204, .966, .511, .023, .042)
    for (const x of [.224, .398]) p.cyl(graphite, s * x, .486, .838, .039, .032, 'y', 6)
  }
  for (const [i, phase] of phases.entries()) p.at((i - 1) * .857, 0, .157, [0, 0, 0], () => {
    p.box(graphite, 0, .543, 0, .61, .135, .642)
    p.cyl(steel, 0, .654, 0, .226, .164)
    for (const s of sides) for (const t of sides) {
      p.cyl(alloy, s * .245, .625, t * .254, .039, .043, 'y', 6)
      p.cyl(steel, s * .245, .603, t * .254, .051, .021, 'y', 8)
    }
    p.cyl(resin, 0, 1.443, 0, .263, 1.479, 'y', 28)
    for (let j = 0; j < 6; j++) p.cyl(porcelain, 0, 1.127 + j * .113, 0, .301, .047, 'y', 28)
    p.cyl(porcelain, 0, 2.163, 0, .276, .08, 'y', 28)
    p.cyl(phase, 0, 2.219, 0, .165, .04)
    p.cyl(graphite, 0, 2.243, 0, .056, .018, 'y', 10)
    p.cyl(alloy, 0, 2.262, 0, .038, .032, 'y', 6)
    for (const s of sides) p.box(resin, s * .256, 1.431, 0, .038, 1.311, .085)
    p.box(porcelain, 0, 1.443, .287, .172, .173, .068, .015)
    lettering(p, 'ABC'[i], 0, 1.443, .325, .094, white)
    for (const y of [.892, 1.939]) {
      p.cyl(resin, 0, y, .274, .196, .49, 'z', 24)
      p.cyl(porcelain, 0, y, .488, .222, .081, 'z', 24)
      p.cyl(copper, 0, y, .686, .113, .352, 'z')
      p.cyl(phase, 0, y, .61, .118, .057, 'z')
      p.cyl(alloy, 0, y, .756, .133, .061, 'z')
      p.cyl(steel, 0, y, .865, .175, .146, 'z')
      // Split tulip contacts around an open socket, retained by twin springs.
      p.cyl(ink, 0, y, .946, .142, .021, 'z')
      p.cyl(steel, 0, y, .959, .084, .02, 'z', 12)
      p.cyl(graphite, 0, y, .974, .042, .02, 'z', 6)
      for (let j = 0; j < 16; j++) p.at(0, y, 1.034, [0, 0, j * pi / 8], () => {
        p.box(copper, 0, .17, 0, .056, .054, .301)
        p.box(enamel, 0, .164, .153, .055, .063, .052)
      })
      for (const z of [.966, 1.102]) p.rim(graphite, 0, y, z, .201, .019, 'z', 20)
    }
  })
  p.at(0, 0, -.962, [0, pi, 0], () => {
    nameplate(p, 'VS1-12', -.551, 1.676, .02, .088)
    meter(p, -.517, 1.21, .021)
    for (const s of sides) {
      p.cyl(steel, .468 + s * .164, 1.237, .019, .116, .058, 'z')
      p.cyl(s < 0 ? red : teal, .468 + s * .164, 1.237, .058, .095, .06, 'z')
      nameplate(p, s < 0 ? 'O' : 'I', .468 + s * .164, 1.445, .011, .064)
      p.box(graphite, .468 + s * .164, .935, .016, .224, .142, .037)
      p.box(s < 0 ? white : amber, .468 + s * .164, .935, .039, .151, .073, .019)
    }
    badge(p, -.514, .798, .016, .397, .264)
    p.cyl(graphite, -.012, .822, .029, .088, .078, 'z', 16)
    p.cyl(alloy, -.012, .822, .073, .056, .026, 'z', 6)
    handle(p, 1, .906, .011)
  })
  p.hose(graphite, .061, [-.424, 1.751, -.669], [-.421, 2.12, -.727],
    [.29, 2.288, -.74], [.877, 2.198, -.77], [.904, 1.975, -.773])
  p.box(ink, .904, 1.93, -.746, .493, .283, .333, .026)
  for (const x of [-.424, .904]) for (let j = 0; j < 3; j++) {
    const base = x < 0 ? 1.8 : 2.073
    p.cyl(steel, x, base + .026 * j, x < 0 ? -.67 : -.775, .093 - j * .007, .019)
  }
  p.box(alloy, .904, 1.93, -.575, .424, .218, .026)
  for (const s of sides) for (let j = -3; j <= 3; j++) p.cyl(copper, .904 + j * .054, 1.93 + s * .041, -.552, .018, .041, 'z', 8)
}

function driveWindow(p: Parts) {
  // A section through the operating mechanism, with paired springs, guided
  // pushrods and a cross-shaft. The opposite cover retains the rating plate.
  p.box(steel, 0, -.128, .007, .532, .635, .032)
  p.box(ink, 0, -.128, .027, .476, .58, .02)
  for (const s of sides) {
    const x = .121 * s
    p.cyl(alloy, x, -.116, .111, .023, .484)
    const coil = Array.from({ length: 65 }, (_, i) => {
      const a = i * pi / 4
      return new Vector3(x + .06 * Math.cos(a), -.26 + i * .0052, .111 + .06 * Math.sin(a))
    })
    p.add(new TubeGeometry(new CatmullRomCurve3(coil), 64, .012, 6), s < 0 ? copper : alloy)
    for (const y of [-.283, .094]) p.cyl(steel, x, y, .111, .078, .041, 'y', 12)
    for (const y of [-.404, .15]) screw(p, .209 * s, y, .041, .015)
  }
  p.cyl(steel, 0, -.353, .107, .041, .424, 'x', 12)
  p.cyl(graphite, 0, -.352, .149, .05, .096, 'z')
  p.cyl(alloy, 0, -.352, .207, .032, .029, 'z', 6)
}


function isolator(p: Parts) {
  // Two counter-rotating pillars. The half blades are shown partially open.
  for (const s of sides) {
    p.box(steel, 0, .206, s * .262, 3.936, .241, .094)
    for (const y of [.093, .321]) p.box(alloy, 0, y, s * .262, 3.954, .042, .183)
    const x = s * 1.36
    p.box(graphite, x, .048, 0, .73, .096, 1.023)
    p.box(steel, x, .376, 0, .708, .079, .77)
    for (const t of sides) for (const k of sides)
      p.cyl(graphite, x + t * .276, .433, k * .277, .039, .056, 'y', 6)
    for (const t of sides) p.cyl(alloy, x, .114, t * .441, .061, .041, 'y', 6)
    p.cyl(graphite, x, .476, 0, .244, .126)
    flange(p, x, .567, 0, .324)
    bushing(p, porcelain, x, .582, 0, 1.651, .303, 11, .832)
    flange(p, x, 2.247, 0, .292)
    p.cyl(alloy, x, 2.379, 0, .186, .24)
    p.cyl(steel, x, 2.512, 0, .145, .052)
    p.cyl(graphite, x, 2.564, 0, .074, .063, 'y', 6)
    p.box(copper, x + s * .322, 2.49, 0, .715, .056, .344)
    for (const t of sides) for (const d of [.429, .589])
      p.cyl(steel, x + s * d, 2.542, t * .091, .043, .073, 'y', 6)
    p.at(x, 2.376, 0, [0, s === 1 ? pi + .62 : .62, 0], () => {
      p.box(steel, .177, 0, 0, .51, .185, .297)
      for (const t of sides) {
        p.cyl(enamel, .777, 0, t * .072, .061, 1.071, 'x')
        p.cyl(graphite, .241, .107, t * .083, .035, .051, 'y', 6)
        p.hose(copper, .021, [-.323, .122, .097 * t], [-.219, .229, .152 * t],
          [.094, .25, .182 * t], [.308, .164, .105 * t], [.323, .093, .073 * t])
      }
      p.box(steel, 1.138, 0, 0, .132, .169, .296)
      for (const t of sides) {
        p.cyl(graphite, 1.141, .094, .086 * t, .026, .038, 'y', 6)
        p.cyl(steel, .44, 0, .072 * t, .076, .044, 'x', 12)
      }
      if (s === 1) p.box(copper, 1.333, 0, 0, .289, .17, .097)
      else for (const t of sides) {
        p.box(copper, 1.333, 0, t * .083, .289, .17, .058)
        for (let k = -1; k <= 1; k++) p.box(alloy, 1.424, .053 * k, .121 * t, .123, .039, .021)
        p.cyl(steel, 1.295, 0, t * .123, .048, .039, 'z', 6)
      }
    })
    p.rod(steel, .074, [x, .479, 0], [x - s * .191, .479, .531])
    p.cyl(alloy, x - s * .191, .485, .531, .089, .125)
    p.cyl(graphite, x - s * .191, .567, .531, .042, .046, 'y', 6)
    p.cyl(steel, .952 * s, .473, .531, .051, .159, 'x', 8)
    p.cyl(graphite, .809 * s, .473, .531, .042, .056, 'x', 6)
    p.box(steel, s * .184, .429, .383, .057, .141, .32)
  }
  p.cyl(alloy, 0, .473, .531, .032, 2.339, 'x')
  p.box(graphite, 0, .227, .316, .605, .392, .345, .033)
  p.box(steel, 0, .223, .496, .552, .337, .025)
  for (const s of sides) for (const t of sides) screw(p, .231 * s, .227 + t * .118, .512, .016)
  nameplate(p, 'GW4', 0, .251, .522, .069)
  p.cyl(steel, .302, .22, .368, .092, .167, 'x')
  p.rod(steel, .033, [.369, .22, .368], [.369, .142, .741])
  p.cyl(red, .476, .142, .741, .049, .261, 'x')
}

function currentTransformer(p: Parts) {
  // Inverted current transformer with an oil-filled head and expansion bellows.
  const shell = 0x829daa
  p.box(steel, 0, .082, 0, 1.393, .164, 1.126, .029)
  for (const s of sides) for (const t of sides) p.cyl(alloy, s * .571, .169, t * .447, .064, .086, 'y', 6)
  p.cyl(shell, 0, .395, 0, .477, .485, 'y', 32)
  p.box(graphite, 0, .396, .492, .789, .506, .325, .029)
  p.box(enamel, 0, .399, .659, .755, .471, .07, .02)
  for (const s of sides) {
    for (const t of sides) p.cyl(steel, s * .319, .399 + t * .178, .708, .022, .041, 'z', 6)
    p.cyl(steel, s * .431, .315, .532, .071, .14, 'x', 6)
    p.cyl(ink, s * .507, .315, .532, .044, .032, 'x')
  }
  nameplate(p, 'CT-110', 0, .406, .704, .062)
  flange(p, 0, .643, 0, .521, 12)
  bushing(p, porcelain, 0, .692, 0, 2.462, .449, 15, .808, 32)
  flange(p, 0, 3.13, 0, .425)
  p.cyl(shell, 0, 3.323, 0, .337, .399, 'y', 28)
  p.cyl(shell, 0, 3.913, 0, .631, 1.064, 'x', 40)
  for (const s of sides) {
    p.cyl(steel, s * .497, 3.913, 0, .663, .077, 'x', 40)
    p.cyl(alloy, s * .545, 3.913, 0, .564, .054, 'x', 40)
    for (let j = 0; j < 12; j++) p.at(s * .554, 3.913, 0, [j * pi / 6, 0, 0], () =>
      p.cyl(graphite, 0, .604, 0, .03, .056, 'x', 6))
    p.cyl(porcelain, s * .618, 3.913, 0, .263, .125, 'x')
    p.cyl(copper, s * .697, 3.913, 0, .172, .153, 'x')
    p.box(copper, s * .888, 3.913, 0, .398, .33, .075)
    for (const d of [.865, 1.013]) for (const t of sides)
      p.cyl(alloy, s * d, 3.913 + t * .079, .057, .04, .056, 'z', 6)
    lettering(p, s > 0 ? 'P2' : 'P1', .264 * s, 3.907, .637, .119, ink)
  }
  p.cyl(steel, 0, 4.503, 0, .401, .174, 'y', 32)
  for (let i = 0; i < 4; i++) p.cyl(alloy, 0, 4.54 + i * .049, 0, .433, .032, 'y', 32)
  p.cyl(graphite, 0, 4.63, 0, .372, .206)
  p.cyl(shell, 0, 4.774, 0, .468, .095, 'y', 32)
  p.cyl(steel, 0, 4.85, 0, .097, .097, 'y', 6)
  p.cyl(graphite, 0, 4.267, .53, .14, .194, 'z')
  dial(p, 0, 4.267, .644, .152)
}

function capacitorBank(p: Parts) {
  const tank = 0x94adb2
  for (const s of sides) {
    for (const t of sides) {
      const x = s * 1.561, z = t * .427
      p.box(graphite, x, .053, z, .391, .106, .339)
      for (const k of sides) p.cyl(alloy, x + k * .128, .124, z, .034, .048, 'y', 6)
      p.box(steel, x, 1.572, z, .122, 3.014, .113)
      p.box(alloy, x, 3.053, z, .144, .079, .134)
    }
    for (const y of [.232, 1.742, 2.987]) {
      p.box(steel, 0, y, s * .427, 3.337, .138, .104)
      p.box(steel, 1.561 * s, y, 0, .121, .138, .94)
      p.box(alloy, 1.561 * s, y, .492, .183, .207, .019)
      for (const k of sides) p.cyl(graphite, 1.561 * s, y + .061 * k, .512, .024, .029, 'z', 6)
    }
    p.rod(steel, .028, [s * 1.561, .232, -.44], [-s * 1.561, 2.987, -.44])
    p.rod(steel, .029, [s * 1.561, .232, -.427], [s * 1.561, 1.742, .427])
    p.rod(steel, .029, [s * 1.561, 1.742, .427], [s * 1.561, 2.987, -.427])
  }
  for (const y of [.303, 1.813]) {
    for (const [i, phase] of phases.entries()) {
      const x = (i - 1) * .979
      p.box(graphite, x, y, 0, .895, .085, .901)
      p.box(tank, x, y + .406, 0, .849, .755, .582, .052)
      p.box(alloy, x, y + .787, 0, .883, .057, .627, .023)
      p.box(steel, x, y + .114, 0, .856, .039, .589)
      p.box(steel, x, y + .744, 0, .863, .034, .597)
      p.box(enamel, x, y + .766, 0, .889, .014, .631)
      nameplate(p, 'BAM', x, y + .533, .302, .065)
      warning(p, x, y + .284, .302, .775)
      for (const s of sides) {
        p.rim(steel, x + s * .362, y + .842, .166, .044, .012, 'z', 10)
        p.box(steel, x + s * .327, y + .418, .294, .03, .487, .023)
        for (const k of sides) {
          p.cyl(graphite, x + s * .38, y + .107, k * .333, .021, .031, 'y', 6)
          p.cyl(alloy, x + s * .372, y + .822, k * .245, .02, .019, 'y', 6)
        }
        p.box(steel, x + s * .38, y + .053, 0, .124, .078, .739)
        p.cyl(steel, x + s * .231, y + .832, 0, .113, .045)
        bushing(p, porcelain, x + s * .231, y + .849, 0, .231, .093, 3, 1, 12)
        p.cyl(copper, x + s * .231, y + 1.113, 0, .037, .105)
      }
      p.box(phase, x, y + .719, .298, .534, .052, .016)
      // Fuse links lead forward from each phase rail. Rear jumpers share a neutral.
      p.rod(copper, .021, [x + .231, y + 1.127, 0], [x + .231, y + 1.276, -.258])
      p.rod(copper, .021, [x - .231, y + 1.127, 0], [x - .231, y + 1.314, .255])
      p.cyl(white, x - .231, y + 1.314, .421, .062, .35, 'z')
      for (const z of [.352, .493]) p.cyl(phase, x - .231, y + 1.314, z, .065, .018, 'z', 12)
      for (const z of [.262, .576]) p.cyl(steel, x - .231, y + 1.314, z, .067, .069, 'z')
      p.cyl(copper, x - .231, y + 1.314, .66, .026, .165, 'z')
      if (y > 1) {
        p.box(copper, x - .231, 3.23, .73, .113, .313, .037)
        p.cyl(alloy, x - .231, 3.319, .765, .036, .057, 'z', 6)
      }
    }
    p.box(copper, .233, y + 1.276, -.258, 2.075, .074, .043)
  }
  for (const [i, color] of phases.entries()) {
    const x = (i - 1) * .979 - .231
    p.box(copper, x, 2.373, .73, .081, 1.583, .037)
    for (const y of [1.617, 3.127]) p.cyl(alloy, x, y, .762, .037, .049, 'z', 6)
    for (const y of [1.742, 2.987]) {
      p.cyl(porcelain, x, y, .588, .056, .254, 'z')
      for (const z of [.53, .591, .652]) p.cyl(porcelain, x, y, z, .073, .023, 'z', 12)
      p.box(color, x, y, .731, .094, .109, .051)
    }
  }
}


function surgeArrester(p: Parts) {
  p.box(graphite, 0, .067, 0, 1.219, .134, 1.219, .027)
  for (const s of sides) for (const t of sides) {
    p.cyl(alloy, s * .515, .154, t * .515, .053, .071, 'y', 6)
    bushing(p, porcelain, s * .271, .134, t * .271, .277, .133, 3, 1, 16)
    p.cyl(steel, s * .271, .418, t * .271, .087, .066)
  }
  flange(p, 0, .481, 0, .52)
  for (const y of [.494, 2.341]) {
    p.cyl(alloy, 0, y + .116, 0, .291, .237, 'y', 32)
    bushing(p, 0x6b959e, 0, y + .209, 0, 1.467, .406, 14, .797, 32)
    p.cyl(steel, 0, y + 1.739, 0, .29, .172, 'y', 32)
    flange(p, 0, y + 1.812, 0, .366)
  }
  p.rim(alloy, 0, 3.693, 0, .813, .052, 'y', 56)
  for (let j = 0; j < 3; j++) p.at(0, 0, 0, [0, j * 2 * pi / 3 + .394, 0], () => {
    p.pipe(alloy, .026, [.201, 4.156, 0], [.517, 4.156, 0], [.813, 3.713, 0])
  })
  p.cyl(alloy, 0, 4.254, 0, .161, .163)
  p.box(copper, .216, 4.362, 0, .684, .066, .282)
  for (const s of sides) for (const x of [.316, .471]) p.cyl(alloy, x, 4.421, s * .071, .037, .069, 'y', 6)
  // The insulated lower flange connects through the discharge counter to earth.
  p.box(steel, .701, .134, .391, .949, .093, .191)
  p.box(steel, 1.071, .498, .39, .133, .718, .155)
  p.cyl(graphite, 1.071, .787, .493, .307, .309, 'z', 32)
  dial(p, 1.071, .787, .697, .299)
  p.box(ink, 1.071, .676, .793, .226, .068, .014)
  lettering(p, '00012', 1.071, .677, .807, .033, white)
  p.hose(ink, .029, [.366, .516, .241], [.557, .916, .314], [.779, .976, .478], [.864, .918, .509])
  p.pipe(copper, .025, [1.297, .632, .499], [1.297, .178, .499], [1.104, .178, .421])
}

function pylon(p: Parts) {
  // Tapered shaft. Each level records elevation and the two half spans.
  const levels = [
    [.62, 3.51, 3.24], [3.46, 2.66, 2.51], [6.05, 2.11, 1.982],
    [8.407, 1.686, 1.57], [10.67, 1.343, 1.251], [12.58, 1.116, 1.114],
    [14.4, 1, .966], [16.2, .941, .911], [18, .881, .856],
    [19.8, .821, .798], [21.6, .761, .744], [23.4, .699, .689], [25.2, .637, .637],
  ]
  for (const s of sides) for (const t of sides) {
    p.box(alloy, s * 3.51, .245, t * 3.24, 1.322, .49, 1.322)
    p.box(graphite, s * 3.51, .557, t * 3.24, .977, .147, .977)
    for (const a of sides) for (const b of sides)
      p.cyl(steel, s * 3.51 + a * .359, .686, t * 3.24 + b * .359, .073, .137, 'y', 6)
    levels.slice(1).forEach(([y, w, d], i) => {
      const [prev, x, z] = levels[i]
      p.rod(steel, i < 5 ? .131 : .095, [s * x, prev, t * z], [s * w, y, t * d], 4)
      p.rod(alloy, .057, [s * x, prev, t * z], [-s * w, y, t * d], 4)
      p.rod(alloy, .057, [s * x, prev, t * z], [s * w, y, -t * d], 4)
      if (s > 0) p.box(steel, 0, y, t * d, 2 * w, .116, .102)
      if (t > 0) p.box(steel, s * w, y, 0, .102, .116, 2 * d)
      if (i < 4) {
        p.rod(steel, .043, [s * x, prev, t * z], [s * w * .61, y, t * d], 4)
        p.rod(steel, .043, [s * x, prev, t * z], [s * w, y, t * d * .61], 4)
      }
    })
  }
  for (const s of sides) {
    for (const [i, span] of [5.49, 6.175, 4.911].entries()) {
      const [y, w, d] = levels[6 + i * 2]
      const [, upperW, upperD] = levels[7 + i * 2]
      for (const t of sides) {
        const end = s * span
        p.rod(steel, .106, [s * w, y, t * d], [end, y, t * .249], 4)
        p.rod(steel, .088, [s * upperW, y + 1.8, t * upperD], [end, y, t * .249], 4)
        for (let j = 0; j < 5; j++) {
          const a = j / 6, b = (j + 1) / 6
          p.rod(alloy, .061,
            [s * (w + (span - w) * a), y, t * (d + (.249 - d) * a)],
            [s * (upperW + (span - upperW) * b), y + 1.8 * (1 - b), t * (upperD + (.249 - upperD) * b)], 4)
          p.rod(alloy, .054,
            [s * (w + (span - w) * b), y, t * (d + (.249 - d) * b)],
            [s * (upperW + (span - upperW) * b), y + 1.8 * (1 - b), t * (upperD + (.249 - upperD) * b)], 4)
        }
      }
      p.box(graphite, s * span, y, 0, .307, .208, .654)
      p.cyl(steel, s * span, y - 1.301, 0, .066, 2.601, 'y', 8)
      bushing(p, 0x34b5ae, s * span, y - 2.273, 0, 1.983, .274, 10, 1, 12)
      p.box(steel, s * span, y - 2.55, 0, .462, .247, .424)
      p.cyl(graphite, s * span, y - 2.613, 0, .087, 1.692, 'z', 8)
      p.rim(alloy, s * span, y - 2.227, 0, .444, .037, 'y', 16)
      for (const t of sides) p.rod(alloy, .036, [s * span, y - 2.533, 0], [s * span + t * .443, y - 2.222, 0])
    }
    for (const t of sides) {
      p.rod(steel, .1, [s * .699, 23.4, t * .689], [s * 2.968, 26.623, 0], 4)
      p.rod(alloy, .08, [s * .637, 25.2, t * .637], [s * 2.968, 26.623, 0], 4)
    }
    p.cyl(steel, s * 2.968, 26.656, 0, .15, .519, 'z')
  }
  p.box(amber, 0, 6.05, 2.021, 1.734, 1.291, .113)
  warning(p, 0, 6.012, 2.091, 4.13)
}

export const gridAssets: AssetDefinition[] = [
  { id: 'dry-transformer', name: '干式变压器', category: '配电设备', build: dryTransformer, parts: {
    树脂浇注绕组: [1.259, 1.483, .356], 分接连接片: [.07, 1.416, .539], 高压端子: [-1, 2.146, .659],
    低压铜排: [1, 2.678, -.315], 上夹件: [-.726, 2.315, .263], 横流冷却风机: [1.063, .456, .691],
  } },
  { id: 'ring-main', name: '环网柜', category: '配电设备', build: ringMain, parts: {
    气压表: [-1.109, 2.205, .732], 一次接线图: [-.166, 1.699, .715], 保护测控装置: [.777, 2.209, .732],
    接地操作孔: [1.187, 1.474, .771], 电缆室门: [-.898, .759, .683], 电缆终端: [.898, .979, .637],
  } },
  { id: 'box-substation', name: '箱式变电站', category: '配电设备', build: boxSubstation, parts: {
    高压室: [-1.3, 2.012, 1.39], 变压器室: [-.396, 2.073, 1.42], 低压室: [1.812, 1.442, 1.448],
    防雨屋面: [.64, 3.143, .744], 侧墙百叶: [2.784, 1.604, -.541], 混凝土基础: [2.784, .144, 1.432],
  } },
  { id: 'vacuum-breaker', name: '手车式真空断路器', category: '配电设备', build: vacuumBreaker, parts: {
    固封极柱: [1.036, 1.351, .363], 梅花触头: [0, 2.109, 1.367], 下触臂: [-.763, .948, .751],
    二次插头: [.904, 1.971, -.532], 推进机构: [0, .275, 1.055], 底盘车轮: [1.453, .179, .641],
  } },
  { id: 'isolator', name: '户外隔离开关', category: '配电设备', build: isolator, parts: {
    支柱绝缘子: [-1.233, 1.379, .258], 导电臂: [-.664, 2.427, -.394], 接线板: [1.864, 2.52, .067],
    旋转底座: [1.486, .587, .286], 联动拉杆: [-.564, .479, .561], 操动机构: [0, .257, .503],
  } },
  { id: 'current-transformer', name: '户外电流互感器', category: '配电设备', build: currentTransformer, parts: {
    一次接线端子: [.978, 3.923, .037], 互感器头部: [-.231, 3.926, .63], 油位表: [0, 4.267, .702],
    金属膨胀器: [.244, 4.673, .341], 绝缘瓷套: [.201, 1.725, .342], 二次接线盒: [0, .406, .713],
  } },
  { id: 'capacitor-bank', name: '并联电容器组', category: '配电设备', build: capacitorBank, parts: {
    电容器单元: [-.884, 2.281, .29], 出线套管: [1.21, 1.277, .082], 熔断器: [.775, 3.182, .475],
    钢制支架: [1.619, 1.72, .472], 连接母排: [-.231, 2.271, .749],
  } },
  { id: 'surge-arrester', name: '氧化锌避雷器', category: '配电设备', build: surgeArrester, parts: {
    高压接线板: [.328, 4.394, .064], 均压环: [-.507, 3.726, .676], 复合外套: [.146, 2.991, .311],
    连接法兰: [.154, 2.342, .334], 放电计数器: [1.071, .794, .809], 绝缘底座: [.276, .291, .369],
  } },
  { id: 'pylon', name: '输电铁塔', category: '配电设备', build: pylon, parts: {
    地线支架: [3.031, 26.664, .259], 横担: [-3.372, 21.641, .502], 悬垂绝缘子串: [6.224, 16.637, .228],
    悬垂线夹: [-5.49, 11.85, .219], 塔身: [1.387, 10.682, 1.337], 塔脚基础: [3.617, .483, 3.748],
  } },
]

