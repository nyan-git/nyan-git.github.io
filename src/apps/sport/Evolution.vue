<script setup>
import { computed, ref } from 'vue'
import { weekly } from './domain/session'
import { data, today } from './store'

const metrics = { sessions: 'Séances', minutes: 'Minutes', distance: 'Km au tapis' }
const metric = ref('minutes')
const weeks = computed(() => weekly(data.sessions, today()))
const max = computed(() => Math.max(1, ...weeks.value.map(w => w[metric.value])))
const format = n => Math.round(n * 10) / 10
</script>

<template>
  <section class="card">
    <div class="head"><h2>12 dernières semaines</h2><div class="chips"><button v-for="(label, key) in metrics" :key="key" :class="{ primary: metric === key }" @click="metric = key">{{ label }}</button></div></div>
    <div class="bars">
      <div v-for="w in weeks" :key="w.week" :title="`Semaine du ${w.week} : ${format(w[metric])}`">
        <small>{{ format(w[metric]) }}</small>
        <i :style="{ height: w[metric] / max * 120 + 'px' }" />
      </div>
    </div>
  </section>
</template>
