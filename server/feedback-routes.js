import express from 'express'
import { z } from 'zod'
import { prisma } from './db.js'
import { requireAuth } from './middleware.js'

const router = express.Router()
router.use(requireAuth)

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
  conversationId: z.string().uuid().optional(),
  messageId: z.string().uuid().optional(),
}).strict()

router.get('/', async (request, response) => {
  const limit = z.coerce.number().int().min(1).max(50).safeParse(request.query.limit ?? 20)
  if (!limit.success) return response.status(400).json({ error: 'Limit must be between 1 and 50.' })
  try {
    const feedback = await prisma.responseFeedback.findMany({
      where: { userId: request.user.id },
      orderBy: { createdAt: 'desc' },
      take: limit.data,
      select: { id: true, rating: true, comment: true, conversationId: true, messageId: true, createdAt: true },
    })
    return response.json({ feedback })
  } catch (error) {
    console.error('[FRIDAY feedback list error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to load response feedback.' })
  }
})

router.post('/', async (request, response) => {
  const parsed = feedbackSchema.safeParse(request.body)
  if (!parsed.success) return response.status(400).json({ error: 'Choose a rating from 1 to 5 and an optional comment up to 1,000 characters.' })
  try {
    if (parsed.data.conversationId) {
      const conversation = await prisma.conversation.findFirst({
        where: { id: parsed.data.conversationId, userId: request.user.id },
        select: { id: true },
      })
      if (!conversation) return response.status(404).json({ error: 'Conversation not found.' })
    }
    if (parsed.data.messageId) {
      const message = await prisma.message.findFirst({
        where: {
          id: parsed.data.messageId,
          role: 'assistant',
          conversation: { userId: request.user.id },
        },
        select: { id: true, conversationId: true },
      })
      if (!message || (parsed.data.conversationId && message.conversationId !== parsed.data.conversationId)) {
        return response.status(404).json({ error: 'Assistant response not found.' })
      }
    }
    const feedback = await prisma.responseFeedback.create({
      data: { ...parsed.data, userId: request.user.id },
      select: { id: true, rating: true, comment: true, conversationId: true, messageId: true, createdAt: true },
    })
    return response.status(201).json({ feedback })
  } catch (error) {
    console.error('[FRIDAY feedback create error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to save feedback.' })
  }
})

export default router
