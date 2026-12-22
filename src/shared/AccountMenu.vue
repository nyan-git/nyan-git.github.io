<script setup>
import { supabase, user } from './supabase'
import { skipped } from './authState'
import { syncStatus } from './sync'
import { dark, toggleTheme } from './theme'
function signOut() {
  skipped.value = false
  supabase.auth.signOut({ scope: 'local' })
}
</script>

<template>
  <div class="account">
    <span class="muted">{{ user ? syncStatus : 'Mode local' }}</span>
    <button :aria-label="dark ? 'Mode jour' : 'Mode nuit'" @click="toggleTheme">{{ dark ? '☀' : '☾' }}</button>
    <button v-if="user" :title="user.email" @click="signOut">Quitter</button>
    <button v-else-if="supabase" class="primary" @click="skipped = false">Se connecter</button>
  </div>
</template>
