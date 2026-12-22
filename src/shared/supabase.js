import { createClient } from '@supabase/supabase-js'
import { ref } from 'vue'

// Valeurs publiques : ne mettez JAMAIS ici la clé secrète (sb_secret_...).
const URL = 'https://vyceeiqizuikgdlzqngs.supabase.co'
const PUBLISHABLE_KEY = 'sb_publishable_VtutgBxniz6R9l0Lj8d24w__hPZzAer'

export const supabase = URL && PUBLISHABLE_KEY ? createClient(URL, PUBLISHABLE_KEY) : null
export const user = ref(null)
supabase?.auth.onAuthStateChange((_, session) => { user.value = session?.user ?? null })
