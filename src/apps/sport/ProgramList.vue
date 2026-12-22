<script setup>
import { computed, ref, watch } from 'vue'
import { user } from '../../shared/supabase'
import SessionStats from './SessionStats.vue'
import { plannedTrack } from './domain/session'
import { toSegments } from './programTypes'
import { myPublished, publish, unpublish } from './community'
import { programTypes, stats, toProgram } from './programTypes'
import { data } from './store'
const emit = defineEmits(['play', 'edit'])
const search = ref(''), type = ref(''), sort = ref('name'), newType = ref('treadmill')
const cards = computed(() => data.programs
  .filter(p => (!type.value || p.type === type.value) && p.name.toLowerCase().includes(search.value.toLowerCase()))
  .map(p => ({ ...p, ...stats(p), program: p }))
  .sort((a, b) => sort.value === 'name' ? a.name.localeCompare(b.name) : a[sort.value] - b[sort.value]))
function add(program) { data.programs.push(program); emit('edit', program.id) }
const create = () => add(toProgram({ name: 'Nouveau programme', type: newType.value, steps: [programTypes[newType.value].newStep()] }))
const openPreview = ref(null), published = ref([]), error = ref('')
async function attempt(action) {
  error.value = ''
  try {
    await action?.()
    published.value = user.value ? await myPublished() : []
  } catch (e) { error.value = e.message }
}
watch(user, () => attempt(), { immediate: true })
async function remove(program) {
  if (!confirm(`Supprimer « ${program.name} » ?`)) return
  if (published.value.includes(program.id)) {
    await attempt(() => unpublish(program.id))
    if (error.value) return
  }
  data.programs.splice(data.programs.indexOf(program), 1)
}
</script>

<template>
  <div class="row">
    <select v-model="newType" aria-label="Discipline"><option v-for="(t, k) in programTypes" :key="k" :value="k">{{ t.label }}</option></select>
    <button class="primary" @click="create">Créer</button>
  </div>
  <div class="row">
    <input v-model="search" placeholder="Rechercher" aria-label="Rechercher">
    <select v-model="type" aria-label="Filtrer"><option value="">Tous</option><option v-for="(t, k) in programTypes" :key="k" :value="k">{{ t.label }}</option></select>
    <select v-model="sort" aria-label="Trier"><option value="name">Nom</option><option value="minutes">Durée</option><option value="difficulty">Difficulté</option></select>
  </div>
  <p role="alert">{{ error }}</p>
  <div class="grid">
    <article v-for="c in cards" :key="c.id" class="card">
      <h3>{{ c.name }}</h3>
      <p>{{ programTypes[c.type].label }}, {{ c.minutes }} min, difficulté {{ c.difficulty }}/5, {{ c.equipment ? 'avec' : 'sans' }} équipement</p>
      <p v-if="c.speed">Vitesse min/moy/max : {{ c.speed }} km/h<br>Pente min/moy/max : {{ c.incline }} %</p>
      <p v-if="c.load">Charge max : {{ c.load }} kg</p>
      <details v-if="c.type === 'treadmill'" @toggle="openPreview = $event.target.open ? c.id : null">
        <summary>Aperçu des courbes</summary>
        <SessionStats v-if="openPreview === c.id" v-bind="plannedTrack(toSegments(c.program))" />
      </details>
      <button class="primary" @click="emit('play', c.id)">Lancer</button>
      <button @click="emit('edit', c.id)">Modifier</button>
      <button @click="add(toProgram({ ...c.program, name: c.name + ' (copie)' }))">Dupliquer</button>
      <button @click="remove(c.program)">Supprimer</button>
      <template v-if="user">
        <button @click="attempt(() => publish(c.program))">{{ published.includes(c.id) ? 'Mettre à jour le partage' : 'Partager' }}</button>
        <button v-if="published.includes(c.id)" @click="attempt(() => unpublish(c.id))">Ne plus partager</button>
      </template>
    </article>
  </div>
</template>
