import test from 'node:test'
import assert from 'node:assert/strict'

import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  hashSessionToken,
} from '../server/security.js'

test('password hashing uses Argon2id and verifies correctly', async () => {
  const password = 'May-Test-Password-123!'
  const hash = await hashPassword(password)

  assert.notEqual(hash, password)
  assert.match(hash, /^\$argon2id\$/)
  assert.equal(await verifyPassword(hash, password), true)
  assert.equal(await verifyPassword(hash, 'Wrong-Password'), false)
})

test('session tokens are random and securely hashed', () => {
  const token1 = createSessionToken()
  const token2 = createSessionToken()

  assert.notEqual(token1, token2)
  assert.equal(token1.length, 43)
  assert.equal(hashSessionToken(token1).length, 64)
  assert.notEqual(hashSessionToken(token1), token1)
  assert.equal(hashSessionToken(token1), hashSessionToken(token1))
})