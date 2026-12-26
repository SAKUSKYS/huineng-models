import {
  type Parts, pi, sides, ink, graphite, steel, alloy, white, enamel, red, blue, amber, aqua,
  handle, meter, dial, warning, louver, lettering, nameplate,
} from '../geometryParts'
import { badge, terminals, lamps, mint } from './controlParts'
import { shell, fascia, shelf, phases, lampRow, brass, sea, sage, selector, conductor } from './switchboardParts'
import type { AssetDefinition } from './types'

// An axial intake with concentric wire guard, hub and tilted impeller blades.
export function intake(p: Parts, x: number, y: number, z: number, r: number) {
  p.at(x, y, z, [0, 0, 0], () => {
    p.cyl(steel, 0, 0, 0, 1, .118, 'z', 24)
    p.cyl(ink, 0, 0, .064, .94, .034, 'z', 24)
    p.rotor('z', -49, r => {
      for (let j = 0; j < 7; j++) r.at(0, 0, .112, [0, 0, j * 2 * pi / 7], () =>
        r.at(.036, .531, 0, [.052, .244, .36], () => r.box(graphite, 0, 0, 0, .304, .601, .055)))
      r.cyl(steel, 0, 0, .16, .211, .1, 'z')
    })
    for (const rad of [.413, .675, .917]) p.rim(alloy, 0, 0, .218, rad, .026, 'z', 16)
    for (const s of sides) p.at(0, 0, .238, [0, 0, s * pi / 4], () => p.box(steel, 0, 0, 0, 1.973, .043, .038))
  }, r)
}

function tie(p: Parts) {
  shell(p, 1.04, .92, 'LV-BT', sea)
  fascia(p, 1.04, 1.45, 1.972, sage)
  for (const s of sides) {
    dial(p, s * .255, 1.799, .061, .107)
    lampRow(p, s * .255, 1.571, .026)
  }
  selector(p, 0, 1.688, .027)
  fascia(p, 1.04, .761, 1.449)
  p.box(steel, 0, 1.103, .048, .829, .531, .083, .017)
  p.box(ink, 0, 1.103, .125, .731, .453, .146, .019)
  p.box(graphite, 0, 1.133, .2, .659, .335, .035)
  for (const s of sides) {
    p.box(alloy, .354 * s, 1.12, .147, .047, .412, .119)
    for (const y of [.94, 1.301]) p.box(steel, .351 * s, y, .218, .069, .042, .056)
  }
  p.box(steel, -.199, 1.138, .23, .202, .279, .029)
  p.box(ink, -.199, 1.203, .251, .171, .096, .019)
  for (let i = -1; i <= 1; i++) p.cyl(white, -.199 + i * .057, 1.074, .255, .018, .025, 'z', 10)
  p.box(enamel, .03, 1.17, .226, .147, .168, .031)
  for (const s of sides) p.box(s < 0 ? sea : red, .03, 1.17 + s * .037, .25, .114, .061, .022, .008)
  p.box(ink, .221, 1.13, .237, .118, .267, .043)
  p.box(steel, .221, 1.13, .27, .04, .212, .038)
  p.box(white, .221, 1.196, .303, .112, .058, .046, .011)
  p.cyl(alloy, 0, .929, .212, .034, .037, 'z', 8)
  p.box(ink, 0, .929, .235, .026, .026, .013)
  fascia(p, 1.04, .13, .76, enamel)
  louver(p, -.054, .337, .023, .568, .166, 6)
  warning(p, -.042, .595, .025, .814)
  handle(p, .38, .481, .024)
}

function capacitor(p: Parts) {
  shell(p, 1.063, .859, 'CAP', sea, true)
  fascia(p, 1.063, 1.579, 1.972)
  meter(p, -.193, 1.784, .046, .716)
  for (const y of [1.715, 1.847]) lamps(p, .108, y, .035, 5, .064)
  for (const y of [.18, .747, 1.309, 1.546]) shelf(p, 1.063, y, .725)
  for (let i = 0; i < 4; i++) {
    const x = -.3495 + i * .233
    p.box(white, x, 1.433, -.196, .176, .186, .235)
    p.box(graphite, x, 1.437, -.058, .162, .094, .049)
    for (const s of sides) for (const j of [-1, 0, 1]) p.cyl(steel, x + j * .043, 1.435 + s * .068, -.071, .014, .023, 'z', 8)
    for (let j = 0; j < 2; j++) {
      const y = .396 + j * .567
      p.cyl(alloy, x, y, -.231, .097, .399, 'y', 24)
      for (const s of sides) p.cyl(steel, x, y + s * .179, -.231, .101, .024, 'y', 24)
      p.cyl(sea, x, y - .093, -.231, .1, .033, 'y', 24)
      badge(p, x, y + .019, -.133, .112, .119)
      for (const [k, paint] of phases.entries()) {
        const u = x + (k - 1) * .051
        p.cyl(graphite, u, y + .215, -.181, .019, .048)
        conductor(p, paint, [[u, y + .238, -.179], [u, y + .244, -.116], [u, y + .284, -.178],
          [u, y + .301, -.452], [u, y + .243, -.582]], .009)
      }
      p.box(graphite, x, y + .013, -.59, .189, .45, .127)
    }
  }
}

function svg(p: Parts) {
  shell(p, .923, .884, 'SVG', blue)
  fascia(p, .923, 1.578, 1.972)
  meter(p, -.108, 1.777, .046, .754)
  lampRow(p, .221, 1.78, .023, .066, [sea, amber, red])
  for (const s of sides) {
    p.box(blue, s * .403, .965, .015, .062, 1.201, .061)
    for (let i = 0; i < 3; i++) {
      const y = .562 + .396 * i
      p.box(steel, s * .182, y, .014, .365, .388, .058)
      p.box(ink, s * .182, y, .046, .342, .334, .018)
      intake(p, s * .182, y, .063, .144)
      handle(p, s * .403, y, .043)
    }
  }
  fascia(p, .923, .129, .35, enamel)
  louver(p, 0, .241, .024, .53, .116, 5)
}

function apf(p: Parts) {
  shell(p, .814, .787, 'APF', 0xb96125)
  fascia(p, .814, 1.562, 1.972, graphite)
  meter(p, -.177, 1.766, .046, .56)
  p.box(ink, .152, 1.782, .028, .267, .184, .018)
  // Static sine and harmonic symbols distinguish this filter from the SVG.
  for (const s of sides) {
    const path = (j: number): [number, number, number] => [.044 + j * .012,
      1.783 + s * .042 + .023 * Math.sin(j * pi / 9) + (s > 0 ? .012 * Math.sin(j * pi / 3) : 0), .041]
    for (let j = 0; j < 18; j++) p.rod(s > 0 ? amber : aqua, .004, path(j), path(j + 1), 4)
  }
  for (let i = 0; i < 5; i++) {
    const y = .448 + .246 * i
    fascia(p, .814, y - .122, y + .122, enamel)
    louver(p, -.061, y, .027, .362, .143, 7)
    for (const s of sides) {
      p.box(0xca712a, s * .31, y, .051, .033, .168, .064, .006)
      p.box(graphite, s * .31, y, .049, .042, .095, .066)
    }
    lamps(p, .162, y + .047, .026, 3, .039)
    p.box(graphite, .205, y - .036, .038, .094, .037, .023)
  }
  fascia(p, .814, .131, .321, graphite)
  warning(p, -.241, .216, .026, .568)
  louver(p, .078, .222, .028, .378, .1, 5)
  for (const s of sides) p.at(0, 2.183, -.388 + s * .134, [-pi / 2, 0, 0], () => intake(p, 0, 0, 0, .119))
}

function transfer(p: Parts) {
  shell(p, 1.154, .759, 'ATS', 0x396a7d)
  fascia(p, 1.154, 1.537, 1.971)
  meter(p, 0, 1.749, .047, .786)
  for (const s of sides) {
    const x = s * .331, color = s < 0 ? blue : sea
    lampRow(p, x, 1.826, .026)
    nameplate(p, s < 0 ? 'I' : 'II', x, 1.681, .029, .051, color)
    p.box(graphite, x, 1.114, -.239, .312, .459, .267, .014)
    p.box(white, x, 1.127, -.082, .263, .298, .073, .012)
    p.box(color, x, 1.203, -.041, .203, .035, .018)
    p.box(ink, x, 1.108, -.028, .166, .115, .033)
    p.box(steel, x, 1.108, .005, .134, .052, .048)
    p.box(alloy, x, 1.108, .05, .164, .043, .056)
    for (const [i, paint] of phases.entries()) {
      const u = x + (i - 1) * .087
      for (const f of sides) {
        const y = 1.112 + f * .292
        p.box(brass, u, y, -.18, .046, .229, .029)
        p.cyl(alloy, u, y, -.153, .019, .04, 'z', 6)
        p.box(paint, u, y + .058 * f, -.18, .049, .043, .032)
      }
    }
  }
  p.box(steel, 0, 1.115, -.259, 1.066, .091, .091)
  p.box(graphite, 0, 1.111, -.136, .224, .325, .236, .018)
  selector(p, 0, 1.124, -.007, 1.078)
  for (const y of [.722, 1.518]) shelf(p, 1.154, y, .634)
  fascia(p, 1.154, .131, .698, enamel)
  terminals(p, 0, .527, .028, 8, .062)
  louver(p, 0, .296, .028, .524, .108, 4)
  handle(p, .445, .417, .024)
}

function motor(p: Parts) {
  shell(p, 1.004, .814, 'MCC', sea)
  for (let i = 0; i < 4; i++) {
    const y = .365 + i * .459
    fascia(p, .736, y - .228, y + .228, i % 2 ? white : enamel, -.133)
    p.box(steel, -.132, y + .16, .029, .62, .039, .016)
    p.box(white, -.278, y + .16, .039, .187, .026, .008)
    selector(p, -.276, y - .048, .028, 1.235)
    lampRow(p, -.036, y + .038, .03, .064, [mint, red, amber])
    nameplate(p, 'M' + (4 - i), -.041, y - .091, .034, .042, sea)
    for (const x of [-.42, .151]) handle(p, x, y - .029, .023)
  }
  fascia(p, .267, .132, 1.97, sage, .367)
  handle(p, .369, 1.116, .024)
  warning(p, .364, 1.55, .026, .663)
  for (const y of [.324, 1.815]) louver(p, .37, y, .027, .138, .163, 7)
}

export const lowVoltage: AssetDefinition[] = [
  { id: 'lv-bus-tie', name: '低压母联柜', category: '配电设备', build: tie, parts: {
    双段母线仪表: [-.255, 1.799, .105], 转换旋钮: [0, 1.688, .102], 框架断路器: [.03, 1.17, .261],
    脱扣控制器: [-.196, 1.203, .26], 储能手柄: [.221, 1.196, .322], 下部百叶: [-.054, .337, .064],
  } },
  { id: 'capacitor-panel', name: '电容补偿柜', category: '配电设备', build: capacitor, parts: {
    补偿控制器: [-.193, 1.784, .08], 投切指示灯: [.234, 1.715, .053], 投切接触器: [.116, 1.437, -.03],
    电容器组: [-.12, .967, -.133], 绝缘引线: [.348, .64, -.116],
  } },
  { id: 'svg-panel', name: '静止无功发生器 SVG', category: '配电设备', build: svg, parts: {
    触控面板: [-.108, 1.777, .086], 模块指示灯: [.221, 1.78, .05], 功率模块: [-.334, 1.205, .054],
    模块风机: [.182, .958, .092], 抽拉手柄: [-.403, .562, .12],
  } },
  { id: 'apf-panel', name: '有源滤波柜 APF', category: '配电设备', build: apf, parts: {
    顶部风机: [0, 2.197, -.251], 监控面板: [-.177, 1.766, .078], 滤波标识: [.152, 1.782, .042],
    滤波模块: [-.061, 1.194, .057], 模块拉手: [.311, .694, .076],
  } },
  { id: 'ats-panel', name: '双电源切换柜 ATS', category: '配电设备', build: transfer, parts: {
    切换控制器: [0, 1.749, .082], 常用电源开关: [-.331, 1.108, .076], 备用电源开关: [.331, 1.108, .076],
    联锁机构: [0, 1.124, .065], 出线端子: [0, .529, .063],
  } },
  { id: 'mcc-panel', name: '电机控制柜 MCC', category: '配电设备', build: motor, parts: {
    抽屉单元: [-.217, 1.891, .037], 旋转开关: [-.276, 1.235, .107], 按钮组: [-.035, .862, .056],
    抽屉拉手: [.152, .344, .093], 电缆室门: [.37, 1.117, .079],
  } },
]
