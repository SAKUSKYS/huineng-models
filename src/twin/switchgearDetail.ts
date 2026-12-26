import { Parts, pi, sides, ink, graphite, steel, alloy, white, enamel, blue, amber, red,
  warning, lettering, nameplate, louver } from './geometryParts'

const copper = 0xa4552e, boot = 0x202932
const phases = [0xe1ab38, 0x258567, 0xb84036]

// Sheet-metal folds, return flanges and separate access panels.
export function casing(p: Parts, depth: number, hv: boolean) {
  for (const s of sides) {
    p.box(steel, s * .52, .061, depth / 2 - .021, .158, .064, .024)
    p.box(ink, s * .52, .061, depth / 2 - .007, .103, .026, .008)
  }
  // Two relief covers on HV gear. LV gear has a rear cable entry and a
  // narrow ventilation grille over the front instrument compartment.
  for (const side of sides) {
    const z = side * depth * .207 - .085
    const d = depth * .354
    p.box(steel, 0, 2.57, z, 1.158, .012, d + .03)
    p.box(alloy, 0, 2.58, z, 1.121, .014, d)
    for (const s of sides) {
      p.box(enamel, s * .412, 2.59, z, .04, .006, d * .7)
      p.box(graphite, s * .363, 2.586, z - d / 2, .154, .014, .046)
      p.cyl(graphite, s * .507, 2.59, z + d / 2 - .042, .019, .006, 'y', 6)
    }
    if (!hv && side > 0) {
      for (let i = -2; i <= 2; i++) p.box(graphite, 0, 2.589, z + i * .048, .672, .004, .024)
    } else {
      for (const s of sides) p.box(enamel, 0, 2.59, z + s * d * .238, .706, .006, .042)
    }
  }
  p.at(0, 0, -depth / 2, [0, pi, 0], () => {
    p.box(ink, 0, 1.33, .005, 1.25, 2.277, .014)
    for (const [y, h] of [[.686, .97], [1.832, 1.263]]) {
      p.box(enamel, 0, y, .02, 1.227, h, .017)
      for (const s of sides) for (const j of sides)
        p.cyl(graphite, s * .562, y + j * (h / 2 - .05), .032, .017, .008, 'z', 6)
    }
    warning(p, 0, 1.965, .035, .93)
    for (let j = 0; j < 7; j++) p.box(steel, 0, .325 + j * .044, .032, .73, .009, .008)
  })
}

export function sidePanel(p: Parts, d: number, code: string) {
  for (const s of sides) {
    p.box(steel, s * (d / 2 - .051), 0, .004, .018, 2.26, .012)
    p.box(alloy, s * (d / 2 - .135), 0, .005, .052, 1.29, .011)
    p.cyl(graphite, s * (d / 2 - .09), 0, .004, .018, .013, 'z', 6)
  }
  p.box(steel, 0, .352, .011, .431, .259, .014)
  p.box(white, 0, .352, .021, .402, .226, .008)
  lettering(p, code, 0, .405, .026, .05, ink)
  for (let i = 0; i < 3; i++) {
    p.box(steel, -.111, .341 - i * .034, .027, .128, .011, .003)
    p.box(graphite, .078, .341 - i * .034, .027, .175, .011, .003)
  }
  warning(p, 0, -.145, .01, 1.15)
  p.box(graphite, 0, -.465, .011, .42, .037, .015)
  for (const s of sides) p.box(steel, s * .184, -.465, .022, .037, .079, .011)
}

// Recessed manual racking port and covered interlock. No static contact
// indication or needle value is baked into a model.
function socket(p: Parts, x: number, y: number) {
  p.cyl(graphite, x, y, .098, .068, .035, 'z', 12)
  p.cyl(alloy, x, y, .12, .054, .014, 'z', 12)
  p.cyl(ink, x, y, .13, .034, .012, 'z', 6)
  p.box(steel, x, y + .069, .119, .137, .024, .033)
}
function track(p: Parts, y: number) {
  p.box(graphite, -.115, y, .095, .354, .064, .023)
  p.box(ink, -.115, y, .108, .273, .032, .009)
  for (const s of sides) p.box(alloy, -.115 + s * .118, y, .119, .022, .031, .016)
}

export function highVoltage(p: Parts, id: string) {
  if (id === 'hv-pt') {
    nameplate(p, 'PT', .326, 1.163, .095, .054)
    for (const [i, x] of [-.348, -.115, .118].entries()) {
      // Fuse links in the three individual viewing slots.
      p.box(phases[i], x, 1.516, .088, .136, .035, .011)
      for (const s of sides) p.box(alloy, x, 1.245 + s * .098, .138, .07, .028, .013)
    }
    socket(p, -.115, .915)
    for (const s of sides) p.box(steel, -.115 + s * .218, .916, .1, .184, .041, .029)
    return
  }

  const incoming = id === 'hv-in', feed = id === 'hv-t1'
  nameplate(p, incoming ? 'IN' : feed ? 'T1' : 'SP', .319, 1.165, .097, .055)
  // The glazed control aperture, gasket, screws and mechanical push buttons
  // share the original central pick surface used by the parts catalogue.
  p.box(graphite, -.115, 1.29, .093, .681, .345, .029)
  p.box(ink, -.115, 1.29, .11, .597, .27, .014)
  p.box(steel, -.115, 1.29, .119, .405, .12, .01)
  for (const s of sides) {
    p.cyl(boot, -.115 + s * .12, 1.29, .13, .053, .017, 'z', 12)
    p.cyl(s < 0 ? red : 0x258567, -.115 + s * .12, 1.29, .14, .038, .012, 'z', 12)
    for (const t of sides) p.cyl(alloy, -.115 + s * .316, 1.29 + t * .145, .11, .011, .009, 'z', 6)
  }
  p.box(white, -.115, 1.39, .12, .22, .022, .01)
  p.box(alloy, -.115, 1.19, .12, .316, .012, .01)
  socket(p, -.405, .965)
  socket(p, .178, .965)
  track(p, .966)
  warning(p, .328, 1.38, .092, .73)
  if (feed) {
    p.box(graphite, -.063, .503, .094, .637, .264, .029)
    p.box(ink, -.063, .503, .113, .569, .202, .012)
    for (const [i, x] of [-.229, -.063, .103].entries()) {
      p.box(0x406079, x, .503, .122, .084, .189, .008)
      for (const s of sides) p.box(copper, x, .503 + s * .068, .13, .084, .038, .01)
      p.box(phases[i], x, .69, .088, .089, .025, .012)
    }
    louver(p, -.063, .291, .093, .684, .088, 2)
  } else {
    louver(p, -.063, .43, .093, .773, .251, 6)
    if (incoming) {
      p.box(graphite, -.063, .663, .096, .47, .107, .026)
      for (const [i, c] of phases.entries()) p.box(c, -.063 + (i - 1) * .134, .663, .114, .088, .055, .014)
    }
  }
}

// The top drawer in the incomer is part of the main air circuit breaker.
// Leave its center and the lower door grab in their registered pick positions.
export function lowVoltage(p: Parts, id: string, y: number, index: number) {
  const spare = id === 'out4'
  const color = spare ? graphite : id === 'out3' ? 0x167973 : blue
  if (id === 'in1' && index === 2) {
    p.box(steel, -.025, y - .185, .084, .864, .632, .017, .012)
    p.box(graphite, -.025, y - .185, .098, .815, .58, .033)
    p.box(ink, -.226, y - .122, .121, .285, .331, .018)
    nameplate(p, 'ACB', -.226, y - .026, .132, .047, steel)
    for (let i = 0; i < 4; i++) p.box(alloy, -.226, y - .111 - .049 * i, .134, .197, .016, .013)
    for (const s of sides) p.cyl(s < 0 ? red : 0x258567, .112 + s * .084, y - .228, .131, .047, .026, 'z', 12)
    p.box(ink, .166, y - .036, .122, .316, .1, .012)
    p.box(steel, .166, y - .036, .14, .232, .035, .032)
    return
  }
  if (id === 'out2' && (index === 1 || index === 3)) {
    p.box(graphite, -.046, y, .099, .89, .204, .034)
    for (let j = 0; j < 8; j++) {
      const x = -.381 + .096 * j
      p.box(enamel, x, y, .113, .085, .165, .041)
      p.box(ink, x, y, .141, .064, .079, .023)
      p.box(blue, x, y, .157, .062, .026, .01)
    }
    return
  }
  if (id === 'out3' && index === 3) {
    louver(p, -.056, y, .096, .809, .207, 5)
    return
  }
  if ((id === 'out1' || id === 'out3') && index === 0) {
    for (const s of sides) louver(p, -.064 + s * .221, y, .093, .38, .188, 4)
    return
  }
  p.box(steel, -.3, y, .09, .39, .115, .033)
  p.box(enamel, -.3, y, .11, .33, .068, .009)
  lettering(p, 'F' + (4 - index), -.394, y, .116, .042, ink)
  p.box(color, -.206, y, .116, .113, .024, .006)
  p.cyl(ink, .2, y, .104, .087, .046, 'z')
  p.box(color, .2, y, .14, .05, .13, .046)
  p.cyl(steel, 0, y, .095, .029, .03, 'z', 10)
  p.box(boot, 0, y, .112, .029, .009, .008)
  for (const s of sides) p.box(steel, .2 + s * .092, y + .072, .092, .037, .014, .011)
  if (!spare && id !== 'in1') {
    p.box(steel, -.323, y - .097, .098, .32, .033, .022)
    for (const s of sides) p.box(graphite, -.323 + s * .128, y - .097, .115, .036, .035, .04)
  }
}
