import type { Projection } from './viewer'

// Assign short leaders in screen space, preserving pin positions during rotation.
// A dense group can collapse to dots at very small viewport sizes.
export function layoutLabels(points: Projection[], width: number, height: number, compact: boolean, detail = false) {
  const w = compact ? 90 : 118
  const h = compact ? 39 : 45
  const minX = 9 + w / 2, maxX = width - 9 - w / 2
  const minY = compact ? 10 : 12, maxY = height - h - (width <= 520 ? 47 : 12)
  const placed: { x: number; y: number }[] = []
  const outputs: (Projection & { cx: number; cy: number; dot: boolean; endY: number })[] = []
  const visible = points.filter(p => p.x >= 0 && p.y >= 0 && p.x < width && p.y < height)
  for (const pin of visible) {
    let best = { x: pin.x, y: pin.y, penalty: Number.POSITIVE_INFINITY }
    const gap = compact ? 17 : 32
    for (const dy of [-gap - h, -gap - 2 * h - 26, gap, -gap - 3 * h - 28, gap + h + 10, -h / 2]) {
      for (const dx of [0, -w * 0.64, w * 0.64, -w - 6, w + 6, -w * 1.6, w * 1.6]) {
        const x = Math.max(minX, Math.min(maxX, pin.x + dx))
        const y = Math.max(minY, Math.min(maxY, pin.y + dy))
        if (placed.some(p => Math.abs(p.x - x) < w + 5 && Math.abs(p.y - y) < h + 5)) continue
        const covers = visible.some(p => Math.abs(p.x - x) < w / 2 + 4 && p.y > y - 6 && p.y < y + h + 6)
        const rightControls = width > 520 && x > width - w / 2 - 57 && Math.abs(y + h / 2 - height * .51) < 134
        const compass = x > width - w / 2 - 70 && y < 72
        const outward = pin.x < width / 2 ? -1 : 1
        const offset = detail && width >= 500 ? outward * w * 1.3 : 0
        const penalty = (covers || rightControls || compass ? 500 : 0) + Math.abs(x - pin.x - offset)
          + Math.abs(y + (offset ? h / 2 : h + gap) - pin.y) * .6 + (y > pin.y ? 28 : 0)
        if (penalty < best.penalty) best = { x, y, penalty }
      }
    }
    const dot = best.penalty >= 500
    if (!dot) placed.push(best)
    outputs.push({ ...pin, cx: best.x, cy: best.y, dot, endY: Math.min(best.y + h, Math.max(best.y, pin.y)) })
  }
  return outputs
}
