import {
  type Parts, sides, ink, graphite, steel, alloy, white, enamel, red, blue, amber, aqua,
  meter, dial, warning, louver, lettering,
} from '../geometryParts'
import { badge, jack, terminals, lamps, mint, screw } from './controlParts'
import { shell, fascia, shelf, lampRow, sea, sage, selector, conductor, breakerRow } from './switchboardParts'
import { intake } from './switchboardLow'
import type { AssetDefinition } from './types'

function acPanel(p: Parts) {
  shell(p, .913, .696, 'AC', sea)
  fascia(p, .913, 1.547, 1.972, sage)
  for (const s of sides) {
    dial(p, s * .249, 1.789, .055, .096)
    lettering(p, s < 0 ? 'V' : 'A', s * .249, 1.627, .026, .053, graphite)
    selector(p, s * .233, 1.376, .028)
  }
  lampRow(p, 0, 1.798, .029)
  fascia(p, .913, 1.212, 1.546)
  p.box(ink, 0, 1.379, .026, .135, .187, .018)
  for (const s of sides) p.box(white, s * .035, 1.41, .039, .009, .087, .006)
  p.box(white, 0, 1.368, .039, .08, .009, .006)
  p.box(white, 0, 1.331, .039, .009, .081, .006)
  for (let j = 0; j < 3; j++) {
    const y = .502 + j * .282
    fascia(p, .913, y - .14, y + .14, enamel)
    breakerRow(p, 0, y - .018, .025, 12, .051)
    for (let k = -5; k <= 5; k++) p.box(white, k * .051, y + .086, .027, .046, .033, .009)
  }
  fascia(p, .913, .132, .355, sage)
  warning(p, -.261, .234, .024, .648)
  louver(p, .087, .245, .028, .381, .108, 4)
}

function dcPanel(p: Parts) {
  shell(p, .985, .753, 'DC', blue)
  fascia(p, .985, 1.581, 1.971)
  meter(p, -.16, 1.774, .049, .838)
  lampRow(p, .232, 1.842, .027)
  for (const s of sides) {
    const x = .233 + s * .075
    p.cyl(s < 0 ? red : graphite, x, 1.684, .046, .032, .041, 'z')
    p.cyl(ink, x, 1.684, .069, .015, .009, 'z')
    p.box(graphite, x, 1.622, .027, .038, .005, .007)
    if (s < 0) p.box(graphite, x, 1.622, .027, .005, .038, .007)
  }
  fascia(p, .985, .92, 1.577, graphite)
  for (let i = -2; i <= 2; i++) {
    const x = .17 * i
    p.box(alloy, x, 1.245, .051, .156, .543, .069, .006)
    p.box(graphite, x, 1.271, .088, .143, .446, .028)
    lamps(p, x - .034, 1.434, .106, 3, .034)
    louver(p, x, 1.326, .106, .103, .086, 4)
    intake(p, x, 1.173, .108, .062)
    p.box(white, x, 1.019, .098, .12, .023, .044)
  }
  for (const y of [.541, .789]) {
    fascia(p, .985, y - .123, y + .123)
    for (const s of sides) breakerRow(p, s * .2, y, .024, 6, .049, red)
  }
  fascia(p, .985, .13, .415, enamel)
  for (const s of sides) louver(p, s * .208, .272, .027, .311, .148, 6)
}

function battery(p: Parts) {
  shell(p, 1.102, .874, 'BAT', graphite, true)
  fascia(p, 1.102, 1.718, 1.971, enamel)
  warning(p, -.361, 1.841, .026, .765)
  breakerRow(p, -.144, 1.841, .036, 2, .053, red)
  louver(p, .212, 1.848, .024, .32, .106, 4)
  for (let j = 0; j < 4; j++) {
    const y = .16 + .391 * j
    shelf(p, 1.102, y, .752)
    for (let i = -1; i <= 1; i++) {
      const x = .329 * i
      p.box(0x24343f, x, y + .133, -.359, .309, .236, .521, .011)
      p.box(steel, x, y + .259, -.359, .313, .037, .531)
      badge(p, x, y + .148, -.092, .16, .113)
      for (const s of sides) {
        p.box(ink, x + s * .127, y + .134, -.092, .011, .207, .017)
        p.cyl(s < 0 ? red : graphite, x + s * .098, y + .301, -.14, .032, .047)
        p.cyl(alloy, x + s * .098, y + .329, -.14, .018, .014, 'y', 6)
      }
      if (i < 1) conductor(p, 0xe27633, [[x + .098, y + .324, -.14], [x + .124, y + .348, -.092],
        [x + .197, y + .348, -.092], [x + .231, y + .324, -.14]])
    }
    p.box(alloy, 0, y + .062, -.069, .998, .043, .014)
    for (const s of sides) {
      screw(p, s * .45, y + .062, -.058, .011)
      if (s === (j % 2 ? 1 : -1)) conductor(p, s < 0 ? red : graphite, [
        [s * .427, y + .326, -.14], [s * .47, y + .338, -.164], [s * .48, y + .332, -.393],
        [s * .482, y + .304, -.68],
      ], .014)
    }
  }
  for (const s of sides) p.box(steel, s * .474, .937, -.686, .053, 1.636, .078)
}

function rack(p: Parts, code: string, accent: number) {
  shell(p, .854, .761, code, accent)
  p.box(ink, 0, 1.048, -.177, .741, 1.846, .259)
  for (const s of sides) {
    p.box(steel, .344 * s, 1.05, -.024, .052, 1.834, .047)
    p.box(accent, .381 * s, 1.05, -.012, .018, 1.834, .061)
    for (let i = 0; i < 32; i++) p.box(ink, .344 * s, .172 + i * .056, .001, .018, .025, .009)
  }
}

function tray(p: Parts, y: number, height: number, paint: number) {
  p.box(paint, 0, y, -.015, .63, height - .008, .103, .005)
  for (const s of sides) {
    p.box(paint, .332 * s, y, .025, .044, height - .02, .026)
    screw(p, .343 * s, y, .041, .013)
  }
}

function relay(p: Parts) {
  rack(p, 'PR', blue)
  for (const y of [1.391, 1.785]) {
    tray(p, y, .38, enamel)
    meter(p, -.083, y, .061, .806)
    for (let j = -2; j <= 2; j++) {
      const v = y + j * .051
      p.box(white, .219, v, .046, .117, .036, .016)
      p.cyl(j ? sea : amber, .184, v, .064, .012, .022, 'z', 8)
      p.box(graphite, .234, v, .057, .046, .006, .008)
    }
  }
  tray(p, 1.047, .291, graphite)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * .117
    p.box(steel, x, 1.046, .052, .094, .216, .037)
    p.box(white, x, 1.071, .075, .071, .127, .014)
    p.box(i % 2 ? red : amber, x, 1.091, .085, .056, .058, .015)
    p.cyl(ink, x, .977, .078, .017, .021, 'z')
  }
  tray(p, .669, .459, enamel)
  for (const y of [.567, .777]) for (let i = -3; i <= 3; i++) {
    const x = i * .081
    for (const s of sides) p.cyl(graphite, x, y + s * .047, .053, .022, .034, 'z', 10)
    p.box(i % 3 ? amber : red, x, y, .082, .027, .121, .025, .007)
    p.box(white, x, y - .081, .049, .064, .02, .012)
  }
  tray(p, .281, .306, graphite)
  terminals(p, 0, .281, .048, 12, .046)
}

function comms(p: Parts) {
  rack(p, 'COM', sea)
  for (const y of [1.81, 1.394]) {
    tray(p, y, .297, y > 1.5 ? enamel : graphite)
    for (let i = 0; i < 8; i++) jack(p, (i - 3.5) * .071, y, .04, .201)
    for (const s of sides) lamps(p, .169 * s - .068, y + .091, .044, 5, .034)
  }
  tray(p, 1.605, .103, graphite)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * .071, dx = i < 4 ? -.039 : .039
    conductor(p, i < 4 ? aqua : amber, [[x, 1.8, .064], [x, 1.782, .126], [x + dx, 1.663, .143],
      [x + dx, 1.534, .107], [x, 1.426, .136], [x, 1.398, .065]], .009)
  }
  p.box(steel, 0, 1.605, .158, .615, .044, .025)
  for (const s of [-1, 0, 1]) p.box(steel, s * .299, 1.605, .092, .025, .041, .122)
  tray(p, 1.024, .405, enamel)
  for (let i = -1; i <= 1; i++) {
    const x = i * .184
    p.box(steel, x, 1.026, .077, .157, .314, .103, .008)
    p.box(ink, x, 1.031, .137, .132, .233, .023)
    lamps(p, x - .037, 1.094, .157, 3, .037)
    jack(p, x, .984, .154, .305)
  }
  tray(p, .677, .275, graphite)
  terminals(p, 0, .682, .043, 9, .057, blue)
  tray(p, .329, .404, enamel)
  breakerRow(p, -.08, .328, .037, 6, .054)
  louver(p, .181, .328, .054, .122, .194, 7)
}

function scada(p: Parts) {
  rack(p, 'SCADA', blue)
  tray(p, 1.891, .155, graphite)
  louver(p, 0, 1.892, .052, .523, .067, 3)
  tray(p, 1.507, .599, enamel)
  p.box(ink, 0, 1.531, .077, .686, .451, .103, .014)
  p.box(0x0b3546, 0, 1.542, .131, .618, .367, .008)
  // Fixed schematic icon, intentionally no numbers, device IDs or live bindings.
  p.box(aqua, 0, 1.6, .14, .47, .012, .005)
  for (let i = -1; i <= 1; i++) {
    const x = .194 * i
    p.box(white, x, 1.544, .14, .007, .189, .005)
    p.box(steel, x, 1.643, .142, .096, .047, .007)
    p.box(aqua, x, 1.482, .144, .039, .069, .008)
    p.box(mint, x, 1.405, .146, .116, .028, .009)
  }
  p.box(steel, 0, 1.112, .17, .642, .046, .391, .006)
  p.box(ink, 0, 1.149, .159, .535, .041, .161, .007)
  for (let row = 0; row < 4; row++) for (let j = 0; j < 13; j++)
    p.box(graphite, (j - 6) * .039, 1.176, .104 + row * .034, .034, .015, .028)
  p.box(alloy, 0, 1.14, .301, .153, .013, .084)
  for (const s of sides) {
    p.box(steel, s * .303, 1.063, .141, .031, .052, .369)
    p.box(graphite, s * .32, 1.061, .103, .016, .034, .258)
  }
  for (const y of [.651, .893]) {
    tray(p, y, .237, graphite)
    for (const i of [-2, -1, 0, 1]) {
      const x = i * .127
      p.box(ink, x, y, .059, .119, .169, .051)
      louver(p, x, y + .023, .087, .091, .072, 4)
      lamps(p, x - .022, y - .043, .091, 2, .033)
    }
    p.cyl(steel, .251, y, .056, .033, .024, 'z')
    p.cyl(blue, .251, y, .072, .021, .014, 'z')
  }
  tray(p, .329, .398, enamel)
  for (const s of sides) intake(p, s * .156, .328, .051, .116)
}

export const stationPanels: AssetDefinition[] = [
  { id: 'station-ac', name: '站用交流屏', category: '配电设备', build: acPanel, parts: {
    交流电压表: [-.25, 1.788, .096], 交流电流表: [.25, 1.788, .096], 进线选择开关: [.232, 1.378, .107],
    分路断路器: [-.182, .765, .094], 散热百叶: [.089, .245, .066],
  } },
  { id: 'station-dc', name: '直流屏', category: '配电设备', build: dcPanel, parts: {
    直流监控单元: [-.16, 1.774, .087], 测试端口: [.157, 1.685, .071], 高频充电模块: [-.171, 1.335, .13],
    整流散热风机: [.167, 1.171, .125], 馈线断路器: [.207, .541, .095],
  } },
  { id: 'station-battery', name: '蓄电池柜', category: '配电设备', build: battery, parts: {
    电池总开关: [-.144, 1.841, .105], 柜顶通风口: [.212, 1.848, .051], 蓄电池组: [0, 1.471, -.094],
    跨接线: [-.161, .895, -.092], 电池托架: [.335, .16, -.03],
  } },
  { id: 'relay-panel', name: '继电保护屏', category: '配电设备', build: relay, parts: {
    保护测控装置: [-.08, 1.784, .101], 信号指示灯: [.183, 1.393, .064], 中间继电器: [-.115, 1.088, .089],
    保护压板: [.157, .774, .092], 试验端子: [-.082, .285, .074],
  } },
  { id: 'comm-panel', name: '通信管理柜', category: '配电设备', build: comms, parts: {
    配线架: [-.24, 1.809, .069], 理线架: [.104, 1.604, .166], 工业交换机: [.241, 1.397, .077],
    通信管理机: [-.186, 1.027, .148], 串口端子排: [.074, .685, .075], 电源开关: [-.082, .33, .109],
  } },
  { id: 'scada-panel', name: '后台监控柜', category: '配电设备', build: scada, parts: {
    监控显示器: [-.095, 1.543, .142], 键盘托盘: [0, 1.141, .31], 监控主机: [-.12, .895, .114],
    硬盘托架: [.131, .649, .114], 机柜散热风机: [.155, .326, .076],
  } },
]
