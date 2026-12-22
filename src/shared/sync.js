// Données d’une application : un espace séparé par compte (et un pour le mode anonyme).
import { reactive, ref, watch } from 'vue'
import { supabase, user } from './supabase'
import { load, save } from './storage'

export const syncStatus = ref('')

// Range l’ancien cache commun dans l’espace de son dernier propriétaire.
function migrate(app, legacy) {
  const metaKey = `homestation.sync.${app}`, meta = load(metaKey)
  const old = load(`homestation.${app}`) ?? legacy?.()
  if (!old) return
  const owner = meta?.user ?? 'anon'
  save(`homestation.${app}.${owner}`, old)
  if (meta) save(`${metaKey}.${owner}`, meta)
  localStorage.removeItem(`homestation.${app}`)
  localStorage.removeItem(metaKey)
}

export function useStore(app, { defaults, merge, legacy }) {
  migrate(app, legacy)
  const data = reactive(defaults())
  let scope, meta, known, timer, queue = Promise.resolve()
  const dataKey = () => `homestation.${app}.${scope}`
  const metaKey = () => `homestation.sync.${app}.${scope}`

  function apply(next) {
    Object.assign(data, defaults(), next)
    known = JSON.stringify(data)
    save(dataKey(), data)
  }

  async function sync() {
    const id = user.value?.id
    if (!id || id !== scope) return
    const { data: remote, error } = await supabase.from('app_data')
      .select('data, updated_at').eq('app', app).eq('user_id', id).maybeSingle()
    if (error) throw error
    if (id !== scope) return
    if (remote && remote.updated_at !== meta.syncedAt) {
      apply(meta.dirty ? merge(data, remote.data) : remote.data)
      meta.syncedAt = remote.updated_at
    }
    if (meta.dirty || !remote) {
      const sent = JSON.stringify(data)
      const { data: row, error: failure } = await supabase.from('app_data')
        .upsert({ user_id: id, app, data: JSON.parse(sent), updated_at: new Date().toISOString() })
        .select('updated_at').single()
      if (failure) throw failure
      if (id !== scope) return
      Object.assign(meta, { syncedAt: row.updated_at, dirty: JSON.stringify(data) !== sent })
    }
    save(metaKey(), meta)
  }

  const run = () => {
    queue = queue.then(sync)
      .then(() => { syncStatus.value = user.value ? 'Synchronisé' : '' })
      .catch(e => { syncStatus.value = `Non synchronisé : ${e.message}` })
  }

  watch(() => user.value?.id ?? 'anon', next => {
    clearTimeout(timer)
    scope = next
    meta = load(metaKey()) ?? {}
    apply(load(dataKey()))
    if (supabase) run()
  }, { immediate: true })

  watch(data, () => {
    const current = JSON.stringify(data)
    if (current === known) return
    known = current
    save(dataKey(), data)
    if (!user.value) return
    meta.dirty = true
    save(metaKey(), meta)
    clearTimeout(timer)
    timer = setTimeout(run, 1500)
  }, { deep: true })

  if (supabase) {
    addEventListener('online', run)
    document.addEventListener('visibilitychange', () => { if (!document.hidden) run() })
  }
  return data
}
