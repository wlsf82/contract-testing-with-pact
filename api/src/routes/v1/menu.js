import { Router } from 'express'
import { listMenu, findStore, priceAt } from '../../store.js'
import { DEFAULT_STORE_ID } from '../../data/seed.js'

export const menuRoutes = Router()

// Version 1 sells from one store, so a price is a plain number, in US dollars.
menuRoutes.get('/menu', (req, res) => {
  const store = findStore(DEFAULT_STORE_ID)
  const items = listMenu().map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    price: priceAt(store, item.id),
    available: item.available,
  }))
  res.json({ items })
})
