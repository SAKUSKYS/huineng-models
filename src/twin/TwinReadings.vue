<script setup lang="ts">
import SearchHit from '../SearchHit.vue'
import { computed, nextTick, ref, watch } from 'vue'
import { ChevronRight, Search } from 'lucide-vue-next'
import type { Point, Telemetry } from '../model'
import { followLink, routeHref, useMonitorQuery } from '../navigation'
import { allows, canOpen, canReadHistory } from '../permissions'
import { isDistributionProject } from '../projectProfile'
import { platformRouteRestriction } from '../platformAuthorization'
import { qualityText } from '../useWorkbench'
import { healthLabel, sourceBadge } from '../readingEvidence'
import { energyEquipment, equipment, findDevice, sampleClock, viewedDevice, type TwinFrame, type Zone } from './catalog'
import { groupReadings, pointName } from './readingGroups'
import TwinTrend from './TwinTrend.vue'

const props = defineProps<{
  points: Point[]
  frame: TwinFrame
  telemetry?: Telemetry
  telemetryError: boolean
  zone: Zone
  device?: string
  point?: string
}>()
defineEmits<{ pick: [id: string] }>()

const deviceId = computed(() => viewedDevice(props) ?? '')
const campus = computed(() => props.zone === 'campus' && !deviceId.value)
const factory = computed(() => props.zone === 'factory' && !deviceId.value)
const delivery = computed(() => props.telemetry?.delivery)
const available = computed(() => props.frame.active)
const energy = computed(() => {
  const frame = props.telemetry?.energy
  if (available.value && frame && frame.timestamp === delivery.value?.sentAt) return frame
})
const byId = computed(() => new Map(props.points.map(row => [row.id, row])))
function valid(item: Point) {
  return props.frame.values.has(item.id)
}
function reading(id: string) {
  const item = props.frame.values.get(id)
  if (item) return item.value ?? undefined
  // An older gateway may provide only an energy frame. A declared point
  // with bad quality must stay empty, even if the frame has a number.
  if (byId.value.has(id)) return
  if (id === 'pv1.p') return energy.value?.solarKw
  if (id === 'ess1.p') return energy.value?.batteryKw
  if (id === 'ess1.soc') return energy.value?.soc
}
const numberFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 3 })
function display(value?: number, id?: string) {
  if (value === undefined || !Number.isFinite(value)) return '—'
  if (id?.endsWith('.s')) return value === 1 ? '合闸' : value === 0 ? '分闸' : '—'
  if (id && byId.value.get(id)?.unit === 'kV') return value.toFixed(2)
  return numberFormat.format(value)
}
const scope = computed(() => props.points.filter(item => {
  const code = item.id.split('.')[0]
  return deviceId.value ? code === deviceId.value : campus.value || findDevice(code)?.zone === props.zone
}))
const alarms = computed(() => scope.value.filter(item => valid(item) && item.quality === 'alarm'))
const validCount = computed(() => scope.value.filter(valid).length)

// Shares are defined only for production circuits, never the PV or storage feeders.
const circuits = equipment.filter(item => item.zone === 'factory')
const branches = computed(() => circuits.map(item => ({
  id: item.id, name: item.name.replace(/回路$/, ''), kw: reading(item.id + '.p'),
})))
const total = computed(() => {
  const values = branches.value.map(entry => entry.kw)
  if (values.length && values.every((kw): kw is number => kw !== undefined)) return values.reduce((sum, kw) => sum + kw, 0)
})
const shares = computed(() => {
  const sum = total.value
  const positive = sum !== undefined && sum > 0 && branches.value.every(entry => entry.kw! >= 0)
  return branches.value.map(item => ({ ...item, percent: positive ? item.kw! / sum * 100 : undefined }))
})
const primaryId = computed(() => {
  if (factory.value) return ''
  if (!deviceId.value) return 'in1.p'
  if (props.point && scope.value.some(row => row.id === props.point)) return props.point
  return deviceId.value + '.' + (findDevice(deviceId.value)?.key ?? 'p')
})
const primary = computed(() => byId.value.get(primaryId.value))
const issueId = computed(() => factory.value
  ? circuits.map(item => item.id + '.p').find(id => props.frame.issues.has(id))
  : primaryId.value)
const metric = computed(() => {
  const id = primaryId.value
  if (factory.value) return { title: '厂房总负荷', label: '三路合计', value: total.value, unit: 'kW' }
  if (!deviceId.value) return { title: '总进线负荷', label: '有功功率', value: reading(id), unit: 'kW' }
  const title = primary.value?.device || findDevice(deviceId.value)?.name || energyEquipment.find(item => item.id === deviceId.value)?.name || '设备读数'
  const label = /^pv\d+\.p$/.test(id) ? '光伏出力' : id === 'ess1.p' ? '储能功率' : primary.value ? pointName(primary.value) : '—'
  return { title, label, value: reading(id), unit: primary.value?.unit ?? (id.endsWith('.p') ? 'kW' : '') }
})
const status = computed(() => {
  if (!available.value) {
    if (props.telemetryError || (delivery.value?.sentAt && !delivery.value.connected)) return '采集中断'
    return props.telemetry?.scenario === 'offline' ? '测点离线' : '等待采集'
  }
  if (alarms.value.length) return alarms.value.length + ' 项越限'
  if (deviceId.value && validCount.value < scope.value.length) return healthLabel[props.frame.health(scope.value)]
  if (metric.value.value === undefined) return '暂无数据'
  if (validCount.value < scope.value.length) return (scope.value.length - validCount.value) + ' 项缺测'
  if (deviceId.value === 'ess1') {
    const kw = reading('ess1.p')
    if (kw !== undefined) return kw > 0 ? '放电中' : kw < 0 ? '充电中' : '待机'
  }
  if (/^pv\d+$/.test(deviceId.value)) {
    const kw = reading(deviceId.value + '.p')
    if (kw !== undefined) return kw > 0 ? '发电中' : '无出力'
  }
  return '采集正常'
})
const sampleTime = computed(() => {
  if (metric.value.value === undefined) return
  if (factory.value) return Math.min(...circuits.map(item => byId.value.get(item.id + '.p')!.time))
  return primary.value?.time ?? energy.value?.timestamp
})
const incoming = [
  { id: 'in1.u', label: '线电压', unit: 'V' },
  { id: 'in1.i', label: '进线电流', unit: 'A' },
  { id: 'in1.pf', label: '功率因数', unit: '' },
]
const secondary = computed(() => campus.value ? [
  { id: 'pv1.p', label: '光伏出力', unit: 'kW' },
  { id: 'ess1.p', label: '储能功率', unit: 'kW' },
  { id: 'ess1.soc', label: '荷电状态', unit: '%' },
] : ['ab', 'bc', 'ca'].map(pair => ({ id: 'hv-pt.u' + pair, label: pair.toUpperCase() + ' 线电压', unit: 'kV' })))

const query = useMonitorQuery('twin')
const back = computed(() => routeHref('twin', query.value))
const details = computed(() => deviceId.value && scope.value.length && canOpen('device') && !platformRouteRestriction('device')
  ? routeHref('device', { device: deviceId.value, point: primaryId.value, from: back.value }) : '')
const historyAllowed = computed(() => (isDistributionProject ? canReadHistory() && canOpen('history') : allows('analysis.view'))
  && !platformRouteRestriction('history'))
const historyId = computed(() => primary.value && (delivery.value || valid(primary.value)) ? primary.value.id : '')
const energyKey = computed(() => {
  if (primary.value || delivery.value?.mode !== 'simulation') return
  if (primaryId.value === 'pv1.p') return 'solarKw'
  if (primaryId.value === 'ess1.p') return 'batteryKw'
})

const search = ref('')
const list = ref<HTMLElement>()
const groups = computed(() => groupReadings(scope.value, !!deviceId.value, search.value))
const matches = computed(() => groups.value.reduce((sum, group) => sum + group.rows.length, 0))
watch([deviceId, () => props.zone], () => { search.value = '' })
watch(search, () => { if (list.value) list.value.scrollTop = 0 })
watch(() => primary.value?.id, async id => {
  if (!id || !deviceId.value) return
  if (!groups.value.some(group => group.rows.some(row => row.id === id))) search.value = ''
  await nextTick()
  const container = list.value
  const selected = container?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (!container || !selected) return
  // Keep the selected row visible without moving the 3D canvas on phones.
  const delta = selected.getBoundingClientRect().top - container.getBoundingClientRect().top
  if (delta < 0 || delta + selected.offsetHeight > container.clientHeight) {
    container.scrollTop += delta - (container.clientHeight - selected.offsetHeight) / 2
  }
}, { immediate: true })
</script>

<template>
  <aside class="twin-readings" aria-label="实时读数" data-route-motion="off">
    <div :key="deviceId || zone" class="readings-body" :class="{ campus, regional: !deviceId && !campus }">
      <section class="primary-reading">
        <div class="line">
          <h2>{{ metric.title }}</h2>
          <span class="condition" :class="{ warning: alarms.length, muted: !alarms.length && (metric.value === undefined || validCount < scope.length) }">{{ status }}</span>
        </div>
        <div class="line">
          <div class="quantity" :class="{ long: display(metric.value, primaryId).length > 7 }">
            <strong>{{ display(metric.value, primaryId) }}</strong><span>{{ metric.unit }}</span>
          </div>
          <div class="sample" :title="frame.hint(primaryId)"><span>{{ metric.label }}</span>
            <time v-if="sampleTime" :title="factory ? '三条支路中最早的采样时间' : '采样时间'">{{ [sourceBadge(frame.source), sampleClock(sampleTime)].filter(Boolean).join(' · ') }}</time>
          </div>
        </div>
        <p v-if="issueId && frame.issues.has(issueId)" class="sample-issue">{{ frame.hint(issueId) }}</p>
      </section>

      <section v-if="!deviceId && !factory" class="metrics">
        <button v-for="item in incoming" :key="item.id" type="button" :disabled="!byId.has(item.id)" :title="frame.hint(item.id)" @click="$emit('pick', item.id)">
          <span>{{ item.label }}</span><strong>{{ display(reading(item.id), item.id) }} <small>{{ item.unit }}</small></strong>
        </button>
      </section>

      <template v-if="!factory">
        <TwinTrend v-if="historyAllowed" :id="historyId" :name="deviceId ? metric.label : '负荷'" :unit="metric.unit"
          :recent="!!delivery" :detail="!!deviceId" :energy-key="energyKey" />
        <div v-else class="empty">{{ isDistributionProject ? '当前账号没有历史测点查看权限。' : '暂无历史趋势查看权限' }}</div>
      </template>

      <section v-if="!deviceId && !factory" class="metrics secondary">
        <button v-for="item in secondary" :key="item.id" type="button" :disabled="!byId.has(item.id)" :title="frame.hint(item.id)" @click="$emit('pick', item.id)">
          <span>{{ item.label }}</span><strong>{{ display(reading(item.id), item.id) }} <small>{{ item.unit }}</small></strong>
        </button>
      </section>

      <section v-if="campus || factory" class="distribution">
        <div class="line"><h3>支路负荷占比</h3><span>kW</span></div>
        <button v-for="branch in shares" :key="branch.id" type="button" class="branch" :title="frame.hint(branch.id + '.p')" @click="$emit('pick', branch.id + '.p')">
          <span>{{ branch.name }}</span>
          <span class="rail"><i v-if="branch.percent !== undefined" :style="{ width: branch.percent + '%' }" /></span>
          <strong>{{ display(branch.kw) }}</strong><small>{{ branch.percent === undefined ? '—' : branch.percent.toFixed(1) + '%' }}</small>
        </button>
      </section>

      <section v-if="factory" class="phases">
        <div class="line"><h3>三相电流</h3><span>A</span></div>
        <div class="phase-grid"><span>支路</span><span>A 相</span><span>B 相</span><span>C 相</span></div>
        <div v-for="branch in branches" :key="branch.id" class="phase-grid">
          <span>{{ branch.name }}</span>
          <button v-for="phase in ['ia', 'ib', 'ic']" :key="phase" type="button" :title="frame.hint(branch.id + '.' + phase)"
            @click="$emit('pick', branch.id + '.' + phase)">{{ display(reading(branch.id + '.' + phase)) }}</button>
        </div>
      </section>

      <section v-if="campus && alarms.length" class="alarm-summary">
        <button v-for="alarm in alarms" :key="alarm.id" type="button" class="line warning" @click="$emit('pick', alarm.id)">
          <span>{{ alarm.device }} · {{ pointName(alarm) }}越限</span><strong>{{ display(reading(alarm.id), alarm.id) }} {{ alarm.unit }}</strong>
        </button>
      </section>

      <section v-if="!campus" class="measurements">
        <div class="line">
          <h3>实时测点 <small>{{ search ? matches + ' / ' : '' }}{{ scope.length }}</small></h3>
          <a v-if="details" :href="details" @click="followLink($event, details, { returnTo: back })">设备详情<ChevronRight :size="14" /></a>
        </div>
        <label class="search">
          <Search :size="15" :stroke-width="1.75" />
          <input v-model="search" type="search" aria-label="搜索测点" placeholder="搜索测点名称、编号或单位" autocomplete="off" />
        </label>
        <div ref="list" class="point-list">
          <div v-for="group in groups" :key="group.title" role="group" :aria-label="group.title">
            <h4><SearchHit :text="group.title" :query="search" /></h4>
            <button v-for="row in group.rows" :key="row.id" type="button" class="measurement" :data-reading="row.id"
              :aria-pressed="row.id === primaryId" :title="row.device + ' · ' + frame.hint(row.id)" @click="$emit('pick', row.id)">
              <span><SearchHit :text="pointName(row)" :query="search" /></span>
              <strong>{{ display(reading(row.id), row.id) }} <small><SearchHit :text="row.unit" :query="search" /></small></strong>
              <small :class="{ warning: valid(row) && row.quality === 'alarm' }">{{ valid(row) ? qualityText(row) : '失效' }}</small>
              <span v-if="frame.issues.has(row.id)" class="sample-issue">{{ row.id }} · {{ frame.issues.get(row.id) }}</span>
            </button>
          </div>
          <div v-if="!matches" role="status" class="empty">{{ search ? '没有匹配的测点' : '暂无测点' }}</div>
        </div>
      </section>
    </div>
  </aside>
</template>

<style scoped src="./twin-readings.css"></style>
