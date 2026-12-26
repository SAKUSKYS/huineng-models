import type { Point } from '../model'
import { pinReading, type Pin } from './catalog'
import { isDistributionProject } from '../projectProfile'

// Each probe has a fixed position in the local model and a fixed set of
// registered measurements. The first code is its original anchor and primary.
type Probe = { at: [number, number, number]; group: string; codes: string[] }
function probe(at: Probe['at'], group: string, codes: string): Probe {
  return { at, group, codes: codes.split(' ') }
}
const sensors: Record<string, Probe[]> = {
  out1: [
    probe([-1.06, 1.7, .81], '电机供电', 'p pf q kva s f'),
    probe([.32, 1.26, .81], '电机负载', 'rpm torque ia ib ic i'),
    probe([1.17, 1.52, -.81], '振动与相电压', 'vibration ua ub uc thdi unbi'),
    probe([-1.4, 1.42, -.81], '温度与线电压', 'temp vab vbc vca thdu unbu'),
  ],
  out2: [
    probe([-.2, 1.8, .57], '照明配电', 'p pf q kva s f'),
    probe([-1.36, 2.76, -.55], '调光负载', 'dimming i ia ib ic thdi'),
    probe([1.32, 3.58, .45], '灯具供电', 'lux ua ub uc unbu'),
    probe([.54, .9, .1], '控制柜', 'temp vab vbc vca thdu unbi'),
  ],
  out3: [
    probe([1.95, 1.71, 1.27], '机组供电', 'p pf q kva s f'),
    probe([-2.27, .78, 1.23], '供水与相电压', 'supply temp ua ub uc unbu'),
    probe([-1.8, 2.39, 0], '回水与线电压', 'ret vab vbc vca thdu unbi'),
    probe([.06, 1.31, 1.24], '流量与电流', 'flow i ia ib ic thdi'),
  ],
  'hv-pt': [
    probe([-.39, 2.13, .88], '电压表 Ⅰ', 'uab f'),
    probe([-.06, 2.13, .88], '电压表 Ⅱ', 'ubc thdu'),
    probe([.26, 2.13, .88], '电压表 Ⅲ', 'uca'),
    probe([.66, .78, -.24], '互感器', 'temp'),
  ],
  pv1: [
    probe([2.86, 1.55, .48], '交流输出', 'p i ia ib ic'),
    probe([-2.88, 1.61, -.85], '光电转换', 'irr eff pf q kva'),
    probe([-1.9, .94, .86], '组件与逆变器', 'panel temp s f'),
    probe([1.45, .38, .28], '交直流电参', 'udc idc pdc u'),
  ],
  ess1: [
    probe([2.57, 1.92, 1.2], '交流侧', 'p u ia ib ic i'),
    probe([-2.58, 1.58, 1.28], '电池组', 'soc soh vmin vmax insulation'),
    probe([-.52, 1.15, 1.28], '温度与状态', 'tmax tmin temp s f'),
    probe([1.54, 1.95, 1.28], '储能变流器', 'udc idc pdc q kva pf'),
  ],
}
const hv = [
  probe([-.23, 2.1, .88], '三相电流', 'ia ib ic i'),
  probe([.32, 1.83, .85], '功率', 'p q kva pf'),
  probe([.66, .78, -.24], '柜内状态', 'temp s'),
  probe([-.32, 1.29, .87], '电能质量', 'f thdi'),
]
const lv = [
  probe([-.24, 2.09, .69], '功率与开关', 'p q kva pf s f'),
  probe([.34, 1.96, .66], '线电压', 'u vab vbc vca thdu unbu'),
  probe([-.22, 1.42, .64], '三相电流', 'i ia ib ic thdi unbi'),
  probe([.65, .78, -.1], '柜温与相电压', 'temp ua ub uc'),
]
function instrument(device: string) {
  if (/^pv\d+$/.test(device)) return sensors.pv1
  if (isDistributionProject && device.startsWith('out')) return lv
  return Object.hasOwn(sensors, device) ? sensors[device] : device.startsWith('hv-') ? hv : lv
}

export function instrumentAnchors(device?: string) {
  if (!device) return {}
  return Object.fromEntries(instrument(device).map(({ codes, at }) => [device + '.' + codes[0], at]))
}

export function instrumentPins(device: string, points: Point[], current: Map<string, Point>, selected?: string): Pin[] {
  const registry = new Map(points.filter(p => p.id.startsWith(device + '.')).map(p => [p.id, p]))
  const probes = instrument(device)
  const cards = probes.map(({ codes, group }) => ({
    id: device + '.' + codes[0], group,
    ids: codes.map(code => device + '.' + code).filter(id => registry.has(id)),
  }))
  // A sparse legacy register may have too few readings for grouped labels.
  // Keep its selected auxiliary value on the panel and retain the displaced
  // reading below it. Fully populated cards never move when a row is selected.
  if (selected && registry.has(selected)) {
    const owner = cards.find(card => card.ids.includes(selected))
    const auxiliaryCount = registry.size - cards.filter(card => registry.has(card.id)).length
    if (!owner || (auxiliaryCount === 1 && owner.ids[0] !== selected)) {
      if (owner) owner.ids.splice(owner.ids.indexOf(selected), 1)
      const target = owner ?? cards.find(card => card.ids.length < 6) ?? cards[0]
      target.ids.unshift(selected)
    }
  }
  return cards.flatMap(({ id, group, ids }) => {
    if (!ids.length) return []
    const [main, ...rows] = ids.slice(0, 6).map(key => pinReading(registry.get(key)!, current.get(key)))
    return [{ id, group, ...main, rows }]
  })
}
