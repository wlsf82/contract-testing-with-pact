import { createCafeClient } from './api/client.js'
import { renderMenu } from './menu.js'
import { renderOrder, renderOrderNotFound } from './order.js'
import { element } from './format.js'

const REFRESH_EVERY_MS = 5000
// The store this copy of the app sells from, unless VITE_STORE_ID says otherwise.
const STORE_ID = import.meta.env.VITE_STORE_ID ?? 'nyc'
const OPEN_STATUSES = ['received', 'preparing', 'ready']

const client = createCafeClient(import.meta.env.VITE_API_URL)
const app = document.querySelector('#app')

let timer

function showError(message) {
  app.replaceChildren(element('p', { class: 'error', role: 'alert', text: message }))
}

function goToMenu() {
  location.hash = ''
}

async function showMenu() {
  try {
    const items = await client.getMenu(STORE_ID)
    renderMenu(app, {
      items,
      onPlaceOrder: async (order) => {
        try {
          const placed = await client.placeOrder({ storeId: STORE_ID, ...order })
          location.hash = `#/orders/${placed.id}`
        } catch {
          showError('Could not place the order. Please try again.')
        }
      },
    })
  } catch {
    showError('Could not load the menu. Is the API running?')
  }
}

async function showOrder(id) {
  try {
    const order = await client.getOrder(id)
    if (!order) return renderOrderNotFound(app, { onNewOrder: goToMenu })
    renderOrder(app, { order, onNewOrder: goToMenu })
    // Keep following the order while it is open.
    if (OPEN_STATUSES.includes(order.status)) {
      timer = setTimeout(() => showOrder(id), REFRESH_EVERY_MS)
    }
  } catch {
    showError('Could not load your order. Retrying…')
    timer = setTimeout(() => showOrder(id), REFRESH_EVERY_MS)
  }
}

function route() {
  clearTimeout(timer)
  const match = /^#\/orders\/(\d+)$/.exec(location.hash)
  if (match) showOrder(Number(match[1]))
  else showMenu()
}

window.addEventListener('hashchange', route)
route()

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
}
