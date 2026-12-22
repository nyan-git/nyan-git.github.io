<script setup>
import { ref } from 'vue'
// Écran de courtoisie, pas une sécurité : le code d’un site statique est public.
// Empreinte : echo -n 'votre mot de passe' | sha256sum   (vide = pas de verrou)
const HASH = ''
const open = ref(!HASH || localStorage.getItem('unlocked') === HASH)
const password = ref(''), error = ref('')
async function unlock() {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password.value))
  const hex = [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')
  if (hex !== HASH) return (error.value = 'Mot de passe incorrect')
  localStorage.setItem('unlocked', HASH)
  open.value = true
}
</script>

<template>
  <slot v-if="open" />
  <form v-else class="row" @submit.prevent="unlock">
    <input v-model="password" type="password" aria-label="Mot de passe"><button>Entrer</button>
    <p role="alert">{{ error }}</p>
  </form>
</template>
