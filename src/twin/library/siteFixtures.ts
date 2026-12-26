import { alloy, amber, blue, enamel, graphite, ice, ink, pi, sides, steel, white, type Parts } from '../geometryParts'

const surface = 0x75899a, glazing = 0x276089, paint = 0xffc44f
export function slab(p: Parts, floor = surface) {
  p.box(graphite, 0, -.24, 0, 15.18, .32, 9.18, .06)
  p.box(floor, 0, -.064, 0, 15, .128, 9)
  for (const s of sides) {
    p.box(alloy, s * 7.47, .013, 0, .056, .026, 9)
    p.box(alloy, 0, .013, s * 4.47, 14.91, .026, .056)
  }
}
export function equipmentPad(p: Parts, x: number, z: number, w: number, d: number) {
  p.box(graphite, x, .067, z, w, .134, d)
  p.box(alloy, x, .147, z, w - .09, .026, d - .09)
  for (const s of sides) {
    p.box(paint, x, .008, z + s * (d / 2 + .13), w + .34, .016, .046)
    p.box(paint, x + s * (w / 2 + .13), .008, z, .046, .016, d + .215)
  }
}
export function fenced(p: Parts, span: number, h: number) {
  const n = Math.ceil(span / 1.7)
  for (let i = 0; i <= n; i++) {
    const x = span * (i / n - .5)
    p.box(graphite, x, h / 2, 0, .071, h, .071)
    p.box(alloy, x, .045, 0, .18, .09, .18)
    p.box(amber, x, h, 0, .084, .044, .084)
  }
  for (const y of [.21, h - .118]) p.box(steel, 0, y, 0, span, .061, .059)
  for (let i = 0; i < n * 7; i++) p.box(steel, span * ((i + .5) / (n * 7) - .5), h / 2 + .04, 0, .023, h - .28, .024)
}
export function yard(p: Parts, floor: number) {
  slab(p, floor)
  p.at(0, 0, -4.32, [0, 0, 0], () => fenced(p, 14.62, 1.44))
  for (const s of sides) p.at(s * 7.32, 0, -1.56, [0, pi / 2, 0], () => fenced(p, 5.52, 1.44))
  for (const x of [-6.83, 6.83]) {
    p.cyl(graphite, x, .18, -3.95, .137, .36)
    p.cyl(steel, x, 2.23, -3.95, .05, 4.11)
    p.box(alloy, x, 4.297, -3.577, .097, .092, .861)
    p.box(ink, x, 4.283, -3.077, .531, .104, .397)
    p.box(ice, x, 4.182, -3.077, .45, .1, .335)
  }
}
export function workshop(p: Parts) {
  slab(p, 0x66849b)
  p.box(enamel, 0, 2.35, -4.372, 14.98, 4.7, .165)
  p.box(blue, 0, .501, -4.276, 14.98, 1.002, .048)
  p.box(graphite, 0, 4.715, -4.35, 15, .159, .311)
  p.box(blue, 0, 4.5, -4.256, 15, .17, .164)
  for (let k = -3; k <= 3; k++) {
    const x = k * 2.108
    p.box(graphite, x, 3.264, -4.206, 1.94, 1.463, .082)
    for (const s of sides) for (const t of sides) p.box(glazing, x + s * .47, 3.264 + t * .346, -4.139, .888, .638, .046)
    p.box(white, x, 2.518, -4.16, 2, .086, .222)
  }
  for (let i = -3; i <= 4; i++) {
    const x = (i - .5) * 2.108
    p.box(steel, x, 2.359, -4.208, .123, 4.718, .254)
    p.box(graphite, x, .29, -4.19, .188, .58, .313)
  }
  for (const x of [-5.795, -1.581, 2.635]) {
    p.box(ink, x, 4.014, -3.941, 1.58, .155, .349)
    p.box(ice, x, 3.965, -3.749, 1.421, .116, .036)
  }
  for (const z of [-3, -1, 1, 3]) p.box(steel, 0, .002, z, 14.75, .004, .018)
  for (const x of [-6, -3, 0, 3, 6]) p.box(steel, x, .002, 0, .018, .004, 8.82)
  for (const z of [2.8, 4.13]) p.box(paint, 0, .007, z, 14.64, .014, .06)
  for (let x = -6.55; x < 7; x += 3.07) {
    p.box(white, x, .014, 3.45, .873, .014, .131)
    for (const s of sides) p.at(x + .34, .014, 3.45 + s * .126, [0, s * .68, 0], () => p.box(white, 0, 0, 0, .478, .014, .129))
  }
}

export function stripe(p: Parts, x: number, z: number, w: number, d: number, paint = amber) {
  for (const s of sides) {
    p.box(paint, x, .012, z + s * d / 2, w, .013, .046)
    p.box(paint, x + s * w / 2, .012, z, .046, .013, d)
  }
}

export function trench(p: Parts, x: number, z: number, width: number) {
  p.box(graphite, x, .018, z, width, .02, .296)
  for (let i = 0; i < width - .1; i += .134) p.box(steel, x - width / 2 + .074 + i, .033, z, .063, .013, .291)
  for (const s of sides) p.box(alloy, x, .034, z + s * .165, width, .017, .028)
}

export function rail(p: Parts, x: number, z: number, w: number, height = .89) {
  for (let j = 0; j <= Math.ceil(w / 1.2); j++) {
    const u = x - w / 2 + j * w / Math.ceil(w / 1.2)
    p.cyl(amber, u, height * .5, z, .036, height)
    p.cyl(graphite, u, .089, z, .063, .178)
  }
  for (const y of [height, height * .49]) p.cyl(amber, x, y, z, .033, w + .069, 'x')
}

export function pipeRack(p: Parts, colors: number[], h: number, z = -3.855) {
  for (let j = 0; j < colors.length; j++) {
    const y = h - j * .29
    p.cyl(colors[j], 0, y, z, .103, 13.36, 'x', 20)
    for (const s of sides) p.cyl(graphite, 6.68 * s, y, z, .148, .078, 'x', 20)
    for (const x of [-6.3, -3.15, 0, 3.15, 6.3]) {
      p.cyl(alloy, x, y, z, .126, .089, 'x')
      p.box(steel, x, y - .14, z - .057, .102, .05, .454)
      if (!j) {
        p.box(graphite, x, h / 2, z - .224, .109, h, .073)
        p.box(amber, x, .16, z - .224, .152, .321, .118)
      }
    }
  }
}
