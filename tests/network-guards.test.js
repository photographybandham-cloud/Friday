import test from 'node:test'
import assert from 'node:assert/strict'
import { isLoopbackAddress, hasTailscaleIdentity } from '../server/network-guards.js'

test('local pairing accepts only loopback socket addresses', () => {
  assert.equal(isLoopbackAddress('127.0.0.1'), true)
  assert.equal(isLoopbackAddress('::1'), true)
  assert.equal(isLoopbackAddress('::ffff:127.0.0.1'), true)
  assert.equal(isLoopbackAddress('192.168.1.10'), false)
  assert.equal(isLoopbackAddress('100.64.0.2'), false)
  assert.equal(isLoopbackAddress('203.0.113.5'), false)
})

test('mobile pairing requires a non-empty Tailscale Serve identity header', () => {
  assert.equal(hasTailscaleIdentity({ 'tailscale-user-login': 'owner@example.com' }), true)
  assert.equal(hasTailscaleIdentity({ 'tailscale-user-login': '  owner@example.com  ' }), true)
  assert.equal(hasTailscaleIdentity({ 'tailscale-user-login': '' }), false)
  assert.equal(hasTailscaleIdentity({ 'tailscale-user-login': '   ' }), false)
  assert.equal(hasTailscaleIdentity({}), false)
})
