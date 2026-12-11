import express from 'express'
import { z } from 'zod'
import { prisma } from './db.js'
import { requireAuth } from './middleware.js'

const router = express.Router()

router.use(requireAuth)

const conversationIdSchema = z.string().uuid()
const createConversationSchema = z.object({
  title: z.string().trim().max(200).optional(),
}).strict()
const createMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(8000),
}).strict()

function safeConversation(conversation) {
  return {
    id: conversation.id,
    title: conversation.title,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    messageCount: conversation._count?.messages ?? undefined,
    lastMessage: conversation.messages?.[0] ?? null,
  }
}

// List only the signed-in owner's conversations. Never accept a userId from the client.
router.get('/', async (request, response) => {
  const parsedLimit = z.coerce.number().int().min(1).max(50).safeParse(request.query.limit ?? 20)
  if (!parsedLimit.success) return response.status(400).json({ error: 'Limit must be between 1 and 50.' })

  try {
    const conversations = await prisma.conversation.findMany({
      where: { userId: request.user.id },
      orderBy: { updatedAt: 'desc' },
      take: parsedLimit.data,
      include: {
        _count: { select: { messages: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1, select: { role: true, content: true, createdAt: true } },
      },
    })
    return response.json({ conversations: conversations.map(safeConversation) })
  } catch (error) {
    console.error('[FRIDAY conversation list error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to load conversation history.' })
  }
})

router.post('/', async (request, response) => {
  const parsed = createConversationSchema.safeParse(request.body ?? {})
  if (!parsed.success) return response.status(400).json({ error: 'Invalid conversation details.' })

  try {
    const conversation = await prisma.conversation.create({
      data: { userId: request.user.id, title: parsed.data.title || 'New conversation' },
    })
    return response.status(201).json({ conversation: safeConversation(conversation) })
  } catch (error) {
    console.error('[FRIDAY conversation create error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to start a new conversation.' })
  }
})

router.get('/:conversationId/messages', async (request, response) => {
  const parsedId = conversationIdSchema.safeParse(request.params.conversationId)
  const parsedLimit = z.coerce.number().int().min(1).max(200).safeParse(request.query.limit ?? 100)
  if (!parsedId.success || !parsedLimit.success) return response.status(400).json({ error: 'Invalid conversation request.' })

  try {
    const conversation = await prisma.conversation.findFirst({
      where: { id: parsedId.data, userId: request.user.id },
      select: { id: true },
    })
    if (!conversation) return response.status(404).json({ error: 'Conversation not found.' })

    const messages = await prisma.message.findMany({
      where: { conversationId: conversation.id, role: { in: ['user', 'assistant'] } },
      orderBy: { createdAt: 'asc' },
      take: parsedLimit.data,
      select: { id: true, role: true, content: true, createdAt: true },
    })
    return response.json({ conversationId: conversation.id, messages })
  } catch (error) {
    console.error('[FRIDAY message history error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to load this conversation.' })
  }
})

router.post('/:conversationId/messages', async (request, response) => {
  const parsedId = conversationIdSchema.safeParse(request.params.conversationId)
  const parsedMessage = createMessageSchema.safeParse(request.body)
  if (!parsedId.success || !parsedMessage.success) {
    return response.status(400).json({ error: 'Send a valid user or assistant message up to 8,000 characters.' })
  }

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const conversation = await transaction.conversation.findFirst({
        where: { id: parsedId.data, userId: request.user.id },
        select: { id: true, title: true },
      })
      if (!conversation) return null

      const message = await transaction.message.create({
        data: {
          conversationId: conversation.id,
          role: parsedMessage.data.role,
          content: parsedMessage.data.content,
        },
        select: { id: true, role: true, content: true, createdAt: true },
      })

      const title = conversation.title === 'New conversation' && parsedMessage.data.role === 'user'
        ? parsedMessage.data.content.slice(0, 80)
        : conversation.title

      await transaction.conversation.update({
        where: { id: conversation.id },
        data: { title },
      })
      return message
    })

    if (!result) return response.status(404).json({ error: 'Conversation not found.' })
    return response.status(201).json({ message: result })
  } catch (error) {
    console.error('[FRIDAY message save error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to save this message.' })
  }
})

router.delete('/:conversationId', async (request, response) => {
  const parsedId = conversationIdSchema.safeParse(request.params.conversationId)
  if (!parsedId.success) return response.status(400).json({ error: 'Invalid conversation identifier.' })

  try {
    const deleted = await prisma.conversation.deleteMany({
      where: { id: parsedId.data, userId: request.user.id },
    })
    if (!deleted.count) return response.status(404).json({ error: 'Conversation not found.' })
    return response.status(204).end()
  } catch (error) {
    console.error('[FRIDAY conversation delete error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to delete this conversation.' })
  }
})

export default router
