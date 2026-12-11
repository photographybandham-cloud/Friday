import { prisma } from './db.js'
import { config } from './config.js'
import { createSessionToken, hashSessionToken } from './security.js'

export async function createSession(userId, deviceId = null) {
  const token = createSessionToken()
  const expiresAt = new Date(Date.now() + config.sessionDurationMs)

  await prisma.session.create({
    data: {
      userId,
      deviceId,
      tokenHash: hashSessionToken(token),
      expiresAt,
    },
  })

  return { token, expiresAt }
}

export async function findSession(token) {
  if (!token) return null

  const tokenHash = hashSessionToken(token)

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true, device: true },
  })

  if (!session) return null

  if (session.deviceId && (!session.device || session.device.revokedAt)) return null

  if (session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({
      where: { tokenHash },
    })
    return null
  }

  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000

  if (!session.lastSeenAt || session.lastSeenAt.getTime() < fiveMinutesAgo) {
    await prisma.session.updateMany({
      where: { id: session.id },
      data: { lastSeenAt: new Date() },
    })
  }

  if (session.deviceId && (!session.device.lastSeenAt || session.device.lastSeenAt.getTime() < fiveMinutesAgo)) {
    await prisma.device.updateMany({ where: { id: session.deviceId, revokedAt: null }, data: { lastSeenAt: new Date() } })
  }

  return session
}

export async function revokeSession(token) {
  if (!token) return

  await prisma.session.deleteMany({
    where: {
      tokenHash: hashSessionToken(token),
    },
  })
}
