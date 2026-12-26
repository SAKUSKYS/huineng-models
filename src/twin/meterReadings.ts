import type { Point } from '../model'
import { energyEquipment, findDevice, pinReading } from './catalog'
import { pointName } from './readingGroups'

export function meterName(id: string) {
  if (/^pv\d+$/.test(id)) return '光伏逆变器'
  return findDevice(id)?.name ?? energyEquipment.find(item => item.id === id)?.name
}

const groups = [
  ['运行', 'p i u'], ['三相电流', 'ia ib ic'], ['线电压', 'vab vbc vca uab ubc uca'],
  ['相电压', 'ua ub uc'], ['功率', 'q kva pf'], ['品质', 'f thdu thdi'], ['不平衡', 'unbu unbi'],
  ['设备', 'temp rpm torque vibration dimming lux'], ['冷冻水', 'supply ret flow'],
  ['光伏', 'irr panel eff'], ['电池', 'soc soh tmax tmin vmin vmax insulation'], ['直流', 'udc idc pdc'],
]
const codes: Record<string, string> = {
  p:'P', i:'I', u:'U', ia:'Ia', ib:'Ib', ic:'Ic', uab:'Uab', ubc:'Ubc', uca:'Uca', vab:'Uab',
  vbc:'Ubc', vca:'Uca', ua:'Ua', ub:'Ub', uc:'Uc', thdu:'THDu', thdi:'THDi', kva:'S', q:'Q', f:'Hz',
  temp:'T', unbu:'U%', unbi:'I%', vibration:'VIB', insulation:'Riso', supply:'Ts', ret:'Tr', dimming:'DIM',
}

export function meterPages(id: string, points: Point[], live: Map<string, Point>) {
  const entries = new Map(points.filter(p => p.id.startsWith(id + '.') && p.id !== id + '.s')
    .map(p => [p.id.split('.')[1], p]))
  function rows(keys: string[]) {
    return keys.flatMap(code => {
      const entry = entries.get(code)
      if (!entry) return []
      entries.delete(code)
      const reading = live.get(entry.id)
      return [{ ...pinReading(entry, reading, pointName(entry)), symbol: codes[code] ?? code.toUpperCase(),
        time: reading?.time }]
    })
  }
  const pages = [] as { title: string; rows: ReturnType<typeof rows> }[]
  function add(title: string, keys: string[]) {
    const list = rows(keys)
    for (let i = 0; i < list.length; i += 3) pages.push({
      title: title + (list.length > 3 ? ' ' + (1 + i / 3) : ''), rows: list.slice(i, i + 3),
    })
  }
  for (const [title, keys] of groups) add(title, keys.split(' '))
  add('其他', [...entries.keys()])
  return pages
}

export type MeterPage = ReturnType<typeof meterPages>[number]
