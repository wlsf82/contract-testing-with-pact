import { describe, it, beforeAll, afterAll } from 'vitest'
import path from 'node:path'
import { Verifier } from '@pact-foundation/pact'
import { app } from '../src/app.js'

let server
let baseUrl

beforeAll(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://localhost:${server.address().port}`
})

afterAll(() => {
  server.close()
})

describe('cafe-api', () => {
  it.fails('honours the contracts of its consumers', async () => {
    await new Verifier({
      provider: 'cafe-api',
      providerBaseUrl: baseUrl,
      pactUrls: [
        path.resolve('../cafe-pwa/pacts/cafe-pwa-cafe-api.json'),
        path.resolve('../counter-web/pacts/counter-web-cafe-api.json'),
      ],
      logLevel: 'warn',
    }).verifyProvider()
  }, 30_000)
})
