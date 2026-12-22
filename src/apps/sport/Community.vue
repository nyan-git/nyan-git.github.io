<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { user } from '../../shared/supabase'
import { listShared, markUsed } from './community'
import { goals, stats, toProgram } from './programTypes'
import { data } from './store'
import Expand from '../../shared/Expand.vue'
import CommunityDetails from './CommunityDetails.vue'
import ProgramBars from './ProgramBars.vue'
import { toSegments } from './programTypes'

const emit = defineEmits(['play', 'edit'])
const all = ref([]), message = ref('Chargement…'), goal = ref(''), sort = ref('recent')
// Contenu écrit par d’autres : on le valide et on ignore ce qui est mal formé.
function toCard(row) {
  try {
    const program = toProgram(row.program)
    return [{ row, program, minutes: stats(program).minutes }]
  } catch { return [] }
}
const orders = {
  recent: (a, b) => b.row.created_at.localeCompare(a.row.created_at),
  popular: (a, b) => b.row.uses - a.row.uses,
  minutes: (a, b) => a.minutes - b.minutes,
  difficulty: (a, b) => a.program.difficulty - b.program.difficulty
}
const cards = computed(() => all.value.filter(c => !goal.value || c.program.goal === goal.value).sort(orders[sort.value]))
onMounted(async () => {
  try {
    all.value = (await listShared()).flatMap(toCard)
    message.value = all.value.length ? '' : 'Aucun programme partagé pour l’instant.'
  } catch (e) { message.value = e.message }
})
const picked = ref(null)
// Grand écran : panneau à droite. Mobile : détails sous la carte touchée.
const media = matchMedia('(min-width: 760px)'), wide = ref(media.matches)
const resize = () => { wide.value = media.matches }
media.addEventListener('change', resize)
onUnmounted(() => media.removeEventListener('change', resize))
const selected = computed(() => cards.value.find(c => c.row === picked.value) ?? (wide.value ? cards.value[0] : null))
const pick = card => { picked.value = !wide.value && picked.value === card.row ? null : card.row }
const used = card => markUsed(card.row).catch(e => { message.value = e.message })
function play(card) {
  used(card)
  emit('play', card.program)
}
function copy(card) {
  used(card)
  const program = toProgram(card.program)
  data.drafts.push(program)
  emit('edit', program.id)
}
</script>

<template>
  <div class="head">
    <h1>Communauté</h1>
    <div class="head">
    <select v-model="goal" aria-label="Objectif"><option value="">Tous objectifs</option><option v-for="g in goals" :key="g">{{ g }}</option></select>
    <select v-model="sort" aria-label="Trier"><option value="recent">Plus récents</option><option value="popular">Plus populaires</option><option value="minutes">Durée</option><option value="difficulty">Difficulté</option></select>
    </div>
  </div>
  <p role="status">{{ message }}</p>
  <div class="split">
    <div class="stack">
      <div v-for="c in cards" :key="c.row.user_id + c.row.program_id">
        <article class="card" :class="{ selected: c === selected }" @click="pick(c)">
          <small>{{ c.row.user_id === user?.id ? 'Partagé par vous' : 'Communauté' }} · {{ c.row.uses }} utilisateur(s)</small>
          <h3>{{ c.program.name }}</h3>
          <ProgramBars :segments="toSegments(c.program)" style="--h:90px" />
          <div class="actions">
            <button class="primary" @click.stop="play(c)">Lancer</button>
            <button @click.stop="copy(c)">Copier en brouillon</button>
            <button v-if="!wide" @click.stop="pick(c)">{{ c === selected ? 'Fermer' : 'Détails' }}</button>
          </div>
        </article>
        <Expand><div v-if="!wide && c === selected"><CommunityDetails :program="c.program" style="margin-top:10px" /></div></Expand>
      </div>
    </div>
    <CommunityDetails v-if="wide && selected" :key="selected.row.user_id + selected.row.program_id" :program="selected.program" />
  </div>
</template>
