import * as T from 'three'
import { createCampus } from './campus'
import { createEquipment, createRoom, roomAnchors } from './equipment'
import { viewedDevice, type Selection } from './catalog'
import { instrumentAnchors } from './instruments'

const campusAnchors: Record<string, [number, number, number]> = {
  factory: [-5, 14.6, 2], solar: [-39, 15.4, -15], power: [33, 10.1, -19], storage: [33, 5.65, 18],
}
export interface LibraryObject {
  subject: T.Group
  anchors: Record<string, [number, number, number]>
  assembly?: boolean
  direction: [number, number, number]
}
export type RenderView = Selection | { zone: 'standalone'; device: string; create?: () => LibraryObject }
export const viewKey = (view: RenderView) => view.device || view.zone

// Everything is local to the current view. Use model units (including the anchor
// coordinates) for ray casting and fit the same scene for live and still views.
export function makeScene(view: RenderView) {
  const scene = new T.Scene()
  const zone = view.zone
  const isCampus = zone === 'campus'
  const room = !view.device && (zone === 'factory' || zone === 'power') ? zone : undefined
  // Only the library supplies template builders. Station views don't load
  // catalogue geometry and never use a template as a source of readings.
  const preview = zone === 'standalone' ? view.create?.() : undefined
  const single = !room && !isCampus && !preview?.assembly
  const subject = preview?.subject ?? (isCampus ? createCampus() : room ? createRoom(room) : createEquipment(viewKey(view)))
  const anchors = isCampus ? campusAnchors : room ? roomAnchors[room]
    : zone === 'standalone' ? preview?.anchors ?? {} : instrumentAnchors(viewedDevice(view))
  scene.add(subject)
  subject.updateMatrixWorld(true)
  const box = new T.Box3().setFromObject(subject)
  const center = box.getCenter(new T.Vector3())
  const size = box.getSize(new T.Vector3())
  const radius = size.length() / 2
  const hemisphere = new T.HemisphereLight(0xe5f2ff, 0x9baec7, 1.85)
  const sun = new T.DirectionalLight(0xfff1da, 2.4)
  sun.position.set(-0.65, 1, 0.42).multiplyScalar(radius * 2).add(center)
  sun.target.position.copy(center)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  const extent = radius * 1.08
  Object.assign(sun.shadow.camera, { near: 0.01 * radius, far: radius * 5, left: -extent, right: extent, top: extent, bottom: -extent })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.001 * radius
  const rim = new T.DirectionalLight(0xacd8ff, 0.65)
  rim.position.set(0.3, 0.5, -1)
  scene.add(hemisphere, sun, sun.target, rim)

  const floorY = box.min.y - radius * 0.003
  const shadow = new T.Mesh(new T.PlaneGeometry(radius * 5, radius * 5),
    new T.ShadowMaterial({ opacity: single ? 0.32 : 0.42, color: 0x010817, depthWrite: false }))
  shadow.position.set(center.x, floorY, center.z)
  shadow.rotation.x = -Math.PI / 2
  shadow.receiveShadow = true
  scene.add(shadow)
  const grid = new T.GridHelper(radius * 12, 112, 0x8ab9d6, 0x8ab9d6)
  grid.position.y = floorY - radius * 0.001
  grid.material.transparent = true
  grid.material.opacity = 0.072
  grid.material.depthWrite = false
  grid.renderOrder = -1
  scene.add(grid)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, radius * 0.01, radius * 12)
  const direction = preview ? new T.Vector3(...preview.direction)
    : isCampus ? new T.Vector3(0.48, 0.73, 1)
    : room ? new T.Vector3(0.38, 0.58, 1)
      : zone === 'solar' ? new T.Vector3(-0.5, 0.78, 1) : new T.Vector3(0.58, 0.35, 1)
  const corners: T.Vector3[] = []
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) {
    for (const z of [box.min.z, box.max.z]) corners.push(new T.Vector3(x, y, z))
  }
  function eye(top: boolean | 'front' = false) {
    return top === 'front' ? new T.Vector3(0, 0, 1) : top ? new T.Vector3(0, 1, 0.008) : direction.clone()
  }
  function reset(top: boolean | 'front' = false) {
    camera.up.set(0, 1, 0)
    camera.position.copy(eye(top)).setLength(radius * 4).add(center)
    camera.lookAt(center)
    camera.zoom = 1
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
  }
  function framing(width: number, height: number, pad: number, callouts: boolean, rotation: T.Quaternion) {
    const aspect = width / height
    const inverse = rotation.clone().invert()
    const view = new T.Box3().setFromPoints(corners.map(c => c.clone().sub(center)
      .applyQuaternion(inverse))).getSize(new T.Vector3())
    // Leave room along the two sides for live readings. Keep the middle of
    // the model aligned with the gap between the columns, excluding the tools.
    // Nine switchgear labels fill both columns, leaving less room to move
    // a card clear of the outer breakers on compact screens.
    const minimum = room === 'power' && Object.keys(anchors).length > 6 ? 240 : 0
    const reserved = Math.max(minimum, Math.min(276, width * .32))
    const usable = callouts ? width - reserved : width
    const half = Math.max(view.x / aspect * pad, view.y * pad, view.x * height / usable) / 2
    const offset = callouts ? half * 54 / height : 0
    return { half, offset }
  }
  function fit(width: number, height: number, pad = 1, resetView = false, callouts = false) {
    const aspect = width / height
    const { half, offset } = framing(width, height, pad, callouts, camera.quaternion)
    camera.top = half
    camera.bottom = -half
    camera.left = -half * aspect + offset
    camera.right = half * aspect + offset
    if (resetView) camera.zoom = 1
    camera.updateProjectionMatrix()
  }
  function dispose() {
    const materials = new Set<T.Material>()
    const geometries = new Set<T.BufferGeometry>()
    const maps = new Set<T.Texture>()
    scene.traverse(item => {
      if (item instanceof T.InstancedMesh) item.dispose()
      if (item instanceof T.Mesh || item instanceof T.Line || item instanceof T.Points) {
        geometries.add(item.geometry)
        for (const mat of Array.isArray(item.material) ? item.material : [item.material]) materials.add(mat)
      }
    })
    for (const mat of materials) {
      for (const value of Object.values(mat)) if (value instanceof T.Texture) maps.add(value)
      mat.dispose()
    }
    for (const g of geometries) g.dispose()
    for (const map of maps) map.dispose()
    sun.shadow.dispose()
    scene.clear()
  }
  reset()
  return { scene, subject, camera, center, radius, grid, shadow, anchors, single, view, eye, framing, reset, fit, dispose }
}

export function rendererFor(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  // The models are static while the camera moves. Reuse their shadow maps.
  renderer.shadowMap.autoUpdate = false
  return renderer
}
