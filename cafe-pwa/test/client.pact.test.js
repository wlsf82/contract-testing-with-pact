import { describe, it, expect } from 'vitest'
import { Pact, Matchers } from '@pact-foundation/pact'
import { createCafeClient } from '../src/api/client.js'

const { eachLike, string, integer, boolean, regex, iso8601DateTimeWithMillis } = Matchers

const provider = new Pact({ consumer: 'cafe-pwa', provider: 'cafe-api', logLevel: 'warn' })

// Every price in version 2 is a money object: an amount with exactly two decimals, as a
// string, and the currency of the store.
const money = (amount, currency) => ({
  amount: regex('^\\d+\\.\\d{2}$', amount),
  currency: regex('^(USD|EUR|BRL)$', currency),
})

describe('the cafe-api contract', () => {
  it('gets the menu of a store', async () => {
    await provider
      .addInteraction()
      .given('a store exists', { storeId: 'madrid' })
      .uponReceiving('a request for the menu of a store')
      .withRequest('GET', '/v2/stores/madrid/menu')
      .willRespondWith(200, (builder) => {
        builder.jsonBody({
          items: eachLike({
            id: string('flat-white'),
            name: string('Flat white'),
            category: regex('^(coffee|tea|pastry)$', 'coffee'),
            price: money('3.90', 'EUR'),
            available: boolean(true),
          }),
        })
      })
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const items = await client.getMenu('madrid')

        expect(items).toEqual([
          {
            id: 'flat-white',
            name: 'Flat white',
            category: 'coffee',
            price: { amount: '3.90', currency: 'EUR' },
            available: true,
          },
        ])
      })
  })

  it('gets a ready order', async () => {
    await provider
      .addInteraction()
      .given('an order exists', { id: 42, status: 'ready' })
      .uponReceiving('a request for a ready order')
      .withRequest('GET', '/v2/orders/42')
      .willRespondWith(200, (builder) => {
        builder.jsonBody({
          id: integer(42),
          status: regex('^(received|preparing|ready|collected)$', 'ready'),
          total: money('7.80', 'EUR'),
          estimatedReadyAt: iso8601DateTimeWithMillis('2027-01-15T09:36:00.000Z'),
        })
      })
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const order = await client.getOrder(42)

        expect(order).toEqual({
          id: 42,
          status: 'ready',
          total: { amount: '7.80', currency: 'EUR' },
          estimatedReadyAt: '2027-01-15T09:36:00.000Z',
        })
      })
  })

  it('returns null for an unknown order', async () => {
    await provider
      .addInteraction()
      .given('no order exists with id 999')
      .uponReceiving('a request for an unknown order')
      .withRequest('GET', '/v2/orders/999')
      .willRespondWith(404)
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const order = await client.getOrder(999)

        expect(order).toBeNull()
      })
  })

  it('places an order in Madrid', async () => {
    await provider
      .addInteraction()
      .given('the flat white is available')
      .uponReceiving('a request to place an order in Madrid')
      .withRequest('POST', '/v2/orders', (builder) => {
        builder.jsonBody({
          storeId: 'madrid',
          customerName: 'Ana',
          items: [{ menuItemId: 'flat-white', quantity: 2 }],
        })
      })
      .willRespondWith(201, (builder) => {
        builder.jsonBody({
          id: integer(42),
          status: regex('^(received|preparing|ready|collected)$', 'received'),
          total: money('7.80', 'EUR'),
          estimatedReadyAt: iso8601DateTimeWithMillis('2027-01-15T09:36:00.000Z'),
        })
      })
      .executeTest(async (mockServer) => {
        const client = createCafeClient(mockServer.url)

        const order = await client.placeOrder({
          storeId: 'madrid',
          customerName: 'Ana',
          items: [{ menuItemId: 'flat-white', quantity: 2 }],
        })

        expect(order).toEqual({
          id: 42,
          status: 'received',
          total: { amount: '7.80', currency: 'EUR' },
          estimatedReadyAt: '2027-01-15T09:36:00.000Z',
        })
      })
  })
})
