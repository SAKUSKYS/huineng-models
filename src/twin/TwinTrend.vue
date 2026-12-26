<script setup lang="ts">
import { computed, ref } from 'vue'
import OverviewLoadChart from '../OverviewLoadChart.vue'
import { energySamples } from '../microgridAnalysis'
import type { EnergyFrame } from '../model'
import { pointPrecision } from '../pointDisplay'
import { useMonitoringFeed, type HistoryFeed, type HistorySample } from '../useMonitoringFeed'
import { formatTime } from '../useWorkbench'

const props = defineProps<{
  id: string
  name: string
  unit: string
  recent: boolean
  detail: boolean
  energyKey?: 'solarKw' | 'batteryKw'
}>()
const period = ref(0)
const windows = [
  { hours: 0, name: '5 分' },
  { hours: 1, name: '1 小时' },
  { hours: 24, name: '24 小时' },
]
const url = computed(() => {
  if (props.energyKey) return '/api/energy-history?hours=24'
  if (!props.id) return ''
  const params = new URLSearchParams({ point: props.id, hours: String(period.value || 1) })
  if (props.recent && period.value !== 24) params.set('recent', '1')
  return '/api/history?' + params
})
// The feed aborts on URL changes. Check the measurement and unit too, before
// painting an archive under a newly selected heading.
const { data, pending, error } = useMonitoringFeed<HistoryFeed | { samples: EnergyFrame[] }>(url, 5_000)
// Missing "recent" means an older server. An empty array is an actual
// five-minute window with no readings, not a reason to show older values.
const supportsRecent = computed(() => props.recent && (!data.value || period.value === 24
  || ('point' in data.value && Array.isArray(data.value.recent))))
const hours = computed(() => props.energyKey ? 24 : period.value || (supportsRecent.value ? 0 : 1))
const options = computed(() => supportsRecent.value ? windows : windows.slice(1))
const samples = computed<HistorySample[]>(() => {
  const archive = data.value
  if (!url.value || !archive || error.value) return []
  if (!('point' in archive)) return props.energyKey ? energySamples(archive.samples, props.energyKey) : []
  if (archive.point !== props.id || archive.unit !== props.unit) return []
  const series = (hours.value ? archive.samples : archive.recent) ?? []
  // The first sample in a fresh deployment may be seconds old. Exclude
  // leading empty buckets only, keeping internal and trailing outages.
  const first = series.findIndex(item => Number.isFinite(item.value))
  return first < 0 ? [] : series.slice(first)
})
const count = computed(() => samples.value.filter(item => Number.isFinite(item.value)).length)
const range = computed(() => {
  if (!samples.value.length) return
  return { start: samples.value[0].time, end: samples.value.at(-1)!.time }
})
const trendWindow = computed(() => {
  if (hours.value) return '近 ' + hours.value + ' 小时'
  const span = range.value
  if (!span || count.value < 2 || span.end - span.start >= 295_000) return '近 5 分钟'
  return formatTime(span.start) + ' – ' + formatTime(span.end)
})
// Switches are discrete. Draw only runs of like samples, breaking at missing
// readings. A single isolated sample is a marker, never a continuous interval.
const states = computed(() => {
  const parts: { value: number; start: number; end: number }[] = []
  let run: typeof parts[number] | undefined
  for (const { value, time } of samples.value) {
    if (value !== 0 && value !== 1) run = undefined
    else if (run?.value === value) run.end = time
    else {
      run = { value, start: time, end: time }
      parts.push(run)
    }
  }
  const { start, end } = range.value!
  return parts.map(part => ({
    left: 100 * (part.start - start) / (end - start) + '%',
    width: 100 * (part.end - part.start) / (end - start) + '%',
    top: part.value ? '25%' : '75%',
    label: (part.value ? '合闸 ' : '分闸 ') + formatTime(part.start) + ' – ' + formatTime(part.end),
  }))
})
</script>

<template>
  <section class="trend">
    <div class="line">
      <h3 :title="name + '趋势'">{{ name }}趋势</h3>
      <span v-if="!detail || energyKey">{{ trendWindow }}</span>
      <div v-else class="period" role="group" aria-label="历史时段">
        <button v-for="option in options" :key="option.hours" type="button" :aria-pressed="hours === option.hours"
          @click="period = option.hours">{{ option.name }}</button>
      </div>
    </div>
    <div v-if="count < 2" class="no-history" role="status">{{ error ? '历史读取失败' : count ? '等待下一次采样' : pending ? '读取历史数据…' : '暂无趋势数据' }}</div>
    <div v-else-if="id.endsWith('.s') && range" class="switch-chart" aria-label="开关状态趋势">
      <div class="labels"><span>合闸</span><span>分闸</span></div>
      <div class="tracks">
        <i v-for="state in states" :key="state.left" :style="{ left: state.left, width: state.width, top: state.top }" :title="state.label" />
      </div>
      <div class="line"><time>{{ formatTime(range.start) }}</time><time>{{ formatTime(range.end) }}</time></div>
    </div>
    <OverviewLoadChart v-else :samples="samples" :hours="hours" :selection="id" :range="range"
      :label="name + '趋势'" :precision="pointPrecision(id)" :unit="unit" tone="theme" empty="暂无历史数据" />
  </section>
</template>

<style scoped>
.trend {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: var(--pad);
  max-height: 42cqh;
}
.line, .period { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.line, .no-history, .switch-chart { font-size: 12px; color: var(--theme-text-muted); }
h3 { margin: 0; font-size: 14px; font-weight: 600; color: var(--theme-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.period { flex-shrink: 0; }
.period button { border: 0; border-radius: var(--shape-component-radius, 6px); padding: 4px; background: none; }
.period button:hover, .period button[aria-pressed="true"] { color: var(--theme-link); }
.period button[aria-pressed="true"] { background: var(--theme-accent-soft); }
.trend .load-chart, .no-history, .switch-chart { flex: 1 0 116px; min-height: 116px; height: auto; }
.trend .load-chart { --chart-tick-size: 11px; --load-area-opacity: .14; }
.no-history { display: grid; place-content: center; }
.switch-chart { display: grid; grid-template-columns: auto 1fr; grid-template-rows: 1fr auto; gap: 8px; }
.labels { display: flex; flex-direction: column; justify-content: space-around; }
.tracks { position: relative; margin-right: 4px; }
.tracks::before, .tracks::after { content: ''; position: absolute; top: 25%; width: 100%; border-top: 1px dashed var(--theme-chart-grid); }
.tracks::after { top: 75%; }
.tracks i { position: absolute; z-index: 1; transform: translateY(-50%); min-width: 4px; height: 5px; background: var(--theme-chart-primary); }
.switch-chart .line { grid-column: 2; font-family: var(--mono); }
</style>
