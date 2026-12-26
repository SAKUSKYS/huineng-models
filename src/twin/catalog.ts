import type { Point, Telemetry } from '../model'
import { pointPrecision } from '../pointDisplay'
import { deviceHealth, isLivePoint, lastReading, readingReason, reasonLabel, sourceLabel, type DeviceHealth } from '../readingEvidence'
import { siteDateTime } from '../energyCalendar'
import { pointName } from './readingGroups'
import { isDistributionProject, isSolarProject, isStorageProject, isEnergyProject } from '../projectProfile'
import { cabinets } from '../distributionRoom'

export const zones = {
  campus: '厂区全景', factory: '生产车间', power: '配电房', solar: '屋顶光伏', storage: '储能区',
} as const

export type Zone = keyof typeof zones
export type Room = 'factory' | 'power'
export type Selection = { zone: Zone; device?: string; instance?: string }
export type SwitchStates = Record<string, 0 | 1 | undefined>
export type PinReading = { point: string; name: string; value: string; state: 'good' | 'alarm' | 'empty' }
export type Pin = Omit<PinReading, 'point'> & { id: string; point?: string; rows?: PinReading[]; group?: string }
export const equipment = isDistributionProject ? cabinets.map(item => ({
  ...item, name: item.code + ' ' + item.model, zone: 'power' as const,
})) : [
  { id: 'in1', name: '1号进线', model: '低压进线柜', key: 'p', zone: 'power' },
  { id: 'out1', name: '动力回路', model: '电机泵组', key: 'p', zone: 'factory' },
  { id: 'out2', name: '照明回路', model: '照明控制柜', key: 'p', zone: 'factory' },
  { id: 'out3', name: '空调回路', model: '工业冷水机组', key: 'p', zone: 'factory' },
  { id: 'hv-in', name: '10 kV 进线柜', model: '高压进线柜', key: 'ia', zone: 'power' },
  { id: 'hv-pt', name: '10 kV PT 柜', model: '电压互感器柜', key: 'uab', zone: 'power' },
  { id: 'hv-t1', name: '1号主变馈线柜', model: '高压馈线柜', key: 'ia', zone: 'power' },
  { id: 'hv-spare', name: '10 kV 备用出线柜', model: '高压出线柜', key: 'ia', zone: 'power' },
  { id: 'out4', name: '低压备用出线', model: '低压出线柜', key: 'p', zone: 'power' },
] as const

// The inverter and battery each have a dedicated scene, while the nine
// distribution circuits also have clickable positions inside their rooms.
export const energyEquipment = [
  { id: 'pv1', name: '光伏逆变器', model: '屋顶光伏', key: 'p', zone: 'solar' },
  { id: 'ess1', name: '储能系统', model: '储能区', key: 'p', zone: 'storage' },
] as const
export function viewedDevice(view: Selection) {
  return view.instance ?? view.device ?? energyEquipment.find(item => item.zone === view.zone)?.id
}
export const findDevice = (id?: string | null) => equipment.find(item => item.id === id)
export function selection(zone?: string | null, device?: string | null): Selection {
  if (isSolarProject) return device && /^pv\d+$/.test(device) ? { zone: 'solar', instance: device } : { zone: 'solar' }
  if (isStorageProject) return { zone: 'storage' }
  const match = findDevice(device)
  if (isDistributionProject) return match ? { zone: 'power', device: match.id } : { zone: 'power' }
  const renewable = energyEquipment.find(item => item.id === device)
  if (renewable) return { zone: renewable.zone }
  if (match) return { zone: match.zone, device: match.id }
  return { zone: zone && Object.hasOwn(zones, zone) ? zone as Zone : 'campus' }
}

type State = Pin['state']
function quality(list: Point[]): State {
  if (list.some(p => p.quality === 'alarm')) return 'alarm'
  return list.some(p => p.quality === 'good') ? 'good' : 'empty'
}
function display(value: number | undefined, unit: string) {
  if (value == null || !Number.isFinite(value)) return '—'
  const digits = unit === 'A' || unit === 'kV' ? 2 : 1
  return value.toLocaleString('zh-CN', { useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: 3 })
    + (unit === '%' ? '' : ' ') + unit
}

const shortNames: Record<string, string> = {
  s: '开关', rpm: '电机转速', torque: '轴扭矩', vibration: '振动速度', temp: '设备温度', dimming: '调光比例', lux: '照度',
  supply: '供水温度', ret: '回水温度', flow: '冷冻水流量', thdu: '电压 THD', thdi: '电流 THD',
  unbu: '电压不平衡', unbi: '电流不平衡', irr: '辐照度', panel: '组件温度', eff: '逆变效率',
  soc: '荷电状态', soh: '健康度', tmax: '单体最高温', tmin: '单体最低温', vmin: '单体最低电压', vmax: '单体最高电压',
}
const formats = {
  2: new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2, useGrouping: false }),
  3: new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 3, useGrouping: false }),
}

export function pinReading(entry: Point, sample?: Point, label?: string): PinReading {
  const key = entry.id.split('.')[1]
  const name = label ?? shortNames[key] ?? pointName(entry) ?? key
  if (!sample || sample.id !== entry.id || sample.value == null || !isLivePoint(sample) || (key === 's' && sample.value !== 0 && sample.value !== 1)) {
    return { point: entry.id, name, value: '—', state: 'empty' }
  }
  const { value, unit } = sample
  const text = key === 's' ? (value === 1 ? '合闸' : '分闸')
    : formats[pointPrecision(entry.id)].format(value) + (!unit || unit === '%' ? '' : ' ') + unit
  return { point: entry.id, name, value: text, state: sample.quality === 'alarm' ? 'alarm' : 'good' }
}

// Keep frequently used operating quantities first. Later entries fill out
// detailed labels and offer alternatives for older point registers.
const roomMetrics: Record<string, string[]> = {
  in1: ['u', 'i', 'pf', 'f', 's', 'q', 'kva', 'temp', 'ia', 'ib', 'ic'],
  out1: ['rpm', 'i', 'vibration', 'temp', 'torque', 'pf', 'thdi', 's', 'ia', 'ib', 'ic'],
  out2: ['lux', 'dimming', 'i', 's', 'temp', 'pf', 'thdi', 'unbi', 'ia', 'ib', 'ic'],
  out3: ['supply', 'ret', 'flow', 'i', 'temp', 'pf', 'f', 's', 'ia', 'ib', 'ic'],
  'hv-in': ['p', 'ib', 'ic', 's', 'pf', 'q', 'f', 'temp'],
  'hv-pt': ['ubc', 'uca', 'f', 'thdu', 'temp'],
  'hv-t1': ['p', 'temp', 'pf', 's', 'thdi', 'ib', 'ic', 'kva'],
  'hv-spare': ['s', 'ib', 'ic', 'temp', 'p', 'q', 'f', 'thdi'],
  out4: ['s', 'i', 'temp', 'vab', 'vbc', 'vca', 'thdu', 'f', 'ia', 'ib', 'ic'],
}

export const sampleClock = (time: number) => time > 0 && time < 8e15 ? siteDateTime(time, true).slice(11) : '—'

// Registration and sample validity are separate. Stale points stay in the
// directory, but only a current, finite sample can drive a reading or lamp.
function frameReadings(points: Point[], telemetry: Telemetry | undefined, error: boolean) {
  const d = telemetry?.delivery
  const active = !!telemetry && !error && (!d || (d.connected && d.sentAt != null)) && telemetry.scenario !== 'offline'
  const source = sourceLabel(d, telemetry?.source)
  const values = new Map<string, Point>()
  const issues = new Map<string, string>()
  for (const point of points) {
    const reason = readingReason(point, d, error)
    const badSwitch = point.id.endsWith('.s') && point.value !== 0 && point.value !== 1
    if (active && !reason && !badSwitch && isLivePoint(point)) {
      values.set(point.id, point)
      continue
    }
    // In legacy frames the time of a missing sample can be the polling time.
    // Only the last confirmed observation may be labelled as last valid.
    const last = lastReading(point)
    const label = reasonLabel(reason ?? (!telemetry ? 'waiting' : telemetry.scenario === 'offline' ? 'deviceOffline' : 'unknown'))
    const known = last && last.time < 8e15 && (!point.id.endsWith('.s') || last.value === 0 || last.value === 1)
    issues.set(point.id, known ? label + ' · 最后有效 ' + siteDateTime(last.time, true).slice(5) : label)
  }
  function hint(id?: string) {
    if (!id) return ''
    const time = values.get(id)?.time
    const info = issues.get(id) ?? (time && time > 0 && time < 8e15 ? '采集于 ' + siteDateTime(time, true) : '')
    return [id, source, info].filter(Boolean).join(' · ')
  }
  function health(scope: Point[]): DeviceHealth {
    const status = deviceHealth(scope, d, error)
    if (status !== 'online' && status !== 'partial') return status
    if (!scope.some(p => values.has(p.id))) return 'unknown'
    return scope.every(p => values.has(p.id)) ? 'online' : 'partial'
  }
  return { values, active, source, issues, hint, health }
}
export type TwinFrame = ReturnType<typeof frameReadings>

export function livePins(points: Point[], telemetry: Telemetry | undefined, error: boolean) {
  const frame = frameReadings(points, telemetry, error)
  const { values, active } = frame
  const d = telemetry?.delivery
  const valid = [...values.values()]
  const switches: SwitchStates = {}
  const registry = new Set(points.map(p => p.id.split('.')[0]))
  const entries = new Map(points.map(p => [p.id, p]))
  function rows(ids: string[], labels: Record<string, string> = {}) {
    return ids.flatMap(id => {
      const entry = entries.get(id)
      return entry ? [pinReading(entry, values.get(id), labels[id])] : []
    }).slice(0, 8)
  }
  const renewable = isSolarProject
    ? [...registry].filter(id => /^pv\d+$/.test(id)).map(id => ({ ...energyEquipment[0], id,
      name: entries.get(id + '.p')?.device || energyEquipment[0].name }))
    : energyEquipment.filter(item => !isDistributionProject && registry.has(item.id))
  const devices = [...(isEnergyProject ? [] : equipment), ...renewable].map(item => {
    const statePoint = values.get(item.id + '.s')?.value
    if (statePoint === 0 || statePoint === 1) switches[item.id] = statePoint
    const id = item.id + '.' + item.key
    const main = values.get(id)
    const matching = points.filter(p => p.id.startsWith(item.id + '.'))
    const state = quality(matching.filter(p => values.has(p.id)))
    const measurement = main?.value == null ? '—' : display(main.value, main.unit)
    const metrics = isDistributionProject && item.id !== 'hv-pt'
      ? ['s', 'temp', ...(roomMetrics[item.id] ?? [])] : roomMetrics[item.id] ?? []
    return { ...item, value: measurement, state, health: frame.health(matching), caption: entries.get(id)?.name || '',
      point: entries.get(id)?.id, rows: rows([...new Set(metrics)].map(code => item.id + '.' + code)) }
  })
  if (isDistributionProject || isEnergyProject) return { devices, campus: [] as Pin[], switches, ...frame }
  const energy = active && d && telemetry.energy?.timestamp === d.sentAt ? telemetry.energy : null
  const circuits = ['out1.p', 'out2.p', 'out3.p'].map(id => values.get(id)?.value)
  const kw = circuits.every(v => v != null) ? circuits.reduce<number>((n,v) => n + (v ?? 0), 0) : undefined
  const areaState = (zone: Room) => quality(valid.filter(p => findDevice(p.id.split('.')[0])?.zone === zone))
  const pv = values.get('pv1.p')?.value ?? (registry.has('pv1') ? undefined : energy?.solarKw)
  const soc = values.get('ess1.soc')?.value ?? (registry.has('ess1') ? undefined : energy?.soc)
  const zoneState = (id: string, value?: number) => value == null ? 'empty'
    : devices.find(d => d.id === id)?.state ?? 'good'
  const campus: Pin[] = [
    // This total is calculated from three circuits, so it has no single point ID.
    { id: 'factory', name: zones.factory, state: areaState('factory'), value: display(kw, 'kW'),
      rows: rows(['out1.p', 'out2.p', 'out3.p', 'out1.rpm', 'out2.lux', 'out3.supply', 'out3.ret', 'out3.flow'], {
        'out1.p': '动力负荷', 'out2.p': '照明负荷', 'out3.p': '空调负荷', 'out2.lux': '工作面照度',
      }) },
    { id: 'power', name: zones.power, point: entries.get('in1.u')?.id,
      state: areaState('power'), value: display(values.get('in1.u')?.value ?? undefined, 'V'),
      rows: rows(['in1.p', 'in1.i', 'in1.pf', 'hv-pt.uab', 'in1.f', 'in1.thdu', 'hv-in.ia', 'hv-t1.temp'], {
        'in1.p': '进线功率', 'in1.i': '进线电流', 'hv-pt.uab': '高压AB电压', 'hv-in.ia': '高压A相电流', 'hv-t1.temp': '馈线柜温度',
      }) },
    { id: 'solar', name: zones.solar, point: entries.get('pv1.p')?.id, state: zoneState('pv1', pv), value: display(pv, 'kW'),
      rows: rows(['pv1.irr', 'pv1.panel', 'pv1.udc', 'pv1.eff', 'pv1.idc', 'pv1.pdc', 'pv1.i', 'pv1.temp'],
        { 'pv1.i': '交流电流', 'pv1.temp': '逆变器温度' }) },
    { id: 'storage', name: zones.storage, point: entries.get('ess1.soc')?.id,
      state: zoneState('ess1', soc), value: soc == null ? '—' : 'SOC ' + display(soc, '%'),
      rows: rows(['ess1.p', 'ess1.udc', 'ess1.tmax', 'ess1.soh', 'ess1.idc', 'ess1.vmin', 'ess1.vmax', 'ess1.insulation'],
        { 'ess1.p': '充放电功率' }) },
  ]
  return { devices, campus, switches, ...frame }
}
