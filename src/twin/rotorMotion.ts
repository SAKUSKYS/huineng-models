import type { Object3D } from 'three'
import type { Point } from '../model'

// Signed, deliberately slow display speeds keep individual blades readable.
// These are never exported as equipment readings or used for control.
type Drive = { axis: 'x' | 'y' | 'z'; rpm: number; cooling: boolean }
export const rotorDrives = new WeakMap<Object3D, Drive>()

export function rotorMotion(subject: Object3D, library: boolean) {
  const rotors: (Drive & { node: Object3D })[] = []
  subject.traverse(node => {
    const drive = rotorDrives.get(node)
    if (drive && (library || drive.cooling)) rotors.push({ node, ...drive })
  })
  let speed = 0
  let demand = library ? 1 : 0
  let expires = Infinity

  function readings(live: Map<string, Point>, now: number) {
    if (library || !rotors.length) return
    // Only the monitored chiller has a usable run indication. A closed
    // breaker alone, or a storage container's power, says nothing about fans.
    const on = live.get('out3.s')?.value === 1
    const power = live.get('out3.p')?.value ?? 0
    const flow = live.get('out3.flow')?.value ?? 0
    demand = on && power > 0 && flow > 0 ? 1 : 0
    expires = now + 8000
    if (!on) speed = 0
  }

  function advance(seconds: number, now: number, enabled: boolean) {
    if (!rotors.length) return false
    if (now >= expires) { demand = 0; speed = 0 }
    const target = enabled ? demand : 0
    if (!target && speed < .003) { speed = 0; return false }
    // Integrate an exponential ramp exactly, independent of display refresh.
    const tau = target ? .32 : .14
    const change = (target - speed) * -Math.expm1(-seconds / tau)
    const radians = (target * seconds - change * tau) * Math.PI / 30
    speed += change
    for (const { node, axis, rpm } of rotors) {
      if (axis === 'y') node.rotateY(rpm * radians)
      else if (axis === 'z') node.rotateZ(rpm * radians)
      else node.rotateX(rpm * radians)
    }
    return true
  }

  return { available: !!rotors.length, shaft: rotors.length === 1 ? rotors[0].node : undefined,
    readings, advance, halt() { speed = 0 } }
}
