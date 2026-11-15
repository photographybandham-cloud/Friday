import { findSession } from './auth.js'
import { config } from './config.js'

export async function requireAuth(request, response, next) {
  try {
    const cookieHeader = request.headers.cookie || ''

    const cookie = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${config.sessionCookieName}=`))

    const token = cookie
      ? decodeURIComponent(cookie.slice(config.sessionCookieName.length + 1))
      : null

    const session = await findSession(token)

    if (!session) {
      return response.status(401).json({
        error: 'Please log in to continue.',
      })
    }

    request.user = {
      id: session.user.id,
      email: session.user.email,
      nickname: session.user.nickname ?? null,
    }

    request.session = session

    return next()
  } catch {
    return response.status(500).json({
      error: 'Unable to verify your session.',
    })
  }
}