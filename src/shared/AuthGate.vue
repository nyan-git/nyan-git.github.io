<script setup>
import { ref } from 'vue'
import { supabase, user } from './supabase'
import { syncStatus } from './sync'

const skipped = ref(!supabase), email = ref(''), password = ref(''), error = ref('')
async function signIn() {
  const { error: failure } = await supabase.auth.signInWithPassword({ email: email.value, password: password.value })
  error.value = failure?.message ?? ''
  password.value = ''
}
const signOut = () => supabase.auth.signOut({ scope: 'local' })
</script>

<template>
  <template v-if="user || skipped">
    <p v-if="user">{{ user.email }}. {{ syncStatus }} <button @click="signOut">Se déconnecter</button></p>
    <button v-else-if="supabase" @click="skipped = false">Se connecter</button>
    <slot />
  </template>
  <form v-else class="card" @submit.prevent="signIn">
    <input v-model="email" type="email" required autocomplete="username" placeholder="E-mail" aria-label="E-mail">
    <input v-model="password" type="password" required autocomplete="current-password" placeholder="Mot de passe" aria-label="Mot de passe">
    <button class="primary">Se connecter</button>
    <button type="button" @click="skipped = true">Continuer sans compte</button>
    <p role="alert">{{ error }}</p>
  </form>
</template>
