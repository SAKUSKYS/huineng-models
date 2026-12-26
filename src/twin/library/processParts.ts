import { CylinderGeometry } from 'three'
import { type Parts, type Point, pi, graphite, steel, alloy, amber, red, aqua, ink, meter, warning } from '../geometryParts'

export const teal = 0x138588, orange = 0xe87926, brass = 0xc49553, rubber = 0x1a2835

export function taper(p: Parts, c: number, x: number, y: number, z: number, top: number, bottom: number, height: number) {
  p.add(new CylinderGeometry(top, bottom, height, 40), c, x, y, z)
}

export function brace(p: Parts, c: number, a: Point, b: Point, w: number, d = w) {
  const [x, y, z] = a
  const u = b[0] - x, v = b[1] - y, s = b[2] - z
  p.at(x + u / 2, y + v / 2, z + s / 2, [Math.atan2(s, v), 0, -Math.atan2(u, Math.hypot(v, s))],
    () => p.box(c, 0, 0, 0, w, Math.hypot(u, v, s), d))
}

export function consolePanel(p: Parts, x: number, y: number, z: number, size: number) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.box(graphite, 0, 0, 0, .62, .7, .16, .038)
    meter(p, 0, .13, .09)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
      p.box(j ? alloy : i ? steel : aqua, -.207 + i * .098, -.22 + j * .084, .09, .074, .058, .025)
    p.cyl(amber, .16, -.18, .095, .083, .037, 'z')
    p.cyl(red, .16, -.18, .143, .059, .075, 'z')
  }, size)
}

export function flange(p: Parts, x: number, y: number, z: number, r: number, axis = 'y') {
  p.at(x, y, z, [axis === 'z' ? pi / 2 : 0, 0, axis === 'x' ? -pi / 2 : 0], () => {
    p.cyl(steel, 0, 0, 0, 1.42, .31, 'y', 32)
    p.cyl(alloy, 0, .17, 0, 1.02, .065, 'y', 32)
    p.cyl(ink, 0, .21, 0, .868, .028, 'y', 32)
    for (let i = 0; i < 8; i++) p.cyl(graphite, 1.21 * Math.cos(i * pi / 4), .18, 1.21 * Math.sin(i * pi / 4), .096, .14, 'y', 6)
  }, r)
}

// Driven shaft points down. The electrical terminal box faces local +Z.
export function drive(p: Parts, x: number, y: number, z: number, r: number, color: number, rotation: Point = [0, 0, 0]) {
  p.at(x, y, z, rotation, () => {
    p.cyl(steel, 0, -1.53, 0, .38, 1.12)
    p.cyl(color, 0, -.04, 0, .93, 2.47, 'y', 24)
    for (let i = 0; i < 18; i++) p.at(0, 0, 0, [0, i * pi / 9, 0], () => p.box(color, .946, -.1, 0, .154, 1.84, .074))
    p.cyl(graphite, 0, 1.21, 0, 1.023, .52, 'y', 24)
    p.cyl(ink, 0, 1.48, 0, .89, .04, 'y', 24)
    for (let i = -3; i <= 3; i++) p.box(steel, i * .22, 1.519, 0, .09, .06, 2 * Math.sqrt(.8 - (i * .22) ** 2))
    p.cyl(steel, 0, -1.18, 0, 1.115, .21, 'y', 24)
    p.box(color, 0, -.24, 1.05, 1, 1, .49)
    p.box(graphite, 0, -.24, 1.318, 1.08, 1.08, .079)
    warning(p, 0, -.24, 1.38, 3.6)
  }, r)
}

export function beacon(p: Parts, x: number, y: number, z: number) {
  p.cyl(steel, x, y + .13, z, .024, .28)
  p.cyl(ink, x, y + .333, z, .054, .234)
  for (const [i, c] of [0x23c091, amber, red].entries()) p.cyl(c, x, y + .264 + i * .07, z, .056, .059)
}
