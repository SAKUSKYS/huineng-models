import {
  type Parts, type Point, pi, sides, ink, graphite, steel, alloy, white, enamel, red, amber, blue,
  louver, nameplate,
} from '../geometryParts'
import { badge, screw } from './controlParts'

export const phases = [amber, 0x289667, red]
export const brass = 0xcf8749, resin = 0x993d2b, sea = 0x107b7e, sage = 0xb4c9c1

// Coordinates are in metres. The front reveal is z = 0 and the plinth
// starts at floor level. Open sides are study cutaways, not transparent paint.
export function shell(p: Parts, w: number, d: number, mark: string, trim = blue, open = false) {
  const x = .5 * w, z = -.5 * d
  p.box(ink, 0, .048, z, w - .024, .096, d - .024)
  p.box(steel, 0, .111, z, w, .039, d)
  p.box(graphite, 0, 1.11, .025 - d, w, 1.98, .05)
  p.box(alloy, 0, 1.12, .054 - d, w - .07, 1.92, .016)
  p.box(enamel, 0, 1.11, -.005 - d, w - .055, 1.918, .022)
  p.box(steel, 0, 2.093, z, w, .044, d)
  p.box(white, 0, 2.128, z, w + .02, .034, d + .022, .006)
  p.box(alloy, 0, 2.15, z, w * .69, .012, d * .62)
  p.box(enamel, 0, 2.16, z, w * .64, .009, d * .56)
  for (const s of sides) {
    if (open && s > 0) {
      p.box(enamel, x - .019, 1.103, .095 - d, .036, 1.95, .15)
      p.box(enamel, x - .019, 1.868, z, .036, .412, d - .034)
      p.box(enamel, x - .019, .212, z, .036, .166, d - .034)
    } else p.box(enamel, s * (x - .019), 1.103, z, .036, 1.95, d - .034)
    for (const f of sides) {
      const u = s * (x - .05), v = z + f * (d / 2 - .063)
      p.box(steel, s * (x - .028), 1.107, v, .056, 1.966, .074)
      p.box(alloy, s * (x - .022), 1.107, v + f * .034, .045, 1.964, .014)
      p.rim(graphite, u, 2.173, v, .026, .008, 'z', 12)
      p.cyl(steel, u, 2.152, v, .025, .016, 'y', 8)
      p.box(graphite, s * (x - .095), .047, z + f * (d / 2 - .01), .1, .057, .012)
      p.box(steel, s * (x - .095), .047, z + f * (d / 2 - .003), .072, .035, .006)
    }
    p.at(s * x, 0, z, [0, s * pi / 2, 0], () => {
      p.box(trim, 0, 2.025, .004, d, .102, .014)
      sideFasteners(p, d)
      if (s < 0 || !open) {
        for (const y of [.325, 1.802]) louver(p, 0, y, .003, d * .62, .137, 6)
        badge(p, -.26 * d, 1.522, .003, .107, .148)
      }
    })
  }
  p.box(trim, 0, 2.026, -.01, w - .034, .11, .06)
  nameplate(p, mark, 0, 2.025, .026, .044, graphite)
  p.at(0, 0, -d, [0, pi, 0], () => {
    for (const y of [.318, 1.87]) louver(p, 0, y, .022, w * .55, .141, 6)
    for (const s of sides) for (let i = 0; i < 5; i++) screw(p, s * (x - .077), .2 + i * .456, .019, .012)
  })
}

function sideFasteners(p: Parts, depth: number) {
  for (const s of sides) for (let i = 0; i < 6; i++) screw(p, s * (depth / 2 - .061), .179 + i * .344, .005, .011)
}

export function fascia(p: Parts, w: number, bottom: number, top: number, paint = white, x = 0) {
  const y = (bottom + top) / 2, h = top - bottom
  p.box(graphite, x, y, -.019, w - .018, h, .036)
  p.box(paint, x, y, .01, w - .032, h - .011, .023, .004)
  for (const s of sides) {
    screw(p, x + s * (w / 2 - .044), y, .023, .012)
    if (h > .36) p.cyl(steel, x - w / 2 + .021, y + s * h * .34, .019, .009, .068)
  }
}

export function shelf(p: Parts, w: number, y: number, depth: number, front = -.036) {
  p.box(steel, 0, y, front - depth / 2, w - .076, .025, depth)
  p.box(alloy, 0, y - .012, front, w - .08, .045, .017)
  for (const s of sides) {
    p.box(graphite, s * (w / 2 - .074), y - .023, front - .5 * depth, .032, .034, depth)
    p.cyl(graphite, s * (w / 2 - .076), y - .01, front + .01, .01, .011, 'z', 6)
  }
}

export function lampRow(p: Parts, x: number, y: number, z: number, spacing = .074, colors = phases) {
  colors.forEach((paint, i) => {
    const u = x + spacing * (i - (colors.length - 1) / 2)
    p.cyl(graphite, u, y, z + .008, .024, .019, 'z')
    p.cyl(alloy, u, y, z + .02, .022, .007, 'z')
    p.cyl(paint, u, y, z + .028, .017, .012, 'z')
  })
}

export function selector(p: Parts, x: number, y: number, z: number, size = 1) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.box(graphite, 0, 0, .011, .136, .136, .026, .012)
    p.cyl(ink, 0, 0, .03, .058, .018, 'z', 24)
    for (let i = -1; i <= 1; i++) p.at(0, 0, .04, [0, 0, i * .91], () => p.box(white, 0, .048, 0, .006, .01, .003))
    p.at(0, 0, .058, [0, 0, -.91], () => {
      p.box(red, 0, 0, 0, .025, .096, .043, .004)
      p.box(white, 0, .024, .022, .005, .021, .003)
    })
  }, size)
}

export function breakerRow(p: Parts, x: number, y: number, z: number, n: number, pitch: number, lever = blue) {
  p.box(ink, x, y, z, n * pitch + .036, .146, .023)
  for (let i = 0; i < n; i++) {
    const u = x + pitch * (i - (n - 1) / 2)
    p.box(white, u, y, z + .022, pitch * .947, .124, .027)
    p.box(ink, u, y + .006, z + .038, pitch * .68, .049, .011)
    p.box(lever, u, y - .003, z + .058, pitch * .8, .016, .041)
    p.box(steel, u, y - .042, z + .038, pitch * .51, .008, .007)
  }
}

export function conductor(p: Parts, color: number, points: Point[], radius = .012) {
  p.hose(color, radius, ...points)
  for (const [x, y, z] of [points[0], points[points.length - 1]]) p.cyl(alloy, x, y, z, radius * 1.5, .026, 'z', 8)
}
