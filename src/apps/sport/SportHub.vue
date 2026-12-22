<script setup>
import { ref } from 'vue'
import { downloadJson } from '../../shared/storage'
import { toProgram } from './programTypes'
import { data } from './store'
import Dashboard from './Dashboard.vue'
import ProgramList from './ProgramList.vue'
import DraftEditor from './DraftEditor.vue'
import Player from './Player.vue'
import Community from './Community.vue'
import AccountMenu from '../../shared/AccountMenu.vue'
import { user } from '../../shared/supabase'

defineEmits(['home'])
const view = ref('home'), error = ref('')
const editedId = ref(), playing = ref(), origin = ref('list')
function edit(id) { editedId.value = id; view.value = 'edit' }
function play(program) {
  playing.value = program
  origin.value = view.value
  view.value = 'play'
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
      <button class="link big-brand" title="Retour à Home Station" @click="$emit('home')">Hub Santé</button>
      <nav class="tabs">
        <button :class="{ active: view === 'home' }" @click="view = 'home'">Tableau de bord</button>
        <button :class="{ active: view === 'list' || view === 'edit' }" @click="view = 'list'">Mes programmes</button>
        <button v-if="user" :class="{ active: view === 'community' }" @click="view = 'community'">Communauté</button>
      </nav>
      <AccountMenu />
    </header>
    <Transition name="page" mode="out-in">
      <main :key="view">
        <Player v-if="view === 'play'" :program="playing" @close="view = origin" />
        <ProgramList v-else-if="view === 'list'" @play="play" @edit="edit" />
        <Community v-else-if="view === 'community'" @play="play" @edit="edit" />
        <DraftEditor v-else-if="view === 'edit'" :id="editedId" @close="view = 'list'" />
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
