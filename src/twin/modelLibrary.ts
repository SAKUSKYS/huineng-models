import { energyEquipment, equipment, zones, type Zone } from './catalog'
import { modelParts } from './modelParts'
import type { LibraryObject, RenderView } from './scene'
import { createAsset, createInstallation, devices } from './library/build'
import { installations } from './library/installations'
import { isDistributionProject, isSolarProject, isStorageProject } from '../projectProfile'

export interface LibraryModel {
  id: string
  name: string
  category: string
  kind: 'scene' | 'device'
  device?: string
  zone?: Zone
  parts: string[]
  create?: () => LibraryObject
}

// Scene locations identify visible assemblies. Device locations come from
// their own local coordinate systems, independently of telemetry availability.
const rooms = {
  campus: { 生产车间: [-5, 13.6, 2], 配电房: [30, 9.4, -18], 屋顶光伏: [-39, 15.4, -15], 储能区: [33, 5.26, 17] },
  factory: { 电机泵组: [-4.23, 1.38, 1.81], 照明控制柜: [-.96, 1.86, -1.78], 工业冷水机组: [4.33, 2.4, -.18] },
  power: { 高压柜列: [-3.36, 2.09, -.41], 干式变压器: [3.782, 1.95, -1.15], 低压柜列: [1.51, 2.04, 1.95] },
} satisfies Record<string, Record<string, [number, number, number]>>
export const partLocations = { ...modelParts, ...rooms } as Record<string, Record<string, [number, number, number]>>
if (isDistributionProject) {
  for (const id of ['out1', 'out2', 'out3']) partLocations[id] = modelParts.out4
  partLocations.power.低压柜列 = [2.212, 2.04, 2.29]
}

const standalone: Omit<LibraryModel, 'parts'>[] = [
  { id: 'transformer', kind: 'device', category: '配电设备', name: '油浸式变压器' },
  { id: 'charger', kind: 'device', category: '充换电设备', name: '直流充电桩' },
  { id: 'wind', kind: 'device', category: '风电设备', name: '风力发电机组' },
  { id: 'cooling-tower', kind: 'device', category: '厂务设备', name: '工业冷却塔' },
  { id: 'genset', kind: 'device', category: '配电设备', name: '柴油发电机组' },
]

// Keep geometry keys separate from gateway equipment IDs, especially for PV and storage.
// Standalone models have no station binding and therefore no live view.
const allModels: LibraryModel[] = [
  ...(Object.keys(rooms) as (keyof typeof rooms)[]).map((zone): LibraryModel => ({
    id: zone, zone, name: zones[zone], category: isDistributionProject ? '配电场景' : '园区与厂房', kind: 'scene', parts: Object.keys(rooms[zone]),
  })),
  ...installations.map((site): LibraryModel => ({
    id: site.id, name: site.name, kind: 'scene', category: '园区与厂房',
    parts: site.layout.map(unit => unit.name), create: () => createInstallation(site),
  })),
  ...equipment.map(({ id, model, zone, name }): LibraryModel => ({
    id, zone, device: id, kind: 'device', category: zone === 'power' ? '配电设备' : '生产设备',
    name: isDistributionProject ? name : id === 'hv-spare' ? '10 kV 备用出线柜' : id.startsWith('hv-') ? '10 kV ' + model : model,
    parts: Object.keys(partLocations[id]),
  })),
  ...energyEquipment.map(({ id, zone }): LibraryModel => ({
    id: zone, zone, device: id, kind: 'device', category: zone === 'solar' ? '光伏设备' : '储能设备',
    name: zone === 'solar' ? '屋顶光伏阵列' : '集装箱储能系统',
    parts: Object.keys(modelParts[zone]),
  })),
  ...standalone.map(item => ({ ...item, parts: Object.keys(modelParts[item.id]) })),
  ...devices.map((asset): LibraryModel => ({
    id: asset.id, name: asset.name, category: asset.category, kind: 'device',
    parts: Object.keys(asset.parts), create: () => createAsset(asset),
  })),
]

export const librarySections = {
  station: '本站实物', distribution: '配电房', solar: '光伏', storage: '储能', full: '完整目录',
}
export type LibrarySection = keyof typeof librarySections
export const siteSection = isSolarProject ? 'solar' : isStorageProject ? 'storage' : isDistributionProject ? 'distribution' : undefined

const roomGroups = {
  高压柜: ['hv-in','hv-pt','hv-t1','hv-spare','hv-metering','hv-isolation','hv-bus-tie','bus-riser','auxiliary-transformer','ring-main'],
  低压柜: ['in1','out1','out2','out3','out4','lv-bus-tie','ats-panel','mcc-panel'],
  无功与谐波: ['capacitor-panel','svg-panel','apf-panel','capacitor-bank'],
  变压器: ['transformer','dry-transformer'],
  站用电源: ['station-ac','station-dc','station-battery','ups'],
  继保与通信: ['relay-panel','comm-panel','scada-panel','protection-relay'],
  计量与监测: ['power-meter','thermal-camera','smoke-detector'],
  开关与母线: ['vacuum-breaker','mccb','contactor','busduct'],
}
const roomCategories = new Map(Object.entries(roomGroups).flatMap(([group, ids]) => ids.map(id => [id, group] as const)))
export function roomCategory(model: LibraryModel) {
  if (model.id === 'power') return '配电场景'
  // The same out1…out3 keys identify production machines in the enterprise profile.
  if (model.zone && model.zone !== 'power') return undefined
  return roomCategories.get(model.id)
}

// Shared instruments belong to more than one collection. Installation templates
// have no gateway binding, even when they contain a familiar piece of equipment.
export function inSection(model: LibraryModel, section: LibrarySection) {
  switch (section) {
    case 'station': return !!model.zone
    case 'distribution': return !!roomCategory(model)
    case 'solar': return model.category === '光伏设备' || ['pv-field', 'solar', 'power-meter', 'weather-station'].includes(model.id)
    case 'storage': return model.category === '储能设备' || ['battery-park', 'storage', 'power-meter', 'thermal-camera', 'smoke-detector'].includes(model.id)
    case 'full': return true
  }
}

// Specialist releases only ship the original station-specific subset of assets.
export const modelLibrary = siteSection
  ? allModels.filter(item => inSection(item, siteSection) || (isDistributionProject && item.category === '配电设备'))
  : allModels

export function modelView(model: LibraryModel): RenderView {
  if (model.zone === model.id) return { zone: model.zone }
  return model.zone ? { zone: model.zone, device: model.id } : { zone: 'standalone', device: model.id, create: model.create }
}
