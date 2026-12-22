<script setup>
import { computed, ref, watch } from 'vue'
import { downloadJson, loadPrograms, savePrograms } from '../storage'
import { programTypes, toProgram } from './programTypes'
import ProgramEditor from './ProgramEditor.vue'
import Player from './Player.vue'

const programs = ref(loadPrograms() ?? [])
const selectedId = ref(programs.value[0]?.id)
const selected = computed(() => programs.value.find(p => p.id === selectedId.value))
const newType = ref('treadmill'), playing = ref(false), error = ref('')

watch(programs, value => {
  try { savePrograms(value) } catch { error.value = 'Sauvegarde impossible : exportez vos programmes.' }
}, { deep: true })

function add(list) {
  programs.value.push(...list)
  selectedId.value = list[0].id
}
const create = () => add([toProgram({ name: 'Nouveau programme', type: newType.value, steps: [programTypes[newType.value].newStep()] })])
function remove() {
  if (!confirm(`Supprimer « ${selected.value.name} » ?`)) return
  programs.value = programs.value.filter(p => p.id !== selectedId.value)
  selectedId.value = programs.value[0]?.id
}
async function importFile({ target }) {
  try { add(JSON.parse(await target.files[0].text()).map(toProgram)); error.value = '' }
  catch { error.value = 'Ce fichier ne contient pas de programmes valides.' }
  target.value = ''
}
</script>

<template>
  <Player v-if="playing" :program="selected" @close="playing = false" />
  <template v-else>
    <div class="row">
      <select v-model="newType" aria-label="Discipline">
        <option v-for="(t, key) in programTypes" :key="key" :value="key">{{ t.label }}</option>
      </select>
      <button @click="create">Créer un programme</button>
    </div>
    <p v-if="!selected">Créez votre premier programme ou importez un fichier.</p>
    <template v-else>
      <div class="row">
        <select v-model="selectedId" aria-label="Programme">
          <option v-for="p in programs" :key="p.id" :value="p.id">{{ p.name }} ({{ programTypes[p.type].label }})</option>
        </select>
        <button class="primary" @click="playing = true">Lancer</button>
        <button @click="remove">Supprimer</button>
      </div>
      <ProgramEditor :key="selected.id" :program="selected" />
    </template>
    <div class="row">
      <button :disabled="!programs.length" @click="downloadJson(programs, 'homestation.json')">Exporter</button>
      <label>Importer <input type="file" accept=".json" @change="importFile"></label>
    </div>
    <p role="alert">{{ error }}</p>
  </template>
</template>
