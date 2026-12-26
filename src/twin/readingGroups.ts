import type { Point } from '../model'

const groups = [
  ['运行', 'p s temp'],
  ['电机', 'rpm torque vibration'],
  ['照明', 'lux dimming'],
  ['冷冻水', 'supply ret flow'],
  ['光伏组件', 'irr panel eff'],
  ['电池', 'soc soh vmin vmax tmin tmax insulation'],
  ['直流侧', 'udc idc pdc'],
  ['电流', 'i ia ib ic'],
  ['电压', 'u ua ub uc vab vbc vca uab ubc uca'],
  ['功率与频率', 'q kva pf f'],
  ['电能质量', 'thdu thdi unbu unbi'],
]
const names: Record<string, string> = {
  ia: 'A 相电流', ib: 'B 相电流', ic: 'C 相电流',
  uab: 'AB 线电压', ubc: 'BC 线电压', uca: 'CA 线电压',
}
export const pointName = (point: Point) => names[point.id.split('.')[1]] ?? point.name
const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase()

export function groupReadings(scope: Point[], single: boolean, filter: string) {
  const result = new Map<string, Point[]>()
  function add(title: string, point: Point) {
    const rows = result.get(title) ?? []
    rows.push(point)
    result.set(title, rows)
  }
  if (single) {
    const remaining = new Map(scope.map(point => [point.id.split('.')[1], point]))
    for (const [title, codes] of groups) {
      for (const code of codes.split(' ')) {
        const point = remaining.get(code)
        if (!point) continue
        add(title, point)
        remaining.delete(code)
      }
    }
    for (const point of remaining.values()) add('其他', point)
  } else {
    for (const point of scope) add(point.device, point)
  }
  const keys = filter.trim().split(/\s+/).map(normalize)
  return Array.from(result, ([title, rows]) => ({
    title,
    rows: !filter ? rows : rows.filter(row => {
      const text = normalize([title, row.device, row.name, pointName(row), row.id, row.unit].join(' '))
      return keys.every(key => text.includes(key))
    }),
  })).filter(group => group.rows.length)
}
