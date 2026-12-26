import * as T from 'three'
import {
  type Parts, pi, sides, ink, graphite, steel, alloy, white, enamel, blue, aqua, amber, red, ice,
  fan, louver, meter, lettering, nameplate, warning, handle,
} from '../geometryParts'
import type { AssetDefinition } from './types'

const teal = 0x007e81, copper = 0xc87743, orange = 0xe86c25, green = 0x40d28f

function inverter(p: Parts) {
  // The fin pack stands clear of the wall on two mounting rails.
  for (const s of sides) {
    p.box(steel, 0, .99 + s * .49, -.477, 2.25, .146, .076)
    for (const t of sides) p.cyl(alloy, t * 1.05, .99 + s * .49, -.432, .04, .036, 'z', 6)
  }
  p.box(graphite, 0, .99, -.125, 1.946, 1.403, .22, .066)
  for (let i = -15; i <= 15; i++) p.box(steel, i * .061, .99, -.322, .026, 1.325, .241)
  p.box(enamel, 0, .99, .081, 2.038, 1.465, .42, .107)
  p.box(graphite, 0, 1, .242, 2.022, 1.42, .154, .073)
  p.box(white, 0, 1, .348, 2.02, 1.416, .193, .09)
  p.box(teal, 0, .761, .445, 1.82, .022, .009)
  p.box(ink, 0, 1.155, .445, .799, .364, .052, .026)
  lettering(p, 'PV', -.242, 1.157, .474, .093, white)
  meter(p, .124, 1.156, .478, .83)
  for (let i = -1; i <= 1; i++) p.cyl([green, ice, steel][i + 1], i * .103, .877, .447, .022, .011, 'z')
  warning(p, -.724, .554, .449, .77)
  nameplate(p, 'INV-01', .648, .56, .45, .051, teal)
  for (const s of sides) {
    for (const y of [.413, .882, 1.566]) p.cyl(alloy, .889 * s, y, .445, .023, .012, 'z', 6)
    p.at(1.019 * s, 1.143, .068, [0, s * pi / 2, 0], () => louver(p, 0, 0, 0, .249, .815, 13))
  }
  // Paired string connectors, AC cable glands and a side isolator.
  for (let i = 0; i < 12; i++) {
    const x = -.843 + .099 * i + Math.floor(i / 2) * .042
    p.cyl(ink, x, .202, .196, .043, .132)
    p.cyl(i % 2 ? graphite : red, x, .155, .196, .045, .049, 'y', 8)
    p.cyl(graphite, x, .09, .196, .032, .103)
    p.cyl(ink, x, .034, .196, .022, .025)
  }
  for (const x of [.677, .871]) {
    p.cyl(steel, x, .224, .158, .091, .116, 'y', 6)
    p.cyl(graphite, x, .135, .158, .077, .102, 'y', 12)
    p.cyl(ink, x, .077, .158, .053, .038)
  }
  p.cyl(amber, 1.027, .535, .086, .146, .037, 'x', 32)
  p.cyl(red, 1.067, .535, .086, .113, .064, 'x', 28)
  p.at(1.118, .535, .086, [.58, 0, 0], () => p.box(red, 0, 0, 0, .071, .219, .061, .018))
}

// Local +Z is the inside face of the swung-out leaf.
function door(p: Parts, x: number, y: number, z: number, w: number, h: number, inside: () => void) {
  for (const s of sides) {
    p.cyl(steel, x, y + s * h * .374, z, .038, .203)
    p.cyl(graphite, x, y + s * h * .374, z, .042, .064)
  }
  p.at(x, y, z, [0, .82, 0], () => p.at(-w / 2, 0, 0, [0, 0, 0], () => {
    p.box(white, 0, 0, 0, w, h, .06, .015)
    for (const s of sides) {
      p.box(graphite, s * (w / 2 - .047), 0, .037, .019, h - .078, .017)
      p.box(graphite, 0, s * (h / 2 - .047), .037, w - .094, .019, .017)
    }
    p.at(-w / 2 + .104, 0, -.043, [0, pi, 0], () => handle(p, 0, 0, 0))
    p.cyl(steel, -w / 2 + .104, 0, .052, .04, .049, 'z', 6)
    p.box(alloy, -w / 2 + .051, 0, .083, .139, .032, .016)
    inside()
  }))
}

function combiner(p: Parts) {
  p.box(steel, 0, .953, -.241, 1.817, 1.506, .072)
  p.box(enamel, 0, .953, -.185, 1.741, 1.435, .049)
  for (const s of sides) {
    p.box(white, s * .89, .953, 0, .053, 1.506, .51)
    p.box(white, 0, .953 + .73 * s, 0, 1.741, .046, .51)
    p.box(steel, .826 * s, .953, -.278, .104, 1.677, .052)
    for (const t of sides) p.cyl(alloy, .826 * s, .953 + .793 * t, -.235, .032, .041, 'z', 6)
    p.box(graphite, s * .429, .733, -.098, .79, .047, .116)
  }
  p.box(alloy, 0, 1.699, .006, 1.92, .049, .62, .015)
  // Positive and negative fuse holders on a DIN rail, with separate busbars.
  p.box(steel, 0, 1.146, -.119, 1.668, .138, .086)
  for (const s of sides) p.box(copper, .406 * s, 1.497, -.102, .707, .068, .11)
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * .128 + (i < 6 ? -.023 : .023), c = i < 6 ? red : blue
    p.cyl(c, x, 1.41, -.026, .016, .199)
    p.cyl(copper, x, 1.497, -.036, .027, .047, 'z', 6)
    p.box(white, x, 1.15, .001, .117, .376, .209)
    p.box(graphite, x, 1.15, .129, .078, .216, .065)
    p.box(c, x, 1.182, .165, .055, .096, .022)
    p.box(amber, x, 1.087, .167, .033, .021, .019)
    for (const s of sides) p.cyl(steel, x, 1.15 + s * .148, .11, .019, .019, 'z', 8)
    p.hose(c, .014, [x, .963, 0], [x, .859, 0], [x, .781, -.102], [x, .747, -.102])
    p.cyl(steel, x, .165, .054, .053, .103, 'y', 8)
    p.cyl(ink, x, .083, .054, .045, .079)
  }
  p.box(steel, 0, .518, -.117, 1.64, .099, .093)
  for (let i = -1; i <= 1; i++) {
    const x = -.566 + .122 * i
    p.box(white, x, .522, -.006, .116, .324, .192)
    p.box(orange, x, .532, .127, .103, .209, .086)
    p.box(green, x, .59, .173, .065, .023, .009)
    p.cyl(steel, x, .397, .096, .018, .021, 'z', 6)
  }
  p.box(graphite, .489, .517, .016, .49, .365, .261, .014)
  p.box(ink, .489, .519, .164, .29, .231, .08)
  p.box(red, .489, .541, .219, .166, .061, .088)
  for (const s of sides) p.hose(s > 0 ? blue : red, .023, [.489 + .137 * s, .689, .011],
    [.489 + .137 * s, .808, .049], [.809 * s, .818, .049], [.809 * s, 1.497, -.088], [.739 * s, 1.497, -.088])
  meter(p, -.084, .508, -.038, .62)
  p.box(enamel, -.084, .508, -.113, .301, .251, .118)
  door(p, -.922, .953, .272, 1.823, 1.498, () => {
    nameplate(p, 'PV-DC', 0, .523, .037, .069, blue)
    p.box(enamel, 0, .02, .036, 1.265, .697, .008)
    // Wiring diagram fixed to the door.
    for (const s of sides) p.box(steel, 0, .035 + s * .234, .044, 1.018, .013, .008)
    for (let i = -3; i <= 3; i++) {
      p.box(steel, i * .154, .035, .044, .013, .468, .008)
      p.box(i < 0 ? red : blue, i * .154, .035, .05, .069, .147, .007)
    }
    warning(p, 0, -.499, .038, 1.02)
  })
}


// Local +Y is the illuminated face. Separate half strings with a wider centre gap.
function modulePanel(p: Parts, x: number, z: number) {
  p.box(alloy, x, 0, z, 1.084, .055, 2.182)
  p.box(0x102d53, x, .028, z, 1.049, .009, 2.143)
  for (let i = -2; i <= 2; i++) p.box(0x6598c2, x + i * .174, .034, z, .007, .003, 2.14)
  for (let i = -5; i <= 5; i++) p.box(i ? 0x5883aa : alloy, x, .034, z + i * .178, 1.049, .003, i ? .006 : .019)
  for (let i = -3; i < 3; i++) p.box(0x295790, x + (i + .5) * .174, .034, z, .01, .002, 2.141)
  p.box(ink, x, -.058, z, .227, .065, .151)
  for (const s of sides) p.hose(ink, .011, [x + s * .081, -.061, z], [x + s * .348, -.204, z],
    [x + s * .433, -.167, z + .32], [x + s * .45, -.061, z + .673])
}

function foundation(p: Parts, x: number, z: number) {
  p.box(steel, x, .053, z, .42, .106, .42, .014)
  p.box(graphite, x, .125, z, .354, .038, .354)
  for (const s of sides) for (const t of sides) p.cyl(alloy, x + s * .133, .163, z + t * .133, .026, .041, 'y', 6)
}

function tracker(p: Parts) {
  for (const x of [-2.761, 0, 2.761]) {
    foundation(p, x, 0)
    p.box(steel, x, .769, 0, .177, 1.262, .157)
    for (const s of sides) {
      p.box(alloy, x, .786, .091 * s, .221, 1.29, .027)
      p.rod(steel, .037, [x, 1.081, .063 * s], [x, 1.427, .188 * s])
    }
    p.box(steel, x, 1.435, 0, .228, .101, .452)
    p.cyl(graphite, x, 1.55, 0, .169, .219, 'x', 24)
    p.cyl(alloy, x, 1.55, 0, .136, .247, 'x', 24)
  }
  p.at(0, 1.55, 0, [.47, 0, 0], () => {
    p.box(steel, 0, 0, 0, 6.946, .159, .159)
    for (const s of sides) p.box(alloy, 0, .137, s * .673, 6.728, .088, .104)
    for (let i = -3; i < 3; i++) {
      const x = (i + .5) * 1.107
      p.box(graphite, x, .055, 0, .091, .081, 1.92)
      p.at(x, .209, 0, [0, 0, 0], () => modulePanel(p, 0, 0))
    }
  })
  // Worm gearbox at the end of the torque tube, with a fixed reaction arm.
  p.box(steel, 3.085, 1.288, 0, .712, .097, .153)
  p.rod(steel, .046, [2.77, .844, 0], [3.361, 1.29, 0])
  p.cyl(blue, 3.463, 1.55, 0, .244, .221, 'x', 32)
  p.cyl(alloy, 3.59, 1.55, 0, .204, .046, 'x', 32)
  p.cyl(graphite, 3.627, 1.55, 0, .087, .037, 'x', 12)
  for (let i = 0; i < 8; i++) p.at(3.619, 1.55, 0, [i * pi / 4, 0, 0], () =>
    p.cyl(steel, 0, .155, 0, .019, .023, 'x', 6))
  p.cyl(blue, 3.462, 1.34, .251, .121, .57, 'z')
  for (let i = 0; i < 5; i++) p.cyl(graphite, 3.462, 1.34, .229 + .054 * i, .129, .021, 'z')
  p.box(white, 2.758, .757, .211, .431, .549, .244, .022)
  nameplate(p, 'TR-01', 2.758, .877, .338, .044, blue)
  warning(p, 2.758, .652, .341, .65)
  p.hose(ink, .021, [2.932, .833, .226], [3.245, .784, .227], [3.462, 1.211, .334])
}

function carport(p: Parts) {
  p.box(steel, 0, -.055, 0, 5.814, .11, 5.146, .045)
  for (const x of [-2.629, 0, 2.629]) p.box(white, x, .003, .311, .069, .008, 4.43)
  for (const s of sides) {
    const x = s * 2.395
    foundation(p, x, -.78)
    p.box(white, x, 1.506, -.78, .19, 2.766, .24)
    for (const d of sides) p.box(alloy, x + d * .101, 1.503, -.78, .029, 2.755, .268)
    for (const h of [.54, .74]) p.box(amber, x, h, -.78, .223, .086, .272)
    p.rod(white, .081, [x, 1.699, -.78], [x, 2.641, 1.19])
    p.rod(white, .081, [x, 1.987, -.78], [x, 3.061, -1.873])
    for (const t of sides) {
      const u = s * 1.307 + t * .635
      p.box(ink, u, .069, -1.234, .87, .14, .183, .033)
      for (const side of sides) p.box(amber, u + side * .24, .075, -1.234, .158, .14, .186, .015)
    }
    // Charge point on the front of each column.
    p.box(blue, x, 1.467, -.558, .375, .596, .231, .047)
    p.box(ink, x, 1.527, -.434, .292, .364, .054, .021)
    lettering(p, 'EV', x, 1.596, -.405, .069, ice)
    p.cyl(aqua, x, 1.425, -.395, .059, .036, 'z')
    p.hose(ink, .024, [x, 1.19, -.551], [x - s * .19, .553, -.506], [x - s * .382, .624, -.412],
      [x - s * .338, 1.289, -.379], [x, 1.425, -.367])
  }
  p.at(0, 3.055, 0, [.157, 0, 0], () => {
    for (const s of sides) {
      p.box(alloy, s * 2.395, -.179, 0, .162, .161, 4.589)
      p.box(blue, 0, -.067, s * 2.248, 5.718, .172, .097)
      p.box(white, 2.808 * s, -.064, 0, .061, .151, 4.461)
      for (const t of sides) p.box(steel, 0, -.068, s * 1.103 + t * .668, 5.612, .081, .093)
      for (let i = -2; i <= 2; i++) modulePanel(p, 1.107 * i, s * 1.103)
    }
    p.box(alloy, 0, -.229, 0, 4.79, .083, .146)
    for (const s of sides) p.box(ice, 1.29 * s, -.285, 0, 1.214, .049, .119)
    nameplate(p, 'PV-EV', 0, -.062, 2.302, .068)
  })
}


function rack(p: Parts) {
  p.box(graphite, 0, .068, 0, 1.184, .136, .913)
  p.box(steel, 0, 2.566, 0, 1.184, .068, .916)
  for (const s of sides) {
    for (const t of sides) {
      p.box(graphite, .548 * s, 1.33, .399 * t, .083, 2.434, .107)
      for (let i = 0; i < 16; i++) p.cyl(alloy, .547 * s, .225 + .145 * i, t * .455, .011, .015, 'z', 6)
    }
    p.rod(steel, .022, [s * .551, .148, -.4], [s * .551, 2.519, .397])
    p.rod(steel, .022, [s * .551, .148, .397], [s * .551, 2.519, -.4])
    p.box(ink, s * .322, .059, .457, .218, .074, .011)
  }
  for (let i = 0; i < 8; i++) {
    const y = .273 + i * .256
    p.box(steel, 0, y - .119, 0, 1.061, .024, .847)
    p.box(enamel, 0, y, 0, .979, .214, .816, .014)
    p.box(0x193545, 0, y, .416, .989, .203, .046)
    for (const s of sides) {
      const x = .267 * s
      p.cyl((i % 2 === 0) === (s === 1) ? red : graphite, x, y, .462, .062, .063, 'z', 8)
      p.cyl(orange, x, y, .505, .037, .068, 'z')
      p.pipe(alloy, .013, [s * .427, y - .064, .438], [s * .427, y - .064, .512],
        [s * .427, y + .064, .512], [s * .427, y + .064, .438])
    }
    if (i < 7) {
      const x = i % 2 ? -.267 : .267
      p.hose(orange, .022, [x, y, .53], [x, y + .036, .624], [x, y + .22, .624], [x, y + .256, .53])
      p.hose(aqua, .009, [.071, y + .034, .461], [.123, y + .083, .541],
        [.123, y + .163, .541], [.071, y + .222, .461])
    }
    for (const s of sides) p.box(steel, .071, y + .034 * s, .45, .061, .037, .034)
    for (let j = 0; j < 4; j++) p.box(j < 3 ? green : steel, -.11 + j * .024, y, .445, .014, .036, .014)
    warning(p, -.175, y, .445, .354)
  }
  p.box(steel, 0, 2.355, 0, 1.006, .339, .812, .021)
  p.box(white, 0, 2.353, .416, .996, .324, .047)
  meter(p, -.076, 2.355, .447, .721)
  lettering(p, 'BMS', .207, 2.434, .441, .046, blue)
  p.cyl(amber, .204, 2.304, .448, .071, .023, 'z')
  p.cyl(red, .204, 2.304, .485, .046, .067, 'z')
  for (const s of sides) p.cyl(s < 0 ? graphite : red, s * .391, 2.345, .485, .056, .102, 'z', 8)
  p.hose(orange, .023, [-.267, .273, .53], [-.267, .179, .606], [-.513, .178, .612],
    [-.522, .521, .595], [-.522, 2.198, .595], [-.391, 2.345, .529])
  p.hose(orange, .023, [-.267, 2.065, .53], [-.228, 2.165, .603], [.046, 2.176, .616], [.342, 2.194, .611], [.391, 2.345, .529])
}

function converter(p: Parts) {
  p.box(ink, 0, .083, 0, 1.49, .166, 1.052)
  p.box(enamel, 0, 1.223, 0, 1.5, 2.121, 1.048, .022)
  p.box(graphite, 0, 1.227, .53, 1.462, 2.08, .044)
  p.box(blue, 0, 2.299, 0, 1.549, .086, 1.122, .016)
  for (const s of sides) {
    p.rim(graphite, s * .605, 2.387, -.326, .061, .016, 'z')
    fan(p, .348 * s, 2.342, .092, .284)
    p.at(.75 * s, 1.2, .017, [0, s * pi / 2, 0], () => {
      p.box(steel, 0, 0, 0, .9, 1.889, .021)
      p.box(white, 0, 0, .011, .882, 1.87, .018)
      for (const t of sides) louver(p, 0, .631 * t, .024, .672, .38, 10)
    })
    p.box(steel, .4 * s, .082, .529, .229, .087, .012)
  }
  p.box(white, .458, 1.222, .576, .513, 2.033, .053)
  p.box(blue, .246, 1.223, .611, .031, 2.031, .012)
  lettering(p, 'PCS', .481, 2.065, .605, .079, blue)
  meter(p, .487, 1.762, .618, .788)
  for (let i = -1; i <= 1; i++) p.cyl([green, amber, steel][i + 1], .481 + i * .101, 1.51, .623, .028, .052, 'z')
  p.cyl(amber, .483, 1.29, .615, .086, .03, 'z')
  p.cyl(red, .483, 1.29, .654, .059, .062, 'z')
  handle(p, .63, .991, .616)
  warning(p, .465, .718, .609, .753)
  louver(p, .49, .427, .614, .324, .289, 8)
  // Four removable power blocks with two axial fans each.
  for (let i = 0; i < 4; i++) {
    const y = .913 + i * .378
    p.box(steel, -.263, y, .572, .873, .351, .064, .011)
    for (const s of sides) {
      p.at(-.298 + s * .164, y, .607, [pi / 2, 0, 0], () => fan(p, 0, 0, 0, .142))
      p.pipe(alloy, .012, [-.263 + s * .394, y - .097, .602], [-.263 + s * .394, y - .097, .681],
        [-.263 + s * .394, y + .097, .681], [-.263 + s * .394, y + .097, .602])
    }
    for (let j = -1; j <= 1; j++) p.cyl(j ? graphite : green, .063, y + j * .047, .613, .013, .023, 'z', 8)
  }
  p.box(white, -.263, .456, .581, .875, .492, .062)
  louver(p, -.263, .459, .623, .741, .361, 9)
}

function liquidStorage(p: Parts) {
  p.box(graphite, 0, .084, 0, 2.185, .168, 1.236)
  p.box(white, 0, 2.464, 0, 2.246, .094, 1.3, .022)
  p.box(ink, 0, 1.29, -.571, 2.136, 2.276, .069)
  for (const x of [-1.063, .242, 1.063]) p.box(enamel, x, 1.29, 0, .059, 2.261, 1.193)
  for (const s of sides) {
    p.box(ink, .699 * s, .079, .622, .264, .074, .009)
    for (const t of sides) p.rim(steel, s * .931, 2.539, t * .484, .049, .015, 'z')
  }
  // Parallel cooling branches enter the tray from separate supply and return risers.
  for (const s of sides) {
    const x = -.411 + s * .536
    p.cyl(s > 0 ? blue : teal, x, 1.263, .489, .042, 2.161)
    p.pipe(steel, .032, [x, .214, .488], [x, .214, .323], [.393, .214, .323])
    for (const y of [.21, 1.13, 2.245]) p.cyl(alloy, x, y, .489, .052, .052)
  }
  for (let i = 0; i < 6; i++) {
    const y = .382 + i * .298
    p.box(steel, -.411, y - .139, -.041, 1.22, .026, 1.003)
    p.box(0x284963, -.411, y, -.045, 1.195, .253, .979, .011)
    p.box(enamel, -.411, y, .452, .894, .239, .032)
    for (const s of sides) {
      const x = -.411 + s * .347
      p.cyl(steel, x, y, .498, .046, .086, 'z', 8)
      p.hose(s > 0 ? blue : teal, .021, [x, y, .531], [x + s * .064, y, .602],
        [x + s * .179, y, .59], [x + s * .189, y, .498])
      p.cyl(alloy, -.411 + .536 * s, y, .489, .054, .064)
      p.cyl((i % 2 === 0) === (s === 1) ? red : graphite, -.411 + s * .166, y, .498, .049, .081, 'z', 8)
    }
    warning(p, -.411, y, .477, .571)
    if (i !== 5) {
      const x = -.411 + (i % 2 ? -.166 : .166)
      p.hose(orange, .026, [x, y, .529], [x, y + .069, .609], [x, y + .229, .609], [x, y + .298, .529])
    }
  }
  p.box(graphite, -.411, 2.207, -.017, 1.127, .351, .937)
  for (const s of sides) p.cyl(s > 0 ? red : graphite, -.411 + s * .405, 2.185, .484, .043, .091, 'z', 8)
  p.hose(orange, .022, [-.577, .382, .529], [-.604, .272, .596], [-.69, .317, .617],
    [-.691, .871, .618], [-.691, 1.961, .618], [-.746, 2.092, .605], [-.816, 2.185, .529])
  p.hose(orange, .022, [-.577, 1.872, .529], [-.529, 2.022, .598], [-.273, 2.043, .615],
    [-.059, 2.062, .594], [-.006, 2.185, .529])
  meter(p, -.606, 2.202, .462, .736)
  louver(p, -.198, 2.205, .469, .351, .211, 6)
  p.box(white, .663, 1.294, 0, .771, 2.21, 1.223, .026)
  p.box(teal, .662, 2.25, .621, .753, .23, .02)
  lettering(p, 'ESS', .657, 2.248, .634, .097, white)
  p.at(.662, 1.782, .619, [pi / 2, 0, 0], () => fan(p, 0, 0, 0, .314))
  for (const y of [.53, .996]) louver(p, .663, y, .624, .591, .402, 11)
  for (const y of [.625, 1.901]) p.at(1.093, y, 0, [0, pi / 2, 0], () => louver(p, 0, 0, 0, .91, .548, 12))
  p.cyl(amber, .661, 1.328, .621, .082, .033, 'z')
  p.cyl(red, .661, 1.328, .664, .052, .062, 'z')
  door(p, -1.102, 1.292, .638, 1.329, 2.222, () => {
    for (const s of sides) p.box(alloy, .447 * s, 0, .046, .054, 1.791, .05)
    p.box(enamel, 0, .559, .069, .827, .432, .072)
    nameplate(p, 'BMS-01', 0, .562, .111, .068)
    p.pipe(graphite, .016, [.356, .56, .1], [.547, .56, .1], [.547, -.772, .1], [.648, -.772, .1])
    p.box(steel, 0, -.506, .065, .814, .586, .067)
    p.box(white, 0, -.473, .101, .736, .437, .016)
    warning(p, 0, -.451, .113, 1.195)
    p.at(0, .541, -.054, [0, pi, 0], () => meter(p, 0, 0, 0, 1.43))
  })
}

function wallbox(p: Parts) {
  const shell = new T.Shape()
  shell.moveTo(-.55, .508)
  shell.bezierCurveTo(-.55, .869, .55, .869, .55, .508)
  shell.lineTo(.502, -.389)
  shell.bezierCurveTo(.456, -.878, -.456, -.878, -.502, -.389)
  shell.closePath()
  const fascia = new T.ExtrudeGeometry(shell, {
    depth: .107, bevelThickness: .045, bevelSize: .042, bevelSegments: 4, curveSegments: 22,
  })
  p.box(graphite, 0, 1.532, -.249, .817, 1.265, .15, .07)
  p.add(fascia, graphite, 0, 1.564, -.151, [1, 1, 1.416])
  p.add(fascia, teal, 0, 1.564, .045, [1.008, 1.008, .487])
  p.add(fascia, white, 0, 1.564, .136)
  p.add(fascia, ink, 0, 1.766, .294, [.74, .586, .3])
  p.box(aqua, 0, 2.078, .345, .403, .024, .016, .008)
  lettering(p, 'AC', 0, 1.943, .344, .106, white)
  p.rim(steel, 0, 1.664, .344, .166, .017, 'z', 56)
  for (let i = 0; i < 22; i++) p.at(0, 1.664, .346, [0, 0, i * pi / 14], () =>
    p.box(ice, 0, .166, 0, .029, .028, .012))
  p.box(white, 0, 1.664, .349, .143, .099, .015, .007)
  p.box(blue, 0, 1.686, .359, .141, .018, .009)
  for (const x of [-.039, 0, .039]) p.cyl(x ? steel : green, x, 1.396, .343, .012, .012, 'z')
  lettering(p, 'EV', 0, 1.151, .292, .115, teal)
  // Continuous tether from the gland, draped below the holstered plug.
  p.cyl(graphite, -.113, .771, .033, .086, .19, 'y', 8)
  for (let i = 0; i < 4; i++) p.cyl(ink, -.113, .674 - i * .033, .033, .067 - i * .005, .038)
  p.hose(ink, .043, [-.113, .59, .033], [-.114, .343, .05], [.067, .118, .124], [.466, .061, .204],
    [.759, .247, .257], [.803, .636, .346], [.811, .881, .384])
  p.box(graphite, .624, 1.494, -.039, .31, .388, .265, .073)
  p.cyl(steel, .722, 1.512, .109, .168, .183, 'z', 32)
  p.cyl(ink, .722, 1.512, .247, .142, .241, 'z', 32)
  p.cyl(aqua, .722, 1.512, .297, .147, .047, 'z', 32)
  p.box(white, .722, 1.509, .421, .248, .266, .281, .081)
  p.box(teal, .722, 1.649, .404, .097, .047, .183, .016)
  p.rod(ink, .083, [.721, 1.495, .306], [.81, .88, .386], 20)
  p.hose(white, .059, [.722, 1.536, .448], [.747, 1.396, .601], [.793, 1.101, .552], [.81, .996, .394])
  for (let i = 0; i < 4; i++) p.cyl(graphite, .811, .891 - i * .036, .384, .079 - i * .007, .037)
}

function station(p: Parts) {
  p.cyl(alloy, 0, 1.616, 0, .054, 3.196)
  for (const y of [.335, 1.302, 1.979, 2.497, 3.093]) p.cyl(graphite, 0, y, 0, .081, .095)
  for (let i = 0; i < 3; i++) p.at(0, 0, 0, [0, i * pi * 2 / 3 + .298, 0], () => {
    p.rod(steel, .037, [0, 1.309, 0], [.906, .06, 0])
    p.rod(alloy, .022, [0, .336, 0], [.71, .331, 0])
    p.cyl(graphite, .906, .036, 0, .113, .072)
    p.cyl(amber, .906, .085, 0, .069, .035)
  })
  p.cyl(alloy, 0, 3.093, 0, .036, 2.003, 'x')
  for (const s of sides) {
    p.rod(steel, .018, [0, 2.746, 0], [.67 * s, 3.093, 0])
    p.cyl(steel, s * .966, 3.224, 0, .047, .313)
    p.cyl(enamel, s * .966, 3.293, 0, .092, .134)
  }
  // Hollow, tangential cups. Each lip is normal to the cup's travel.
  const cup = new T.SphereGeometry(.114, 16, 9, 0, pi)
  const inside = cup.clone()
  const index = inside.index!
  for (let i = 0; i < index.count; i += 3) {
    const first = index.getX(i)
    index.setX(i, index.getX(i + 1))
    index.setX(i + 1, first)
  }
  inside.computeVertexNormals()
  for (let i = 0; i < 3; i++) p.at(.966, 3.395, 0, [0, .29 + i * pi * 2 / 3, 0], () => {
    p.cyl(steel, .127, 0, 0, .015, .254, 'x')
    p.add(cup, graphite, .351)
    p.add(inside, ink, .351, 0, 0, [.952, .952, .952])
    p.rim(steel, .351, 0, 0, .112, .006, 'z', 20)
  })
  p.cyl(graphite, .966, 3.401, 0, .067, .072)
  p.at(-.966, 3.394, 0, [0, -.29, 0], () => {
    p.cyl(ink, 0, 0, 0, .061, .1)
    p.cyl(steel, 0, 0, 0, .017, .924, 'x')
    p.add(new T.ConeGeometry(.079, .218, 12), orange, .541, 0, 0, [1, 1, 1], [0, 0, -pi / 2])
    const vane = new T.Shape()
    vane.moveTo(-.532, -.158)
    vane.lineTo(-.186, 0)
    vane.lineTo(-.532, .158)
    vane.closePath()
    p.add(new T.ExtrudeGeometry(vane, { depth: .034, bevelEnabled: false }), blue, 0, 0, -.017)
  })
  p.cyl(steel, 0, 2.497, 0, .031, 1.637, 'x')
  p.cyl(steel, .786, 2.592, 0, .063, .202)
  p.cyl(white, .786, 2.705, 0, .183, .049, 'y', 32)
  p.cyl(ink, .786, 2.743, 0, .093, .034)
  p.add(new T.SphereGeometry(.077, 20, 10), aqua, .786, 2.767, 0)
  p.cyl(steel, -.773, 2.279, 0, .069, .478)
  const skirt = new T.CylinderGeometry(.119, .19, .038, 24)
  for (let i = 0; i < 7; i++) {
    p.cyl(steel, -.773, 2.022 + i * .057, 0, .153, .029, 'y', 24)
    p.add(skirt, white, -.773, 2.039 + i * .057, 0)
  }
  p.box(enamel, 0, 1.634, .199, .571, .617, .307, .031)
  p.box(white, 0, 1.632, .358, .546, .586, .048, .018)
  p.box(blue, 0, 1.948, .211, .617, .043, .438)
  meter(p, 0, 1.718, .394, .77)
  nameplate(p, 'MET-01', 0, 1.491, .393, .042)
  p.hose(ink, .016, [-.773, 2.051, 0], [-.653, 1.81, .044], [-.352, 1.82, .061], [-.265, 1.762, .12])
  p.hose(ink, .016, [.786, 2.573, 0], [.467, 2.403, 0], [.106, 2.39, 0], [.043, 1.842, .074])
  p.rod(steel, .029, [0, 1.229, 0], [.759, 1.514, 0])
  p.rod(steel, .029, [0, 1.014, 0], [.759, 1.514, 0])
  p.at(.812, 1.586, .085, [.897, pi / 2, 0], () => modulePanel(p, 0, 0), .43)
}

export const greenAssets: AssetDefinition[] = [
  { id: 'string-inverter', name: '组串式逆变器', category: '光伏设备', build: inverter, parts: {
    运行显示屏: [.122, 1.16, .519], 直流输入端子: [-.475, .096, .229], 交流出线口: [.871, .123, .225],
    直流隔离开关: [1.152, .535, .086], 散热鳍片: [.92, 1.642, -.35],
  } },
  { id: 'pv-combiner', name: '光伏汇流箱', category: '光伏设备', build: combiner, parts: {
    组串熔断器: [-.341, 1.167, .175], 浪涌保护器: [-.566, .543, .168], 直流断路器: [.489, .541, .261],
    汇流母排: [.406, 1.497, -.046], 箱门接线图: [-1.507, .986, .978],
  } },
  { id: 'solar-tracker', name: '单轴跟踪光伏支架', category: '光伏设备', build: tracker, parts: {
    光伏组件: [-1.66, 1.77, .11], 回转减速器: [3.644, 1.55, 0], 驱动电机: [3.462, 1.34, .535],
    跟踪控制箱: [2.758, .76, .336], 支撑立柱: [0, .645, .104],
  } },
  { id: 'solar-carport', name: '光伏车棚', category: '光伏设备', build: carport, parts: {
    光伏顶棚: [-1.107, 2.919, 1.092], 前檐横梁: [0, 2.633, 2.267], 车棚立柱: [-2.395, .734, -.644],
    交流充电终端: [2.395, 1.535, -.401], 车轮挡块: [.672, .145, -1.234],
  } },
  { id: 'battery-rack', name: '储能电池簇', category: '储能设备', build: rack, parts: {
    电池管理单元: [-.076, 2.355, .486], 电池模组: [0, 1.553, .439], 串联线束: [.267, .915, .64],
    通信线缆: [.123, 1.936, .55], 机架侧撑: [.57, 1.343, 0],
  } },
  { id: 'pcs', name: '储能变流器', category: '储能设备', build: converter, parts: {
    功率模块: [-.264, 1.301, .61], 人机界面: [.487, 1.765, .656], 急停按钮: [.483, 1.29, .685],
    顶部排风扇: [.348, 2.409, .092], 进风格栅: [-.263, .459, .661],
  } },
  { id: 'liquid-cabinet', name: '液冷储能一体柜', category: '储能设备', build: liquidStorage, parts: {
    电池托盘: [-.411, 1.276, .478], 冷却液分配管: [.125, .94, .541], 监控单元: [-.606, 2.202, .501],
    散热风机: [.662, 1.782, .684], 液冷机组: [.663, .996, .662], 柜门控制盒: [-1.474, 1.851, 1.198],
  } },
  { id: 'ac-wallbox', name: '壁挂交流充电桩', category: '充换电设备', build: wallbox, parts: {
    刷卡感应区: [0, 1.664, .363], 充电指示灯: [0, 2.078, .353], 交流充电枪: [.722, 1.509, .558],
    充电线缆: [.469, .064, .245], 出线护套: [-.113, .686, .104],
  } },
  { id: 'weather-station', name: '光伏气象站', category: '光伏设备', build: station, parts: {
    风速仪: [.966, 3.401, .063], 风向标: [-1.37, 3.394, -.101], 总辐射表: [.786, 2.789, .073],
    温湿度百叶罩: [-.773, 2.204, .172], 数据采集箱: [0, 1.718, .431], 供电组件: [.812, 1.599, .098],
  } },
]
