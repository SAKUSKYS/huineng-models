import {
  type Parts, pi, sides, ink, graphite, alloy, steel, white, amber, aqua, ice,
} from '../geometryParts'

export const mint = 0x42d092, teal = 0x087879, gold = 0xeab464, lcd = 0x093958

export function screw(p: Parts, x: number, y: number, z: number, r = .027) {
  p.cyl(steel, x, y, z, r * 1.21, r * .47, 'z', 12)
  p.cyl(alloy, x, y, z + r * .32, r, r * .47, 'z', 10)
  p.box(ink, x, y, z + r * .57, 1.48 * r, .25 * r, r * .1)
}

// Seven-segment displays stay sharp at catalogue and inspection scales.
export function digits(p: Parts, value: string, x: number, y: number, z: number, h: number, color = ice) {
  const segments = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111]
  let cx = x - (value.length - 1) * h * .36
  for (const digit of value) {
    for (let i = 0; i < 7; i++) {
      const row = [2, 1, 1, 0, -1, -1, -2][i]
      const col = [0, -1, 1, 0, -1, 1, 0][i]
      if (segments[+digit] & (1 << i))
        p.box(color, cx + col * .247 * h, y + row * .225 * h, z, h * (col ? .095 : .398), h * (col ? .34 : .09), .007)
    }
    cx += .72 * h
  }
}

export function jack(p: Parts, x: number, y: number, z: number, scale = 1, cable?: number) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.box(alloy, 0, 0, .033, .32, .275, .08, .016)
    p.box(ink, 0, .018, .072, .276, .168, .01)
    p.box(ink, 0, -.086, .072, .124, .072, .01)
    for (const s of sides) p.box(s < 0 ? mint : amber, s * .117, -.103, .078, .046, .033, .012)
    if (cable) {
      p.box(steel, 0, 0, .132, .241, .166, .132)
      p.box(cable, 0, 0, .222, .224, .182, .104, .02)
      for (let j = 0; j < 4; j++) p.cyl(cable, 0, 0, .286 + j * .027, .091 - j * .008, .023, 'z', 12)
      p.hose(cable, .049, [0, 0, .26], [0, 0, .459], [0, -.074, .598], [.083, -.36, .61], [.23, -.57, .54])
    } else for (let j = 0; j < 8; j++) p.box(gold, (j - 3.5) * .029, .07, .081, .012, .055, .01)
  }, scale)
}

export function terminals(p: Parts, x: number, y: number, z: number, n: number, step: number, color = teal) {
  p.box(ink, x, y, z, step * (n + .16), step * 1.67, step * .42)
  for (let j = 0; j < n; j++) {
    const u = x + (j - (n - 1) / 2) * step
    p.box(color, u, y, z + step * .37, step * .961, step * 1.54, step * .64)
    screw(p, u, y + step * .322, z + step * .69, step * .26)
    p.box(ink, u, y - step * .374, z + step * .691, step * .625, step * .47, .009)
  }
}

export function rail(p: Parts, width: number, y: number, z: number) {
  p.box(steel, 0, y, z, width, .45, .031)
  for (const s of sides) {
    p.box(alloy, 0, y + s * .209, z + .077, width, .033, .173)
    p.box(alloy, 0, y + s * .251, z + .157, width, .113, .033)
    p.box(ink, s * (width / 2 - .116), y, z + .015, .152, .078, .009, .004)
  }
}

export function lamps(p: Parts, x: number, y: number, z: number, n: number, step: number) {
  for (let j = 0; j < n; j++) {
    p.box(ink, x + step * j, y, z, step * .77, step * .76, .018)
    p.box([mint, ice, graphite, amber, mint, graphite][j % 6], x + step * j, y, z + .013, step * .49, step * .44, .01)
  }
}

export function badge(p: Parts, x: number, y: number, z: number, w: number, h: number) {
  p.box(white, x, y, z, w, h, .012)
  p.box(aqua, x, y + h * .368, z + .009, .99 * w, h * .23, .008)
  for (let i = 0; i < 5; i++) p.box(graphite, x - i % 2 * w * .08, y + (.135 - i * .125) * h, z + .009, (.8 - i % 2 * .16) * w, h * .043, .007)
}

export function sideBadge(p: Parts, x: number, y: number, z: number, w: number, h: number) {
  p.at(x, y, z, [0, pi / 2, 0], () => badge(p, 0, 0, 0, w, h))
}
