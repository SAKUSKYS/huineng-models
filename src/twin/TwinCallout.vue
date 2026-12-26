<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import type { Pin, PinReading, TwinFrame } from './catalog'

const props = defineProps<{
  pin: Pin
  frame: TwinFrame
  limit: number
  point?: string
  detail: boolean
  hot?: boolean
  rail?: boolean
}>()
const emit = defineEmits<{ choose: [id: string]; pick: [id: string] }>()
function parts(value: string) {
  const label = value.replace(/^SOC /, '')
  const split = /^(-?\d+(?:\.\d+)?)(.*)$/.exec(label)
  return split ? { number: split[1], unit: split[2] } : { number: label, unit: '' }
}
const primaryValue = computed(() => parts(props.pin.value))
function tooltip(label: string, reading: Pin | PinReading) {
  const state = reading.state === 'alarm' ? '越限' : reading.state === 'empty' && !reading.point ? '无数据' : ''
  const direction = reading.point === 'ess1.p' ? '正值放电，负值充电' : ''
  return [label, reading.value, state, props.frame.hint(reading.point), direction].filter(Boolean).join(' · ')
}
const rows = computed(() => {
  const all = props.pin.rows ?? []
  // Prioritize selection and alarms, then preserve the instrument's row order.
  const priority = (row: typeof all[number]) => row.point === props.point ? 2 : row.state === 'alarm' ? 1 : 0
  const visible = all.length <= props.limit ? all
    : [...all].sort((a, b) => priority(b) - priority(a)).slice(0, props.limit)
  return all.filter(row => visible.includes(row)).map(row => ({ ...row, ...parts(row.value) }))
})
const titles: Record<string, string> = {
  factory: '车间负荷', power: '进线电压', solar: '光伏出力', storage: '荷电状态',
}
const primaryLabel = computed(() => {
  if (props.detail) return props.pin.name
  if (titles[props.pin.id]) return titles[props.pin.id]
  if (props.pin.point?.endsWith('.ia')) return 'A 相电流'
  if (props.pin.id === 'hv-pt') return 'AB 线电压'
  return '有功功率'
})
const primaryId = computed(() => props.detail ? props.pin.point ?? props.pin.id : props.pin.id)
const active = computed(() => !!props.point && (props.point === props.pin.point || rows.value.some(r => r.point === props.point)))
function activate() {
  if (props.detail && props.pin.point) emit('pick', props.pin.point)
  else emit('choose', props.pin.id)
}
</script>

<template>
  <div class="tc-box" :class="{ 'tc-active': active, 'tc-hot': hot }" :data-condition="pin.state"
    :data-callout="rail ? undefined : pin.id" role="group" :aria-label="pin.group || pin.name">
    <button class="tc-primary" type="button" :data-pin="rail ? undefined : primaryId" :data-condition="pin.state"
      :title="tooltip(primaryLabel, pin)"
      :aria-pressed="detail ? point === primaryId : undefined" @click="activate">
      <span class="tc-title"><i />{{ pin.group || pin.name }}<ChevronRight v-if="!detail" :size="13" /></span>
      <span class="tc-main"><span>{{ primaryLabel }}</span><b>{{ primaryValue.number }}<small>{{ primaryValue.unit }}</small></b></span>
    </button>
    <button class="tc-row" v-for="row in rows" :key="row.point" type="button" :data-metric="row.point"
      :data-condition="row.state" :title="tooltip(row.name, row)"
      :aria-pressed="detail ? point === row.point : undefined" @click="emit('pick', row.point)">
      <span>{{ row.name }}</span><b>{{ row.number }}<small>{{ row.unit }}</small></b>
    </button>
  </div>
</template>

<style scoped>
.tc-box {
  color: #eaf5ff;
  background: #0c2034ed;
  box-shadow: inset 0 0 0 1px #8ec5e44d, 0 3px 8px #01101e3b;
  border-radius: var(--shape-component-radius, 5px);
  overflow: hidden;
  font: 12px/1.2 var(--font-family, "Microsoft YaHei", sans-serif);
  font-variant-numeric: tabular-nums;
}
.tc-box[data-callout] { position: absolute; top: 0; left: 0; z-index: 2; display: flex; flex-direction: column; }
.tc-box.tc-hot, .tc-box:hover, .tc-box:focus-within, .tc-box.tc-active {
  box-shadow: inset 0 0 0 1px #78c9f8d9, 0 2px 12px #00132266;
}
.tc-box button {
  width: 100%; display: flex; padding: 0 9px; text-align: left; font-size: 12px;
  line-height: 1.15; font-weight: 400; color: #b5cde0; white-space: nowrap;
}
.tc-box .tc-primary { height: 40px; flex: none; flex-direction: column; align-items: stretch; padding-top: 1px; }
.tc-title, .tc-main, .tc-row { display: flex; align-items: center; gap: 4px; }
.tc-title {
  height: 20px; margin-inline: -9px; padding: 0 9px; color: #edf7ff;
  background: #a2c8ee15; font-size: 12px; font-weight: 650; gap: 6px;
}
.tc-title i { width: 6px; height: 6px; background: var(--tw-condition); border-radius: 50%; }
.tc-title svg { margin-left: auto; color: #8abfdf; }
.tc-main { height: 19px; }
.tc-box .tc-row { height: 20px; }
.tc-box[data-callout] .tc-row { flex: 1 1 0; min-height: 0; }
.tc-box :where(.tc-row:nth-child(2n + 3)) { background-color: #9dc5ea08; }
.tc-main > span, .tc-row span { overflow: hidden; text-overflow: ellipsis; }
.tc-box b { flex: none; margin-left: auto; color: #f5fbff; font-weight: 550; }
.tc-box small { font-size: 11px; font-weight: 450; opacity: .86; }
.tc-main b { font-size: 13px; color: #a9dcff; font-weight: 650; }
@container tv-stage (min-width: 1000px) {
  .tc-box .tc-title, .tc-box .tc-row b { font-size: 13px; }
  .tc-box .tc-main b { font-size: 14px; }
}
.tc-box button:hover, .tc-box button:focus-visible { color: #e4f6ff; background-color: #649dcc3b; }
.tc-box button[aria-pressed=true] { background-color: #0b79b864; box-shadow: inset 2px 0 #78d7ff; color: #dff4ff; }
.tc-box button[aria-pressed=true] b { color: #8ee6ff; }
.tc-box button[data-condition="alarm"] { background-color: #a4263fbd; color: #fff1f2; }
.tc-box button[data-condition="alarm"] b { color: #fff; }
.tc-box button[data-condition="empty"] b { color: #96aabd; }
@media (pointer: coarse) {
  .tc-box:not([data-callout]) .tc-row { height: 28px; }
}
</style>
