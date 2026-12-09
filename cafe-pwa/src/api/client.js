// The only module of the PWA that calls the Corner Café API.

export function createCafeClient(baseUrl) {
  async function request(path, { method = 'GET', body } = {}) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    })
    return response
  }

  function fail(response, method, path) {
    throw new Error(`${method} ${path} failed with ${response.status}`)
  }

  return {
    // Returns the array of menu items.
    async getMenu() {
      const response = await request('/v1/menu')
      if (!response.ok) fail(response, 'GET', '/v1/menu')
      const { items } = await response.json()
      return items
    },

    // Places { customerName, items: [{ menuItemId, quantity }] } and returns the new order.
    async placeOrder(order) {
      const response = await request('/v1/orders', { method: 'POST', body: order })
      if (!response.ok) fail(response, 'POST', '/v1/orders')
      return response.json()
    },

    // Returns the order, or null when the API does not know it.
    async getOrder(id) {
      const path = `/v1/orders/${id}`
      const response = await request(path)
      if (response.status === 404) return null
      if (!response.ok) fail(response, 'GET', path)
      return response.json()
    },
  }
}
