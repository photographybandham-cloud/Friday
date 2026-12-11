import 'dotenv/config'

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173').split(',').map((value) => value.trim()).filter(Boolean)

export const config = {
  host: process.env.API_HOST || '127.0.0.1',
  port: Number(process.env.PORT || 8787),
  provider: (process.env.AI_PROVIDER || 'openai').toLowerCase(),
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  openAiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.6-flash',
  allowedOrigins,
  sessionCookieName: 'may_session',
  sessionDurationMs: 7 * 24 * 60 * 60 * 1000,
  isProduction: process.env.NODE_ENV === 'production',
}

if (!['openai', 'gemini'].includes(config.provider)) {
  throw new Error('AI_PROVIDER must be either "openai" or "gemini".')
}