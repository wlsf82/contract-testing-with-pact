import { describe, it, expect } from 'vitest'
import { Pact, Matchers } from '@pact-foundation/pact'
import { createCafeClient } from '../src/api/client.js'

const { eachLike, string, integer, number, boolean, regex, iso8601DateTimeWithMillis } = Matchers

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

  it('gets a ready order', async () => {
    await provider
      .addInteraction()
      .given('an order exists', { id: 42, status: 'ready' })
      .uponReceiving('a request for a ready order')
      .withRequest('GET', '/v1/orders/42')
      .willRespondWith(200, (builder) => {
        builder.jsonBody({
          id: integer(42),
          status: regex('^(received|preparing|ready|collected)$', 'ready'),
          total: number(9),
          estimatedReadyAt: iso8601DateTimeWithMillis('2027-01-15T09:36:00.000Z'),
        })
      })
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const order = await client.getOrder(42)

        expect(order).toEqual({
          id: 42,
          status: 'ready',
          total: 9,
          estimatedReadyAt: '2027-01-15T09:36:00.000Z',
        })
      })
  })

  it('returns null for an unknown order', async () => {
    await provider
      .addInteraction()
      .given('no order exists with id 999')
      .uponReceiving('a request for an unknown order')
      .withRequest('GET', '/v1/orders/999')
      .willRespondWith(404)
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const order = await client.getOrder(999)

        expect(order).toBeNull()
      })
  })

  it('places an order', async () => {
    await provider
      .addInteraction()
      .given('the flat white is available')
      .uponReceiving('a request to place an order')
      .withRequest('POST', '/v1/orders', (builder) => {
        builder.jsonBody({
          customerName: 'Ana',
          items: [{ menuItemId: 'flat-white', quantity: 2 }],
        })
      })
      .willRespondWith(201, (builder) => {
        builder.jsonBody({
          id: integer(42),
          status: regex('^(received|preparing|ready|collected)$', 'received'),
          total: number(9),
          estimatedReadyAt: iso8601DateTimeWithMillis('2027-01-15T09:36:00.000Z'),
        })
      })
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const order = await client.placeOrder({
          customerName: 'Ana',
          items: [{ menuItemId: 'flat-white', quantity: 2 }],
        })

        expect(order).toEqual({
          id: 42,
          status: 'received',
          total: 9,
          estimatedReadyAt: '2027-01-15T09:36:00.000Z',
        })
      })
  })
})
