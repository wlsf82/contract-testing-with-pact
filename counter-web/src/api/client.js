// The only module of the counter that calls the Corner Café API.

// Thrown when the API refuses the staff token, so the board can ask for a login.
export class UnauthorizedError extends Error {
  constructor() {
    super('The staff token was refused')
    this.name = 'UnauthorizedError'
  }
}

export function createCounterClient(baseUrl) {
  async function request(path, { method = 'GET', token, body } = {}) {
    const headers = {}
    if (token) headers.Authorization = `Bearer ${token}`
    if (body) headers['Content-Type'] = 'application/json'

    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    if (response.status === 401) throw new UnauthorizedError()
    if (!response.ok) throw new Error(`${method} ${path} failed with ${response.status}`)
    return response.json()
  }

  return {
    // Returns the token to send with every other request.
    async login(username, password) {
      const { token } = await request('/v1/login', {
        method: 'POST',
        body: { username, password },
      })
      return token
    },

    // Returns the open orders: received, preparing, or ready.
    async getOpenOrders(token) {
      const { orders } = await request('/v1/orders?status=open', { token })
      return orders
    },

    // Moves an order to its next status, and returns it.
    async updateStatus(token, id, status) {
      return request(`/v1/orders/${id}`, { method: 'PATCH', token, body: { status } })
    },
  }
}
