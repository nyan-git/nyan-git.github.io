// `programs` contient les versions enregistrées, `drafts` les travaux en cours.
const without = (list, id) => list.filter(p => p.id !== id)
export const clone = value => JSON.parse(JSON.stringify(value))

export function keepDraft(data, program) {
  const saved = data.programs.find(p => p.id === program.id)
  const others = without(data.drafts, program.id)
  data.drafts = saved && JSON.stringify(saved) === JSON.stringify(program) ? others : [...others, clone(program)]
}
export function commit(data, program) {
  const index = data.programs.findIndex(p => p.id === program.id)
  if (index < 0) data.programs.push(clone(program))
  else data.programs[index] = clone(program)
  discard(data, program.id)
}
export function discard(data, id) { data.drafts = without(data.drafts, id) }
