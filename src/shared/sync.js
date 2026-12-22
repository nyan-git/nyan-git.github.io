// Synchronisation générique : chaque application fournit ses données et sa règle de fusion.
import { ref, watch } from 'vue'
import { supabase, user } from './supabase'
import { load, save } from './storage'

export const syncStatus = ref('')

export function useSync(app, data, merge) {
  if (!supabase) return
  const metaKey = `homestation.sync.${app}`
  const meta = load(metaKey) ?? {}
  const initial = JSON.stringify(data)
  let known = initial, timer, queue = Promise.resolve()

  const apply = next => {
    Object.assign(data, next)
    known = JSON.stringify(data)
  }

  async function sync() {
    const userId = user.value?.id
    if (!userId) return
    const { data: remote, error } = await supabase.from('app_data')
      .select('data, updated_at').eq('app', app).maybeSingle()
    if (error) throw error

    // Autre compte sur cet appareil : on ne lui envoie pas les données du précédent.
    if (meta.user && meta.user !== userId) {
      apply(remote?.data ?? JSON.parse(initial))
      Object.assign(meta, { user: userId, syncedAt: remote?.updated_at, dirty: false })
    } else if (remote && remote.updated_at !== meta.syncedAt) {
      // Modifié ailleurs : on fusionne si cet appareil a aussi des changements.
      const conflict = meta.dirty || !meta.syncedAt
      apply(conflict ? merge(data, remote.data) : remote.data)
      Object.assign(meta, { syncedAt: remote.updated_at, dirty: conflict })
    }
    meta.user = userId

    if (meta.dirty || !remote) {
      const sent = JSON.stringify(data)
      const { data: row, error: failure } = await supabase.from('app_data')
        .upsert({ user_id: userId, app, data: JSON.parse(sent), updated_at: new Date().toISOString() })
        .select('updated_at').single()
      if (failure) throw failure
      Object.assign(meta, { syncedAt: row.updated_at, dirty: JSON.stringify(data) !== sent })
    }
    save(metaKey, meta)
  }

  const run = () => {
    queue = queue.then(sync)
      .then(() => { syncStatus.value = user.value ? 'Synchronisé' : '' })
      .catch(e => { syncStatus.value = `Non synchronisé : ${e.message}` })
  }
  watch(data, () => {
    const current = JSON.stringify(data)
    if (current === known) return
    known = current
    meta.dirty = true
    save(metaKey, meta)
    clearTimeout(timer)
    timer = setTimeout(run, 1500)
  }, { deep: true })
  watch(user, run, { immediate: true })
  addEventListener('online', run)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run() })
}
