<script setup>
import { computed, ref, watch } from 'vue'
import { notify } from '../../shared/notify'
import { user } from '../../shared/supabase'
import { myPublished, publish, unpublish } from './community'
import { discard } from './domain/drafts'
import { templates } from './domain/templates'
import { goals, programTypes, stats, toProgram } from './programTypes'
import { data, logProgram } from './store'
import ShareQr from './ShareQr.vue'
import ProgramBars from './ProgramBars.vue'
import { toSegments } from './programTypes'

const emit = defineEmits(['play', 'edit'])
const search = ref(''), type = ref(''), goal = ref(''), sort = ref('name'), newType = ref('treadmill')
const qr = ref(null), more = ref(null), published = ref([]), error = ref('')

const cards = computed(() => {
  const unsaved = data.drafts.filter(d => !data.programs.some(p => p.id === d.id))
  return [...data.programs, ...unsaved]
    .filter(p => (!type.value || p.type === type.value) && (!goal.value || p.goal === goal.value) && p.name.toLowerCase().includes(search.value.toLowerCase()))
    .map(program => ({ program, ...stats(program), isNew: unsaved.includes(program), isDraft: data.drafts.some(d => d.id === program.id) }))
    .sort((a, b) => sort.value === 'name' ? a.program.name.localeCompare(b.program.name)
      : sort.value === 'minutes' ? a.minutes - b.minutes : a.program.difficulty - b.program.difficulty)
})
function add(source) {
  const program = toProgram(source)
  data.drafts.push(program)
  emit('edit', program.id)
}
const create = () => add({ name: 'Nouveau programme', type: newType.value, steps: [programTypes[newType.value].newStep()] })
function useTemplate({ target }) {
  if (target.value) add({ name: target.value, ...templates[target.value] })
}
async function attempt(action) {
  error.value = ''
  try {
    await action?.()
    published.value = user.value ? await myPublished() : []
  } catch (e) { error.value = e.message }
}
watch(user, () => attempt(), { immediate: true })
const done = program => { logProgram(program); notify('Ajouté à vos séances du jour') }
async function remove({ id, name }) {
  if (!confirm(`Supprimer « ${name} » ?`)) return
  if (published.value.includes(id)) await attempt(() => unpublish(id))
  if (error.value) return
  data.programs = data.programs.filter(p => p.id !== id)
  discard(data, id)
}
const share = program => attempt(async () => { await publish(program); notify('Programme partagé') })
</script>

<template>
  <div class="head">
    <h1>Mes programmes</h1>
    <div class="head">
    <select v-model="newType" aria-label="Discipline"><option v-for="(t, k) in programTypes" :key="k" :value="k">{{ t.label }}</option></select>
    <button class="primary" @click="create">Créer</button>
    <select aria-label="Partir d’un modèle" @change="useTemplate"><option value="">Partir d’un modèle…</option><option v-for="(_, name) in templates" :key="name">{{ name }}</option></select>
    </div>
  </div>
  <div class="row">
    <input v-model="search" placeholder="Rechercher" aria-label="Rechercher">
    <select v-model="type" aria-label="Discipline"><option value="">Toutes</option><option v-for="(t, k) in programTypes" :key="k" :value="k">{{ t.label }}</option></select>
    <select v-model="goal" aria-label="Objectif"><option value="">Tous objectifs</option><option v-for="g in goals" :key="g">{{ g }}</option></select>
    <select v-model="sort" aria-label="Trier"><option value="name">Nom</option><option value="minutes">Durée</option><option value="difficulty">Difficulté</option></select>
  </div>
  <p role="alert">{{ error }}</p>
  <p v-if="!cards.length">Aucun programme ici. Créez-en un, partez d’un modèle ou changez les filtres.</p>
  <div class="grid">
    <article v-for="(c, i) in cards" :key="c.program.id" class="card" :style="i === 0 && { gridColumn: '1 / -1' }">
      <div class="head">
        <div>
          <component :is="i === 0 ? 'h1' : 'h3'">{{ c.program.name }}</component>
          <span class="muted">{{ programTypes[c.program.type].label }} · {{ c.minutes }} min{{ c.distance ? ` · ${c.distance.toFixed(2)} km` : '' }} · difficulté {{ c.program.difficulty }}/5{{ c.program.goal && ` · ${c.program.goal}` }}{{ published.includes(c.program.id) ? ' · partagé' : '' }}{{ c.isDraft ? ' · ● brouillon' : '' }}</span>
        </div>
        <button v-if="i === 0 && !c.isNew" class="primary" @click="emit('play', c.program)">Lancer</button>
      </div>
      <ProgramBars v-if="i === 0" :segments="toSegments(c.program)" style="--h:220px" />
      <div class="actions">
        <button v-if="i && !c.isNew" class="primary" @click="emit('play', c.program)">Lancer</button>
        <button v-if="!c.isNew" @click="done(c.program)">✓ Fait aujourd’hui</button>
        <button @click="emit('edit', c.program.id)">Modifier</button>
        <button v-if="i" @click="more = more === c.program.id ? null : c.program.id">Plus</button>
        <template v-if="!i || more === c.program.id">
          <button @click="add({ ...c.program, name: c.program.name + ' (copie)' })">Dupliquer</button>
          <button v-if="user && !c.isNew" @click="share(c.program)">{{ published.includes(c.program.id) ? 'Mettre à jour le partage' : 'Partager' }}</button>
          <button v-if="published.includes(c.program.id)" @click="attempt(() => unpublish(c.program.id))">Ne plus partager</button>
          <button @click="qr = c.program">QR code</button>
          <button @click="remove(c.program)">Supprimer</button>
        </template>
      </div>
    </article>
  </div>
  <ShareQr v-if="qr" :program="qr" @close="qr = null" />
</template>
