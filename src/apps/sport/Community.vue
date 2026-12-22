<script setup>
import { onMounted, ref } from 'vue'
import { listShared } from './community'
import { programTypes, stats, toProgram } from './programTypes'
import { data } from './store'

const cards = ref([]), message = ref('Chargement…')
// Contenu écrit par d’autres : on le valide, et on ignore ce qui est mal formé.
function toCard(row) {
  try {
    const program = toProgram(row.program)
    return [{ program, ...stats(program), key: row.user_id + row.program_id }]
  } catch { return [] }
}
onMounted(async () => {
  try {
    cards.value = (await listShared()).flatMap(toCard)
    message.value = cards.value.length ? '' : 'Aucun programme partagé pour l’instant.'
  } catch (e) { message.value = e.message }
})
function copy({ program }) {
  data.programs.push(toProgram(program))
  message.value = `« ${program.name} » ajouté à vos programmes.`
}
</script>

<template>
  <p role="status">{{ message }}</p>
  <div class="grid">
    <article v-for="c in cards" :key="c.key" class="card">
      <h3>{{ c.program.name }}</h3>
      <p>{{ programTypes[c.program.type].label }}, {{ c.minutes }} min, difficulté {{ c.program.difficulty }}/5</p>
      <button class="primary" @click="copy(c)">Copier dans mes programmes</button>
    </article>
  </div>
</template>
