import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bluetoothHelp } from './browserHelp.js'

const linux = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140'
const windows = 'Mozilla/5.0 (Windows NT 10.0) Chrome/140'

test('Brave sous Linux : deux options', () => assert.equal(bluetoothHelp(linux, true).flags.length, 2))
test('Chrome sous Windows : rien à activer', () => assert.equal(bluetoothHelp(windows, false).flags.length, 0))
test('Firefox n’est pas compatible', () => assert.equal(bluetoothHelp('Firefox/140', false).supported, false))
