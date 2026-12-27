import { describe, it, expect } from 'vitest'
import { Pact, Matchers } from '@pact-foundation/pact'
import { createCounterClient, UnauthorizedError } from '../src/api/client.js'

const { eachLike, string, integer, regex, iso8601DateTimeWithMillis } = Matchers

const provider = new Pact({ consumer: 'counter-web', provider: 'cafe-api', logLevel: 'warn' })

const bearerToken = regex('^Bearer .+$', 'Bearer a-token')

describe('the cafe-api contract', () => {
  it('logs a staff member in', async () => {
    await provider
      .addInteraction()
      .given('a staff member exists', { username: 'test-barista', password: 'test-only-password' })
      .uponReceiving('a request to log in')
      .withRequest('POST', '/v1/login', (builder) => {
        builder.jsonBody({ username: 'test-barista', password: 'test-only-password' })
      })
      .willRespondWith(200, (builder) => {
        builder.jsonBody({ token: string('a-token') })
      })
      .executeTest(async (mockServer) => {
        const client = createCounterClient(mockServer.url)

        const token = await client.login('test-barista', 'test-only-password')

        expect(token).toBe('a-token')
      })
  })

  it('gets the open orders', async () => {
    await provider
      .addInteraction()
      .given('open orders exist')
      .uponReceiving('a request for the open orders')
      .withRequest('GET', '/v1/orders', (builder) => {
        builder.query({ status: 'open' }).headers({ Authorization: bearerToken })
      })
      .willRespondWith(200, (builder) => {
        builder
          .headers({
            Deprecation: regex('^@\\d+$', '@1799020800'),
            Sunset: string('Thu, 30 Sep 2027 00:00:00 GMT'),
          })
          .jsonBody({
            orders: eachLike({
              id: integer(7),
              customerName: string('Ana'),
              items: eachLike({ name: string('Flat white'), quantity: integer(2) }),
              status: regex('^(received|preparing|ready)$', 'received'),
              createdAt: iso8601DateTimeWithMillis('2027-01-15T09:30:00.000Z'),
            }),
          })
      })
      .executeTest(async (mockServer) => {
        const client = createCounterClient(mockServer.url)

        const orders = await client.getOpenOrders('a-token')

        expect(orders).toEqual([
          {
            id: 7,
            customerName: 'Ana',
            items: [{ name: 'Flat white', quantity: 2 }],
            status: 'received',
            createdAt: '2027-01-15T09:30:00.000Z',
          },
        ])
      })
  })

  it('throws an UnauthorizedError for an unknown token', async () => {
    await provider
      .addInteraction()
      .uponReceiving('a request for the open orders with an unknown token')
      .withRequest('GET', '/v1/orders', (builder) => {
        builder.query({ status: 'open' }).headers({ Authorization: 'Bearer expired-token' })
      })
      .willRespondWith(401)
      .executeTest(async (mockServer) => {
        const client = createCounterClient(mockServer.url)

        await expect(client.getOpenOrders('expired-token')).rejects.toBeInstanceOf(UnauthorizedError)
      })
  })

  it('moves an order to its next status', async () => {
    await provider
      .addInteraction()
      .given('an order exists', { id: 7, status: 'preparing' })
      .uponReceiving('a request to mark an order as ready')
      .withRequest('PATCH', '/v1/orders/7', (builder) => {
        builder.headers({ Authorization: bearerToken }).jsonBody({ status: 'ready' })
      })
      .willRespondWith(200, (builder) => {
        builder.jsonBody({ id: integer(7), status: 'ready' })
      })
      .executeTest(async (mockServer) => {
        const client = createCounterClient(mockServer.url)

        const order = await client.updateStatus('a-token', 7, 'ready')

        expect(order).toEqual({ id: 7, status: 'ready' })
      })
  })
})
