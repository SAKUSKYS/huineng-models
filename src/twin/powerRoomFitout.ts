import { Parts, sides, pi, ink, graphite, steel, alloy, white, enamel, red, amber, nameplate, warning } from './geometryParts'

function cableRoute(p: Parts) {
  // A wall-mounted ladder tray with cleated cable bundles. Straight runs are
  // primitives rather than tessellated curves. The drop is behind the bank.
  for (const s of sides) p.box(steel, 0, 2.838, -2.822 + s * .219, 12.181, .127, .045)
  for (let i = -14; i <= 14; i++) p.box(alloy, i * .422, 2.798, -2.822, .08, .044, .422)
  for (let i = 0; i < 4; i++) {
    const x = -4.835 + i * .097
    const z = -2.962 + i * .097
    p.cyl(i === 3 ? 0xb96e38 : ink, (x + 5.81) / 2, 2.867, z, .041, 5.81 - x, 'x', 8)
    p.cyl(ink, x, 1.438, z, .041, 2.867, 'y', 8)
    p.cyl(ink, 5.746 - i * .097, 1.438, z, .041, 2.867, 'y', 8)
  }
  for (const x of [-5.63, -3.25, -1.63, 0, 1.62, 3.24, 4.97]) {
    p.box(graphite, x, 2.739, -2.968, .086, .075, .878)
    p.box(alloy, x, 2.544, -3.319, .092, .458, .082)
    p.box(steel, x, 2.912, -2.822, .061, .026, .374)
  }
  // Smooth, removable covers between the transformer and both cabinet banks.
  // The two runs meet over the service trench rather than crossing the aisle.
  for (let i = 0; i < 5; i++) {
    const x = -.463 + i * .558
    p.box(graphite, x, .025, -1.522, .55, .041, .665)
    p.box(steel, x, .048, -1.522, .51, .015, .626)
    for (const s of sides) p.box(ink, x, .057, -1.522 + s * .232, .156, .006, .035)
  }
  for (let i = 0; i < 7; i++) {
    const x = .413 + i * .581
    p.box(steel, x, .024, .069, .574, .038, .654)
    for (const s of sides) p.box(graphite, x, .046, .069 + s * .235, .155, .009, .034)
  }
}

function fireStation(p: Parts) {
  p.box(graphite, 0, .096, 0, .96, .166, .49)
  p.box(0x973328, 0, .667, -.21, .949, 1.141, .056)
  p.box(red, 0, .272, .224, .961, .28, .045)
  nameplate(p, 'FIRE', 0, 1.095, -.161, .119)
  for (const s of sides) {
    const x = s * .212
    p.cyl(red, x, .497, .013, .145, .666)
    p.cyl(white, x, .579, .013, .148, .112)
    p.cyl(0xc03b30, x, .833, .013, .095, .065)
    p.cyl(graphite, x, .894, .013, .045, .078)
    p.box(ink, x, .934, .013, .213, .039, .065)
    p.box(graphite, x + .16 * s, .628, .05, .038, .45, .045)
  }
}

export function powerRoomFitout(p: Parts, hvX: number, lvX: number, lvCount: number) {
  cableRoute(p)
  p.at(.937, 0, -2.988, [0,0,0], () => fireStation(p))
  // Textured rubber floor runners at the operating side of each bank.
  for (const [x, z, count, width] of [[hvX, .36, 4, .925], [lvX, lvCount === 5 ? 2.565 : 2.109, lvCount, .508]]) {
    const length = count * 1.359
    p.box(0x213748, x, .033, z, length, .035, width)
    for (let j = 0; j < 8; j++) p.box(graphite, x, .053, z + width * (j - 3.5) / 9, length - .089, .009, .019)
    for (let j = 1; j < count; j++) p.box(ink, x + (j - count / 2) * 1.359, .057, z, .016, .006, width)
  }
  // Emergency egress door on the cutaway's left wall.
  p.at(-6.227, 0, 1.821, [0, pi / 2, 0], () => {
    p.box(graphite, 0, 1.101, 0, 1.671, 2.202, .162)
    for (const s of sides) {
      p.box(steel, s * .387, 1.066, .105, .756, 2.09, .052)
      p.box(ink, s * .387, 1.587, .14, .436, .491, .041)
      p.box(0x638294, s * .387, 1.587, .167, .375, .437, .024)
      p.box(amber, s * .387, .955, .183, .652, .054, .073)
    }
    nameplate(p, 'EXIT', 0, 2.439, .11, .164, 0x117261)
  })
}

export function transformerTrim(p: Parts) {
  // Coil spacers, clamp hardware, phase sleeves and the bonded side rails.
  for (const [j, x] of [-.935, 0, .935].entries()) {
    p.cyl([amber,0x378669,red][j], x, 2.406, 0, .09, .059, 'y', 12)
    for (const s of sides) {
      p.box(0x823d2c, x, 1.156, s * .436, .1, 1.17, .048)
      p.box(ink, x, 1.154 + s * .621, 0, .526, .095, .883)
      for (const y of [.35,1.957]) p.cyl(alloy, x + s * .328, y, .528, .054, .039, 'z', 6)
    }
  }
  nameplate(p, 'T1', -.936, 1.956, .522, .128)
  for (const s of sides) {
    p.box(graphite, s * 1.56, .071, .917, .207, .142, .234)
    p.box(amber, s * 1.56, .677, .128, .058, .062, 1.584)
    p.box(amber, s * 1.56, .388, -.646, .066, .773, .079)
  }
  p.box(enamel, 0, .679, .974, .45, .417, .052)
  warning(p, 0, .688, 1.008, 1.34)
}
