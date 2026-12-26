import { CylinderGeometry, SphereGeometry } from 'three'
import { type Parts, pi, sides, ink, steel, alloy, white, graphite, amber, aqua, warning } from '../geometryParts'

export const teal = 0x0c888d, copper = 0xd0844c, brass = 0xe0ab56, cobalt = 0x1752a2

// Flange origin is the sealing face. The pipe extends inward along local -Z.
export function port(p: Parts, color: number, x: number, y: number, z: number, r: number,
  length: number, axis: 'x' | '-x' | 'y' | '-y' | 'z' | '-z' = 'z', blind = false) {
  const yaw = axis === 'x' ? .5 : axis === '-x' ? -.5 : axis === '-z' ? 1 : 0
  const pitch = axis === 'y' ? -.5 : axis === '-y' ? .5 : 0
  p.at(x, y, z, [pitch * pi, yaw * pi, 0], () => {
    p.cyl(color, 0, 0, -length / 2, r, length, 'z', 24)
    p.cyl(color, 0, 0, -.16 * r, 1.55 * r, .32 * r, 'z', 32)
    if (!blind) {
      p.cyl(alloy, 0, 0, 0, 1.05 * r, .09 * r, 'z', 32)
      p.cyl(ink, 0, 0, .05 * r, .87 * r, .018 * r, 'z', 32)
    }
    for (let i = 0; i < 8; i++) p.at(0, 0, 0, [0, 0, (i + .5) * pi / 4], () => {
      p.cyl(blind ? alloy : graphite, 1.29 * r, 0, .035 * r, .13 * r, .17 * r, 'z', 6)
    })
  })
}

export function body(p: Parts, paint: number, radius: number, height: number) {
  p.cyl(paint, 0, 0, 0, radius, height, 'y', 48)
  const dome = new SphereGeometry(1, 48, 8, 0, 2 * pi, 0, pi / 2)
  for (const s of sides) {
    p.add(dome, paint, 0, s * height / 2, 0, [radius, radius * .55, radius], [s > 0 ? 0 : pi, 0, 0])
    p.rim(paint, 0, s * height / 2, 0, radius, radius * .018, 'y', 48)
  }
}

export function taper(p: Parts, paint: number, x: number, y: number, z: number,
  top: number, bottom: number, h: number) {
  p.add(new CylinderGeometry(top, bottom, h, 32), paint, x, y, z)
}

// Shaft extends below local Y. Radius includes the ribs, height is 3.2 radii.
export function drive(p: Parts, color: number, x: number, y: number, z: number, r: number, tilt = 0) {
  p.at(x, y, z, [0, 0, tilt], () => {
    p.cyl(steel, 0, -1.53, 0, .39, .85)
    p.cyl(color, 0, -.17, 0, .88, 2.35, 'y', 28)
    for (let i = 0; i < 20; i++) p.at(0, -.16, 0, [0, i * pi / 10, 0], () =>
      p.box(color, .92, 0, 0, .15, 1.92, .062))
    for (const s of sides) p.cyl(color, 0, -.15 + s * 1.09, 0, 1.04, .18, 'y', 32)
    p.cyl(graphite, 0, 1.28, 0, .976, .52, 'y', 32)
    p.cyl(ink, 0, 1.54, 0, .81, .05, 'y', 28)
    for (let i = -4; i <= 4; i++) p.box(steel, i * .17, 1.58, 0, .074, .054, 2 * Math.sqrt(.69 - (i * .17) ** 2))
    p.box(color, 0, 0, 1, 1.12, 1, .54, .08)
    p.box(graphite, 0, 0, 1.27, 1.14, 1.01, .08)
    p.box(color, 0, 0, 1.36, 1.16, 1.04, .12, .04)
    warning(p, 0, 0, 1.43, 2.75)
  }, r)
}

export function frame(p: Parts, w: number, d: number, color = graphite) {
  for (const s of sides) {
    p.box(color, 0, .09, s * (d / 2 - .06), w, .14, .11)
    p.box(color, s * (w / 2 - .06), .09, 0, .11, .14, d - .22)
    for (const t of sides) p.box(ink, s * (w / 2 - .15), .022, t * (d / 2 - .075), .24, .044, .15)
  }
}

export function wheel(p: Parts, color: number, x: number, y: number, z: number, r: number) {
  p.cyl(brass, x, y, z, .24 * r, .35 * r)
  p.rim(color, x, y, z, r, .1 * r, 'y', 40)
  for (let i = 0; i < 3; i++) p.at(x, y, z, [0, i * pi / 3, 0], () =>
    p.box(color, 0, 0, 0, 2 * r, .11 * r, .115 * r))
}

export function level(p: Parts, x: number, y: number, z: number, h: number) {
  for (const s of sides) {
    p.cyl(graphite, x, y + s * h / 2, z - .088, .051, .22, 'z')
    p.cyl(brass, x, y + s * h / 2, z, .052, .081, 'y', 6)
  }
  p.cyl(white, x, y, z, .032, h)
  p.cyl(aqua, x, y - h * .16, z, .034, h * .68)
  p.cyl(amber, x, y + h * .18, z, .038, .045)
  for (let i = -4; i <= 4; i++) p.box(ink, x, y + h * i / 10, z + .034, i % 2 ? .029 : .05, .009, .006)
}
