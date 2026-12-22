// Accès aux programmes partagés. Les droits sont imposés par la base (community.sql).
import { supabase, user } from '../../shared/supabase'

const table = () => supabase.from('shared_programs')
async function unwrap(query) {
  const { data, error } = await query
  if (error) throw error
  return data
}
export const listShared = () => unwrap(table().select('*').order('updated_at', { ascending: false }).limit(100))
export const myPublished = async () =>
  (await unwrap(table().select('program_id').eq('user_id', user.value.id))).map(r => r.program_id)
export const publish = program => unwrap(table().upsert({
  user_id: user.value.id, program_id: program.id, program, updated_at: new Date().toISOString()
}))
export const unpublish = id => unwrap(table().delete().eq('user_id', user.value.id).eq('program_id', id))
