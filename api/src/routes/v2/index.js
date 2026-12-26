import { Router } from 'express'
import { menuRoutes } from './menu.js'
import { orderRoutes } from './orders.js'

// Version 2 of the API, mounted under /v2 by app.js, next to version 1.
export const v2 = Router()

v2.use(menuRoutes)
v2.use(orderRoutes)
