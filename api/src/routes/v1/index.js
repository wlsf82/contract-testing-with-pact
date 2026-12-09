import { Router } from 'express'
import { loginRoutes } from './login.js'
import { menuRoutes } from './menu.js'
import { orderRoutes } from './orders.js'

// Version 1 of the API, mounted under /v1 by app.js.
export const v1 = Router()

v1.use(loginRoutes)
v1.use(menuRoutes)
v1.use(orderRoutes)
