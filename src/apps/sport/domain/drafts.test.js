import { test } from 'node:test'
import assert from 'node:assert/strict'
import { commit, keepDraft } from './drafts.js'

test('un brouillon ne modifie pas la version enregistrée', () => {
  const data = { programs: [{ id: 'a', name: 'Avant' }], drafts: [] }
  keepDraft(data, { id: 'a', name: 'Après' })
  assert.equal(data.programs[0].name, 'Avant')
  assert.equal(data.drafts.length, 1)
  commit(data, data.drafts[0])
  assert.equal(data.programs[0].name, 'Après')
  assert.equal(data.drafts.length, 0)
})
