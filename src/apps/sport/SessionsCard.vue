<script setup>
import { computed, ref } from 'vue'
import { notify } from '../../shared/notify'
import SessionStats from './SessionStats.vue'
import { addSession, data, removeEntry, today } from './store'

const limit = ref(4), opened = ref(null)
const when = date => date === today() ? 'Aujourd’hui' : new Date(date).toLocaleDateString('fr', { day: 'numeric', month: 'long' })
const sessions = computed(() => [...data.sessions].sort((a, b) => b.date.localeCompare(a.date)))
// Préremplie avec la dernière séance ; la date reste modifiable ensuite.
function add(source = sessions.value[0] ?? { name: 'Séance libre' }) {
  addSession(source)
  notify('Séance ajoutée à aujourd’hui')
}
</script>

<template>
  <section class="card">
    <h2>Séances</h2>
    <p v-if="!sessions.length">Lancez un programme, ou ajoutez ici une séance faite hors de l’application.</p>
    <div v-for="s in sessions.slice(0, limit)" :key="s.id ?? s" class="item">
      <div class="head">
        <div><b>{{ s.name }}</b><br><span class="muted">{{ when(s.date) }}{{ s.minutes ? ` · ${s.minutes} min` : '' }}</span></div>
        <button @click="opened = opened === s ? null : s">{{ opened === s ? 'Fermer' : 'Détails' }}</button>
      </div>
      <template v-if="opened === s">
      <div class="row">
        <input v-model.lazy="s.name" aria-label="Nom">
        <input v-model.lazy="s.date" type="date" :max="today()" aria-label="Date" @change="s.date ||= today()">
        <input v-model.number="s.minutes" type="number" min="0" placeholder="minutes" aria-label="Durée en minutes">
      </div>
      <input v-model="s.note" placeholder="Commentaire" aria-label="Commentaire">
      <SessionStats v-if="s.track?.length" :track="s.track" :duration="s.duration" />
      <button @click="add(s)">Refaire aujourd’hui</button>
      <button @click="removeEntry('sessions', s)">Supprimer</button>
      </template>
    </div>
    <button v-if="sessions.length > limit" class="link" @click="limit += 10">Voir plus</button>
  </section>
</template>
