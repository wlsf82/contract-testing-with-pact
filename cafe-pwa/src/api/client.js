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
    // Returns the array of menu items of a store. Each price is { amount, currency }.
    async getMenu(storeId) {
      const path = `/v2/stores/${storeId}/menu`
      const response = await request(path)
      if (!response.ok) fail(response, 'GET', path)
      const { items } = await response.json()
      return items
    },

    // Places { storeId, customerName, items: [{ menuItemId, quantity }] } and returns the
    // new order. Its total is { amount, currency }.
    async placeOrder(order) {
      const response = await request('/v2/orders', { method: 'POST', body: order })
      if (!response.ok) fail(response, 'POST', '/v2/orders')
      return response.json()
    },

    // Returns the order, or null when the API does not know it. Its total is
    // { amount, currency }.
    async getOrder(id) {
      const path = `/v2/orders/${id}`
      const response = await request(path)
      if (response.status === 404) return null
      if (!response.ok) fail(response, 'GET', path)
      return response.json()
    },
  }
}
