
import express from 'express'
import { z } from 'zod'
import { prisma } from './db.js'
import { config } from './config.js'
import { hashPassword, verifyPassword } from './security.js'
import { createSession, revokeSession } from './auth.js'
import { requireAuth } from './middleware.js'

const router = express.Router()

const emailSchema = z.string().trim().email().max(320).transform((value) => value.toLowerCase())

const credentialsSchema = z.object({
  email: emailSchema,
  password: z.string().min(12).max(128),
}).strict()

function getSessionToken(request) {
  const cookieHeader = request.headers.cookie || ''
  const cookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${config.sessionCookieName}=`))

  if (!cookie) return null

  try {
    return decodeURIComponent(cookie.slice(config.sessionCookieName.length + 1))
  } catch {
    return null
  }
}

function setSessionCookie(response, token) {
  response.cookie(config.sessionCookieName, token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: config.sessionDurationMs,
  })
}

function clearSessionCookie(response) {
  response.clearCookie(config.sessionCookieName, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'lax',
    path: '/',
  })
}

function safeUser(user) {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
  }
}

router.post('/register', async (request, response) => {
  const parsed = credentialsSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      error: 'Enter a valid email and a password between 12 and 128 characters.',
    })
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password)

    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        passwordHash,
      },
    })

    const { token } = await createSession(user.id)
    setSessionCookie(response, token)

    return response.status(201).json({
      user: safeUser(user),
    })
  } catch (error) {
    if (error?.code === 'P2002') {
      return response.status(409).json({
        error: 'An account with this email already exists.',
      })
    }

    console.error('[May registration error]', {
      code: error?.code || 'unknown',
    })

    return response.status(500).json({
      error: 'Unable to create your account. Please try again.',
    })
  }
})

router.post('/login', async (request, response) => {
  const parsed = credentialsSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      error: 'Enter a valid email and password.',
    })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    })

    const valid = user
      ? await verifyPassword(user.passwordHash, parsed.data.password)
      : false

    if (!valid) {
      return response.status(401).json({
        error: 'Invalid email or password.',
      })
    }

    const existingToken = getSessionToken(request)

    if (existingToken) {
      await revokeSession(existingToken)
    }

    const { token } = await createSession(user.id)
    setSessionCookie(response, token)

    return response.json({
      user: safeUser(user),
    })
  } catch (error) {
    console.error('[May login error]', {
      code: error?.code || 'unknown',
    })

    return response.status(500).json({
      error: 'Unable to sign in. Please try again.',
    })
  }
})

router.post('/logout', requireAuth, async (request, response) => {
  try {
    await revokeSession(getSessionToken(request))
    clearSessionCookie(response)

    return response.json({
      message: 'Signed out successfully.',
    })
  } catch {
    return response.status(500).json({
      error: 'Unable to sign out. Please try again.',
    })
  }
})

router.get('/me', requireAuth, async (request, response) => {
  return response.json({
    user: request.user,
  })
})

export default router
