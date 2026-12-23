<script setup>
import { computed, ref } from 'vue'
import { downloadJson } from '../../shared/storage'
import { toProgram } from './programTypes'
import { data } from './store'
import { decodeProgram } from './domain/link'
import Dashboard from './Dashboard.vue'
import ProgramList from './ProgramList.vue'
import DraftEditor from './DraftEditor.vue'
import Player from './Player.vue'
import Community from './Community.vue'
import AccountMenu from '../../shared/AccountMenu.vue'
import { user } from '../../shared/supabase'

const emit = defineEmits(['home'])
const error = ref(''), player = ref()
// Pile des pages visitées, pour pouvoir revenir en arrière.
const trail = ref([{ view: 'home' }])
const page = computed(() => trail.value.at(-1))
const view = computed(() => page.value.view)
let pending = null

// Une séance en cours doit d’abord confirmer qu’on peut la quitter.
function leave(action) {
  if (view.value === 'play' && player.value && !player.value.requestLeave()) pending = action
  else action()
}
function show(next) {
  const base = view.value === 'play' ? trail.value.slice(0, -1) : trail.value
  const same = base.at(-1).view === next.view && next.view !== 'edit'
  trail.value = same ? base : [...base, next].slice(-20)
}
const previous = () => { trail.value = trail.value.slice(0, -1) }
const go = next => leave(() => show(next))
const back = () => leave(trail.value.length > 1 ? previous : () => emit('home'))
function closePlayer() {
  const action = pending ?? previous
  pending = null
  action()
}
const edit = id => go({ view: 'edit', id })
const play = program => go({ view: 'play', program })

function readLink() {
  try { return toProgram(decodeProgram(location.hash)) } catch { return null }
}
const shared = ref(readLink())
function useShared(action) {
  const program = shared.value
  shared.value = null
  history.replaceState(null, '', location.pathname)
  if (action === 'play') play(program)
  if (action === 'add') {
    data.drafts.push(program)
    edit(program.id)
  }
}

async function importFile({ target }) {
  try {
    const file = JSON.parse(await target.files[0].text())
    data.programs.push(...(file.programs ?? file).map(toProgram))
    if (file.weights) Object.assign(data, { weights: file.weights, sessions: file.sessions, goals: file.goals })
    error.value = ''
  } catch { error.value = 'Fichier non valide.' }
  target.value = ''
}
</script>

<template>
  <div>
    <header class="topbar">
      <button class="link big-brand" title="Retour à Home Station" @click="leave(() => emit('home'))"><img :src="`./icon-192.png`" alt="" class="logo">Hub Santé</button>
      <nav class="tabs">
        <button :class="{ active: view === 'home' }" @click="go({ view: 'home' })">Tableau de bord</button>
        <button :class="{ active: view === 'list' || view === 'edit' }" @click="go({ view: 'list' })">Mes programmes</button>
        <button v-if="user" :class="{ active: view === 'community' }" @click="go({ view: 'community' })">Communauté</button>
      </nav>
      <AccountMenu />
    </header>
    <button v-if="view !== 'play'" class="link" @click="back">← {{ trail.length > 1 ? 'Retour' : 'Home Station' }}</button>
    <div v-if="shared" class="card">
      <small>Programme partagé avec vous</small>
      <h2>{{ shared.name }}</h2>
      <div class="actions">
        <button class="primary" @click="useShared('play')">Lancer</button>
        <button @click="useShared('add')">Ajouter à ma collection</button>
        <button @click="useShared()">Ignorer</button>
      </div>
    </div>
    <Transition name="page" mode="out-in">
      <main :key="view">
        <Player v-if="view === 'play'" ref="player" :program="page.program" @close="closePlayer" @stay="pending = null" />
        <ProgramList v-else-if="view === 'list'" @play="play" @edit="edit" />
        <Community v-else-if="view === 'community'" @play="play" @edit="edit" />
        <DraftEditor v-else-if="view === 'edit'" :id="page.id" @close="back" />
        <template v-else>
          <Dashboard @play="play" />
          <div class="head" style="justify-content:start">
            <button @click="downloadJson(data, 'sport.json')">Exporter une copie</button>
            <label class="pill">Importer un fichier<input type="file" accept=".json" hidden @change="importFile"></label>
          </div>
        </template>
        <p role="alert">{{ error }}</p>
      </main>
    </Transition>
  </div>
</template>
