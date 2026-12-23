<script setup>
import { computed, reactive, watch } from 'vue'
import { notify } from '../../shared/notify'
import { clone, commit, discard, keepDraft } from './domain/drafts'
import { data } from './store'
import ProgramEditor from './ProgramEditor.vue'

const props = defineProps({ id: String })
const emit = defineEmits(['close'])
const saved = () => data.programs.find(p => p.id === props.id)
const program = reactive(clone(data.drafts.find(p => p.id === props.id) ?? saved()))
const isDraft = computed(() => data.drafts.some(p => p.id === props.id))
watch(program, () => keepDraft(data, program), { deep: true })

function save() {
  commit(data, program)
  notify('Programme enregistré')
}
function abandon() {
  if (!confirm('Abandonner ce brouillon ?')) return
  discard(data, props.id)
  emit('close')
}
</script>

<template>
  <div class="card">
    <b role="status">{{ isDraft ? '● Brouillon, non enregistré' : '✓ Enregistré' }}</b>
    <div class="actions">
      <button class="primary" :disabled="!isDraft" @click="save">Enregistrer</button>
      <button :disabled="!isDraft" @click="abandon">Abandonner</button>
      <button @click="emit('close')">Fermer</button>
    </div>
  </div>
  <ProgramEditor :program="program" />
</template>
