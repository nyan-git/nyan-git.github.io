import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeProgram, encodeProgram } from './link.js'
import { reminderFile } from './reminder.js'

test('le lien conserve les accents', () => assert.deepEqual(decodeProgram(encodeProgram({ name: 'Côte × 3' })), { name: 'Côte × 3' }))
test('un lien abîmé est ignoré', () => assert.equal(decodeProgram('#p=???'), null))
test('rappel hebdomadaire', () => assert.match(reminderFile(['MO', 'TH'], '18:30', '2026-12-23'), /BYDAY=MO,TH/))
