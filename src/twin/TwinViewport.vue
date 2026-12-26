<script setup lang="ts">
import SimulationSwitchButton from '../SimulationSwitchButton.vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { ArrowLeft, Box, ChevronRight, Crosshair, Eye, EyeOff, Fan, Map as MapIcon, Minus, Mouse, Pause, Plus, Rotate3d } from 'lucide-vue-next'
import { findDevice, viewedDevice, zones, type Selection, type Pin, type SwitchStates, type TwinFrame } from './catalog'
import { layoutLabels } from './labels'
import { layoutCallouts } from './callouts'
import { readNavPreference, saveNavPreference } from '../navigation'
import { isDistributionProject, isEnergyProject } from '../projectProfile'
import { previewId } from '../distributionRoom'
import type { Point } from '../model'
import MeterPanel from './MeterPanel.vue'
import { useInstruments } from './useInstruments'
import TwinCallout from './TwinCallout.vue'
import type { mountViewer, Projection } from './viewer'
import './viewport.css'

const props = defineProps<{ view: Selection; pins: Pin[]; points: Point[]; frame: TwinFrame; switches: SwitchStates; point?: string }>()
const emit = defineEmits<{ choose: [id: string]; pick: [id: string] }>()
const canvas = ref<HTMLCanvasElement>()
const focused = ref<string>()
const selected = computed(() => findDevice(props.view.device))
const model = computed(() => props.view.device || props.view.zone)
const title = computed(() => selected.value ? selected.value.name + (isDistributionProject ? '' : ' · ' + selected.value.model) : zones[props.view.zone])
const fallback = ref(false)
const ready = ref(false)
const moving = ref(false)
const labels = ref(true)
const orbiting = ref(false)
const hasRotors = ref(false)
const spinning = ref(false)
const top = ref(false)
const scale = ref(1)
const azimuth = ref(0)
const detail = computed(() => !!viewedDevice(props.view))
const levels = { compact: '精简', normal: '常用', full: '详细' } as const
type Density = keyof typeof levels
const densityKey = 'huineng.twin-density.v1'
const saved = readNavPreference(densityKey)
const density = ref<Density>(saved === 'full' || saved === 'compact' ? saved : 'normal')
function setDensity(level: Density) {
  density.value = level
  labels.value = true
  saveNavPreference(densityKey, level)
}
const width = ref(0), height = ref(0)
const projections = shallowRef<Projection[]>([])
const compact = computed(() => width.value < 660 || height.value < 400)
const byId = computed(() => new Map(props.pins.map(pin => [pin.id, pin])))
const expanded = computed(() => labels.value && density.value !== 'compact' && props.pins.some(pin => pin.rows?.length))
const useCards = computed(() => expanded.value && width.value >= 620 && height.value >= 330)
const useRail = computed(() => expanded.value && (fallback.value || (ready.value && !useCards.value)))
const hovered = ref<string>()
const cards = computed(() => {
  if (!useCards.value || density.value === 'compact') return []
  const rows = Object.fromEntries(props.pins.map(p => [p.id, p.rows?.length ?? 0]))
  const positions = layoutCallouts(projections.value.filter(p => byId.value.has(p.id)), width.value, height.value, density.value, rows, detail.value)
  return positions.map(p => {
    const pin = byId.value.get(p.id)!
    const active = props.point && (props.point === pin.point || pin.rows?.some(row => row.point === props.point))
    return { ...p, pin, hot: hovered.value === p.id || focused.value === p.id || active }
  })
})
const visiblePins = computed(() => {
  if (useCards.value) return []
  const visible = projections.value.filter(p => byId.value.has(p.id))
  return layoutLabels(visible, width.value, height.value, compact.value, detail.value).map(p => {
    const entry = byId.value.get(p.id)!
    const pin = entry.rows?.find(row => row.point === props.point) ?? entry
    return { ...p, pin }
  })
})
function activate(id: string, point?: string) {
  if (detail.value && point) emit('pick', point)
  else emit('choose', id)
}
function leader(p: ReturnType<typeof layoutCallouts>[number]) {
  const bend = Math.max(-22, Math.min(22, (p.x - p.endX) / 3))
  return 'M' + p.x + ' ' + p.y + 'L' + (p.endX + bend) + ' ' + p.endY + 'H' + p.endX
}
const switchState = computed(() => selected.value && props.switches[selected.value.id])
const north = computed(() => ({ transform: 'rotate(' + (azimuth.value * 180 / Math.PI) + 'deg)' }))
const showPins = computed(() => !fallback.value && ready.value && !moving.value && !inspected.value && labels.value && props.pins.length > 0)
let viewer: ReturnType<typeof mountViewer> | undefined
const { inspected, index, inspect, pages, syncView } = useInstruments(props,
  () => viewedDevice(props.view), () => props.view.instance ?? model.value, () => fallback.value ? undefined : viewer)
let alive = true
function project(points: Projection[], radians: number, zoom: number) {
  if (!canvas.value) return
  const w = canvas.value.clientWidth, h = canvas.value.clientHeight
  azimuth.value = radians
  scale.value = zoom
  width.value = w
  height.value = h
  projections.value = points
  ready.value = true
}
function showStill() {
  if (!alive) return
  fallback.value = true
  moving.value = false
  orbiting.value = false
}
function loadModel() {
  if (!viewer || fallback.value) return
  top.value = false
  projections.value = []
  hovered.value = undefined
  focused.value = undefined
  try { viewer.setView(props.view, props.switches); syncView() }
  catch (error) { console.error('三维场景加载失败', error); showStill() }
}
function toggleTop() {
  if (inspected.value) inspect()
  top.value = !top.value
  viewer?.reset(top.value)
}
function reset() {
  if (inspected.value) inspect()
  top.value = false
  viewer?.reset()
}
function rotate() {
  if (top.value) reset()
  orbiting.value = viewer?.orbit() ?? false
}
function arrow(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key === 'Escape' && inspected.value) { inspect(); return }
  switch (event.key) {
    case 'ArrowLeft': viewer?.nudge(-Math.PI / 12); break
    case 'ArrowRight': viewer?.nudge(Math.PI / 12); break
    case 'ArrowUp': case '+': case '=': viewer?.zoom(1.2); break
    case 'ArrowDown': case '-': viewer?.zoom(1 / 1.2); break
    case 'Home': reset(); break
    default: return
  }
  event.preventDefault()
}
onMounted(async () => {
  try {
    const runtime = await import('./viewer')
    if (!alive || !canvas.value) return
    if (!canvas.value.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' })) {
      showStill()
      return
    }
    viewer = runtime.mountViewer(canvas.value, {
      pose: project, inspect, choose: id => emit('choose', id), hover: id => { focused.value = id },
      moving: value => { moving.value = value },
      rotors: (available, enabled) => { hasRotors.value = available; spinning.value = enabled },
      stop: () => { orbiting.value = false }, lost: showStill,
    })
    viewer.setCallouts(expanded.value)
    loadModel()
  } catch (error) { console.error('三维渲染未就绪', error); showStill() }
})
watch([model, () => props.view.instance], loadModel, { flush: 'post' })
watch(expanded, enabled => viewer?.setCallouts(enabled))
watch(() => props.switches, switches => viewer?.setSwitches(switches))
onBeforeUnmount(() => { alive = false; viewer?.dispose() })
</script>

<template>
  <section class="tv-stage" :class="{ 'tv-with-rail': useRail }" :aria-label="title + '三维场景'" :data-view="model" :data-route-motion="'off'">
    <div class="tv-bar">
      <template v-if="selected && !isDistributionProject">
        <button type="button" class="tv-campus-link" @click="emit('choose', 'campus')">厂区全景</button>
        <ChevronRight :size="14" class="tv-campus-link tv-sep" />
      </template>
      <button v-if="selected" type="button" class="tv-back" @click="emit('choose', view.zone)">
        <ArrowLeft :size="15" />{{ zones[view.zone] }}
      </button>
      <template v-if="selected">
        <ChevronRight :size="14" class="tv-sep" />
        <b class="tv-current">{{ selected.name }}</b><span v-if="!isDistributionProject" class="tv-model">{{ selected.model }}</span>
        <span v-if="switchState != null" class="tv-switch" :data-closed="switchState" :title="frame.hint(selected.id + '.s')">{{ switchState ? '合闸' : '分闸' }}</span>
      </template>
      <nav v-else-if="isEnergyProject" aria-label="三维场景">
        <button type="button" aria-pressed="true" :data-zone="view.zone" @click="reset">{{ zones[view.zone] }}</button>
      </nav>
      <nav v-else-if="isDistributionProject" aria-label="三维场景">
        <button type="button" aria-pressed="true" data-zone="power" @click="reset">配电房全景</button>
        <span class="tv-model">10 kV / 0.4 kV</span>
      </nav>
      <nav v-else aria-label="三维场景">
        <button v-for="(name, key) in zones" :key="key" type="button" :aria-pressed="view.zone === key"
          :data-zone="key" @click="view.zone === key ? reset() : emit('choose', key)">{{ name }}</button>
      </nav>
      <SimulationSwitchButton v-if="detail" :point-id="viewedDevice(view) + '.s'" />
      <button v-if="detail && pages.length" type="button" class="tv-instrument" :aria-pressed="!!inspected"
        @click="inspect(inspected ? undefined : viewedDevice(view))">仪表</button>
    </div>
    <div class="tv-field" :data-camera-moving="moving" :class="{ inspecting: !!inspected, compact, 'is-ready': ready && !fallback }">
      <img v-if="fallback || !ready" class="tv-poster" :src="'/twin-preview/' + previewId(model) + '.webp'" :alt="title" />
      <canvas v-show="!fallback" ref="canvas" tabindex="0" :aria-label="title + '，方向键旋转或缩放，Home 复位'"
        :class="{ 'is-hot': focused }" @keydown="arrow" @pointerdown="top = false" />
      <div v-if="showPins" class="tv-annotations">
        <svg class="tv-leaders" width="100%" height="100%" aria-hidden="true">
          <g v-for="p in cards" :key="p.id" :data-anchor="p.id" :data-condition="p.pin.state" :class="{ hot: p.hot }">
            <path :d="leader(p)" />
            <circle :cx="p.x" :cy="p.y" r="8" fill="currentColor" opacity=".26"/>
            <circle :cx="p.x" :cy="p.y" r="3.4" fill="currentColor" stroke="#f7fcff" stroke-width="1.3"/>
          </g>
          <g v-for="p in visiblePins" :key="p.id" :data-anchor="p.id" :data-condition="p.pin.state" :class="{ hot: focused === p.id || !!point && p.pin.point === point }">
            <line v-if="!p.dot" :x1="p.x" :y1="p.y" :x2="p.cx" :y2="p.endY"/>
            <circle :cx="p.x" :cy="p.y" r="8" fill="currentColor" opacity=".26" />
            <circle :cx="p.x" :cy="p.y" r="3.4" fill="currentColor" stroke="#f7fcff" stroke-width="1.3" />
          </g>
        </svg>
        <TwinCallout v-for="p in cards" :key="p.id" :pin="p.pin" :point="point" :frame="frame" :limit="p.limit" :detail="detail"
          :hot="hovered === p.id || focused === p.id"
          :style="{ transform: 'translate3d(' + Math.round(p.left) + 'px,' + Math.round(p.top) + 'px,0)', width: p.width + 'px', height: p.height + 'px' }"
          @pointerenter="hovered = p.id" @pointerleave="hovered = undefined"
          @choose="id => emit('choose', id)" @pick="id => emit('pick', id)" />
        <button v-for="p in visiblePins" :key="p.id" type="button" class="tv-pin" :class="{ hot: focused === p.id, dot: p.dot }"
          :data-condition="p.pin.state" :data-pin="detail && p.pin.point || p.id" :title="[p.pin.name, frame.hint(p.pin.point)].filter(Boolean).join(' · ')"
          :aria-pressed="detail ? point === p.pin.point : undefined"
          :aria-label="p.pin.name + ' ' + p.pin.value"
          :style="{ transform: 'translate3d(' + p.cx + 'px,' + p.cy + 'px,0) translate(-50%,' + (p.dot ? '-50%' : '0') + ')' }"
          @click="activate(p.id, p.pin.point)">
          <span>{{ compact && p.id === 'hv-spare' ? '高压备用柜' : p.pin.name }}</span><b>{{ p.pin.value }}</b><ChevronRight v-if="!detail" :size="13"/>
        </button>
      </div>
      <Transition name="meter">
        <MeterPanel v-if="inspected" :id="inspected" :frame="frame" :pages="pages" :index="index" :bit="switches[inspected]"
          @change="index = $event" @close="inspect()" />
      </Transition>
      <div v-if="ready && !fallback" class="tv-compass" aria-hidden="true">
        <span :style="north"><i>N</i><svg viewBox="0 0 24 26"><path d="M12 0 20 23 12 18Z" fill="#65cdfa"/><path d="M12 0 4 23 12 18Z" fill="#e4f5ff"/></svg></span>
      </div>
      <div v-if="ready && !fallback" class="tv-tools" role="group" aria-label="三维视角">
        <button type="button" title="放大" aria-label="放大" :disabled="scale >= 3.59" @click="viewer?.zoom(1.22)"><Plus /></button>
        <button type="button" title="缩小" aria-label="缩小" :disabled="scale <= .56" @click="viewer?.zoom(1 / 1.22)"><Minus /></button>
        <button type="button" title="复位" aria-label="复位" @click="reset"><Crosshair /></button>
        <button type="button" :title="top ? '立体视角' : '俯视'" :aria-label="top ? '立体视角' : '俯视'" :aria-pressed="top" @click="toggleTop">
          <Box v-if="top" /><MapIcon v-else />
        </button>
        <button type="button" :title="orbiting ? '暂停旋转' : '自动旋转'" :aria-label="orbiting ? '暂停旋转' : '自动旋转'" :aria-pressed="orbiting" @click="rotate">
          <Pause v-if="orbiting"/><Rotate3d v-else/>
        </button>
        <button v-if="hasRotors" type="button" :aria-pressed="spinning" aria-label="风扇负荷联动示意"
          :title="(spinning ? '暂停' : '开启') + '风扇负荷联动示意（依据空调回路功率、流量和开关状态）'"
          @click="viewer?.setRotors(!spinning)"><Fan /></button>
        <button v-if="pins.length && !inspected" type="button" :title="labels ? '隐藏标签' : '显示标签'" :aria-label="labels ? '隐藏标签' : '显示标签'"
          :aria-pressed="labels" @click="labels = !labels"><Eye v-if="labels" /><EyeOff v-else /></button>
      </div>
    </div>
    <div v-if="useRail" :key="model" class="tv-reading-rail" role="region" aria-label="场景测点">
      <TwinCallout v-for="pin in pins" :key="pin.id" :pin="pin" :point="point" :frame="frame" :detail="detail" rail
        :limit="density === 'full' ? 8 : 4"
        @choose="id => emit('choose', id)" @pick="id => emit('pick', id)" />
    </div>
    <div class="tv-foot">
      <div v-if="pins.length" class="tv-density" role="group" aria-label="测点显示密度">
        <span>测点</span>
        <button v-for="(label, level) in levels" :key="level" type="button" :data-density="level"
          :aria-pressed="labels && density === level" @click="setDensity(level)">{{ label }}</button>
      </div>
      <span v-if="fallback" class="tv-hint">静态预览 · WebGL 不可用</span>
      <span v-else class="tv-hint"><Mouse :size="14" /><span>拖动旋转　滚轮缩放</span><span>双指缩放</span></span>
      <div v-if="pins.length && labels && !fallback" class="tv-key">
        <span data-condition="good">正常</span><span data-condition="alarm">越限</span><span data-condition="empty">无数据</span>
      </div>
      <span v-else-if="ready && !fallback" class="tv-tag">{{ Math.round(scale * 100) }}%</span>
    </div>
  </section>
</template>

<style scoped>
@container tv-stage (width < 358px) {
  .tv-bar:has(.sim-switch-open) .tv-back { font-size: 0; gap: 0; }
}
</style>
