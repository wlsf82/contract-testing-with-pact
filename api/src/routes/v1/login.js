import { Router } from 'express'
import { login } from '../../lib/auth.js'

export const loginRoutes = Router()

loginRoutes.post('/login', (req, res) => {
  const { username, password } = req.body ?? {}
  const token = login(username, password)
  if (!token) return res.status(401).json({ error: 'Invalid username or password' })
  res.json({ token })
})
