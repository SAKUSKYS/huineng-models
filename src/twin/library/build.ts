import { Box3, Group, Raycaster, Vector3 } from 'three'
import { createEquipment } from '../equipment'
import { modelParts } from '../modelParts'
import { Parts, type Point } from '../geometryParts'
import type { LibraryObject } from '../scene'
import { greenAssets } from './green'
import { gridAssets } from './grid'
import { highVoltage } from './switchboardHigh'
import { lowVoltage } from './switchboardLow'
import { stationPanels } from './switchboardStation'
import { plantAssets } from './plant'
import { controlAssets } from './control'
import { utilitiesAssets } from './utilities'
import { processAssets } from './process'
import type { AssetDefinition } from './types'

export const devices = [
  ...gridAssets, ...highVoltage, ...lowVoltage, ...stationPanels,
  ...greenAssets, ...plantAssets, ...controlAssets, ...utilitiesAssets, ...processAssets,
]
const definitions = new Map(devices.map(item => [item.id, item]))

function buildDevice(definition: AssetDefinition) {
  const p = new Parts()
  definition.build(p)
  const subject = p.finish()
  subject.name = subject.userData.twinId = definition.id
  const bounds = new Box3().setFromObject(subject)
  const shift = bounds.getCenter(new Vector3()).negate()
  shift.y = -bounds.min.y
  for (const child of subject.children) child.position.add(shift)
  subject.updateMatrixWorld(true)
  return { subject, shift, bounds: bounds.translate(shift) }
}

export function createAsset(definition: AssetDefinition): LibraryObject {
  const { subject, shift, bounds } = buildDevice(definition)
  const direction: Point = [.58, .35, 1]
  const eye = new Vector3(...direction).normalize()
  const depth = bounds.getSize(new Vector3()).length() * 2
  const ray = new Raycaster()
  const anchors: Record<string, Point> = {}
  // Project each authored feature onto the visible face from the initial
  // orthographic camera. Keep that surface point fixed as the user orbits.
  for (const [name, raw] of Object.entries(definition.parts)) {
    const pin = new Vector3(...raw).add(shift)
    ray.set(pin.clone().addScaledVector(eye, depth), eye.clone().negate())
    const hit = ray.intersectObject(subject, true)[0]
    anchors[name] = bounds.clampPoint(hit?.point ?? pin, pin).toArray()
  }
  return { subject, anchors, direction }
}

export interface Placement {
  id: string
  name: string
  x: number
  z: number
  width?: number
  height?: number
  depth?: number
  /** Fractions of the centered, unrotated local bounding box; Y starts at the base. */
  target?: Point
  yaw?: number
  focus?: string
  y?: number
}

export interface Installation {
  id: string
  name: string
  layout: Placement[]
  build: (p: Parts) => void
  direction?: Point
}

// Every machine is an independently pickable assembly. Only fixed site
// fixtures (slabs, fencing, pipe racks, etc.) are baked into the background.
export function createInstallation(definition: Installation): LibraryObject {
  // createEquipment also handles the station's generic cabinet types. Reject
  // mistyped references before allocating geometry instead of showing a cabinet.
  for (const { id } of definition.layout) {
    if (!definitions.has(id) && !Object.prototype.hasOwnProperty.call(modelParts, id)) {
      throw new Error(`组合场景 ${definition.id} 引用了未登记的设备 ${id}`)
    }
  }
  const p = new Parts()
  definition.build(p)
  const subject = p.finish()
  subject.name = definition.id
  const anchors: Record<string, Point> = {}
  const direction: Point = definition.direction ?? [.44, .68, 1]
  const eye = new Vector3(...direction).normalize()
  const ray = new Raycaster()
  for (const { id, name, x, z, y = 0, width, height, depth, yaw = 0, focus, target: probe } of definition.layout) {
    const asset = definitions.get(id)
    const instance = asset ? buildDevice(asset) : undefined
    const machine = instance?.subject ?? createEquipment(id)
    const size = new Box3().setFromObject(machine).getSize(new Vector3())
    const scale = width || height || depth
      ? Math.min((width ?? Infinity) / size.x, (height ?? Infinity) / size.y, (depth ?? Infinity) / size.z)
      : 1
    machine.scale.setScalar(scale)
    machine.rotation.y = yaw
    machine.position.set(x, y, z)
    machine.updateMatrixWorld(true)
    const feature = focus && asset?.parts[focus]
    const target = instance && feature
      ? new Vector3(...feature).add(instance.shift).applyMatrix4(machine.matrixWorld)
      : new Vector3(...(probe ?? [0, .57, 0] as Point)).multiply(size).applyMatrix4(machine.matrixWorld)
    ray.set(target.clone().addScaledVector(eye, size.length() * scale), eye.clone().negate())
    const hit = ray.intersectObject(machine, true)[0]
    anchors[name] = (hit?.point ?? target).toArray()
    subject.add(machine)
  }
  return { subject, anchors, direction, assembly: true }
}
