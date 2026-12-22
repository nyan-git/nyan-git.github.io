<script setup>
import { reactive, ref } from 'vue'
import { supabase, user } from './supabase'
import { syncStatus } from './sync'

const skipped = ref(!supabase), signingUp = ref(false), busy = ref(false), message = ref('')
const form = reactive({ email: '', password: '', confirm: '', invite: '' })

function toggle() { signingUp.value = !signingUp.value; message.value = '' }
function signUp({ email, password, invite }) {
  return supabase.auth.signUp({ email, password, options: {
    data: { invite_code: invite }, emailRedirectTo: location.origin + location.pathname
  } })
}
async function submit() {
  if (signingUp.value && form.password !== form.confirm) return (message.value = 'Les mots de passe diffèrent.')
  busy.value = true
  const { data, error } = signingUp.value ? await signUp(form) : await supabase.auth.signInWithPassword(form)
  message.value = error?.message ?? (data.session ? '' : 'Vérifiez vos e-mails pour confirmer le compte.')
  busy.value = false
}
const signOut = () => supabase.auth.signOut({ scope: 'local' })
</script>

<template>
  <Transition name="page" mode="out-in">
    <div v-if="user || skipped">
      <header class="account">
        <template v-if="user"><small>{{ user.email }} · {{ syncStatus }}</small><button @click="signOut">Se déconnecter</button></template>
        <button v-else-if="supabase" @click="skipped = false">Se connecter</button>
      </header>
      <slot />
    </div>
    <form v-else class="card auth" @submit.prevent="submit">
      <div class="cover" />
      <h1>{{ signingUp ? 'Créer un compte' : 'Bon retour' }}</h1>
      <input v-model="form.email" type="email" required autocomplete="username" placeholder="E-mail" aria-label="E-mail">
      <input v-model="form.password" type="password" required minlength="8" :autocomplete="signingUp ? 'new-password' : 'current-password'" placeholder="Mot de passe" aria-label="Mot de passe">
      <template v-if="signingUp">
        <input v-model="form.confirm" type="password" required placeholder="Confirmer le mot de passe" aria-label="Confirmation">
        <input v-model="form.invite" required placeholder="Code d’invitation" aria-label="Code d’invitation">
      </template>
      <button class="primary" :disabled="busy">{{ signingUp ? 'Créer mon compte' : 'Se connecter' }}</button>
      <button type="button" @click="toggle">{{ signingUp ? 'J’ai déjà un compte' : 'Créer un compte' }}</button>
      <button type="button" class="link" @click="skipped = true">Continuer sans compte</button>
      <p role="alert">{{ message }}</p>
    </form>
  </Transition>
</template>
