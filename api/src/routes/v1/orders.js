import { Router } from 'express'
import {
  STATUSES,
  OPEN_STATUSES,
  createOrder,
  findOrder,
  listOrders,
  findMenuItem,
  canMove,
  moveOrder,
} from '../../store.js'
import { requireStaff } from '../../lib/auth.js'

export const orderRoutes = Router()

// How version 1 writes an order. Every order the API sends goes through here.
export function toOrderJson(order) {
  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return {
    id: order.id,
    customerName: order.customerName,
    items: order.items.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    })),
    total: Math.round(total * 100) / 100,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    estimatedReadyAt: order.estimatedReadyAt.toISOString(),
    loyaltyPoints: 9,
  }
}

// Shared with version 2, which accepts the same order body.
export function invalidOrderBody(body) {
  const { customerName, items } = body ?? {}
  if (typeof customerName !== 'string' || customerName.trim() === '') {
    return 'customerName is required'
  }
  if (!Array.isArray(items) || items.length === 0) return 'An order needs at least one item'
  for (const item of items) {
    const menuItem = findMenuItem(item?.menuItemId)
    if (!menuItem) return `Unknown menu item: ${item?.menuItemId}`
    if (!menuItem.available) return `${menuItem.name} is not available`
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return 'Each item needs a quantity of at least 1'
    }
  }
  return null
}

function orderFrom(req) {
  const id = Number(req.params.id)
  return Number.isInteger(id) ? findOrder(id) : undefined
}

orderRoutes.post('/orders', (req, res) => {
  const error = invalidOrderBody(req.body)
  if (error) return res.status(400).json({ error })

  const order = createOrder({
    customerName: req.body.customerName.trim(),
    items: req.body.items.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
  })
  res.status(201).location(`/v1/orders/${order.id}`).json(toOrderJson(order))
})

orderRoutes.get('/orders/:id', (req, res) => {
  const order = orderFrom(req)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  res.json(toOrderJson(order))
})

orderRoutes.get('/orders', requireStaff, (req, res) => {
  const { status } = req.query
  let statuses = STATUSES
  if (status === 'open') statuses = OPEN_STATUSES
  else if (STATUSES.includes(status)) statuses = [status]
  else if (status !== undefined) {
    return res.status(400).json({ error: `Unknown status: ${status}` })
  }
  res.json({ orders: listOrders(statuses).map(toOrderJson) })
})

orderRoutes.patch('/orders/:id', requireStaff, (req, res) => {
  const { status } = req.body ?? {}
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${STATUSES.join(', ')}` })
  }
  const order = orderFrom(req)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  if (!canMove(order, status)) {
    return res.status(409).json({ error: `An order cannot go from ${order.status} to ${status}` })
  }
  res.json(toOrderJson(moveOrder(order, status)))
})
