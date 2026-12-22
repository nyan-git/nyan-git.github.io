<script setup>
import { computed, ref } from 'vue'
import { downloadJson } from '../../shared/storage'
import { toProgram } from './programTypes'
import { data } from './store'
import Dashboard from './Dashboard.vue'
import ProgramList from './ProgramList.vue'
import ProgramEditor from './ProgramEditor.vue'
import Player from './Player.vue'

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
  <Player v-if="view === 'play'" :program="selected" @close="view = 'list'" />
  <template v-else>
    <nav class="row"><button @click="view = 'home'">Santé</button><button @click="view = 'list'">Programmes</button></nav>
    <Dashboard v-if="view === 'home'" />
    <ProgramList v-else-if="view === 'list'" @play="open('play', $event)" @edit="open('edit', $event)" />
    <ProgramEditor v-else :key="id" :program="selected" />
    <div v-if="view === 'home'" class="row">
      <button @click="downloadJson(data, 'sport.json')">Exporter une copie</button>
      <label>Importer <input type="file" accept=".json" @change="importFile"></label>
    </div>
    <p role="alert">{{ error }}</p>
  </template>
</template>
