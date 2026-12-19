import { describe, it, expect } from 'vitest'
import { Pact, Matchers } from '@pact-foundation/pact'
import { createCafeClient } from '../src/api/client.js'

const { eachLike, string, number, boolean, regex } = Matchers

const provider = new Pact({ consumer: 'cafe-pwa', provider: 'cafe-api', logLevel: 'warn' })

describe('the cafe-api contract', () => {
  it('gets the menu', async () => {
    await provider
      .addInteraction()
      .uponReceiving('a request for the menu')
      .withRequest('GET', '/v1/menu')
      .willRespondWith(200, (builder) => {
        builder.jsonBody({
          items: eachLike({
            id: string('flat-white'),
            name: string('Flat white'),
            category: regex('^(coffee|tea|pastry)$', 'coffee'),
            price: number(4.5),
            available: boolean(true),
          }),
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
