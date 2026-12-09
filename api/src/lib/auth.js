import { checkCredentials, issueToken, isValidToken } from '../store.js'

export function login(username, password) {
  if (!checkCredentials(username, password)) return null
  return issueToken()
}

// Lets a request through only with an Authorization: Bearer <token> header
// carrying a token the API issued since it last started.
export function requireStaff(req, res, next) {
  const match = /^Bearer (.+)$/.exec(req.get('Authorization') ?? '')
  if (!match || !isValidToken(match[1])) {
    return res.status(401).json({ error: 'A valid staff token is required' })
  }
  next()
}
