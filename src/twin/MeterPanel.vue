<script setup lang="ts">
import SimulationSwitchButton from '../SimulationSwitchButton.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import { meterName, type MeterPage } from './meterReadings'
import { sampleClock, type TwinFrame } from './catalog'
import { sourceBadge } from '../readingEvidence'

const props = defineProps<{ id: string; frame: TwinFrame; pages: MeterPage[]; index: number; bit?: 0 | 1 }>()
const emit = defineEmits<{ close: []; change: [index: number] }>()
const root = ref<HTMLElement>()
const previous = document.activeElement
const page = computed(() => props.pages[props.index] ?? props.pages[0])
const latest = computed(() => Math.max(0, ...(page.value?.rows ?? []).map(row => row.time ?? 0)))
function turn(step: number) {
  if (props.pages.length > 1) emit('change', (props.index + props.pages.length + step) % props.pages.length)
}
onMounted(() => root.value?.focus({ preventScroll: true }))
onBeforeUnmount(() => {
  if (previous instanceof HTMLElement && root.value?.contains(document.activeElement)) previous.focus({ preventScroll: true })
})
</script>

<template>
  <section ref="root" class="meter-loupe" role="dialog" :aria-label="meterName(id) + '仪表读数'" tabindex="-1"
    @keydown.esc.stop.prevent="emit('close')" @keydown.left.prevent="turn(-1)" @keydown.right.prevent="turn(1)">
    <div class="meter-top"><strong>{{ meterName(id) }}</strong>
      <span v-if="bit !== undefined" :data-bit="bit" :title="frame.hint(id + '.s')">{{ bit ? '合闸' : '分闸' }}</span>
      <SimulationSwitchButton :point-id="id + '.s'" />
      <button type="button" aria-label="关闭仪表" @click="emit('close')"><X :size="17" /></button>
    </div>
    <div class="meter-face" :class="{ dim: !latest }">
      <div class="meter-title"><b>{{ page?.title || '仪表' }}</b><span v-if="sourceBadge(frame.source)">{{ sourceBadge(frame.source) }}</span>
        <time>{{ latest ? '最近 ' + sampleClock(latest) : '无有效读数' }}</time>
      </div>
      <small v-if="frame.issues.has(id + '.s')" class="meter-issue">开关 {{ id }}.s · {{ frame.issues.get(id + '.s') }}</small>
      <div v-for="row in page?.rows" :key="row.point" class="meter-line" :data-status="row.state" :data-reading="row.point" :title="frame.hint(row.point)">
        <span>{{ row.name }}</span><b>{{ row.value }}</b>
        <small v-if="frame.issues.has(row.point)" class="meter-issue">{{ row.point }} · {{ frame.issues.get(row.point) }}</small>
      </div>
    </div>
    <div v-if="pages.length > 1" class="meter-nav">
      <button type="button" aria-label="仪表上一页" @click="turn(-1)"><ChevronLeft :size="15" />上一页</button>
      <span>{{ index + 1 }} / {{ pages.length }}</span>
      <button type="button" aria-label="仪表下一页" @click="turn(1)">下一页<ChevronRight :size="15" /></button>
    </div>
  </section>
</template>

<style>
@container tv-stage (min-width: 620px) {
  .tv-field.inspecting .tv-poster { left: 334px; width: calc(100% - 366px); }
}
@container preview (min-width: 620px) {
  .mp-stage .mp-viewport.inspecting img { left: 334px; width: calc(100% - 334px); }
}
@container tv-stage (width < 620px) {
  .tv-field.inspecting .tv-poster { top: 160px; height: calc(100% - 160px); }
}
@container preview (width < 620px) {
  .mp-stage .mp-viewport.inspecting img { top: 160px; height: calc(100% - 160px); }
}
</style>
<style scoped>
.meter-loupe {
  --meter-offset: translateX(-12px);
  position: absolute; z-index: 9; inset: 10px auto auto 10px; box-sizing: border-box; padding: 0 10px 10px;
  width: min(322px, 100% - 20px); max-height: calc(100% - 20px); overflow: auto; touch-action: pan-y;
  color: #eef6ff; border: 1px solid #607a91; border-radius: 6px; background: #243647;
  box-shadow: 0 5px 22px #04122150, inset 0 1px #ffffff14; font-size: 13px; line-height: 1.25;
  font-variant-numeric: tabular-nums; outline: none;
}
.meter-leave-active { pointer-events: none; }
@media (prefers-reduced-motion: no-preference) {
  .meter-enter-active { transition: opacity 180ms ease-out, transform 240ms cubic-bezier(.2,.7,.2,1); }
  .meter-leave-active { transition: opacity 120ms ease-in, transform 140ms ease-in; }
  :root:not([data-motion="reduce"]) :is(.meter-enter-from, .meter-leave-to) {
    opacity: 0; transform: var(--meter-offset);
  }
}
.meter-top, .meter-nav, .meter-line, .meter-title { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.meter-top { min-height: 38px; }
.meter-top strong { margin-right: auto; font-size: 14px; min-width: 0; }
.meter-top span { display: inline-flex; align-items: center; gap: 5px; color: #ffc16a; flex: none; }
.meter-top span[data-bit="1"] { color: #49ebbd; }
.meter-top span::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 6px currentColor; }
.meter-face { padding: 7px 10px 5px; background: #062332; border: 1px solid #466578; color: #a3e7fa; box-shadow: inset 0 2px 5px #02151e; }
.meter-title { padding-bottom: 5px; color: #85c7d9; }
.meter-title time, .meter-nav span { font: 13px Consolas, monospace; }
.meter-line { min-height: 36px; border-top: 1px solid #20404d; }
.meter-line[data-status="empty"] { flex-wrap: wrap; gap: 0 6px; padding-top: 4px; }
.meter-issue { display: block; flex: 0 0 100%; font-size: 12px; color: #ffca8b; line-height: 1.45; padding-bottom: 4px; overflow-wrap: anywhere; }
.meter-line b { color: #affff1; font: bold clamp(16px, 4cqw, 22px) Consolas, monospace; }
.meter-line[data-status="alarm"] b { color: #ffb076; }
.meter-line[data-status="empty"] b, .meter-face.dim .meter-title { color: #a8bbcb; }
.meter-nav { margin-top: 8px; }
.meter-loupe button { display: inline-flex; align-items: center; justify-content: center; height: 28px; min-width: 27px; gap: 4px; color: #f1f6ff; background: none; border: none; }
.meter-nav button { padding: 0 7px; border: 1px solid #617789; background: #32495b; }
.meter-loupe button:hover { background: #456782; }
@container (width < 620px) {
  .meter-loupe { --meter-offset: translateY(-8px); padding: 0 6px 6px; inset: 4px 0 auto; margin-inline: auto; max-height: 155px; width: min(350px, 100% - 12px); }
  .meter-face { padding: 2px 7px; }
  .meter-top { min-height: 28px; }
  .meter-title { padding-block: 2px; font-size: 12px; }
  .meter-line { min-height: 20px; font-size: 12px; }
  .meter-nav { margin-top: 4px; }
  .meter-nav button { height: 24px; font-size: 12px; }
}
</style>
