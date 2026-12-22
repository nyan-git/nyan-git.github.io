// Accès aux programmes partagés. Les droits sont imposés par la base (dossier supabase/).
import { supabase, user } from '../../shared/supabase'

const table = () => supabase.from('shared_programs')
async function unwrap(query) {
  const { data, error } = await query
  if (error) throw error
  return data
}
export async function listShared() {
  const [rows, totals] = await Promise.all([
    unwrap(table().select('*').order('created_at', { ascending: false }).limit(100)),
    unwrap(supabase.rpc('program_popularity'))
  ])
  return rows.map(row => ({ ...row, uses: totals.find(t => t.author_id === row.user_id && t.program_id === row.program_id)?.uses ?? 0 }))
}
export const markUsed = row => unwrap(supabase.from('program_uses').upsert(
  { user_id: user.value.id, author_id: row.user_id, program_id: row.program_id }, { ignoreDuplicates: true }))
export const myPublished = async () =>
  (await unwrap(table().select('program_id').eq('user_id', user.value.id))).map(r => r.program_id)
export const publish = program => unwrap(table().upsert({
  user_id: user.value.id, program_id: program.id, program, updated_at: new Date().toISOString()
}))
export const unpublish = id => unwrap(table().delete().eq('user_id', user.value.id).eq('program_id', id))
