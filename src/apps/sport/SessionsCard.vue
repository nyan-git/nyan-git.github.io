<script setup>
import { computed, ref } from 'vue'
import { notify } from '../../shared/notify'
import SessionStats from './SessionStats.vue'
import { addSession, data, removeEntry, today } from './store'

const limit = ref(5)
const sessions = computed(() => [...data.sessions].sort((a, b) => b.date.localeCompare(a.date)))
// Préremplie avec la dernière séance ; la date reste modifiable ensuite.
function add(source = sessions.value[0] ?? { name: 'Séance libre' }) {
  addSession(source)
  notify('Séance ajoutée à aujourd’hui')
}
</script>

<template>
  <section class="card">
    <h3>Séances</h3>
    <button class="primary" @click="add()">+ Ajouter une séance</button>
    <p v-if="!sessions.length">Lancez un programme, ou ajoutez ici une séance faite hors de l’application.</p>
    <details v-for="s in sessions.slice(0, limit)" :key="s.id ?? s">
      <summary class="row">{{ s.date }} : {{ s.name }}</summary>
      <div class="row">
        <input v-model.lazy="s.name" aria-label="Nom">
        <input v-model.lazy="s.date" type="date" :max="today()" aria-label="Date" @change="s.date ||= today()">
        <input v-model.number="s.minutes" type="number" min="0" placeholder="minutes" aria-label="Durée en minutes">
      </div>
      <input v-model="s.note" placeholder="Commentaire" aria-label="Commentaire">
      <SessionStats v-if="s.track?.length" :track="s.track" :duration="s.duration" />
      <button @click="add(s)">Refaire aujourd’hui</button>
      <button @click="removeEntry('sessions', s)">Supprimer</button>
    </details>
    <button v-if="sessions.length > limit" class="link" @click="limit += 10">Voir plus</button>
  </section>
</template>
