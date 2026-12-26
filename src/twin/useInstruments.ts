import { computed, ref, watch } from 'vue'
import type { Point } from '../model'
import type { TwinFrame } from './catalog'
import { meterName, meterPages, type MeterPage } from './meterReadings'
import type { mountViewer } from './viewer'

export function useInstruments(props: { points: Point[]; frame: TwinFrame },
  current: () => string | undefined, model: () => string, viewer: () => ReturnType<typeof mountViewer> | undefined) {
  const inspected = ref('')
  const index = ref(0)
  const active = computed(() => inspected.value || current())
  const available = computed(() => new Set(props.points.map(point => point.id.split('.')[0]).filter(meterName)))
  const pages = computed(() => active.value ? meterPages(active.value, props.points, props.frame.values) : [])
  const page = computed(() => pages.value[index.value] ?? pages.value[0])
  const readings = computed(() => {
    const result = new Map<string, MeterPage>()
    for (const id of available.value) {
      if (current() && current() !== id) continue
      const item = id === active.value ? page.value : meterPages(id, props.points, props.frame.values)[0]
      if (item) result.set(id, item)
    }
    return result
  })
  function inspect(id?: string) {
    if (id && !available.value.has(id)) return
    index.value = 0
    if (inspected.value === (id ?? '')) return
    inspected.value = id ?? ''
    viewer()?.inspectScreen(inspected.value)
  }
  function updateScreens() { viewer()?.setReadings(readings.value, props.frame.values) }
  function syncView() {
    updateScreens()
    // The instrument can be opened while the viewer module is still loading.
    if (inspected.value) viewer()?.inspectScreen(inspected.value)
  }
  // setView takes over camera motion. Do not also fly back to the old device.
  watch(model, () => { inspected.value = ''; index.value = 0 })
  watch(available, ids => { if (inspected.value && !ids.has(inspected.value)) inspect() })
  watch(readings, updateScreens, { flush: 'post' })
  return { inspected, index, inspect, pages, page, syncView }
}
