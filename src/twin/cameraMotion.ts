import { Box3, Camera, MathUtils, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial,
  Spherical, Vector3, WebGLRenderTarget, type WebGLRenderer } from 'three'
import { viewKey, type makeScene } from './scene'

export type Stage = ReturnType<typeof makeScene>
export type Shot = {
  target: Vector3
  eye: Spherical
  zoom: number
  // Half the visible world height and projection offsets in units of that height.
  half: number
  x: number
  y: number
  near: number
}

export function readShot({ camera }: Stage, target: Vector3): Shot {
  const { top, bottom, right, left, zoom, near } = camera
  const half = (top - bottom) / (2 * zoom)
  return { target: target.clone(), eye: new Spherical().setFromVector3(camera.position.clone().sub(target)),
    half, zoom, near, x: (right + left) / (2 * half), y: (top + bottom) / (2 * half) }
}

export function applyShot({ camera }: Stage, shot: Shot, aspect: number) {
  const { target, eye, half, zoom, x, y, near } = shot
  camera.position.setFromSpherical(eye).add(target)
  camera.lookAt(target)
  camera.zoom = zoom
  camera.left = half * (x - aspect * zoom)
  camera.right = half * (x + aspect * zoom)
  camera.bottom = half * (y - zoom)
  camera.top = half * (y + zoom)
  camera.near = near
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

export function fitShot(stage: Stage, shot: Shot, width: number, height: number, callouts: boolean): Shot {
  const direction = new Vector3().setFromSpherical(shot.eye)
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(direction, new Vector3(), stage.camera.up))
  const pad = stage.single ? 1.22 : width < 560 ? 1.08 : 1.1
  const { half, offset } = stage.framing(width, height, pad, callouts && width >= 620 && height >= 330, rotation)
  return { ...shot, half: half / shot.zoom, x: offset * shot.zoom / half, y: 0 }
}

export function meterShot(stage: Stage, screens: Mesh[], base: Shot, width: number, height: number, maxZoom: number): Shot {
  const box = new Box3()
  for (const screen of screens) box.expandByObject(screen, true)
  const target = box.getCenter(new Vector3())
  const size = box.getSize(new Vector3())
  const left = width >= 620 ? 334 : 0
  const right = width <= 520 ? 0 : 64
  const top = left ? 0 : 160
  const bottom = width <= 520 ? 42 : 0
  const usableWidth = Math.max(1, width - left - right)
  const usableHeight = Math.max(1, height - top - bottom)
  // Frame the full PT dial bank or the LCD with enough surrounding bezel for context.
  const scale = Math.min(usableWidth * (screens.length > 1 ? .77 : .57) / size.x, usableHeight * .46 / size.y)
  const half = height / (2 * scale)
  const zoom = MathUtils.clamp(base.half * base.zoom / half, 1, maxZoom)
  const eye = new Spherical(stage.radius * 4, Math.PI / 2, 0)
  // A low-voltage row can stand directly between the camera and the rear cabinet.
  const near = stage.single ? stage.radius * .01 : eye.radius - .4
  return { eye, target, zoom, half, near, x: (right - left) / height, y: (top - bottom) / height }
}

export function interpolateShot(a: Shot, b: Shot, t: number): Shot {
  if (t <= 0) return a
  if (t >= 1) return b
  const { lerp } = MathUtils
  const angle = b.eye.theta - a.eye.theta
  const eye = new Spherical(lerp(a.eye.radius, b.eye.radius, t), lerp(a.eye.phi, b.eye.phi, t),
    a.eye.theta + Math.atan2(Math.sin(angle), Math.cos(angle)) * t)
  // A fixed ratio per step keeps the apparent zoom speed even. Track the object
  // earlier on the way in, and leave it later on the way out.
  const ratio = b.half / a.half
  const track = t / (t + (1 - t) * Math.sqrt(ratio))
  // Clear the foreground row before the final approach to a recessed meter.
  const clip = a.near < b.near ? 1 - (1 - t) ** 4 : t ** 4
  return { eye, target: a.target.clone().lerp(b.target, track), half: a.half * ratio ** t,
    zoom: a.zoom * (b.zoom / a.zoom) ** t, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t),
    near: lerp(a.near, b.near, clip) }
}

// The room and the standalone cabinet have independent origins. Match the
// actual child mesh in the parent scene, including its position and scale.
function subjectFrame(stage: Stage, other: Stage) {
  const key = stage.view.zone === 'campus' ? other.view.zone : viewKey(other.view)
  const part = stage.subject.children.find(child => child.userData.twinId === key)
  if (!part) return { center: stage.center, radius: stage.radius }
  const box = new Box3().setFromObject(part)
  return { center: box.getCenter(new Vector3()), radius: box.getSize(new Vector3()).length() / 2 }
}

export function matchViews(old: Stage, next: Stage) {
  const source = subjectFrame(old, next)
  const destination = subjectFrame(next, old)
  const scale = destination.radius / source.radius
  function convert(shot: Shot, from: Vector3, to: Vector3, ratio: number, radius: number): Shot {
    const target = shot.target.clone().sub(from).multiplyScalar(ratio).add(to)
    const eye = shot.eye.clone()
    // Orthographic magnification is independent of camera distance. Keep both
    // cameras within their own depth ranges even when crossing model scales.
    eye.radius = radius * 4
    return { ...shot, target, eye, half: shot.half * ratio, near: radius * .01 }
  }
  return {
    forward: (shot: Shot) => convert(shot, source.center, destination.center, scale, next.radius),
    reverse: (shot: Shot) => convert(shot, destination.center, source.center, 1 / scale, old.radius),
    entering: source.center !== old.center,
    leaving: destination.center !== next.center,
  }
}

// Blend only while ownership changes. Both models are rendered through the
// current moving camera, never a stretched snapshot of the previous frame.
export function sceneBlend(renderer: WebGLRenderer) {
  const targets = [new WebGLRenderTarget(), new WebGLRenderTarget()]
  const camera = new Camera()
  const blend = new ShaderMaterial({
    uniforms: { a: { value: targets[0].texture }, b: { value: targets[1].texture }, mixAmount: { value: 0 } },
    vertexShader: 'varying vec2 uv0; void main(){uv0=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D a,b; uniform float mixAmount; varying vec2 uv0;
      void main(){
        gl_FragColor = mix(texture2D(a,uv0),texture2D(b,uv0),mixAmount);
        gl_FragColor.rgb /= max(gl_FragColor.a, 0.00001);
        #include <colorspace_fragment>
        gl_FragColor.rgb *= gl_FragColor.a;
      }`,
    depthTest: false, depthWrite: false,
  })
  const quad = new Mesh(new PlaneGeometry(2, 2), blend)
  quad.frustumCulled = false
  function render(a: Stage, b: Stage, amount: number, firstRender: boolean) {
    const { width, height } = renderer.domElement
    const scale = Math.min(1, Math.sqrt(2_000_000 / (width * height)))
    try {
      for (const [i, stage] of [a, b].entries()) {
        targets[i].setSize(Math.round(width * scale), Math.round(height * scale))
        renderer.setRenderTarget(targets[i])
        if (i === 1 && firstRender) renderer.shadowMap.needsUpdate = true
        renderer.render(stage.scene, stage.camera)
      }
    } finally {
      renderer.setRenderTarget(null)
    }
    blend.uniforms.mixAmount.value = amount
    renderer.render(quad, camera)
  }
  function dispose() {
    for (const target of targets) target.dispose()
    quad.geometry.dispose()
    blend.dispose()
  }
  return { render, dispose }
}
