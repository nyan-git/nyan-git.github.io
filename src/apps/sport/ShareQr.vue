<script setup>
import { onMounted, ref } from 'vue'
import QRCode from 'qrcode'
import { notify } from '../../shared/notify'
import { encodeProgram } from './domain/link'

const props = defineProps({ program: Object })
defineEmits(['close'])
const url = location.origin + location.pathname + encodeProgram(props.program)
const image = ref(''), error = ref('')
onMounted(async () => {
  try { image.value = await QRCode.toDataURL(url, { width: 600, margin: 2 }) }
  catch { error.value = 'Programme trop long pour un QR code : envoyez le lien.' }
})
const copy = () => navigator.clipboard.writeText(url).then(() => notify('Lien copié'))
</script>

<template>
  <div class="overlay" role="dialog" aria-modal="true" aria-label="Partager par QR code">
    <div class="card">
      <h2>{{ program.name }}</h2>
      <img v-if="image" :src="image" alt="QR code du programme" style="width:100%;border-radius:12px">
      <p>{{ error }}</p>
      <div class="actions"><button class="primary" @click="copy">Copier le lien</button><button @click="$emit('close')">Fermer</button></div>
    </div>
  </div>
</template>
