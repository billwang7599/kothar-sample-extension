// Runs check.mjs on small extensions, each in a folder of its own. node --test scripts/check.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const CHECK = fileURLToPath(new URL('check.mjs', import.meta.url))
const MANIFEST = { id: 'mine', name: 'Mine', version: '1.0.0', author: 'Me', description: 'Does a thing.', api: 1, uses: [] }

function check(manifest, fields = '') {
  const dir = mkdtempSync(join(tmpdir(), 'check-'))
  try {
    writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ ...MANIFEST, ...manifest }))
    writeFileSync(join(dir, 'main.mjs'), `export default { id: 'mine'${fields} }`)
    const { GITHUB_REF_NAME: _tag, ...env } = process.env
    const { status, stdout, stderr } = spawnSync(process.execPath, [CHECK], { cwd: dir, env, encoding: 'utf8' })
    return { ok: status === 0, said: stdout + stderr }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('takes every use Kothar knows', () => {
  for (const use of ['chatFiles', 'browser', 'reviewSubagents', 'tools', 'files']) {
    const { ok, said } = check({ uses: [use] })
    assert.ok(ok, `${use}: ${said}`)
  }
  assert.match(check({ uses: ['everything'] }).said, /uses "everything", which isn't one of/)
})

test('takes background, as true or false only', () => {
  assert.ok(check({ background: true }).ok)
  assert.match(check({ background: 'yes' }).said, /background must be true or false/)
  assert.match(check({ colour: 'red' }).said, /unknown field "colour"/)
})

test('names a use the extension needs and doesn’t list', () => {
  assert.match(check({}, ', statusLine: () => undefined').said, /uses "commands" without listing it/)
  assert.ok(check({ uses: ['commands'] }, ', statusLine: () => undefined').ok)
})
