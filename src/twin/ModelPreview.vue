<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { Crosshair, Download, LoaderCircle, Minus, Pause, Play, Plus, Rotate3d } from 'lucide-vue-next'
import { modelLibrary, modelView, partLocations, type LibraryModel } from './modelLibrary'
import type { mountViewer, Projection } from './viewer'
import type { Point } from '../model'
import type { SwitchStates, TwinFrame } from './catalog'
import MeterPanel from './MeterPanel.vue'
import { useInstruments } from './useInstruments'
import { previewId } from '../distributionRoom'

const props = defineProps<{ model: LibraryModel; part?: string; switches: SwitchStates; points: Point[]; frame: TwinFrame }>()
const emit = defineEmits<{ select: [id: string]; 'clear-part': []; static: [] }>()
const canvas = ref<HTMLCanvasElement>()
const hover = ref<string>()
const moving = ref(false)
const projected = shallowRef<Projection[]>([])
const marker = computed(() => {
  if (!props.part || !canvas.value || !ready.value || still.value || moving.value || inspected.value) return
  const p = projected.value.find(item => item.id === props.part)
  if (p && p.x >= 0 && p.x <= canvas.value.clientWidth && p.y >= 0 && p.y <= canvas.value.clientHeight) return p
})
const target = computed(() => hover.value?.startsWith('meter:') ? '查看仪表' : hover.value && modelLibrary.find(item => item.id === hover.value)?.name)
const still = ref(false)
const ready = ref(false)
const zoom = ref(100)
const rotating = ref(false)
const hasRotors = ref(false)
const spinning = ref(false)
const saving = ref(false)
const failed = ref(false)
let viewer: ReturnType<typeof mountViewer> | undefined
const { inspected, index, inspect, pages, syncView } = useInstruments(props,
  () => props.model.device, () => props.model.id, () => still.value ? undefined : viewer)
let active = true

function fallback() {
  still.value = true
  moving.value = false
  emit('static')
  rotating.value = false
  hover.value = undefined
}
function render() {
  if (!viewer || still.value) return
  projected.value = []
  hover.value = undefined
  try { viewer.setView(modelView(props.model), props.switches, partLocations[props.model.id]); syncView() }
  catch (error) { console.error('模型预览失败', error); fallback() }
}
function reset(direction: boolean | 'front' = false) {
  if (inspected.value) inspect()
  if (!direction) emit('clear-part')
  viewer?.reset(direction)
}
function arrow(event: KeyboardEvent) {
  if (event.altKey || event.metaKey || event.ctrlKey || still.value) return
  switch (event.key) {
    case 'ArrowLeft': viewer?.nudge(-Math.PI / 12); break
    case 'ArrowRight': viewer?.nudge(Math.PI / 12); break
    case 'ArrowUp': case '+': case '=': viewer?.zoom(1.2); break
    case 'ArrowDown': case '-': viewer?.zoom(1 / 1.2); break
    case 'Home': reset(); break
    case 'Escape': if (inspected.value) inspect(); else emit('clear-part'); break
    default: return
  }
  event.preventDefault()
}
async function download() {
  if (saving.value) return
  const item = props.model
  saving.value = true
  failed.value = false
  try {
    const { exportModel } = await import('./exportModel')
    const blob = await exportModel(item)
    if (!active) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = item.id + '.glb'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  } catch (error) {
    console.error('模型导出失败', error)
    failed.value = item.id === props.model.id
  } finally { saving.value = false }
}
onMounted(async () => {
  try {
    const runtime = await import('./viewer')
    if (!active || !canvas.value) return
    if (!canvas.value.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' })) {
      fallback()
      return
    }
    viewer = runtime.mountViewer(canvas.value, {
      pose: (points, _, scale) => {
        projected.value = points
        ready.value = true
        zoom.value = Math.round(scale * 100)
      },
      inspect, choose: id => emit('select', id),
      moving: value => { moving.value = value },
      rotors: (available, enabled) => { hasRotors.value = available; spinning.value = enabled },
      hover: id => { hover.value = id },
      stop: () => { rotating.value = false },
      lost: fallback,
    }, 'library')
    render()
  } catch (error) { console.error('三维渲染未就绪', error); fallback() }
})
watch(() => props.switches, states => viewer?.setSwitches(states))
watch(() => props.part, part => {
  if (!part) { viewer?.locate(''); return }
  if (inspected.value) inspect()
  // In reduced-motion mode the camera moves immediately, but the new screen
  // coordinates arrive on the next paint. Do not expose a stale pick target.
  projected.value = []
  viewer?.locate(part)
})
// The parts and readings below the canvas can change the available height.
watch(() => props.model.id, () => { failed.value = false; render() }, { flush: 'post' })
onBeforeUnmount(() => { active = false; viewer?.dispose() })
</script>

<template>
  <section class="mp-stage" :aria-label="model.name + '模型预览'" :data-renderer="still ? 'static' : ready ? 'webgl' : 'loading'" data-route-motion="off">
    <div class="mp-viewport" :data-camera-moving="moving" :class="{ inspecting: !!inspected }">
      <canvas ref="canvas" v-show="!still" :class="{ 'mp-pick': target }" :aria-label="model.name + '，左右键旋转、上下键缩放、Home 复位'" tabindex="0" @keydown="arrow" />
      <img v-if="still || !ready" :src="(still ? '/twin-preview/' : '/twin-tiles/') + previewId(model.id) + '.webp'" :alt="model.name" />
      <div v-if="marker" class="mp-marker" :class="{ below: marker.y < 62 }" :data-part-marker="marker.id"
        :style="{ '--part-x': marker.x + 'px', '--part-y': marker.y + 'px' }">
        <i></i><b>{{ marker.id }}</b>
      </div>
      <button v-if="model.device && pages.length" v-show="!inspected" class="mp-inspect" type="button" @click="inspect(model.device)">查看仪表</button>
      <button v-if="hasRotors && !still && !inspected" class="mp-rotors" type="button"
        :aria-pressed="spinning" :title="spinning ? '暂停叶轮动画，转速仅供示意' : '播放叶轮动画，转速仅供示意'"
        @click="viewer?.setRotors(!spinning)">
        <Pause v-if="spinning" :size="14" /><Play v-else :size="14" />{{ spinning ? '暂停动画' : '叶轮动画' }}
      </button>
      <Transition name="meter">
        <MeterPanel v-if="inspected" :id="inspected" :frame="frame" :pages="pages" :index="index" :bit="switches[inspected]"
          @change="index = $event" @close="inspect()" />
      </Transition>
      <span v-if="target && !part && !inspected && !moving" class="mp-target">{{ target }}</span>
    </div>
    <div class="mp-bar">
      <template v-if="!still">
        <button type="button" aria-label="复位" title="复位" @click="reset()"><Crosshair :size="16" /></button>
        <button type="button" @click="reset('front')">正视</button>
        <button type="button" @click="reset(true)">俯视</button>
        <button type="button" :aria-pressed="rotating" aria-label="自动旋转" :title="rotating ? '暂停旋转' : '自动旋转'" @click="rotating = viewer?.orbit() ?? false">
          <Pause v-if="rotating" :size="16" /><Rotate3d v-else :size="17" />
        </button>
        <i></i>
        <button type="button" aria-label="缩小" title="缩小" :disabled="zoom <= 55" @click="viewer?.zoom(1 / 1.2)"><Minus :size="16" /></button>
        <span class="mp-scale">{{ zoom }}%</span>
        <button type="button" aria-label="放大" title="放大" :disabled="zoom >= 600" @click="viewer?.zoom(1.2)"><Plus :size="16" /></button>
      </template>
      <span v-else>静态预览</span>
      <button type="button" class="mp-save" title="导出 GLB 模型" aria-label="导出 GLB 模型" :disabled="saving" @click="download">
        <LoaderCircle v-if="saving" :size="15" /><Download v-else :size="15" /><span>GLB</span>
      </button>
    </div>
    <span v-if="failed" role="alert" class="mp-error">导出失败，请重试</span>
  </section>
</template>

<style scoped>
.mp-stage {
  container: preview / inline-size; position: absolute; inset: 0; display: grid;
  grid-template-rows: minmax(0, 1fr) auto; color: var(--theme-text-muted);
  background: radial-gradient(ellipse at 50% 45%, color-mix(in srgb, var(--theme-link) 10%, transparent), transparent 75%), var(--ml-tile);
}
.mp-viewport .mp-inspect { position: absolute; left: 10px; top: 10px; border-radius: var(--ml-control); border: 1px solid var(--ml-line); background: var(--theme-surface-raised); color: var(--theme-link); padding: 5px 9px; font-size: 13px; }
.mp-viewport .mp-rotors {
  position: absolute; right: 10px; top: 10px; display: flex; align-items: center; gap: 5px;
  border-radius: var(--ml-control); border: 1px solid var(--ml-line); background: var(--theme-surface-raised);
  color: var(--theme-link); padding: 5px 9px; font-size: 13px; cursor: pointer;
}
.mp-viewport .mp-inspect:hover, .mp-viewport .mp-rotors:hover { border-color: currentColor; }
.mp-viewport { position: relative; min-height: 0; overflow: hidden; }
.mp-viewport canvas, .mp-viewport img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
.mp-viewport canvas { cursor: grab; touch-action: none; }
.mp-viewport canvas:active { cursor: grabbing; }
.mp-viewport canvas.mp-pick { cursor: pointer; }
.mp-viewport img { object-fit: contain; pointer-events: none; }
.mp-marker { position: absolute; inset: 0; pointer-events: none; }
@media (prefers-reduced-motion: no-preference) {
  .mp-marker { animation: marker-arrive 180ms ease-out; }
  @keyframes marker-arrive { from { opacity: 0; } to { opacity: 1; } }
}
.mp-marker i {
  position: absolute; left: var(--part-x); top: var(--part-y); transform: translate(-50%, -50%);
  width: 12px; height: 12px; box-sizing: border-box; border-radius: 50%;
  border: 2px solid white; background: #0d8cf6; box-shadow: 0 0 0 5px #0b83fc56, 0 1px 6px #051e35a8;
}
.mp-marker::before {
  content: ''; position: absolute; left: var(--part-x); top: calc(var(--part-y) - 27px);
  height: 27px; width: 1px; background: white; box-shadow: 1px 0 2px #071625;
}
.mp-marker b {
  position: absolute; left: clamp(57px, var(--part-x), 100% - 57px); top: calc(var(--part-y) - 24px);
  transform: translate(-50%, -100%); border-radius: var(--ml-control); padding: 5px 9px; line-height: 18px;
  background: #0b2a46f5; border: 1px solid #71caff; color: white; font-size: 13px; white-space: nowrap;
}
.mp-marker.below::before { top: var(--part-y); }
.mp-marker.below b { top: calc(var(--part-y) + 24px); transform: translateX(-50%); }
.mp-target, .mp-error {
  position: absolute; left: 50%; top: 8px; transform: translateX(-50%); pointer-events: none;
  border-radius: var(--ml-control); padding: 4px 10px; background: var(--theme-surface-raised); color: var(--theme-text);
}
.mp-error { color: var(--theme-danger); }
.mp-bar {
  display: flex; gap: 3px; padding: 5px 10px; align-items: center;
  border-top: 1px solid var(--ml-line); font-size: 13px;
}
.mp-bar button {
  height: 30px; min-width: 30px; display: inline-flex; align-items: center; justify-content: center;
  background: transparent; color: var(--theme-text); font: inherit; cursor: pointer; padding: 0 7px;
  border: 0; border-radius: var(--ml-control); gap: 5px; white-space: nowrap;
}
.mp-stage :focus-visible { outline: 2px solid var(--theme-focus); outline-offset: -2px; }
.mp-bar button:is(:hover, [aria-pressed=true]):enabled { color: var(--theme-link); background: var(--theme-accent-soft); }
.mp-bar button:disabled { opacity: .45; cursor: default; }
.mp-scale { min-width: 43px; text-align: center; }
.mp-bar i { height: 16px; margin: 0 5px; width: 1px; background: var(--ml-line); }
.mp-bar .mp-save { margin-left: auto; color: var(--theme-link); }
@container preview (width < 420px) {
  .mp-bar { gap: 1px; padding: 4px; }
  .mp-bar button { padding-inline: 5px; }
  .mp-bar i { margin: 0 2px; }
}
@container preview (width < 330px) {
  .mp-scale, .mp-bar i { display: none; }
}
@container preview (width < 277px) {
  .mp-save span { display: none; }
}
</style>
