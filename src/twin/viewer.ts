import { MathUtils, Vector2, Vector3, Raycaster, Mesh, MeshBasicMaterial, type Object3D } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { makeScene, rendererFor, viewKey, type RenderView } from './scene'
import { applyShot, fitShot, interpolateShot, matchViews, meterShot, readShot, sceneBlend, type Shot, type Stage } from './cameraMotion'
import { prefersReducedMotion, subscribeReducedMotion } from '../motionPreference'
import { attachDisplays } from './liveDisplays'
import { rotorMotion } from './rotorMotion'
import type { Point } from '../model'
import type { MeterPage } from './meterReadings'
import type { SwitchStates } from './catalog'

export type Projection = { id: string; x: number; y: number }
type ViewerEvents = {
  pose: (points: Projection[], azimuth: number, zoom: number) => void
  moving?: (value: boolean) => void
  rotors?: (available: boolean, enabled: boolean) => void
  choose: (id: string) => void
  inspect?: (id: string) => void
  hover: (id?: string) => void
  stop: () => void
  lost: () => void
}

export function mountViewer(canvas: HTMLCanvasElement, events: ViewerEvents, mode: 'monitor' | 'library' = 'monitor') {
  const renderer = rendererFor(canvas)
  const pointer = new Vector2()
  const ray = new Raycaster()
  let scene: Stage | null = null
  let controls: OrbitControls | null = null
  let anchors: { id: string; pos: Vector3; blade?: Vector3 }[] = []
  let trackedPart = ''
  const lamps = new Map<string, MeshBasicMaterial[]>()
  let displays: ReturnType<typeof attachDisplays> = []
  let inspection: { screens: Mesh[]; previous: Shot } | undefined
  const panoramas = new Map<string, { shot: Shot; width: number; height: number; callouts: boolean }>()
  let flight: { from: Shot; to: Shot; last?: number; elapsed: number; duration: number; arc: boolean } | undefined
  let outgoing: { stage: Stage; match: ReturnType<typeof matchViews>; shot: Shot; amount: number } | undefined
  let blend: ReturnType<typeof sceneBlend> | undefined
  let width = 0, height = 0, job = 0, previousTime = 0
  let needsShadow = true
  let origin: Vector2 | null = null
  let hover: string | undefined
  let disposed = false, active = true, callouts = false
  const lifetime = new AbortController()
  const signal = lifetime.signal
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let enabled = !prefersReducedMotion() && !motion.matches
  let rotors: ReturnType<typeof rotorMotion> | undefined
  let poseDirty = true, dirty = true
  function request() {
    dirty = true
    schedule()
  }
  function schedule() {
    if (!disposed && !job && active && !document.hidden) job = requestAnimationFrame(paint)
  }
  function setRotors(value: boolean) {
    enabled = value
    events.rotors?.(!!rotors?.available, enabled)
    request()
  }
  function reduceRotors() {
    rotors?.halt()
    setRotors(false)
  }
  motion.addEventListener('change', () => { if (motion.matches) reduceRotors() }, { signal })
  function apply(shot: Shot) {
    poseDirty = true
    if (!scene || !controls) return
    controls.target.copy(shot.target)
    applyShot(scene, shot, width / height)
  }
  function releaseOutgoing() {
    outgoing?.stage.dispose()
    outgoing = undefined
  }
  function finish() {
    releaseOutgoing()
    if (!flight) return
    flight = undefined
    events.moving?.(false)
  }
  function takeOver() {
    pause()
    if (!flight || !scene || !controls) return
    // A mid-flight target can still lie outside the incoming model.
    controls.maxTargetRadius = Math.max(controls.maxTargetRadius, scene.center.distanceTo(controls.target))
    finish()
    request()
  }
  function fly(to: Shot, duration: number, from?: Shot, arc = false) {
    if (!scene || !controls || !width || !height) return
    pause()
    const start = from ?? readShot(scene, controls.target)
    // Flush the remaining OrbitControls damping, but never display that extra step.
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = true
    controls.maxTargetRadius = Math.max(scene.radius * (mode === 'library' ? 1 : .83), scene.center.distanceTo(to.target))
    if (prefersReducedMotion() || !duration) {
      apply(to)
      finish()
    } else {
      apply(start)
      if (!flight) events.moving?.(true)
      flight = { from: start, to, elapsed: 0, duration, arc }
    }
    request()
  }
  const unsubscribe = subscribeReducedMotion(reduced => {
    if (reduced) reduceRotors()
    if (reduced && flight) {
      apply(flight.to)
      finish()
      request()
    }
  })
  function inspectScreen(id: string) {
    if (!controls || !scene || !width || !height) return
    if (!id) {
      if (!inspection) return
      const { previous } = inspection
      inspection = undefined
      fly(previous, 620)
      return
    }
    const screens = displays.filter(item => item.id === id).map(item => item.screen)
    if (!screens.length) return
    const previous = inspection?.previous ?? flight?.to ?? readShot(scene, controls.target)
    inspection = { screens, previous }
    fly(meterShot(scene, screens, previous, width, height, controls.maxZoom), 690)
  }
  function setReadings(pages: Map<string, MeterPage>, live: Map<string, Point>) {
    if (mode === 'monitor' && rotors?.available) {
      rotors.readings(live, performance.now())
      if (enabled) request()
    }
    for (const panel of displays) if (panel.draw(pages.get(panel.id), live)) request()
  }
  function paint(time: number) {
    job = 0
    if (!scene || !controls || !width || !height || !active || document.hidden || disposed) return
    // Cap rotor-only paints at 30 Hz. Camera and telemetry updates stay immediate.
    if (!dirty && time - previousTime < 32) { schedule(); return }
    dirty = false
    const delta = previousTime ? MathUtils.clamp((time - previousTime) / 1000, 0, .1) : 0
    previousTime = time
    if (rotors?.advance(delta, time, enabled)) schedule()
    let rendered = false
    if (flight) {
      // A shader compile or a hidden tab should not skip an entire flight.
      flight.elapsed += MathUtils.clamp(time - (flight.last ?? time), 0, 90)
      flight.last = time
      const t = MathUtils.smootherstep(flight.elapsed, 0, flight.duration)
      const shot = interpolateShot(flight.from, flight.to, t)
      if (flight.arc && t > 0 && t < 1) {
        // Unrelated library assets have no shared physical anchor. Ease back
        // before approaching the next asset without changing either endpoint.
        const arch = Math.sin(Math.PI * t)
        shot.half *= 1 + .14 * arch
        shot.eye.theta += .12 * arch
      }
      apply(shot)
      if (outgoing) {
        const { stage, match } = outgoing
        outgoing.shot = match.reverse(shot)
        applyShot(stage, outgoing.shot, width / height)
        const amount = MathUtils.smoothstep(t, match.entering ? .38 : .14, match.leaving ? .62 : .84)
        outgoing.amount = Math.max(outgoing.amount, amount)
        if (outgoing.amount >= 1) releaseOutgoing()
        else {
          if (outgoing.amount <= 0) renderer.render(stage.scene, stage.camera)
          else {
            blend ??= sceneBlend(renderer)
            blend.render(stage, scene, outgoing.amount, needsShadow)
            needsShadow = false
          }
          rendered = true
        }
      }
      if (t >= 1) finish()
      else request()
    } else controls.update(delta)
    if (!rendered) {
      if (needsShadow) renderer.shadowMap.needsUpdate = true
      renderer.render(scene.scene, scene.camera)
      needsShadow = false
    }
    if (controls.autoRotate) request()
    // Only a selected blade needs re-projection while the camera is stationary.
    if (!poseDirty && !trackedPart) return
    poseDirty = false
    const { camera } = scene
    const result = anchors.map(({ id, pos, blade }) => {
      const point = blade && rotors?.shaft ? blade.clone().applyMatrix4(rotors.shaft.matrixWorld) : pos.clone()
      point.project(camera)
      return { id, x: (point.x + 1) * width / 2, y: (1 - point.y) * height / 2 }
    })
    const offset = camera.position.clone().sub(controls.target)
    events.pose(result, Math.atan2(offset.x, offset.z), camera.zoom)
  }
  function setCallouts(value: boolean) {
    if (value === callouts) return
    callouts = value
    if (scene && controls && !inspection && width && height) {
      const shot = flight?.to ?? readShot(scene, controls.target)
      fly(fitShot(scene, shot, width, height, callouts), flight ? flight.duration : 320)
    }
  }
  function measure() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4_500_000 / (width * height)))
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
  }
  function resize() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return
    measure()
    if (!scene || !controls || !width || !height) return
    const current = flight?.to ?? readShot(scene, controls.target)
    let to = fitShot(scene, current, width, height, callouts)
    if (inspection) {
      inspection.previous = fitShot(scene, inspection.previous, width, height, callouts)
      to = meterShot(scene, inspection.screens, inspection.previous, width, height, controls.maxZoom)
    }
    if (flight) flight.to = to
    else apply(to)
    // Canvas resizing clears the drawing buffer. Redraw before the next
    // browser paint, including when a side panel changes the available area.
    cancelAnimationFrame(job)
    dirty = poseDirty = true
    paint(performance.now())
  }
  function pause() {
    if (controls?.autoRotate) {
      controls.autoRotate = false
      events.stop()
    }
  }
  function setHover(id?: string) {
    if (id !== hover) { hover = id; events.hover(id) }
  }
  function setSwitches(switches: SwitchStates) {
    for (const [id, materials] of lamps) {
      const bit = switches[id]
      const color = bit === 1 ? 0x29efc0 : bit === 0 ? 0xffba41 : 0x788395
      for (const material of materials) {
        if (material.color.getHex() !== color) {
          material.color.setHex(color)
          request()
        }
      }
    }
  }
  function setView(view: RenderView, switches: SwitchStates, locations?: Record<string, [number, number, number]>) {
    pause()
    setHover()
    const next = makeScene(view)
    let old = scene
    let current = old && controls ? readShot(old, controls.target) : undefined
    if (old && current && !old.single && (!outgoing || outgoing.amount >= .5)) {
      const shot = inspection?.previous ?? flight?.to ?? current
      panoramas.set(viewKey(old.view), { shot, width, height, callouts })
    }
    // On a fast back/select, continue from the camera of the dominant image.
    if (outgoing && outgoing.amount < .5) {
      old?.dispose()
      old = outgoing.stage
      current = outgoing.shot
      outgoing = undefined
    } else releaseOutgoing()
    controls?.dispose()
    inspection = undefined
    scene = next
    previousTime = 0
    poseDirty = true
    rotors = rotorMotion(scene.subject, mode === 'library')
    events.rotors?.(rotors.available, enabled)
    displays = view.zone === 'standalone' || view.zone === 'campus' ? [] : attachDisplays(scene.subject)
    lamps.clear()
    scene.subject.traverse(part => {
      const id = view.zone !== 'standalone' && part.userData.switchIndicator
      if (id && part instanceof Mesh && part.material instanceof MeshBasicMaterial) {
        if (!lamps.has(id)) lamps.set(id, [])
        lamps.get(id)!.push(part.material)
      }
    })
    setSwitches(switches)
    needsShadow = true
    trackedPart = ''
    anchors = Object.entries(locations ?? scene.anchors).map(([id, vector]) => {
      const pos = new Vector3(...vector)
      const blade = (id === '风机叶片' || id === '叶轮') ? rotors?.shaft?.worldToLocal(pos.clone()) : undefined
      return { id, pos, blade }
    })
    controls = new OrbitControls(scene.camera, canvas)
    controls.target.copy(scene.center)
    controls.cursor.copy(scene.center)
    controls.maxTargetRadius = scene.radius * (mode === 'library' ? 1 : 0.83)
    controls.enableDamping = true
    controls.dampingFactor = 0.16
    controls.minPolarAngle = 0.01
    controls.maxPolarAngle = Math.PI / 2
    controls.minZoom = 0.55
    controls.maxZoom = mode === 'library' ? 6 : 3.6
    controls.zoomSpeed = 1.1
    controls.rotateSpeed = 0.72
    controls.autoRotateSpeed = 0.85
    controls.addEventListener('change', () => { poseDirty = true; request() })
    controls.addEventListener('start', pause)
    controls.update()
    measure()
    if (!width || !height) {
      old?.dispose()
      finish()
      return
    }
    const initial = readShot(scene, controls.target)
    const saved = panoramas.get(viewKey(view))
    const to = saved && saved.width === width && saved.height === height && saved.callouts === callouts
      ? saved.shot : fitShot(scene, saved?.shot ?? initial, width, height, callouts)
    if (old && current && !prefersReducedMotion()) {
      const match = matchViews(old, scene)
      outgoing = { stage: old, match, shot: current, amount: 0 }
      const related = match.entering || match.leaving
      fly(to, related ? 830 : 510, match.forward(current), !related && viewKey(old.view) !== viewKey(view))
    } else {
      old?.dispose()
      fly(to, 0)
    }
  }
  function reset(top: boolean | 'front' = false) {
    if (!scene || !controls || !width || !height) return
    const shot = readShot(scene, controls.target)
    shot.eye.setFromVector3(scene.eye(top).setLength(scene.radius * 4))
    shot.eye.phi = MathUtils.clamp(shot.eye.phi, controls.minPolarAngle, controls.maxPolarAngle)
    shot.target.copy(scene.center)
    shot.near = scene.radius * .01
    shot.zoom = 1
    fly(fitShot(scene, shot, width, height, callouts), top === 'front' ? 410 : 560)
  }
  function locate(id: string) {
    const anchor = anchors.find(point => point.id === id)
    trackedPart = anchor?.blade ? id : ''
    if (!scene || !controls || !anchor) return
    const shot = flight?.to ?? readShot(scene, controls.target)
    const target = anchor.blade && rotors?.shaft ? rotors.shaft.getWorldPosition(new Vector3()) : anchor.pos.clone()
    fly({ ...shot, target }, 450)
  }
  function orbit() {
    if (!controls) return false
    if (flight) takeOver()
    controls.autoRotate = !controls.autoRotate
    request()
    return controls.autoRotate
  }
  function zoom(factor: number) {
    if (!scene || !controls) return
    const shot = flight?.to ?? readShot(scene, controls.target)
    const zoom = MathUtils.clamp(shot.zoom * factor, controls.minZoom, controls.maxZoom)
    fly({ ...shot, zoom, half: shot.half * shot.zoom / zoom }, 220)
  }
  function nudge(angle: number) {
    if (!scene || !controls) return
    const shot = flight?.to ?? readShot(scene, controls.target)
    const eye = shot.eye.clone()
    eye.theta += angle
    fly({ ...shot, eye }, 230)
  }
  function hit(event: PointerEvent) {
    if (!scene || ((scene.single || !anchors.length) && !displays.length)) return
    const rect = canvas.getBoundingClientRect()
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height)
    ray.near = scene.camera.near
    ray.setFromCamera(pointer, scene.camera)
    let element: Object3D | null = ray.intersectObject(scene.subject, true)[0]?.object ?? null
    while (element) {
      if (element.userData.instrument) return 'meter:' + element.userData.instrument
      if (scene.single) return
      if (element.userData.twinId) return String(element.userData.twinId)
      element = element.parent
    }
  }
  canvas.addEventListener('pointerdown', event => {
    origin = event.button === 0 && event.isPrimary ? new Vector2(event.clientX, event.clientY) : null
  }, { signal })
  canvas.addEventListener('pointermove', event => {
    if (origin && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 5) origin = null
    if (event.buttons && flight) takeOver()
    if (!event.buttons && event.pointerType !== 'touch') setHover(hit(event))
  }, { signal })
  canvas.addEventListener('wheel', takeOver, { signal, capture: true, passive: true })
  canvas.addEventListener('pointerleave', () => setHover(), { signal })
  canvas.addEventListener('pointercancel', () => { origin = null }, { signal })
  canvas.addEventListener('pointerup', event => {
    const id = origin && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) <= 5 && hit(event)
    origin = null
    if (id && id.startsWith('meter:')) {
      pause()
      events.inspect?.(id.slice(6))
    } else if (id) events.choose(id)
  }, { signal })
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); active = false; events.lost() }, { signal })
  function visibilityChanged() {
    previousTime = 0
    if (!active || document.hidden) { cancelAnimationFrame(job); job = 0 }
    else request()
  }
  document.addEventListener('visibilitychange', visibilityChanged, { signal })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visible = new IntersectionObserver(entries => {
    active = entries[0].isIntersecting
    visibilityChanged()
  })
  visible.observe(canvas)
  function dispose() {
    disposed = true
    lifetime.abort()
    unsubscribe()
    finish()
    blend?.dispose()
    cancelAnimationFrame(job)
    observer.disconnect()
    visible.disconnect()
    controls?.dispose()
    scene?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { setView, setRotors, inspectScreen, setSwitches, setReadings, setCallouts, reset, locate, orbit, zoom, nudge, dispose }
}
