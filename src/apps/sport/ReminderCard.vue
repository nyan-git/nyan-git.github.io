<script setup>
import { ref } from 'vue'
import { reminderFile } from './domain/reminder'
import { today } from './store'

const names = { MO: 'Lun', TU: 'Mar', WE: 'Mer', TH: 'Jeu', FR: 'Ven', SA: 'Sam', SU: 'Dim' }
const days = ref(['MO', 'TH']), time = ref('18:00')
function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([reminderFile(days.value, time.value, today())], { type: 'text/calendar' }))
  link.download = 'rappel-sport.ics'
  link.click()
}
</script>

<template>
  <section class="card">
    <h2>Rappels</h2>
    <p class="muted">Ajoutez le fichier à votre agenda : c’est lui qui vous préviendra.</p>
    <div class="actions"><label v-for="(label, key) in names" :key="key" class="pill"><input v-model="days" type="checkbox" :value="key">&nbsp;{{ label }}</label></div>
    <div class="actions">
      <input v-model="time" type="time" aria-label="Heure" style="width:auto">
      <button class="primary" :disabled="!days.length || !time" @click="download">Créer le rappel</button>
    </div>
  </section>
</template>
