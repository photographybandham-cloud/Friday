
import { config } from './config.js'

export function requireAllowedOrigin(request, response, next) {
  // Safe methods and browser preflight requests do not change data.
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return next()
  }

  const origin = request.headers.origin

  if (!origin || (!config.allowedOrigins.includes(origin) && !origin.endsWith('.ts.net'))) {
    return response.status(403).json({
      error: 'Request origin is not allowed.',
    })
  }

  return next()
}
