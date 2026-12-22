<script setup>
import { computed, reactive, ref } from 'vue'
import ProgramBars from './ProgramBars.vue'
import { distanceAt, summarize } from './domain/session'

const props = defineProps({ track: Array, duration: Number, segments: Array })
const curves = [
  { key: 'speed', label: 'Vitesse', color: 'var(--go)', unit: 'km/h' },
  { key: 'incline', label: 'Pente', color: 'var(--accent)', unit: '%' },
  { key: 'distance', label: 'Distance', color: '#3a9d6a', unit: 'km' }
]
const visible = reactive({ speed: true, incline: true, distance: false })
const cursor = ref(0)
const summary = computed(() => summarize(props.track, props.duration))
const at = time => {
  const [, speed, incline] = props.track.findLast(p => p[0] <= time) ?? props.track[0]
  return { speed, incline, distance: distanceAt(props.track, time) }
}
// Chaque courbe a sa propre échelle pour rester lisible une fois superposée.
const lines = computed(() => {
  const times = [...new Set([...props.track.flatMap(([t]) => [t - .01, t]), props.duration - .01])].filter(t => t >= 0)
  const values = times.map(at)
  return curves.filter(c => visible[c.key]).map(c => {
    const max = Math.max(1, ...values.map(v => v[c.key]))
    return { ...c, points: values.map((v, i) => `${times[i] / props.duration * 300},${95 - v[c.key] / max * 90}`).join(' ') }
  })
})
const clock = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const number = n => n.toLocaleString('fr', { maximumFractionDigits: 1 })
</script>

<template>
  <div class="figures">
    <div>Durée<b>{{ clock(duration) }}</b></div>
    <div>Distance<b>{{ number(summary.distance) }} km</b></div>
    <div>Vitesse moy. / max<b>{{ number(summary.speed.average) }} / {{ number(summary.speed.max) }} km/h</b></div>
    <div>Pente moy. / max<b>{{ number(summary.incline.average) }} / {{ number(summary.incline.max) }} %</b></div>
  </div>
  <ProgramBars v-if="segments" :segments="segments" style="--h:220px" />
  <template v-else>
  <label v-for="c in curves" :key="c.key" :style="{ color: c.color }"><input v-model="visible[c.key]" type="checkbox"> {{ c.label }} </label>
  <svg viewBox="0 0 300 100" role="img" aria-label="Courbes de la séance">
    <polyline v-for="l in lines" :key="l.key" :points="l.points" :stroke="l.color" fill="none" stroke-width="2" />
    <line :x1="cursor / duration * 300" :x2="cursor / duration * 300" y1="0" y2="100" stroke="var(--ink)" />
  </svg>
  <input v-model.number="cursor" type="range" min="0" :max="duration - 1" aria-label="Parcourir la séance">
  <p>{{ clock(cursor) }} : <span v-for="c in curves" :key="c.key">{{ number(at(cursor)[c.key]) }} {{ c.unit }} · </span></p>
  </template>
  <h3>Temps par zone</h3>
    <div v-for="z in [...summary.speedZones, ...summary.inclineZones].filter(z => z.seconds)" :key="z.label" class="zone">
    <span>{{ z.label }}</span><progress :value="z.seconds" :max="duration" /><b>{{ clock(z.seconds) }}</b>
  </div>
</template>
