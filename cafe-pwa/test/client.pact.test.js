import { describe, it, expect } from 'vitest'
import { Pact } from '@pact-foundation/pact'
import { createCafeClient } from '../src/api/client.js'

const provider = new Pact({ consumer: 'cafe-pwa', provider: 'cafe-api', logLevel: 'warn' })

describe('the cafe-api contract', () => {
  it('gets the menu', async () => {
    await provider
      .addInteraction()
      .uponReceiving('a request for the menu')
      .withRequest('GET', '/v1/menu')
      .willRespondWith(200, (builder) => {
        builder.jsonBody({
          items: [
            { id: 'flat-white', name: 'Flat white', category: 'coffee', price: 4.5, available: true },
          ],
        })
      })
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const items = await client.getMenu()

        expect(items).toEqual([
          { id: 'flat-white', name: 'Flat white', category: 'coffee', price: 4.5, available: true },
        ])
      })
  })
})
