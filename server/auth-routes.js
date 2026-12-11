
import express from 'express'
import { z } from 'zod'
import { prisma } from './db.js'
import { config } from './config.js'
import { hashPassword, verifyPassword, hashSessionToken, createSessionToken } from './security.js'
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

function setSessionCookie(response, token, request) {
  response.cookie(config.sessionCookieName, token, {
    httpOnly: true,
    secure: config.isProduction || request.secure || request.headers['x-forwarded-proto'] === 'https',
    sameSite: 'lax',
    path: '/',
    maxAge: config.sessionDurationMs,
  })
}

function clearSessionCookie(response, request) {
  response.clearCookie(config.sessionCookieName, {
    httpOnly: true,
    secure: config.isProduction || request.secure || request.headers['x-forwarded-proto'] === 'https',
    sameSite: 'lax',
    path: '/',
  })
}

function safeUser(user) {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname ?? null,
    createdAt: user.createdAt,
  }
}

function isLoopbackAddress(address = '') {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1'
}

router.post('/local-pair', async (request, response) => {
  const remoteAddress = request.socket?.remoteAddress || ''
  const host = request.headers.host || ''
  const expectedHost = `127.0.0.1:${config.port}`
  const alternateHost = `localhost:${config.port}`
  if (!isLoopbackAddress(remoteAddress) || !['127.0.0.1', 'localhost', '::1'].includes(config.host) || ![expectedHost, alternateHost].includes(host) || !['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'].includes(request.headers.origin)) {
    return response.status(403).json({ error: 'Local pairing is available only through the laptop-local FRIDAY interface.' })
  }

  const parsed = z.object({ code: z.string().regex(/^[A-Za-z0-9_-]{40,50}$/) }).strict().safeParse(request.body)
  if (!parsed.success) return response.status(400).json({ error: 'Enter a valid local pairing code.' })

  try {
    const tokenHash = hashSessionToken(parsed.data.code)
    const now = new Date()
    const consumed = await prisma.localPairingCode.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    })
    if (consumed.count !== 1) return response.status(401).json({ error: 'This pairing code is invalid, expired, or already used. Generate a new code on the laptop.' })

    const pairing = await prisma.localPairingCode.findUnique({ where: { tokenHash }, select: { userId: true, user: true } })
    if (!pairing?.user) return response.status(401).json({ error: 'The pairing code is no longer valid.' })
    const { token } = await createSession(pairing.userId)
    setSessionCookie(response, token, request)
    return response.json({ user: safeUser(pairing.user) })
  } catch (error) {
    console.error('[FRIDAY local pairing error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to pair this local browser. Generate a new code and try again.' })
  }
})

const deviceNameSchema = z.object({ name: z.string().trim().min(1).max(80) }).strict()

router.post('/device-codes', requireAuth, async (request, response) => {
  const parsed = deviceNameSchema.safeParse(request.body)
  if (!parsed.success) return response.status(400).json({ error: 'Enter a device name up to 80 characters.' })
  try {
    const code = createSessionToken()
    const tokenHash = hashSessionToken(code)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000)
    await prisma.devicePairingCode.deleteMany({ where: { userId: request.user.id, OR: [{ expiresAt: { lte: new Date() } }, { usedAt: { not: null } }] } })
    await prisma.devicePairingCode.create({ data: { userId: request.user.id, name: parsed.data.name, tokenHash, expiresAt } })
    return response.status(201).json({ code, expiresAt, message: 'This one-time code expires in five minutes. Enter it only on your own device over your private VPN.' })
  } catch (error) {
    console.error('[FRIDAY device code error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to create a device pairing code.' })
  }
})

router.post('/device-pair', async (request, response) => {
  // Tailscale Serve injects this header for authenticated tailnet traffic. The app and API remain loopback-only.
  if (typeof request.headers['tailscale-user-login'] !== 'string' || !request.headers['tailscale-user-login'].trim()) {
    return response.status(403).json({ error: 'Mobile pairing is available only through your authenticated Tailscale Serve connection.' })
  }
  const parsed = z.object({ code: z.string().regex(/^[A-Za-z0-9_-]{40,50}$/) }).strict().safeParse(request.body)
  if (!parsed.success) return response.status(400).json({ error: 'Enter a valid device pairing code.' })
  try {
    const tokenHash = hashSessionToken(parsed.data.code)
    const now = new Date()
    const consumed = await prisma.devicePairingCode.updateMany({ where: { tokenHash, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } })
    if (consumed.count !== 1) return response.status(401).json({ error: 'This device code is invalid, expired, or already used. Generate a new one from your approved FRIDAY session.' })
    const pairing = await prisma.devicePairingCode.findUnique({ where: { tokenHash }, select: { userId: true, name: true, user: true } })
    if (!pairing?.user) return response.status(401).json({ error: 'The device pairing code is no longer valid.' })
    const device = await prisma.device.create({ data: { userId: pairing.userId, name: pairing.name } })
    const { token } = await createSession(pairing.userId, device.id)
    setSessionCookie(response, token, request)
    return response.json({ user: safeUser(pairing.user), device: { id: device.id, name: device.name } })
  } catch (error) {
    console.error('[FRIDAY device pairing error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to pair this device. Generate a new code and try again.' })
  }
})

router.get('/devices', requireAuth, async (request, response) => {
  try {
    const devices = await prisma.device.findMany({ where: { userId: request.user.id }, orderBy: { createdAt: 'desc' }, select: { id: true, name: true, createdAt: true, lastSeenAt: true, revokedAt: true } })
    return response.json({ devices })
  } catch (error) {
    console.error('[FRIDAY device list error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to load approved devices.' })
  }
})

router.delete('/devices/:deviceId', requireAuth, async (request, response) => {
  const id = z.string().uuid().safeParse(request.params.deviceId)
  if (!id.success) return response.status(400).json({ error: 'Invalid device identifier.' })
  try {
    const revoked = await prisma.device.updateMany({ where: { id: id.data, userId: request.user.id, revokedAt: null }, data: { revokedAt: new Date() } })
    if (!revoked.count) return response.status(404).json({ error: 'Active device not found.' })
    await prisma.session.deleteMany({ where: { deviceId: id.data } })
    return response.status(204).end()
  } catch (error) {
    console.error('[FRIDAY device revoke error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to revoke this device.' })
  }
})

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
    setSessionCookie(response, token, request)

    return response.status(201).json({
      user: safeUser(user),
    })
  } catch (error) {
    if (error?.code === 'P2002') {
      return response.status(409).json({
        error: 'An account with this email already exists.',
      })
    }

    console.error('[FRIDAY registration error]', {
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
    setSessionCookie(response, token, request)

    return response.json({
      user: safeUser(user),
    })
  } catch (error) {
    console.error('[FRIDAY login error]', {
      code: error?.code || 'unknown',
    })

    return response.status(500).json({
      error: 'Unable to sign in. Please try again.',
    })
  }
})

const profileSchema = z.object({
  nickname: z.preprocess(
    (value) => typeof value === 'string' && !value.trim() ? null : value,
    z.string().trim().min(1).max(40).nullable(),
  ),
}).strict()

router.patch('/profile', requireAuth, async (request, response) => {
  const parsed = profileSchema.safeParse(request.body)
  if (!parsed.success) {
    return response.status(400).json({ error: 'Nickname must be between 1 and 40 characters, or blank to clear it.' })
  }

  try {
    const user = await prisma.user.update({
      where: { id: request.user.id },
      data: { nickname: parsed.data.nickname },
    })
    return response.json({ user: safeUser(user) })
  } catch (error) {
    console.error('[FRIDAY profile update error]', { code: error?.code || 'unknown' })
    return response.status(500).json({ error: 'Unable to update your Operator profile. Please try again.' })
  }
})

router.post('/logout', requireAuth, async (request, response) => {
  try {
    await revokeSession(getSessionToken(request))
    clearSessionCookie(response, request)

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
