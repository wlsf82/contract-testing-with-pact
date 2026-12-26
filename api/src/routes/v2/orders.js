import { Router } from 'express'
import { createOrder, findOrder, findStore } from '../../store.js'
import { invalidOrderBody } from '../v1/orders.js'
import { toMoney } from './money.js'

export const orderRoutes = Router()

// How version 2 writes an order: the same order as version 1, with every price, total
// included, as a money object in the currency of the store it was placed in.
function toOrderJson(order) {
  const { currency } = findStore(order.storeId)
  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return {
    id: order.id,
    storeId: order.storeId,
    customerName: order.customerName,
    items: order.items.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      quantity: item.quantity,
      price: toMoney(item.price, currency),
    })),
    total: toMoney(total, currency),
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    estimatedReadyAt: order.estimatedReadyAt.toISOString(),
  }
}

orderRoutes.post('/orders', (req, res) => {
  if (!findStore(req.body?.storeId)) return res.status(400).json({ error: 'Unknown store' })
  const error = invalidOrderBody(req.body)
  if (error) return res.status(400).json({ error })

  const order = createOrder({
    storeId: req.body.storeId,
    customerName: req.body.customerName.trim(),
    items: req.body.items.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
  })
  res.status(201).location(`/v2/orders/${order.id}`).json(toOrderJson(order))
})

orderRoutes.get('/orders/:id', (req, res) => {
  const id = Number(req.params.id)
  const order = Number.isInteger(id) ? findOrder(id) : undefined
  if (!order) return res.status(404).json({ error: 'Order not found' })
  res.json(toOrderJson(order))
})
