import { agentRegistry, selectAgents } from './registry.js'
import { generateReply } from '../providers.js'

const ASSEMBLY_PATTERN = /\b(assemble|activate|bring together|call in|deploy)\b.{0,50}\b(agent|agents|team|specialists)\b|\b(agent|agents|team)\b.{0,30}\b(assemble|activate|ready)\b/i

function clip(value, limit = 4500) {
  return String(value || '').slice(0, limit)
}

export async function coordinateAgents(messages, memoryContext = '') {
  const latest = messages.at(-1)?.content || ''
  const forceAssembly = ASSEMBLY_PATTERN.test(latest)
  const selected = selectAgents(latest, forceAssembly)

  if (!selected.length) {
    return {
      reply: await generateReply(messages, memoryContext),
      agents: [],
      delegated: false,
    }
  }

  if (forceAssembly && selected.length === agentRegistry.length && !latest.trim().replace(/\b(please|may|assemble|activate|all|the|your|our|agents|team|specialists|now|ready|together)\b/gi, '').trim()) {
    return {
      reply: 'All specialist agents have been assembled and are standing by. Tell me the objective, and I will assign the relevant specialists.',
      agents: selected.map((agent) => ({ id: agent.id, name: agent.name, specialty: agent.specialty, status: 'ready' })),
      delegated: true,
    }
  }

  const activity = selected.map((agent) => ({
    id: agent.id,
    name: agent.name,
    specialty: agent.specialty,
    status: 'queued',
  }))
  const findings = []
  const conversationContext = messages.slice(-10, -1).map((message) => `${message.role.toUpperCase()}: ${clip(message.content, 1200)}`).join('\n')

  for (let index = 0; index < selected.length; index += 1) {
    const agent = selected[index]
    activity[index].status = 'working'
    const handoffContext = findings.length
      ? findings.map((item) => `\n\n${item.name} handoff:\n${clip(item.finding, 1800)}`).join('')
      : ''
    const specialistPrompt = [
      memoryContext ? `Operator-approved memory for reference only:\\n${clip(memoryContext, 6000)}` : '',
      `You are ${agent.name}, a specialist within FRIDAY's coordinated agent team.`,
      `Your professional scope: ${agent.specialty}.`,
      agent.instructions,
      'Work only on the Operator request. Use earlier specialist handoffs as context, challenge errors respectfully, and return concise actionable findings. Do not claim external actions or research that you did not perform.',
      conversationContext ? `Recent conversation context:\n${conversationContext}` : '',
      `Operator request:\n${clip(latest, 3500)}`,
      handoffContext ? `Previous agent handoffs:${handoffContext}` : '',
    ].filter(Boolean).join('\n\n')

    try {
      const finding = await generateReply([{ role: 'user', content: specialistPrompt }], memoryContext)
      findings.push({ id: agent.id, name: agent.name, finding: clip(finding) })
      activity[index].status = 'completed'
    } catch (error) {
      activity[index].status = 'failed'
      activity[index].error = Number.isInteger(error?.status) ? `Provider error (${error.status})` : 'Agent could not complete this task.'
    }
  }

  if (findings.length === 1) {
    return { reply: findings[0].finding, agents: activity, delegated: true }
  }

  const successfulFindings = findings.map((item) => `### ${item.name}\n${item.finding}`).join('\n\n')
  if (!successfulFindings) {
    return {
      reply: `I assembled ${selected.length} specialist agent(s), but none could complete the task because the AI provider is unavailable. Please check the provider connection and try again.`,
      agents: activity,
      delegated: true,
    }
  }

  const synthesisPrompt = [
    'You are FRIDAY, the central intelligence and chief coordinator.',
    'Synthesize the specialist handoffs into one coherent, useful answer for the Operator. Remove duplication, resolve contradictions where possible, mention material uncertainty, and make clear which items are recommendations rather than completed actions.',
    `Operator request:\n${clip(latest, 3500)}`,
    `Specialist findings:\n${successfulFindings}`,
  ].join('\n\n')

  const reply = await generateReply([{ role: 'user', content: synthesisPrompt }], memoryContext)
  return { reply, agents: activity, delegated: true }
}
