import express from 'express'
import { z } from 'zod'
import { prisma } from './db.js'
import { requireAuth } from './middleware.js'

const router = express.Router()
router.use(requireAuth)

const memorySchema = z.object({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(2000),
  category: z.string().trim().min(1).max(40).default('general'),
}).strict()

router.get('/', async (request, response) => {
  try {
    const memories = await prisma.personalMemory.findMany({
      where: { userId: request.user.id },
      orderBy: { updatedAt: 'desc' },
      take: 100,
      select: { id: true, title: true, content: true, category: true, createdAt: true, updatedAt: true },
    })
    return response.json({ memories })
  } catch (error) {
    console.error('[FRIDAY memory list error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to load saved memories.' })
  }
})

router.post('/', async (request, response) => {
  const parsed = memorySchema.safeParse(request.body)
  if (!parsed.success) return response.status(400).json({ error: 'Enter a title, memory and category within the allowed lengths.' })
  try {
    const count = await prisma.personalMemory.count({ where: { userId: request.user.id } })
    if (count >= 100) return response.status(409).json({ error: 'Memory limit reached. Delete an old memory before adding another.' })
    const memory = await prisma.personalMemory.create({
      data: { ...parsed.data, userId: request.user.id },
      select: { id: true, title: true, content: true, category: true, createdAt: true, updatedAt: true },
    })
    return response.status(201).json({ memory })
  } catch (error) {
    console.error('[FRIDAY memory create error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to save this memory.' })
  }
})

router.patch('/:memoryId', async (request, response) => {
  const id = z.string().uuid().safeParse(request.params.memoryId)
  const parsed = memorySchema.partial().strict().safeParse(request.body)
  if (!id.success || !parsed.success || Object.keys(parsed.data).length === 0) {
    return response.status(400).json({ error: 'Provide valid memory fields to update.' })
  }
  try {
    const updated = await prisma.personalMemory.updateMany({
      where: { id: id.data, userId: request.user.id },
      data: parsed.data,
    })
    if (!updated.count) return response.status(404).json({ error: 'Memory not found.' })
    const memory = await prisma.personalMemory.findFirst({
      where: { id: id.data, userId: request.user.id },
      select: { id: true, title: true, content: true, category: true, createdAt: true, updatedAt: true },
    })
    return response.json({ memory })
  } catch (error) {
    console.error('[FRIDAY memory update error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to update this memory.' })
  }
})

router.delete('/:memoryId', async (request, response) => {
  const id = z.string().uuid().safeParse(request.params.memoryId)
  if (!id.success) return response.status(400).json({ error: 'Invalid memory identifier.' })
  try {
    const deleted = await prisma.personalMemory.deleteMany({ where: { id: id.data, userId: request.user.id } })
    if (!deleted.count) return response.status(404).json({ error: 'Memory not found.' })
    return response.status(204).end()
  } catch (error) {
    console.error('[FRIDAY memory delete error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to delete this memory.' })
  }
})

export default router
