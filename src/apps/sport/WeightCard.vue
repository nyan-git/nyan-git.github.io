<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { change, progress, since } from './domain/weight'
import Expand from '../../shared/Expand.vue'
import { notify } from '../../shared/notify'
import { addWeight, data, removeEntry, today } from './store'

const periods = { '7 j': 7, '30 j': 30, '3 mois': 90, '6 mois': 180, '1 an': 365 }
const days = ref(Number(localStorage.getItem('homestation.period')) || 30)
watch(days, value => localStorage.setItem('homestation.period', value))

const history = ref(false)
const number = n => n?.toLocaleString('fr')
const form = reactive({ date: today(), kg: data.weights.at(-1)?.kg, note: '' })
const shown = computed(() => since(data.weights, days.value, today()))
const done = computed(() => progress(data.weights, data.goals.weight))
const signed = n => n === null ? 'pas assez de données' : `${n > 0 ? '+' : ''}${n} kg`
const points = computed(() => {
  const list = shown.value, kg = list.map(w => w.kg), min = Math.min(...kg), span = Math.max(...kg) - min || 1
  const start = Date.parse(list[0]?.date), length = Date.parse(list.at(-1)?.date) - start || 1
  return list.map(w => `${(Date.parse(w.date) - start) / length * 600},${135 - (w.kg - min) / span * 130}`).join(' ')
})
const from = ref(''), to = ref('')
const between = computed(() => {
  const pick = date => data.weights.find(w => w.date === date)
  return from.value && to.value ? change([pick(from.value), pick(to.value)].filter(Boolean)) : null
})
function submit() {
  addWeight({ ...form })
  notify('Pesée enregistrée')
  Object.assign(form, { date: today(), note: '' })
}
</script>

<template>
  <section class="card">
    <div class="head">
      <h2>Poids</h2>
      <div class="chips"><button v-for="(n, label) in periods" :key="n" :class="{ primary: days === n }" @click="days = n">{{ label }}</button></div>
    </div>
    <div v-if="data.weights.length" class="weight-now">
      <span class="big">{{ number(data.weights.at(-1).kg) }}&nbsp;kg</span>
      <span class="muted">{{ signed(change(data.weights)) }} depuis le départ<br>Sur la période : {{ signed(change(shown)) }}</span>
    </div>
    <p v-else>Notez votre première pesée pour voir la courbe.</p>
    <svg v-if="shown.length > 1" :key="days" class="fade" viewBox="0 0 600 140">
      <polyline :points="points" fill="none" stroke="var(--go)" stroke-width="4" />
      <circle :cx="600" :cy="points.split(',').at(-1)" r="7" fill="var(--accent)" />
    </svg>
    <template v-if="done !== null"><progress :value="done" max="100" /><p class="muted">{{ done }} % du chemin parcouru</p></template>
    <form class="weight-form" @submit.prevent="submit">
      <input v-model.number="form.kg" type="number" step="0.1" min="20" max="400" required placeholder="kg" aria-label="Poids en kg">
      <input v-model="form.note" placeholder="Note" aria-label="Note">
      <input v-if="history" v-model="form.date" type="date" :max="today()" required aria-label="Date">
      <button class="primary">Enregistrer</button>
      <button type="button" class="link" @click="history = !history">{{ history ? 'Masquer' : 'Voir' }} l’historique</button>
    </form>
    <Expand><div v-if="history">
      <label>Objectif (kg) <input v-model.number="data.goals.weight" type="number" step="0.1"></label>
      <div class="row">
        <select v-model="from" aria-label="Première date"><option value="">Du…</option><option v-for="w in data.weights" :key="w.date">{{ w.date }}</option></select>
        <select v-model="to" aria-label="Seconde date"><option value="">Au…</option><option v-for="w in data.weights" :key="w.date">{{ w.date }}</option></select>
        <b v-if="between !== null">{{ signed(between) }}</b>
      </div>
      <div v-for="w in [...shown].reverse()" :key="w.date" class="row item">
        <span>{{ w.date }} : {{ number(w.kg) }} kg {{ w.note }}</span>
        <button @click="Object.assign(form, { note: '', ...w })">Modifier</button>
        <button @click="removeEntry('weights', w)">Supprimer</button>
      </div>
    </div></Expand>
  </section>
</template>
