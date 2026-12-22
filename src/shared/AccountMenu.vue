<script setup>
import { supabase, user } from './supabase'
import { syncStatus } from './sync'
import { dark, toggleTheme } from './theme'
const signOut = () => supabase.auth.signOut({ scope: 'local' })
</script>

<template>
  <div class="account">
    <span class="muted">{{ user ? syncStatus : 'Mode local' }}</span>
    <button :aria-label="dark ? 'Mode jour' : 'Mode nuit'" @click="toggleTheme">{{ dark ? '☀' : '☾' }}</button>
    <button v-if="user" :title="user.email" @click="signOut">Quitter</button>
  </div>
</template>
