export function isLoopbackAddress(address = '') {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1'
}

export function hasTailscaleIdentity(headers = {}) {
  const login = headers['tailscale-user-login']
  return typeof login === 'string' && login.trim().length > 0
}
