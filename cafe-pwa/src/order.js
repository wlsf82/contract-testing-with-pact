// The order tracker: where the order is, when it should be ready, and what it costs.

import { element, formatPrice, formatTime } from './format.js'

const STEPS = [
  { status: 'received', label: 'Received' },
  { status: 'preparing', label: 'Preparing' },
  { status: 'ready', label: 'Ready' },
  { status: 'collected', label: 'Collected' },
]

function headline(order) {
  if (order.status === 'ready') return 'Your order is ready! Pick it up at the counter.'
  if (order.status === 'collected') return 'Enjoy, and see you soon!'
  return `It should be ready at ${formatTime(order.estimatedReadyAt)}.`
}

export function renderOrder(container, { order, onNewOrder }) {
  const current = STEPS.findIndex((step) => step.status === order.status)

  const newOrder = element('button', { type: 'button', class: 'secondary', text: 'Start a new order' })
  newOrder.addEventListener('click', onNewOrder)

  container.replaceChildren(
    element('section', { class: 'tracker' }, [
      element('h2', { text: `Order #${order.id}` }),
      element('p', { class: 'headline', text: headline(order) }),
      element(
        'ol',
        { class: 'progress', 'aria-label': 'Order progress' },
        STEPS.map((step, index) =>
          element('li', {
            class: index <= current ? 'done' : '',
            'aria-current': index === current ? 'step' : 'false',
            text: step.label,
          }),
        ),
      ),
      element('p', { text: `Total: ${formatPrice(order.total)}` }),
      newOrder,
    ]),
  )
}

export function renderOrderNotFound(container, { onNewOrder }) {
  const newOrder = element('button', { type: 'button', text: 'Back to the menu' })
  newOrder.addEventListener('click', onNewOrder)
  container.replaceChildren(
    element('section', { class: 'tracker' }, [
      element('h2', { text: 'We could not find that order' }),
      element('p', { class: 'muted', text: 'It may be an old link. You can always place a new one.' }),
      newOrder,
    ]),
  )
}
