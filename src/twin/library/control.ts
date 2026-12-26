import {
  type Parts, pi, sides, ink, graphite, alloy, steel, enamel, white, blue, amber, aqua, red, ice,
  warning, lettering, nameplate, fan, louver,
} from '../geometryParts'
import { badge, digits, gold, jack, lamps, lcd, mint, rail, screw, sideBadge, teal, terminals } from './controlParts'
import { monitorAssets } from './controlMeters'
import { distributionAssets } from './controlPower'
import type { AssetDefinition } from './types'

function plc(p: Parts) {
  rail(p, 3.97, .84, -.664)
  p.box(ink, 0, .84, -.4, 3.47, 1.35, .27, .035)
  // Cabinet supply, CPU and four narrow expansion slices share the backplane.
  let edge = -1.71
  for (const [i, code] of ['PS', 'CPU', 'DI', 'DO', 'AI', 'AO'].entries()) {
    const w = [.68, .98, .44, .44, .44, .44][i]
    p.at(edge + w / 2, .84, 0, [0, 0, 0], () => {
      p.box(graphite, 0, 0, .006, w - .016, 1.53, .73, .02)
      for (let j = 0; j < 7; j++) p.box(ink, 0, .765, -.302 + .086 * j, w * .79, .009, .053)
      p.box(steel, 0, .557, .394, w - .021, .395, .088, .013)
      p.box(teal, 0, .648, .44, w - .028, .144, .014)
      lettering(p, code, 0, .65, .45, .075, white)
      lamps(p, -w * .33, .468, .441, 4, w * .22)
      if (i === 0) {
        louver(p, 0, -.016, .376, .503, .58, 10)
        terminals(p, 0, -.582, .393, 4, .143)
        warning(p, 0, -.096, .434, .83)
      } else if (i === 1) {
        p.box(ink, 0, .063, .403, .88, .478, .097, .022)
        p.box(lcd, -.133, .063, .456, .492, .32, .014)
        for (let j = 0; j < 4; j++) p.box(j ? aqua : ice, -.214 + .023 * j, .156 - j * .065, .468, .226 + j * .046, .024, .009)
        for (const s of sides) p.cyl(s > 0 ? aqua : alloy, .28, .063 + s * .091, .469, .063, .042, 'z')
        for (const s of sides) jack(p, s * .214, -.484, .378, 1.18, s === -1 ? mint : undefined)
      } else {
        p.box(i > 3 ? alloy : enamel, 0, -.192, .395, w - .048, 1.039, .103, .023)
        p.box(white, .049, -.178, .451, .192, .845, .014)
        for (let j = 0; j < 8; j++) {
          const y = .185 - j * .104
          p.box((j + i) % 3 ? mint : graphite, -.104, y, .452, .057, .044, .019)
          p.box(steel, .052, y - .045, .461, .182, .008, .006)
        }
        p.box(i > 3 ? amber : blue, 0, -.677, .451, .338, .059, .018)
      }
    })
    edge += w
  }
  sideBadge(p, 1.702, .861, -.009, .431, .664)
}

function hmi(p: Parts) {
  p.box(steel, 0, 1.23, -.29, 2.96, 1.9, .5, .083)
  p.box(ink, 0, 1.23, -.018, 3.735, 2.43, .158, .092)
  p.box(graphite, 0, 1.23, .04, 3.695, 2.385, .155, .074)
  p.box(ink, 0, 1.306, .114, 3.331, 1.942, .071, .042)
  p.box(lcd, 0, 1.306, .151, 3.153, 1.793, .019)
  p.box(blue, 0, 2.074, .164, 3.147, .247, .014)
  lettering(p, 'LINE-01', -1.105, 2.067, .177, .084, white)
  lamps(p, 1.075, 2.08, .175, 4, .108)
  for (let j = 0; j < 3; j++) {
    const x = -.97 + j * .985, color = [aqua, mint, amber][j]
    p.box(ink, x, 1.45, .168, .913, .835, .014)
    p.rim(graphite, x, 1.45, .183, .325, .032, 'z')
    for (let i = 0; i < 19 - j * 4; i++) p.at(x, 1.45, .19, [0, 0, 2.29 - .195 * i], () =>
      p.box(color, 0, .321, 0, .053, .068, .021))
    digits(p, ['75', '62', '44'][j], x, 1.45, .186, .232)
    p.box(color, x, .56, .17, .895, .074, .014)
  }
  for (let j = 0; j < 32; j++) {
    const h = .16 + .073 * Math.sin(j * .61) + .057 * Math.cos(j * 1.35)
    p.box(j < 20 ? aqua : mint, (j - 15.5) * .089, .663 + h / 2, .173, .066, h, .01)
  }
  lettering(p, 'HMI', -1.453, .22, .121, .094, enamel)
  for (let j = 0; j < 7; j++) p.box(j === 6 ? aqua : steel, -.908 + j * .392, .215, .125, .281, .128, .039, .017)
  for (const s of sides) for (const t of sides) {
    screw(p, 1.732 * s, 1.23 + t * 1.063, .118, .041)
    p.box(alloy, s * 1.541, 1.23 + t * .618, -.26, .185, .184, .119)
    p.cyl(steel, s * 1.581, 1.23 + t * .618, -.293, .043, .416, 'z')
  }
  p.at(0, 0, -.536, [0, pi, 0], () => {
    louver(p, 0, 1.821, 0, 2.671, .389, 6)
    badge(p, -.791, 1.173, .011, .867, .514)
    terminals(p, -.936, .563, .014, 3, .185)
    for (const s of sides) jack(p, .578 + s * .301, .687, .018, 1.51)
  })
}

function heatSink(p: Parts, w: number, h: number, d: number, count: number) {
  p.box(steel, 0, h / 2, -d, w, h, .068)
  for (let i = 0; i < count; i++) p.box(alloy, (i / (count - 1) - .5) * (w - .067), h / 2, -d - .198, .046, h * .947, .361)
  for (const s of sides) for (const t of sides) {
    p.box(steel, s * w * .41, h / 2 + t * h * .461, -d - .397, .231, .321, .063, .02)
    p.cyl(ink, s * w * .41, h / 2 + t * (h * .461 + .077), -d - .363, .051, .015, 'z')
  }
}

function vfd(p: Parts) {
  heatSink(p, 1.747, 2.94, .444, 14)
  p.box(graphite, 0, 1.47, .051, 1.849, 2.956, .966, .063)
  for (const s of sides) {
    p.at(s * .919, 1.474, .036, [0, s * pi / 2, 0], () => {
      for (const t of sides) louver(p, 0, t * .973, 0, .751, .698, 9)
      badge(p, 0, .076, .009, .596, .734)
    })
    fan(p, s * .446, 2.948, .021, .379)
  }
  p.box(enamel, 0, 1.927, .581, 1.811, 2.011, .287, .068)
  p.box(blue, 0, 2.747, .722, 1.723, .154, .025)
  lettering(p, 'VFD', -.566, 2.746, .737, .094, white)
  p.box(ink, 0, 1.992, .744, 1.278, 1.123, .164, .056)
  p.box(0x351d20, 0, 2.302, .827, 1.057, .296, .016)
  digits(p, '5000', 0, 2.304, .844, .213, 0xff6042)
  p.cyl(0xff6042, .009, 2.211, .844, .015, .01, 'z')
  for (let j = 0; j < 6; j++) p.box(j < 4 ? steel : j === 4 ? mint : red, -.407 + (j % 2) * .256, 2.002 - .189 * Math.floor(j / 2), .845, .218, .141, .069, .02)
  p.cyl(steel, .283, 1.822, .866, .222, .092, 'z', 28)
  p.cyl(graphite, .283, 1.822, .951, .178, .127, 'z', 28)
  p.box(white, .283, 1.93, 1.018, .027, .119, .012)
  warning(p, -.499, 1.187, .729, 1.464)
  badge(p, .263, 1.193, .727, .751, .296)
  p.box(steel, 0, .687, .59, 1.755, .38, .199, .031)
  terminals(p, 0, .685, .69, 12, .119)
  terminals(p, 0, .239, .546, 7, .223, graphite)
  for (let j = -3; j <= 3; j++) {
    const x = j * .223
    p.cyl(j === 0 ? mint : j < 0 ? red : blue, x, .134, .731, .072, .146, 'z')
    p.hose(ink, .054, [x, .134, .784], [x, .099, .907], [x, -.082, .918], [x * .822, -.434, .816])
  }
}

function gateway(p: Parts) {
  rail(p, 2.498, .91, -.537)
  p.box(blue, 0, .912, .06, 2.011, 1.826, .876, .05)
  for (const s of sides) {
    p.box(graphite, 0, .913 + s * .86, .069, 2.034, .115, .918, .032)
    for (let j = 0; j < 6; j++) p.box(steel, s * 1.021, .92, -.291 + .133 * j, .064, 1.601, .061)
    p.cyl(gold, s * .724, 1.928, .068, .114, .213, 'y', 6)
    p.cyl(ink, s * .724, 2.079, .068, .133, .196)
    p.cyl(graphite, s * .724, 2.196, .068, .104, .21, 'z')
    p.at(s * .724, 2.196, .068, [0, 0, -s * .213], () => {
      p.cyl(ink, 0, .382, 0, .092, .726)
      p.cyl(graphite, 0, 1.074, 0, .064, .761)
      p.cyl(aqua, 0, 1.381, 0, .069, .053)
    })
    for (const t of sides) screw(p, s * .896, .913 + t * .741, .504, .038)
  }
  p.box(ink, 0, .941, .516, 1.674, 1.42, .073, .044)
  lettering(p, 'IOT-4G', -.339, 1.482, .558, .108, white)
  for (let i = 0; i < 4; i++) p.box(mint, .416 + i * .081, 1.424 + i * .022, .558, .053, .052 + i * .046, .015)
  lamps(p, -.662, 1.215, .561, 7, .15)
  p.box(alloy, -.34, .961, .569, .711, .124, .046)
  p.box(ink, -.34, .963, .597, .598, .054, .009)
  lettering(p, 'SIM', .294, .954, .56, .086, enamel)
  p.cyl(red, .634, .96, .572, .059, .034, 'z')
  jack(p, -.506, .575, .557, 1.35, blue)
  jack(p, .02, .575, .557, 1.35)
  terminals(p, .55, .579, .567, 3, .157)
  terminals(p, 0, 1.847, .069, 5, .179)
}

function networkSwitch(p: Parts) {
  rail(p, 1.957, 1.354, -.834)
  p.box(blue, 0, 1.351, -.034, 1.489, 2.701, 1.289, .045)
  for (const s of sides) {
    for (let j = 0; j < 10; j++) p.box(steel, s * .777, 1.352, -.598 + j * .112, .084, 2.667, .047)
    for (const t of sides) screw(p, s * .635, 1.35 + t * 1.231, .614, .036)
  }
  p.box(graphite, 0, 1.349, .62, 1.16, 2.671, .073, .026)
  lettering(p, 'SW-10', 0, 2.534, .663, .113, white)
  lamps(p, -.375, 2.307, .67, 6, .15)
  for (const s of sides) {
    p.box(alloy, s * .255, 2.01, .748, .422, .252, .25)
    p.box(ink, s * .255, 2.01, .874, .383, .219, .013)
    for (const t of sides) p.box(blue, s * .255 + t * .091, 2.01, .906, .149, .182, .067)
    for (let i = 0; i < 4; i++) jack(p, s * .261, 1.606 - i * .435, .662, 1.409, i === 3 ? s === 1 ? amber : aqua : undefined)
  }
  terminals(p, 0, 2.769, -.257, 6, .192)
  for (let j = 0; j < 8; j++) p.box(ink, -.538 + .154 * j, 2.702, .249, .085, .01, .463)
}

function remoteIO(p: Parts) {
  // IP-rated field block with two columns of M12 sockets, keyed inserts and cable glands.
  p.box(graphite, 0, 1.956, -.084, 1.647, 3.911, .372, .071)
  p.box(amber, 0, 1.956, .142, 1.691, 3.331, .38, .083)
  for (const s of sides) {
    p.box(ink, 0, 1.956 + s * 1.79, .102, .372, .187, .023, .01)
    p.rim(alloy, 0, 1.956 + s * 1.79, .118, .09, .018, 'z', 14)
    for (const t of sides) screw(p, s * .717, 1.956 + t * 1.519, .328, .043)
    for (let j = 0; j < 5; j++) p.at(s * .444, 3.141 - .579 * j, .328, [0, 0, 0], () => {
      p.cyl(graphite, 0, 0, .034, .256, .081, 'z', 6)
      p.cyl(alloy, 0, 0, .134, .212, .158, 'z', 24)
      p.rim(steel, 0, 0, .206, .187, .023, 'z', 24)
      p.cyl(j ? ink : teal, 0, 0, .213, .164, .015, 'z')
      if (j === 4 && s === -1) {
        p.cyl(graphite, 0, 0, .349, .216, .257, 'z', 12)
        for (let i = 0; i < 4; i++) p.cyl(ink, 0, 0, .484 + i * .056, .164 - i * .011, .041, 'z')
        p.hose(teal, .094, [0, 0, .427], [0, 0, .767], [0, -.136, .918], [.107, -.853, .959])
      } else {
        for (const a of sides) for (const b of sides) p.cyl(gold, a * .067, b * .067, .252, .024, .083, 'z', 8)
        p.box(alloy, 0, .144, .232, .044, .051, .032)
      }
    })
  }
  p.box(ink, 0, 1.95, .339, .278, 2.923, .034)
  for (let j = 0; j < 5; j++) {
    lamps(p, -.056, 3.141 - .579 * j, .358, 2, .114)
    p.box(white, 0, 2.982 - .579 * j, .36, .199, .13, .012)
  }
}

function servo(p: Parts) {
  heatSink(p, 1.141, 3.199, .883, 9)
  p.box(enamel, 0, 1.602, -.108, 1.206, 3.189, 1.522, .061)
  sideBadge(p, .607, 1.777, -.12, .953, .992)
  for (const y of [.419, 2.77]) p.at(.601, y, -.121, [0, pi / 2, 0], () => louver(p, 0, 0, 0, 1.216, .493, 8))
  for (const s of sides) fan(p, 0, 3.186, -.122 + s * .369, .33)
  p.box(ink, 0, 2.684, .661, 1.155, .88, .17, .038)
  digits(p, '01240', 0, 2.908, .751, .219, mint)
  for (let j = 0; j < 4; j++) p.box(j === 3 ? aqua : steel, -.367 + j * .246, 2.509, .766, .191, .156, .069, .022)
  p.box(graphite, -.276, 1.131, .696, .533, 2.068, .157, .021)
  for (let j = 0; j < 7; j++) {
    const y = 1.963 - .277 * j
    p.box(j < 3 ? teal : steel, -.276, y, .836, .457, .259, .172)
    screw(p, -.366, y, .922, .071)
    p.box(ink, -.154, y, .922, .117, .143, .016)
  }
  for (const y of [1.983, 1.577]) jack(p, .289, y, .649, 1.282)
  for (const y of [1.058, .416]) {
    p.box(alloy, .287, y, .697, .367, .557, .108)
    p.box(ink, .287, y, .762, .254, .433, .044, .019)
    for (let j = 0; j < 6; j++) for (const s of sides) p.cyl(gold, .287 + s * .054, y + (j - 2.5) * .063, .807, .018, .064, 'z', 8)
    for (const s of sides) screw(p, .287, y + s * .243, .756, .027)
  }
}

function rack(p: Parts) {
  p.box(ink, 0, 2.13, -.076, 1.813, 3.963, 1.903, .036)
  for (const s of sides) {
    p.box(graphite, 0, 2.128 + s * 1.987, 0, 1.994, .136, 2.099, .024)
    p.box(steel, s * .932, 2.123, -.031, .054, 3.888, 1.959)
    for (const t of sides) {
      p.cyl(ink, s * .807, .074, t * .81, .114, .134)
      p.box(graphite, s * .952, 2.123, t * .999, .096, 3.938, .107)
      fan(p, s * .456, 4.181, t * .448, .333)
      p.at(.962, t * 1.465 + 2.122, s * .431, [0, pi / 2, 0], () => louver(p, 0, 0, 0, .755, .608, 11))
    }
    p.box(steel, s * .847, 2.121, .971, .082, 3.809, .098)
    for (let j = 0; j < 39; j++) p.box(ink, s * .847, .294 + .096 * j, 1.021, .042, .052, .009)
  }
  for (let j = 0; j < 7; j++) {
    const y = .417 + j * .388
    p.box(j % 2 ? graphite : steel, 0, y, .932, 1.59, .36, .146, .022)
    for (let i = 0; i < 6; i++) {
      const x = -.653 + i * .203
      p.box(ink, x, y, 1.022, .185, .274, .058)
      p.box(alloy, x, y - .075, 1.061, .151, .041, .027)
      for (let k = 0; k < 3; k++) p.box(steel, x, y + k * .037, 1.055, .12, .016, .009)
    }
    lamps(p, .549, y + .064, 1.016, 3, .071)
    p.cyl(j % 3 ? aqua : mint, .631, y - .063, 1.026, .042, .05, 'z')
  }
  for (const y of [3.128, 3.681]) {
    p.box(steel, 0, y, .931, 1.59, .379, .147, .015)
    for (let i = 0; i < 10; i++) jack(p, -.657 + .146 * i, y, 1.006, .416)
  }
  for (let j = 0; j < 7; j++) {
    const x = -.657 + .146 * j
    p.hose([aqua, amber, blue, mint][j % 4], .026, [x, 3.128, 1.034], [x, 3.145, 1.246], [x + .143, 3.386, 1.359], [x + .292, 3.652, 1.246], [x + .292, 3.681, 1.034])
  }
  nameplate(p, 'SRV-01', 0, 4.112, 1.056, .069)
}

export const controlAssets: AssetDefinition[] = [
  { id: 'plc', name: '模块式PLC', category: '工业控制', build: plc, parts: {
    电源模块: [-1.371, 1.486, .451], 处理器: [-.538, .886, .469], 通信接口: [-.329, .356, .481],
    数字量输入模块: [.17, .64, .462], 模拟量输出模块: [1.49, .64, .462],
  } },
  { id: 'hmi', name: '工业触摸屏', category: '工业控制', build: hmi, parts: {
    触控显示区: [0, 1.45, .19], 功能键: [.66, .214, .144], 状态指示灯: [1.182, 2.079, .192],
    面框紧固螺钉: [-1.732, 2.293, .138],
  } },
  { id: 'vfd', name: '变频器', category: '工业控制', build: vfd, parts: {
    散热风扇: [.446, 3.021, .021], 频率显示窗: [.091, 2.304, .843], 调速旋钮: [.283, 1.822, 1.014],
    控制端子: [-.42, .686, .776], 主回路电缆: [.421, -.087, .961],
  } },
  { id: 'iot-gateway', name: '工业物联网网关', category: '工业控制', build: gateway, parts: {
    蜂窝天线: [-.973, 3.36, .114], 信号指示灯: [.658, 1.503, .568], 卡槽: [-.337, .961, .599],
    以太网口: [.02, .575, .669], 供电端子: [.551, .583, .681],
  } },
  { id: 'ethernet-switch', name: '导轨式工业交换机', category: '工业控制', build: networkSwitch, parts: {
    供电端子: [.101, 2.809, -.126], 光纤上联口: [-.256, 2.008, .941], 以太网口: [.265, 1.17, .773],
    网线接头: [-.179, .35, 1.157], 散热肋: [.818, 1.363, -.037],
  } },
  { id: 'remote-io', name: '远程IO模块', category: '工业控制', build: remoteIO, parts: {
    安装孔: [.084, 3.746, .127], 总线接口: [.444, 3.141, .552], 通道指示灯: [.058, 1.983, .377],
    传感器插座: [.444, 1.404, .556], 防水接头: [-.251, .826, .64],
  } },
  { id: 'servo-drive', name: '伺服驱动器', category: '工业控制', build: servo, parts: {
    数码显示窗: [.096, 2.91, .751], 动力端子: [-.361, 1.132, .959], 总线接口: [.289, 1.983, .758],
    编码器插座: [.286, .416, .793], 散热片: [.536, 2.036, -1.081],
  } },
  { id: 'server-rack', name: '服务器机柜', category: '工业控制', build: rack, parts: {
    顶部风扇: [.456, 4.252, .448], 配线跳线: [-.221, 3.386, 1.378], 交换机: [.646, 3.68, 1.033],
    硬盘托架: [-.247, 1.577, 1.056], 立柱: [.953, 2.312, 1.043], 侧板: [.959, 1.662, .119],
  } },
  ...monitorAssets,
  ...distributionAssets,
]
