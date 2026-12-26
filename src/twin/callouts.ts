import type { Projection } from './viewer'

type Callout = Projection & {
  left: number; top: number; width: number; height: number
  limit: number; endX: number; endY: number
}

const margin = 12, gap = 8, header = 40
const crossingCost = 10000, coveredCost = 20000
const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value))

function straddles(line: Callout, other: Callout) {
  const side = (x: number, y: number) =>
    (line.endX - line.x) * (y - line.y) - (line.endY - line.y) * (x - line.x)
  return side(other.x, other.y) * side(other.endX, other.endY) < 0
}

function column(pins: Projection[], left: number, width: number, height: number,
  maxRows: number, rows: Record<string, number>) {
  if (!pins.length) return []
  const space = height - 2 * margin - (pins.length - 1) * gap - pins.length * header
  // Use a slightly tighter line only when a detailed column would be cut
  // short. The primary button retains its full height at every density.
  const requested = pins.reduce((n, pin) => n + Math.min(maxRows, rows[pin.id] ?? 0), 0)
  const row = maxRows > 5 && requested ? clamp(Math.floor(space / requested), 18, 20) : 20
  let budget = Math.floor(space / row)
  const cards = pins.map(pin => ({ ...pin, limit: 0 }))
  // Spend one row per card per pass. A short card gives its unused room to
  // others, without forcing a dense group to lose a whole line on every card.
  for (let i = 0; i < maxRows && budget > 0; i++) {
    for (const card of cards) {
      if (budget > 0 && rows[card.id] >= i + 1) {
        card.limit++
        budget--
      }
    }
  }
  const spare = space - cards.reduce((sum, card) => sum + card.limit * row, 0)
  const initial = arrange(cards, left, width, height, spare, row)
  if (initial.cost < coveredCost) return initial.layout
  // A probe can fall under a tall card at high zoom. Free only as many
  // rows as needed, preserving a selectable secondary reading on each card.
  for (let remove = 1; remove < maxRows; remove++) {
    let best = initial
    function distribute(index: number, remaining: number) {
      if (!remaining) {
        const candidate = arrange(cards, left, width, height, spare + remove * row, row)
        if (candidate.cost < best.cost) best = candidate
        return
      }
      for (let i = index; i < cards.length; i++) {
        const card = cards[i]
        if (card.limit <= 1) continue
        card.limit--
        distribute(i, remaining - 1)
        card.limit++
      }
    }
    distribute(0, remove)
    if (best.cost < crossingCost) return best.layout
  }
  return initial.layout
}

function arrange(cards: (Projection & { limit: number })[], left: number, width: number, height: number, spare: number, row: number) {
  // Move the stack as a whole, rather than letting labels chase individual
  // probes. Half the free height spreads the cards and half follows the group.
  const mean = cards.reduce((sum, pin) => sum + pin.y, 0) / cards.length
  const shift = clamp(mean - height / 2, -spare / 2, spare / 2)
  const step = spare / (2 * cards.length)
  const offset = spare / 4 + shift / 2 + step / 2
  const obstacles = cards.filter(pin => pin.x >= left - gap && pin.x <= left + width + gap)

  // With at most five cards on a side there are at most 120 orders. Pick the
  // shortest set of leaders, including when a row of cabinets projects flat.
  // Sorting by y alone would swap all six labels together at that camera angle.
  let best: Callout[] = []
  let bestCost = Infinity
  const stack: Callout[] = []
  function place(packed: number, cost: number, used: number) {
    if (cost >= bestCost) return
    if (stack.length === cards.length) {
      bestCost = cost
      best = stack.slice()
      return
    }
    const previous = stack.at(-1)
    const min = previous ? previous.top + previous.height + gap : margin
    const max = packed + spare
    const ideal = packed + offset + stack.length * step
    for (let i = 0; i < cards.length; i++) {
      if (used & (1 << i)) continue
      const pin = cards[i]!
      const h = header + row * pin.limit
      const tops = [Math.max(min, ideal)]
      // At high zoom a pin can project into a side column. Spend spare
      // vertical space to leave the dot visible above or below a card.
      for (const p of obstacles) {
        if (p.y - gap - h >= min && p.y - gap - h <= max) tops.push(p.y - gap - h)
        if (p.y + gap >= min && p.y + gap <= max) tops.push(p.y + gap)
      }
      for (const top of tops) {
        const endX = clamp(pin.x, left, left + width)
        const endY = pin.x === endX ? (pin.y < top + h / 2 ? top : top + h) : clamp(pin.y, top + gap, top + h - gap)
        const card = { ...pin, left, top, width, height: h, endX, endY }
        const crosses = stack.some(c => straddles(c, card) && straddles(card, c))
        const covers = obstacles.some(p => p.y > top - gap && p.y < top + h + gap)
        const length = Math.hypot(pin.x - endX, pin.y - endY)
        const penalty = (covers ? coveredCost : 0) + (crosses ? crossingCost : 0) + Math.abs(top - ideal)
        stack.push(card)
        place(packed + h + gap, cost + length + penalty, used | (1 << i))
        stack.pop()
      }
    }
  }
  place(margin, 0, 0)
  return { layout: best, cost: bestCost }
}

export function layoutCallouts(points: Projection[], width: number, height: number,
  mode: 'normal' | 'full', rows: Record<string, number>, detail = false): Callout[] {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 620 || height < 330) return []
  const visible = points.filter(p => p.x >= 0 && p.x < width && p.y >= 0 && p.y < height)
    .sort((a, b) => a.x - b.x || a.id.localeCompare(b.id))
  const cardWidth = clamp(Math.round(width * .17), 160, 178)
  // Reserve a single rail for the compass and controls, even as cards move
  // past them. Their outer edges are 45px and 66px from the right respectively.
  const right = width - (width <= 700 ? 58 : 72) - cardWidth
  const mid = Math.floor(visible.length / 2)
  const center = (margin + cardWidth + right) / 2
  const split = visible.length % 2 && visible[mid]!.x < center ? mid + 1 : mid
  const limit = mode === 'full' ? 8 : detail ? 4 : 5
  return [
    ...column(visible.slice(0, split), margin, cardWidth, height, limit, rows),
    ...column(visible.slice(split), right, cardWidth, height, limit, rows),
  ]
}
