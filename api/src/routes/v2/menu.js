import { Router } from 'express'
import { listMenu, findStore, priceAt } from '../../store.js'
import { toMoney } from './money.js'

export const menuRoutes = Router()

// Version 2 sells from every store, each in its own currency.
menuRoutes.get('/stores/:storeId/menu', (req, res) => {
  const store = findStore(req.params.storeId)
  if (!store) return res.status(404).json({ error: 'Store not found' })

  const items = listMenu().map((item) => ({
    ...item,
    price: toMoney(priceAt(store, item.id), store.currency),
  }))
  res.json({ items })
})
