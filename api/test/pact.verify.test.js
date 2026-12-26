import { describe, it, beforeAll, afterAll } from 'vitest'
import { execSync } from 'node:child_process'
import { Verifier } from '@pact-foundation/pact'
import { app } from '../src/app.js'
import { store } from '../src/store.js'

let server
let baseUrl
let token

const gitSha = execSync('git rev-parse HEAD').toString().trim()
const gitBranch = execSync('git branch --show-current').toString().trim()

beforeAll(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://localhost:${server.address().port}`
})

afterAll(() => {
  server.close()
})

const stateHandlers = {
  'an order exists': async ({ id, status }) => {
    store.seedOrder({ id, status })
  },
  'no order exists with id 999': async () => {},
  'open orders exist': async () => {
    store.seedOrder({ id: 7, status: 'received' })
  },
  'the flat white is available': async () => {},
  'a staff member exists': async ({ username, password }) => {
    store.addStaff(username, password)
  },
  'a store exists': async ({ storeId }) => {
    if (!store.findStore(storeId)) throw new Error(`No store called ${storeId} in the seed`)
  },
}

describe('cafe-api', () => {
  it('honours the contracts of its consumers', async () => {
    await new Verifier({
      provider: 'cafe-api',
      providerBaseUrl: baseUrl,
      pactBrokerUrl: process.env.PACT_BROKER_BASE_URL,
      consumerVersionSelectors: [{ mainBranch: true }, { deployedOrReleased: true }],
      publishVerificationResult: true,
      providerVersion: gitSha,
      providerVersionBranch: gitBranch,
      enablePending: true,
      includeWipPactsSince: '2026-01-01',
      stateHandlers,
      beforeEach: async () => {
        store.reset()
        store.addStaff('verifier', 'verifier-only-password')
        const response = await fetch(`${baseUrl}/v1/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'verifier', password: 'verifier-only-password' }),
        })
        token = (await response.json()).token
      },
      requestFilter: (req, res, next) => {
        if (req.headers.authorization === 'Bearer a-token') {
          req.headers.authorization = `Bearer ${token}`
        }
        next()
      },
      logLevel: 'warn',
    }).verifyProvider()
  }, 30_000)
})
