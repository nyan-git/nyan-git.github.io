<script setup>
import { computed, ref } from 'vue'
import { downloadJson } from '../../shared/storage'
import { toProgram } from './programTypes'
import { data } from './store'
import Dashboard from './Dashboard.vue'
import ProgramList from './ProgramList.vue'
import ProgramEditor from './ProgramEditor.vue'
import Player from './Player.vue'
import Community from './Community.vue'
import { user } from '../../shared/supabase'

const view = ref('home'), id = ref(), error = ref('')
const selected = computed(() => data.programs.find(p => p.id === id.value))
const open = (next, programId) => { id.value = programId; view.value = next }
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
  <div class="cover" />
  <h1>Hub santé</h1>
  <div class="layout">
    <nav class="side">
      <button :class="{ active: view === 'home' }" @click="view = 'home'">◫ Tableau de bord</button>
      <button :class="{ active: view === 'list' || view === 'edit' }" @click="view = 'list'">☰ Mes programmes</button>
      <button v-if="user" :class="{ active: view === 'community' }" @click="view = 'community'">◎ Communauté</button>
    </nav>
    <Transition name="page" mode="out-in">
      <main :key="view">
        <Player v-if="view === 'play'" :program="selected" @close="view = 'list'" />
        <ProgramList v-else-if="view === 'list'" @play="open('play', $event)" @edit="open('edit', $event)" />
        <Community v-else-if="view === 'community'" />
        <ProgramEditor v-else-if="view === 'edit'" :program="selected" />
        <template v-else>
          <Dashboard />
          <div class="row">
            <button @click="downloadJson(data, 'sport.json')">Exporter une copie</button>
            <label>Importer <input type="file" accept=".json" @change="importFile"></label>
          </div>
        </template>
        <p role="alert">{{ error }}</p>
      </main>
    </Transition>
  </div>
</template>
