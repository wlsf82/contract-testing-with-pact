// The open-orders board: one ticket per order, oldest first.

const NEXT_STEP = {
  received: { status: 'preparing', label: 'Start preparing' },
  preparing: { status: 'ready', label: 'Mark as ready' },
  ready: { status: 'collected', label: 'Hand over' },
}

const STATUS_LABEL = { received: 'Received', preparing: 'Preparing', ready: 'Ready' }

function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) {
    if (name === 'text') node.textContent = value
    else node.setAttribute(name, value)
  }
  node.append(...children)
  return node
}

function renderTicket(order, onMove) {
  const next = NEXT_STEP[order.status]
  const button = element('button', { type: 'button', text: next.label })
  button.addEventListener('click', () => onMove(order, next.status))

  return element('li', { class: `ticket ticket-${order.status}` }, [
    element('h2', { text: `#${order.id} ${order.customerName}` }),
    element('p', { class: 'ticket-status', text: STATUS_LABEL[order.status] }),
    element(
      'ul',
      { class: 'ticket-items' },
      order.items.map((item) => element('li', { text: `${item.quantity} × ${item.name}` })),
    ),
    button,
  ])
}

export function renderBoard(container, orders, onMove) {
  const sorted = [...orders].sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  if (sorted.length === 0) {
    container.replaceChildren(element('p', { class: 'empty', text: 'No open orders. Time for a coffee.' }))
    return
  }

  container.replaceChildren(
    element('ol', { class: 'board' }, sorted.map((order) => renderTicket(order, onMove))),
  )
}
