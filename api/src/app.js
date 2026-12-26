import express from 'express'
import { health } from './routes/health.js'
import { v1 } from './routes/v1/index.js'
import { v2 } from './routes/v2/index.js'

// The two apps that call the API from a browser.
const ALLOWED_ORIGINS = ['http://localhost:5173', 'http://localhost:5174']

function cors(req, res, next) {
  const origin = req.get('Origin')
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin)
    res.set('Vary', 'Origin')
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type')
    res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
}

// Builds the app without starting it, so a test can start it on any port.
export const app = express()

app.use(cors)
app.use(express.json())

app.use(health)
app.use('/v1', v1)
app.use('/v2', v2)

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// A body that is not valid JSON, or any unexpected error.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The body is not valid JSON' })
  }
  console.error(error)
  res.status(500).json({ error: 'Something went wrong' })
})
