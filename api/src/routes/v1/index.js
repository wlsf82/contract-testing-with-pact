import { Router } from 'express'
import { loginRoutes } from './login.js'
import { menuRoutes } from './menu.js'
import { orderRoutes } from './orders.js'

// Version 1 of the API, mounted under /v1 by app.js.
export const v1 = Router()

// Every version 1 response announces that the version is deprecated, and when it ends.
v1.use((req, res, next) => {
  res.set('Deprecation', '@1799020800')
  res.set('Sunset', 'Thu, 30 Sep 2027 00:00:00 GMT')
  next()
})

v1.use(loginRoutes)
v1.use(menuRoutes)
v1.use(orderRoutes)
