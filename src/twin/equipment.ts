import * as THREE from 'three'
import { Parts, type Point, pi, sides, ink, graphite, steel, alloy, white, enamel, blue, aqua, amber, red,
  fan, warning, louver, meter, handle, lettering, nameplate, dial } from './geometryParts'
import { oilTransformer, charger, windTurbine, coolingTower, genset } from './industrial'
import { isDistributionProject } from '../projectProfile'
import { roomCabinet } from '../distributionRoom'
import { casing, sidePanel, highVoltage, lowVoltage } from './switchgearDetail'
import { powerRoomFitout, transformerTrim } from './powerRoomFitout'

type Zone = 'factory' | 'power'

function gauge(p: Parts, x: number, y: number, unit: 'A' | 'V', scale: number) {
  p.at(x, y, .103, [0, 0, 0], () => {
    p.markDial()
    p.box(graphite, 0, 0, 0, .27, .272, .064, .014)
    p.box(white, 0, .009, .036, .235, .21, .012)
    for (let i = -3; i <= 3; i++) p.at(0, -.053, .045, [0, 0, i * .229], () =>
      p.box(ink, 0, .13, 0, .008, .026, .004))
    lettering(p, unit, 0, -.024, .05, .075, ink)
    p.cyl(steel, 0, -.088, .049, .016, .014, 'z')
  }, scale)
}

function instruments(p: Parts, id: string) {
  if (id === 'hv-pt') {
    // Three phase-to-phase voltmeters and a rotary selector. The PT
    // cubicle has voltage points only, so it has no breaker status lens.
    for (const x of [-.392, -.065, .262]) gauge(p, x, 2.126, 'V', 1.067)
    p.box(graphite, -.065, 1.813, .095, .862, .195, .03)
    for (const x of [-.36, -.252, -.144]) p.cyl(alloy, x, 1.812, .121, .031, .028, 'z')
    p.cyl(ink, .18, 1.815, .13, .086, .061, 'z')
    p.box(alloy, .18, 1.815, .172, .034, .129, .032)
    return
  }
  if (id === 'hv-in') {
    meter(p, -.325, 2.101, .095, .835)
    for (const x of [.009, .177, .345]) gauge(p, x, 2.111, 'A', .555)
    p.box(blue, .177, 1.977, .091, .467, .049, .016)
  } else if (id === 'hv-t1') {
    // Protection relay, test block and transformer symbol.
    meter(p, -.206, 2.102, .111, 1.26)
    p.box(ink, .211, 2.117, .103, .113, .34, .044)
    for (let j = 0; j < 5; j++) p.box(amber, .211, 2.237 - .06 * j, .136, .081, .035, .034)
    for (const s of sides) p.add(new THREE.TorusGeometry(.055, .008, 6, 20), graphite, .357, 2.123 + s * .036, .094)
    for (const s of sides) p.box(graphite, .357, 2.123 + s * .122, .094, .016, .068, .008)
  } else {
    meter(p, -.256, 2.08, .095)
    for (const s of sides) gauge(p, .216 + s * .111, 2.116, 'A', .672)
  }
  p.switchLamp(id, -.421, 1.789, .102, .055)
  for (let i = 0; i < 4; i++) {
    const x = -.215 + i * .186
    p.cyl(graphite, x, 1.78, .1, .056, .036, 'z')
    p.cyl([red, amber, ink, ink][i], x, 1.78, .13, .039, .034, 'z')
    p.box(steel, x, 1.87, .09, .089, .024, .014)
  }
}

function cabinet(p: Parts, id: string, inBank = false) {
  const hv = id.startsWith('hv-'), d = hv ? 1.65 : 1.17
  const label = roomCabinet(id)?.code ?? id.toUpperCase()
  const standby = id === 'hv-spare' || id === 'out4'
  const stripe = standby ? steel : id === 'hv-pt' ? 0x17898a : id === 'hv-t1' ? 0xaf622b : hv ? blue : 0x078e9b
  p.box(ink, 0, .075, 0, 1.26, .15, d - .04)
  p.box(steel, 0, 1.33, 0, 1.31, 2.36, d, .015)
  p.box(enamel, 0, 2.532, 0, 1.32, .068, d + .1, .014)
  casing(p, d, hv)
  for (const s of sides) {
    p.box(enamel, s * .66, 1.32, 0, .022, 2.3, d - .075)
    if (inBank && !(s < 0 ? id === 'in1' || id === 'hv-in' : standby)) continue
    p.at(s * .673, 1.32, 0, [0, s * pi / 2, 0], () => {
      sidePanel(p, d, label)
      for (const end of sides) {
        louver(p, 0, end * .88, 0, d * .55, .19, 6)
        for (const side of sides) p.cyl(graphite, side * (d / 2 - .09), end * 1.08, .004, .018, .013, 'z', 6)
      }
    })
  }
  p.at(0, 0, d / 2, [0, 0, 0], () => {
    p.box(ink, 0, 1.32, .008, 1.28, 2.34, .023)
    p.box(stripe, 0, 2.425, .043, 1.28, .128, .055)
    const plateWidth = label.length * .085 + .094
    p.box(ink, -.568 + plateWidth / 2, 2.425, .075, plateWidth, .109, .014)
    lettering(p, label, -.568 + plateWidth / 2, 2.425, .085, .072, 0xf3ffff)
    const functionMark: Record<string,string> = { 'hv-in':'IN', 'hv-t1':'T1', 'hv-pt':'PT', 'hv-spare':'SP',
      in1:'ACB', out1:'MCC', out2:'LGT', out3:'HVAC', out4:'SP' }
    lettering(p, functionMark[id] ?? '', .377, 2.425, .073, .058, white)
    const doors = hv ? [[.16, .8], [.8, 1.64], [1.64, 2.36]] :
      id === 'in1' ? [[.16,.53],[.53,1.27],[1.27,1.64],[1.64,2.36]] :
      [[.16, .53], [.53, .9], [.9, 1.27], [1.27, 1.64], [1.64, 2.36]]
    for (const [low, high] of doors) {
      const center = (high + low) / 2
      p.box(white, 0, center, .05, 1.234, high - low - .017, .062, .012)
      for (const s of sides) {
        p.box(steel, -.61, center + s * (high - low) * .31, .079, .044, .093, .04)
        p.cyl(graphite, .565, center + s * (high - low) * .35, .087, .014, .014, 'z', 6)
      }
      handle(p, .485, center, .088)
      if (!hv && high <= 1.64) {
        lowVoltage(p, id, high - .185, Math.round((high - .53) / .37))
      }
    }
    instruments(p, id)
    if (id === 'hv-pt') {
      // Three inspection windows on the voltage transformer truck.
      for (const x of [-.348, -.115, .118]) {
        p.box(steel, x, 1.245, .097, .197, .459, .032, .009)
        p.box(ink, x, 1.245, .116, .148, .402, .015)
        p.box(0xdec5a6, x, 1.245, .126, .063, .29, .008)
        for (const s of sides) p.box(0xc78c59, x, 1.245 + s * .121, .132, .082, .065, .007)
      }
      warning(p, .325, 1.413, .092, .646)
      for (const x of [-.302, .135]) louver(p, x, .467, .093, .345, .289, 7)
    }
    if (hv) highVoltage(p, id)
    else warning(p, .215, 1.952, .097, .465)
  })
}

function pumps(p: Parts) {
  for (const z of [-.81, .81]) p.at(0, 0, z, [0, 0, 0], () => {
    for (const s of sides) {
      for (const x of [-2.25, 0, 2.25]) {
        p.box(ink, x, .065, s * .5, .42, .13, .24)
        p.cyl(alloy, x, .368, s * .498, .051, .045, 'y', 6)
      }
      p.box(graphite, 0, .23, s * .5, 5.42, .21, .189)
    }
    p.box(steel, 0, .31, 0, 5.42, .092, 1.3, .025)
    p.box(blue, -1.17, .479, 0, 1.62, .252, .83)
    p.box(0x3685ac, 1.12, .479, 0, .65, .252, .72)
    p.cyl(blue, -1.17, 1, 0, .473, 1.92, 'x', 32)
    for (let i = 0; i < 28; i++) p.at(-1.17, 1, 0, [2 * i * pi / 28, 0, 0], () =>
      p.box(0x3887af, 0, .495, 0, 1.62, .088, .044))
    for (const s of sides) {
      p.cyl(0x235882, -1.17 + s * .889, 1, 0, .54, .118, 'x', 32)
      p.cyl(blue, -1.17 + s * 1.05, 1, 0, .46, .23, 'x', 32)
    }
    p.box(blue, -1.06, 1.54, 0, .62, .296, .546, .038)
    p.box(0x5b9ec4, -1.06, 1.704, 0, .658, .055, .594, .014)
    warning(p, -1.06, 1.555, .279, .82)
    if (z > 0) {
      p.switchLamp('out1', -.876, 1.553, .289, .053)
      // Mount the live power meter above the front motor's terminal box.
      p.box(steel, -1.06, 1.946, .027, .568, .43, .38, .023)
      meter(p, -1.06, 1.946, .24)
    }
    // Motor data plate, fan guard, gland and cable saddle.
    nameplate(p, z > 0 ? 'P-01' : 'P-02', -1.157, 1.071, .556, .112)
    p.cyl(graphite, -2.352, 1, 0, .402, .048, 'x', 28)
    for (let i = -4; i <= 4; i++) {
      const span = 2 * Math.sqrt(.369 ** 2 - (i * .078) ** 2)
      p.box(steel, -2.386, 1 + i * .078, 0, .023, .027, span)
    }
    p.cyl(alloy, -1.414, 1.57, .1, .073, .134, 'x', 6)
    p.box(steel, -1.861, .395, .568, .137, .092, .169)
    p.pipe(ink, .036, [-1.36, 1.57, .1], [-1.86, 1.57, .1], [-1.86, 1.57, .61], [-1.86, .34, .61])
    p.cyl(steel, .328, 1, 0, .123, .973, 'x')
    p.cyl(amber, .328, 1, 0, .284, .687, 'x')
    for (const s of sides) p.cyl(graphite, .328 + s * .239, 1, 0, .292, .033, 'x')
    for (let i = 0; i < 16; i++) p.at(.328, 1, 0, [i * pi / 8, 0, 0], () => {
      for (const s of sides) p.box(0x7b4c18, s * .089, .285, 0, .142, .009, .03)
    })
    for (const s of sides) p.box(steel, .328, .571, s * .175, .073, .436, .058)
    p.cyl(0x137b9c, 1.15, 1, 0, .57, .69, 'x', 32)
    p.cyl(aqua, 1.15, 1, 0, .589, .06, 'x', 32)
    for (let i = 0; i < 12; i++) p.at(1.51, 1, 0, [i * pi / 6, 0, 0], () =>
      p.cyl(alloy, 0, .495, 0, .036, .063, 'x', 6))
    p.cyl(steel, 1.994, 1, 0, .172, 1.02, 'x')
    p.cyl(steel, 1.15, 1.83, 0, .155, .96)
    for (const s of sides) {
      p.cyl(alloy, 1.85 + s * .061, 1, 0, .279, .094, 'x')
      p.cyl(alloy, 1.15, 1.762 + s * .061, 0, .254, .094)
    }
    // Flange bolts and a geared isolation valve on each suction branch.
    for (let i = 0; i < 8; i++) {
      p.at(1.85, 1, 0, [i * pi / 4, 0, 0], () => p.cyl(graphite, 0, .234, 0, .024, .264, 'x', 6))
      p.at(1.15, 1.762, 0, [0, i * pi / 4, 0], () => p.cyl(graphite, .217, 0, 0, .022, .261, 'y', 6))
    }
    p.cyl(0x137b9c, 2.112, 1, 0, .219, .177, 'x', 24)
    p.cyl(steel, 2.112, 1.262, 0, .058, .32)
    p.cyl(graphite, 2.112, 1.293, 0, .106, .089)
    p.rim(red, 2.112, 1.424, 0, .195, .024, 'y', 24)
    for (const angle of [0, pi / 2]) p.at(2.112, 1.424, 0, [0, angle, 0], () => p.box(red, 0, 0, 0, .398, .026, .029))
    p.pipe(alloy, .039, [1.15, 2.025, 0], [.648, 2.025, 0], [.648, 2.025, .333])
    dial(p, .648, 2.025, .336, .169)
    p.hose(graphite, .018, [.648, 2.025, .291], [.481, 1.948, .319], [.334, 1.639, .109], [-.752, 1.57, .128])
  })
  for (const [x, y, r] of [[1.15, 2.31, .179], [2.478, 1, .214]]) {
    p.cyl(steel, x, y, 0, r, 2.59, 'z', 24)
    for (const s of sides) {
      p.cyl(alloy, x, y, s * 1.28, r * 1.45, .093, 'z', 24)
      p.cyl(graphite, x, y, s * 1.336, r * .77, .038, 'z')
      for (let i = 0; i < 8; i++) p.at(x, y, s * 1.338, [0, 0, i * pi / 4], () =>
        p.cyl(steel, r * 1.126, 0, 0, .024, .032, 'z', 6))
    }
    p.cyl(aqua, x, y, 0, r * 1.05, .255, 'z')
  }
}

function lightBar(p: Parts, x: number, y: number, z: number, w: number) {
  p.box(steel, x, y, z, w, .114, .316)
  p.box(0xf3ffff, x, y - .08, z + .035, w - .085, .086, .317)
  for (const s of sides) p.box(white, x + s * (w / 2 - .035), y - .04, z, .072, .196, .381)
}

function lighting(p: Parts) {
  p.at(0, 0, 0, [0, 0, 0], () => cabinet(p, 'out2'), .85)
  for (const s of sides) {
    p.box(steel, s * .52, 1.86, -.59, .1, 3.72, .107)
    p.box(graphite, s * .52, 3.672, -.04, .092, .112, 1.197)
    p.pipe(alloy, .035, [s * .38, 2.12, -.33], [s * .38, 3.62, -.33], [s * .38, 3.62, .46])
    lightBar(p, 0, 3.573, s * .42, 3.69)
  }
  p.box(graphite, 0, 3.704, -.59, 3.5, .107, .13)
  for (let i = 0; i < 3; i++) {
    const x = i * 1.365 - 1.365
    p.cyl(steel, x, 3.393, -.59, .029, .648)
    p.cyl(graphite, x, 3.079, -.59, .146, .209)
    p.add(new THREE.CylinderGeometry(.145, .38, .248, 24), alloy, x, 2.868, -.59)
    p.cyl(0xf3ffff, x, 2.718, -.59, .355, .078, 'y', 24)
  }
}

function cooler(p: Parts) {
  for (const s of sides) {
    for (const x of [-2.36, 0, 2.36]) p.box(ink, x, .086, s * .95, .46, .172, .288)
    p.box(steel, 0, .232, s * .95, 5.55, .155, .298)
  }
  p.box(white, 0, 1.285, 0, 5.53, 1.97, 2.34, .078)
  p.box(graphite, 0, .41, 0, 5.575, .216, 2.373)
  p.box(enamel, 0, 2.298, 0, 5.64, .164, 2.394, .037)
  p.box(blue, 0, 2.146, 0, 5.565, .141, 2.371)
  for (let i = 0; i < 3; i++) {
    fan(p, (i - 1) * 1.816, 2.394, 0, .838, true)
    const x = i * 1.439 - 1.945
    for (const s of sides) {
      louver(p, x, 1.31, s * 1.2, 1.324, 1.411, 18)
      for (const t of sides) p.box(alloy, x + t * .283, 1.31, s * 1.245, .04, 1.43, .074)
    }
  }
  p.box(steel, 2, 1.31, 1.183, 1, 1.424, .048)
  p.box(white, 2, 1.31, 1.21, .959, 1.39, .05)
  meter(p, 1.952, 1.711, 1.25, 1.19)
  p.switchLamp('out3', 1.695, 1.316, 1.25, .074)
  warning(p, 1.959, 1.209, 1.25, 1.43)
  handle(p, 2.379, 1.335, 1.25)
  louver(p, 1.972, .83, 1.241, .659, .218, 6)
  p.at(2.77, 1.327, 0, [0, pi / 2, 0], () => louver(p, 0, 0, 0, 1.997, 1.271, 16))
}

function storage(p: Parts) {
  p.box(steel, 0, 1.377, 0, 6.48, 2.626, 2.36, .045)
  for (const s of sides) {
    p.box(enamel, 0, 1.358 + s * 1.24, 0, 6.59, .192, 2.47)
    for (const t of sides) p.box(alloy, s * 3.2, 1.354, t * 1.16, .168, 2.708, .158)
    p.at(s * 3.252, 1.34, 0, [0, s * pi / 2, 0], () => {
      p.box(enamel, 0, 0, 0, 2.17, 2.332, .078)
      for (const t of sides) louver(p, 0, t * .51, .061, 1.867, .826, 11)
    })
  }
  for (let i = -13; i <= 13; i++) {
    p.box(alloy, i * .229, 2.701, 0, .11, .037, 2.194)
    p.box(alloy, i * .229, 1.368, -1.193, .122, 2.32, .062)
  }
  // Roof-mounted thermal management and the insulated supply/return lines.
  for (const x of [-1.828, 1.828]) {
    p.box(graphite, x, 2.749, -.196, 1.624, .083, 1.29)
    p.box(enamel, x, 2.889, -.196, 1.584, .216, 1.249, .052)
    fan(p, x, 3.001, -.196, .546)
    louver(p, x, 2.887, .442, 1.249, .143, 4)
  }
  for (const s of sides) {
    const z = .791 + .091 * s
    p.pipe(s > 0 ? blue : steel, .054, [-1.458 - s * .093, 2.886, .409], [-1.458 - s * .093, 2.886, z],
      [2.551 + s * .102, 2.886, z], [2.551 + s * .102, 2.685, z])
    p.cyl(s > 0 ? blue : steel, 1.472 + s * .117, 2.886, (.404 + z) / 2, .053, z - .404, 'z')
    for (const x of [-.795, .694, 2.108]) p.box(graphite, x, 2.802, z, .083, .168, .129)
    for (const t of sides) {
      p.box(graphite, 3.186 * s, 2.618, t * 1.242, .131, .102, .013)
      p.box(steel, 3.186 * s, .129, t * 1.242, .131, .102, .013)
    }
    p.at(s * 3.309, 1.34, 0, [0, s * pi / 2, 0], () => {
      nameplate(p, 'BESS', 0, 0, .029, .106, blue)
      for (const t of sides) p.box(steel, t * .525, 0, .043, .046, 1.875, .055)
    })
  }
  // A rear fire suppression pipe with branch drops above the rack bays.
  p.cyl(red, .03, 2.269, -1.261, .036, 5.81, 'x')
  p.cyl(red, 2.923, 1.411, -1.261, .042, 1.779)
  for (const s of sides) p.cyl(steel, s * 2.537, 2.269, -1.241, .051, .167, 'z')
  p.at(0, 1.509, -1.243, [0, pi, 0], () => nameplate(p, 'ESS-01', 0, 0, .011, .211, blue))
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.028
    p.box(white, x, 1.359, 1.192, .993, 2.24, .081, .012)
    p.box(i === 5 ? blue : aqua, x, 2.288, 1.242, .99, .142, .024)
    nameplate(p, ['A', 'B', 'C', 'D', 'E', 'PCS'][i], x, 2.288, 1.261, .072)
    for (const s of sides) p.box(steel, x - .472, 1.309 + s * .759, 1.24, .048, .132, .052)
    handle(p, x + .385, 1.337, 1.25)
    louver(p, x, .552, 1.245, .783, .364, 6)
    if (i === 5) {
      meter(p, x, 1.917, 1.248)
      warning(p, x, 1.403, 1.25)
      p.cyl(amber, x - .19, 1.053, 1.252, .092, .033, 'z')
      p.cyl(red, x - .19, 1.053, 1.283, .053, .044, 'z')
      nameplate(p, 'ESS-01', x + .079, 1.054, 1.24, .045, graphite)
    } else {
      p.box(ink, x - .039, 1.47, 1.245, .666, 1.311, .044)
      for (let j = 0; j < 6; j++) {
        const y = .938 + j * .213
        p.box(steel, x - .04, y, 1.277, .593, .173, .068)
        p.box(graphite, x - .094, y, 1.32, .393, .11, .034)
        p.box(enamel, x + .189, y, 1.32, .044, .044, .022)
        for (const s of sides) p.box(alloy, x - .087 + s * .149, y, 1.346, .026, .089, .024)
        p.box(j % 2 ? red : amber, x + .253, y, 1.319, .032, .068, .022)
      }
      p.box(0xc87549, x + .257, 1.468, 1.292, .019, 1.099, .023)
      p.cyl(red, x, 2.184, -1.269, .021, .168)
      p.cyl(steel, x, 2.085, -1.269, .049, .028)
    }
  }
}

function solar(p: Parts) {
  for (const x of [-2.85, -.635, 1.58]) {
    for (const s of sides) {
      const h = 1.13 - s * .407
      p.box(steel, x, .083, s, .443, .166, .404)
      p.box(alloy, x, h / 2, s, .121, h, .13)
      for (const t of sides) p.cyl(graphite, x + .148 * t, .183, s, .033, .054, 'y', 6)
      p.at(x, .539, s * .57, [s * 1.03, 0, 0], () => p.box(steel, 0, 0, 0, .065, 1.057, .063))
    }
  }
  for (const s of sides) {
    p.rod(steel, .026, [-2.85, s > 0 ? .247 : 1.441, -1], [-.635, s > 0 ? 1.441 : .247, -1])
    p.rod(steel, .026, [-.635, s > 0 ? .247 : 1.441, -1], [1.58, s > 0 ? 1.441 : .247, -1])
  }
  p.at(-.635, 1.214, 0, [.386, 0, 0], () => {
    for (const s of sides) p.box(graphite, 0, -.108, s * 1.082, 5.62, .123, .135)
    for (const x of [-2.215, 0, 2.215]) p.box(steel, x, -.129, 0, .089, .103, 3.592)
    for (const z of [-.928, .928]) {
      for (let i = -2; i <= 2; i++) {
        const x = i * 1.137
        p.box(white, x, 0, z, 1.119, .095, 1.833)
        p.box(i % 2 ? 0x153b69 : 0x14345d, x, .047, z, 1.073, .032, 1.786)
        p.box(graphite, x, -.088, z * .26, .302, .079, .154)
        if (i < 2) p.hose(ink, .014, [x + .138, -.085, z * .26], [x + .333, -.191, z * .26],
          [x + .791, -.191, z * .26], [x + 1.003, -.095, z * .26])
        for (let row = -5; row <= 5; row++) p.box(0x5178aa, x, .066, z + row * .149, 1.072, .006, .009)
        for (let col = -3; col <= 3; col++) p.box(0x6d9abe, x + col * .134, .067, z, .008, .006, 1.785)
        for (const offset of [-.75, .75]) p.box(alloy, x + .541, .071, z + offset, .047, .032, .093)
      }
    }
    // Irradiance probe aligned with the array, with a white diffuser dome.
    p.box(steel, -2.271, .094, -.916, .264, .063, .264)
    p.cyl(ink, -2.271, .143, -.916, .102, .079)
    p.cyl(white, -2.271, .182, -.916, .132, .032)
    p.add(new THREE.SphereGeometry(.076, 16, 8), 0x88cbeb, -2.271, .193, -.916)
    p.hose(graphite, .014, [-2.372, .14, -.916], [-2.552, .108, -.916], [-2.877, .093, -.977], [-2.877, -.109, -1.061], [-2.681, -.108, -1.083])
  })
  p.box(steel, 3.012, .075, 0, 1.453, .15, 1.061)
  p.box(graphite, 3.012, .771, 0, .797, 1.256, .249)
  p.box(white, 3.012, 1.135, .114, 1.235, 1.423, .642, .081)
  p.box(blue, 3.012, 1.551, .442, 1.145, .404, .064)
  meter(p, 3.012, 1.551, .487, .914)
  warning(p, 3.012, 1.075, .442, 1.197)
  nameplate(p, 'PV-01', 3.012, 1.292, .442, .073)
  for (let i = -7; i <= 7; i++) p.box(steel, 3.012 + i * .073, 1.101, -.259, .051, 1.159, .133)
  for (const s of sides) {
    p.at(3.012 + s * .617, 1.154, .113, [0, s * pi / 2, 0], () => {
      louver(p, 0, .241, 0, .395, .447, 8)
      louver(p, 0, -.328, 0, .395, .333, 6)
    })
    p.cyl(steel, 3.012 + .371 * s, .359, .178, .064, .143, 'y', 8)
    p.cyl(steel, 3.012 + .161 * s, .359, .288, .061, .146, 'y', 8)
  }
  p.hose(ink, .039, [3.383, .346, .178], [3.463, .219, .241], [3.54, .161, .306])
  louver(p, 3.012, .689, .44, .907, .22, 5)
  for (const s of sides) {
    const y = .223 - s * .047
    const z = .211 + .071 * s
    p.pipe(s < 0 ? red : graphite, .029, [3 + .17 * s, .412, .288], [3 + .17 * s, y, .288],
      [1.737 + s * .052, y, z], [1.737 + s * .052, 1.052, z])
  }
}

export function createEquipment(id: string): THREE.Group {
  return buildEquipment(id, false)
}

function buildEquipment(id: string, inBank: boolean): THREE.Group {
  const parts = new Parts()
  if (roomCabinet(id)) cabinet(parts, id, inBank)
  else switch (id) {
    case 'transformer': oilTransformer(parts); break
    case 'charger': charger(parts); break
    case 'wind': windTurbine(parts); break
    case 'cooling-tower': coolingTower(parts); break
    case 'genset': genset(parts); break
    case 'out1': pumps(parts); break
    case 'out2': lighting(parts); break
    case 'out3': cooler(parts); break
    case 'storage': storage(parts); break
    case 'solar': solar(parts); break
    default: cabinet(parts, id, inBank)
  }
  const group = parts.finish()
  const bounds = new THREE.Box3().setFromObject(group)
  const center = bounds.getCenter(new THREE.Vector3())
  if (inBank) center.x = 0
  center.y = bounds.min.y
  group.children.forEach(child => child.position.sub(center))
  group.userData.twinId = id
  group.name = id
  return group
}

// Reference hall spans 17.6 × 9.6. The electrical room uses a 3/4 scale
// shell, with full-size equipment and service clearances inside it.
function hall(p: Parts, production: boolean) {
  p.box(graphite, 0, -.263, 0, 17.77, .248, 9.78, .045)
  p.box(steel, 0, -.093, 0, 17.65, .146, 9.65)
  p.box(0x7795a8, 0, -.015, 0, 17.55, .03, 9.55)
  for (let i = -5; i <= 5; i++) {
    p.box(steel, 1.55 * i, .002, 0, .01, .004, 9.53)
    if (i % 2 === 0) p.box(steel, 0, .002, i * .8, 17.55, .004, .012)
  }
  // Open front and right cuts, high clerestory glazing on the other sides.
  function wall(length: number, bays: number, door: boolean) {
    const pitch = length / bays
    p.box(enamel, 0, 2.197, 0, length, 4.394, .157)
    p.box(blue, 0, .579, .097, length, 1.158, .056)
    p.box(graphite, 0, .143, .159, length, .286, .124)
    p.box(steel, 0, 4.347, .126, length + .15, .211, .34)
    for (let i = 0; i <= bays; i++) {
      const x = i * pitch - length / 2
      p.box(graphite, x, 2.25, .18, .088, 4.5, .421)
      for (const z of [.116, .379]) p.box(steel, x, 2.25, z, .253, 4.5, .066)
      p.box(alloy, x, .465, .234, .377, .93, .511)
      for (let j = 0; j < 4; j++) p.box(j % 2 ? ink : amber, x, j * .179 + .258, .49, .379, .18, .025)
      if (i === bays) continue
      const mid = x + pitch / 2
      if (door && !i) {
        p.box(graphite, mid, 1.553, .146, pitch * .795, 3.106, .234)
        for (let j = 0; j < 18; j++) p.box(alloy, mid, j * .158 + .095, .261, pitch * .743, .144, .047)
        p.box(steel, mid, 3, .28, pitch * .84, .337, .351)
        p.box(aqua, mid, 3.293, .148, .677, .235, .089)
      } else {
        p.box(graphite, mid, 3.315, .127, pitch - .359, 1.505, .107)
        for (let j = 0; j < 4; j++) {
          for (const s of sides) p.box(s > 0 ? 0x739fbc : 0x477694, mid + (j - 1.5) * (pitch - .4) / 4,
            3.315 + s * .357, .196, (pitch - .4) / 4 - .045, .654, .038)
        }
        p.box(white, mid, 2.551, .237, pitch - .308, .09, .24)
      }
    }
  }
  p.at(0, 0, -4.691, [0, 0, 0], () => wall(17.233, 4, production))
  p.at(-8.64, 0, 0, [0, pi / 2, 0], () => wall(9.325, 2, false))
  if (production) for (const [i, color] of [steel, aqua, amber].entries()) {
    const y = 3.69 + i * .247
    p.pipe(color, i ? .063 : .107, [-7.91, .04, 3.773 - i * .22], [-7.91, y, 3.773 - i * .22],
      [-7.91, y, -4.025], [8.073, y, -4.025], [8.073, .006, -4.025])
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.304
    for (const s of sides) {
      p.box(steel, x + s * 1.456, 4.431, -3.96, .119, .127, 1.586)
      p.box(steel, x + s * 1.456, 3.981, -3.887, .114, .894, .067)
      p.box(steel, x + s * 1.456, 3.547, -4.145, .114, .079, .56)
    }
    lightBar(p, x, 4.331, -3.219, 3.147)
  }
  const aisle = production ? 3.857 : 4.215, halfWidth = production ? .669 : .414
  p.box(0x486b83, 0, .009, aisle, 17.29, .016, 2 * halfWidth)
  for (const s of sides) p.box(amber, 0, .022, aisle + halfWidth * s, 17.295, .009, .063)
  for (let i = -4; i <= 4; i += production ? 1 : 2) {
    for (const s of sides) p.at(i * 1.858, .028, aisle + s * .122, [0, s * (production ? .752 : -.752), 0], () =>
      p.box(enamel, 0, 0, 0, .45, .009, .08))
  }
  p.box(alloy, 0, -.245, 4.899, 17.229, .017, .015)
}

function serviceBay(p: Parts, x: number, z: number, w: number, d: number) {
  p.box(0x536f82, x, .008, z, w, .014, d)
  for (const s of sides) {
    p.box(amber, x + s * w / 2, .016, z, .054, .008, d)
    p.box(amber, x, .016, z + s * d / 2, w, .008, .054)
  }
}

function transformer(p: Parts) {
  transformerTrim(p)
  for (const s of sides) p.box(graphite, s * .966, .116, 0, .233, .232, 1.576)
  for (const y of [.35, 1.957]) p.box(steel, 0, y, 0, 2.944, .252, 1.026)
  for (const x of [-.935, 0, .935]) {
    p.cyl(ink, x, 1.156, 0, .284, 1.407)
    p.cyl(0x91412d, x, 1.156, 0, .431, 1.17, 'y', 28)
    for (let j = 0; j < 10; j++) p.cyl(0xc76639, x, .626 + j * .116, 0, .447, .069, 'y', 28)
    for (let j = 0; j < 4; j++) p.cyl(0x794334, x, 2.13 + j * .074, 0, .12, .056)
    p.cyl(steel, x, 2.26, 0, .061, .391)
    p.pipe(graphite, .043, [x, 2.439, 0], [x, 2.439, -.711], [x, .064, -.711])
    for (const s of sides) p.cyl(alloy, x + s * .352, 1.154, .443, .032, 1.599)
  }
  warning(p, 0, 1.952, .519, 1.248)
  for (const s of sides) {
    p.cyl(amber, s * 1.559, .475, .917, .063, .95)
    p.cyl(amber, 0, .686 + s * .215, .917, .045, 3.139, 'x')
  }
}

export const roomAnchors: Record<Zone, Record<string, Point>> = {
  factory: { out1: [-4.233, 2.57, 1.129], out2: [-.96, 3.76, -2.375], out3: [4.33, 2.591, -.18] },
  power: {
    'hv-in': [-5.281, 2.593, -1.261], 'hv-pt': [-3.922, 2.593, -1.261],
    'hv-t1': [-2.563, 2.593, -1.261], 'hv-spare': [-1.204, 2.593, -1.261],
    ...(isDistributionProject ? {
      in1: [-.136, 2.593, 1.604], out1: [1.223, 2.593, 1.604], out2: [2.582, 2.593, 1.604],
      out3: [3.941, 2.593, 1.604], out4: [5.30, 2.593, 1.604],
    } : { in1: [1.298, 2.593, 1.252], out4: [2.657, 2.593, 1.252] }),
  },
}

export function createRoom(zone: Zone): THREE.Group {
  const p = new Parts()
  if (zone === 'factory') {
    hall(p, true)
    serviceBay(p, -4.233, 1.129, 6.29, 3.336)
    serviceBay(p, 4.33, -.18, 6.217, 3.09)
    serviceBay(p, -.96, -2.375, 2.02, 1.99)
    for (const s of sides) {
      p.pipe(s > 0 ? aqua : steel, .115, [6.84, 1.308 + s * .243, -.963], [7.93, 1.308 + s * .243, -.963],
        [7.93, 1.308 + s * .243, -3.387 - s * .18], [7.93, .006, -3.387 - s * .18])
      p.pipe(graphite, .059, [-1.281 + s * .115, .123, .423], [-1.281 + s * .115, .123, -1.307],
        [3.434 + s * .115, .123, -1.307], [3.434 + s * .115, .123, -3.762])
    }
  } else {
    p.at(0, 0, 0, [0, 0, 0], () => hall(p, false), .75)
    const units = roomAnchors.power
    const high = (units['hv-in'][0] + units['hv-spare'][0]) / 2
    const low = (units.in1[0] + units.out4[0]) / 2
    serviceBay(p, high, -.751, 5.829, 3.367)
    if (isDistributionProject) serviceBay(p, low, 1.611, 7.25, 1.86)
    else serviceBay(p, low, 1.039, 3.245, 2.437)
    serviceBay(p, 3.782, -1.679, 3.544, 2.27)
    p.at(3.782, 0, -1.679, [0, 0, 0], () => transformer(p))
    powerRoomFitout(p, high, low, isDistributionProject ? 5 : 2)
  }
  const room = p.finish()
  for (const [id, [x, , z]] of Object.entries(roomAnchors[zone])) {
    const equipment = buildEquipment(id, zone === 'power')
    equipment.position.set(x, 0, z)
    room.add(equipment)
  }
  return room
}
