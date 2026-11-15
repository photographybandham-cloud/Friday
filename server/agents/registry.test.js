import test from 'node:test'
import assert from 'node:assert/strict'
import { agentRegistry, selectAgents } from './registry.js'

test('May has distinct specialist agents with unique identifiers', () => {
  const ids = agentRegistry.map((agent) => agent.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(ids.includes('finance'))
  assert.ok(ids.includes('career'))
  assert.ok(ids.includes('photography'))
  assert.ok(ids.includes('research'))
  assert.ok(ids.includes('health'))
  assert.ok(ids.includes('legal'))
  assert.ok(ids.includes('planner'))
})

test('agent selection routes a Playwright career request to the career specialist', () => {
  const selected = selectAgents('Help me improve my SDET career and Playwright automation skills')
  assert.deepEqual(selected.map((agent) => agent.id), ['career'])
})

test('agent selection routes photography work to the photography specialist', () => {
  const selected = selectAgents('Help me improve my photography portfolio and Instagram')
  assert.deepEqual(selected.map((agent) => agent.id), ['photography'])
})

test('explicit assembly brings all registered agents online', () => {
  const selected = selectAgents('May, assemble your agents', true)
  assert.equal(selected.length, agentRegistry.length)
})
