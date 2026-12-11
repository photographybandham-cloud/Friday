import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { config } from './config.js'
import { prisma } from './db.js'
import { coordinateAgents } from './agents/orchestrator.js'
import authRoutes from './auth-routes.js'
import conversationRoutes from './conversation-routes.js'
import memoryRoutes from './memory-routes.js'
import feedbackRoutes from './feedback-routes.js'
import { requireAuth } from './middleware.js'
import { requireAllowedOrigin } from './origin-guard.js'
import { hasTailscaleIdentity } from './network-guards.js'
import { isPiperConfigured, synthesizeSpeech } from './tts.js'

const app = express()

app.disable('x-powered-by')
app.use(helmet())

app.use(cors({
  origin(origin, callback) {
    if (!origin || config.allowedOrigins.includes(origin) || origin.endsWith('.ts.net')) {
      return callback(null, true)
    }

    return callback(new Error('Origin is not allowed by FRIDAY API.'))
  },
  credentials: true,
}))

app.use(express.json({ limit: '32kb' }))

// Reject unauthorized origins on requests that can change data.
app.use(requireAllowedOrigin)

// General API rate limit.
app.use('/api/', rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
}))

// Public health check.
app.get('/api/health', (_request, response) => {
  const configured = config.provider === 'openai'
    ? Boolean(config.openAiApiKey)
    : Boolean(config.geminiApiKey)

  response.json({
    status: 'ok',
    provider: config.provider,
    configured,
    message: configured
      ? 'AI provider is configured.'
      : 'Backend is running, but the selected provider API key is not configured.',
  })
})

// Authentication endpoints.
app.use('/api/auth', authRoutes)
app.use('/api/conversations', conversationRoutes)
app.use('/api/memories', memoryRoutes)
app.use('/api/feedback', feedbackRoutes)

const messageSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(8000),
  })).min(1).max(20),
}).strict()

// Chat is available only to authenticated users.
app.post('/api/chat', requireAuth, async (request, response) => {
  const parsed = messageSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      error: 'Send between 1 and 20 valid chat messages. Each message must be under 8,000 characters.',
    })
  }

  if (parsed.data.messages.at(-1)?.role !== 'user') {
    return response.status(400).json({
      error: 'The last message must be from the user.',
    })
  }

  try {
    const savedMemories = await prisma.personalMemory.findMany({
      where: { userId: request.user.id },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      select: { title: true, content: true, category: true },
    })
    const memoryContext = savedMemories.map((memory) => `[${memory.category}] ${memory.title}: ${memory.content}`).join('\n')
    const result = await coordinateAgents(parsed.data.messages, memoryContext)

    return response.json({
      reply: result.reply,
      agents: result.agents,
      delegated: result.delegated,
      provider: config.provider,
    })
  } catch (error) {
    // Never log API keys, headers, or chat content.
    console.error('[FRIDAY provider error]', {
      provider: error?.provider || config.provider,
      model: error?.model || (config.provider === 'gemini' ? config.geminiModel : config.openAiModel),
      status: error?.status || 'unknown',
      durationMs: error?.durationMs ?? null,
      causeName: error?.causeName || null,
      causeCode: error?.causeCode || null,
      message: error?.message || 'Unknown provider error',
    })

    const status = Number.isInteger(error.status) ? error.status : 502

    const message = status === 401 || status === 403
      ? 'The AI provider rejected the API credentials. Check the server-side API key and its permissions.'
      : status === 404
        ? 'The configured AI model was not found or is unavailable to this API key. Check the model name in the server environment settings.'
        : status === 400
          ? 'The AI provider rejected the request. Check the configured model and request settings.'
          : status === 503
            ? 'The AI provider is temporarily unavailable or experiencing high demand. Please try again shortly.'
            : status === 429
              ? 'The selected AI provider rate limit was reached. Please wait before trying again.'
              : status === 504
                ? 'The AI provider took too long to respond. Please try again.'
                : 'The AI provider could not complete the request. Please check the server logs and try again.'

    return response.status(status).json({ error: message })
  }
})


// Local, authenticated bilingual neural text-to-speech. English uses Piper; Telugu uses Hima.
const ttsSchema = z.object({
  text: z.string().trim().min(1).max(2500),
  language: z.enum(['en', 'te']),
}).strict()

app.post('/api/tts', requireAuth, async (request, response) => {
  const parsed = ttsSchema.safeParse(request.body)
  if (!parsed.success) {
    return response.status(400).json({ error: 'Send speech text up to 2,500 characters and a supported language.' })
  }
  if (!isPiperConfigured(parsed.data.language)) {
    return response.status(503).json({
      error: 'FRIDAY local voice is not installed yet. Configure Piper for English and Hima for Telugu in the backend environment.',
    })
  }
  try {
    const audio = await synthesizeSpeech(parsed.data.text, parsed.data.language)
    response.set('Cache-Control', 'no-store')
    return response.type('audio/wav').send(audio)
  } catch (error) {
    console.error('[FRIDAY local TTS error]', { code: error?.code || 'UNKNOWN' })
    const status = error?.code === 'TTS_TIMEOUT' ? 504 : 502
    return response.status(status).json({ error: 'FRIDAY could not generate local speech. Check the configured speech engine and model paths.' })
  }
})

// Central error handler.
app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.too.large') {
    return response.status(413).json({
      error: 'Request is too large.',
    })
  }

  if (error?.message === 'Origin is not allowed by FRIDAY API.') {
    return response.status(403).json({
      error: error.message,
    })
  }

  return response.status(400).json({
    error: 'Invalid request.',
  })
})

app.listen(config.port, config.host, () => {
  console.log(`FRIDAY API listening on http://${config.host}:${config.port}`)

  console.log(
    `Provider: ${config.provider}; API key configured: ${
      config.provider === 'openai'
        ? Boolean(config.openAiApiKey)
        : Boolean(config.geminiApiKey)
    }`,
  )
})