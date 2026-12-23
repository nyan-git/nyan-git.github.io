<script setup>
import { notify } from '../../shared/notify'
import { bluetoothHelp } from './domain/browserHelp'

const help = bluetoothHelp(navigator.userAgent, Boolean(navigator.brave))
const copy = url => navigator.clipboard.writeText(url)
  .then(() => notify('Adresse copiée : collez-la dans un nouvel onglet'))
  .catch(() => notify('Copie impossible : recopiez l’adresse'))
</script>

<template>
  <details class="card help">
    <summary>Aide Bluetooth ({{ help.name }})</summary>
    <p v-if="!help.supported">Le Bluetooth n’est pas pris en charge ici. Utilisez Chrome ou Brave, sur ordinateur ou Android.</p>
    <template v-else>
      <p v-if="!help.flags.length">Rien à configurer : activez le Bluetooth de l’appareil, puis connectez le tapis.</p>
      <template v-else>
        <p>À faire une seule fois : copiez chaque adresse, ouvrez-la dans un nouvel onglet, choisissez « Enabled », puis relancez le navigateur.</p>
        <div v-for="f in help.flags" :key="f.url" class="item">
          <b>{{ f.option }}</b>
          <code>{{ f.url }}</code>
          <button @click="copy(f.url)">Copier l’adresse</button>
        </div>
      </template>
      <p class="muted">Fermez aussi les autres applications connectées au tapis.</p>
    </template>
  </details>
</template>
