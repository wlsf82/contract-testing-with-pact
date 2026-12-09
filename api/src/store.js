// The in-memory store: the menu, the stores, the orders, the staff, and their tokens.
// Restarting the API, or calling reset(), puts everything back to the seed.

import { randomUUID } from 'node:crypto'
import { menuItems, stores, staff, DEFAULT_STORE_ID } from './data/seed.js'

export const STATUSES = ['received', 'preparing', 'ready', 'collected']
// Every order not yet collected: the counter shows them all.
export const OPEN_STATUSES = ['received', 'preparing', 'ready']

const NEXT_STATUS = { received: 'preparing', preparing: 'ready', ready: 'collected' }
const MINUTES_PER_ITEM = 3
const MAX_MINUTES = 15

let orders
let users
let tokens
let nextOrderId

export function reset() {
  orders = new Map()
  users = staff.map((user) => ({ ...user }))
  tokens = new Set()
  nextOrderId = 1
}

reset()

// The menu

export function listMenu() {
  return menuItems.map((item) => ({ ...item }))
}

export function findMenuItem(itemId) {
  return menuItems.find((item) => item.id === itemId)
}

export function findStore(storeId) {
  return stores.find((store) => store.id === storeId)
}

export function priceAt(store, itemId) {
  return store.prices[itemId]
}

// Orders

function estimateReadyAt(createdAt, items) {
  const units = items.reduce((sum, item) => sum + item.quantity, 0)
  const minutes = Math.min(units * MINUTES_PER_ITEM, MAX_MINUTES)
  return new Date(createdAt.getTime() + minutes * 60_000)
}

function buildOrder({ id, storeId, customerName, items, status, createdAt }) {
  const store = findStore(storeId)
  const lines = items.map(({ menuItemId, quantity }) => ({
    menuItemId,
    name: findMenuItem(menuItemId).name,
    quantity,
    price: priceAt(store, menuItemId),
  }))
  return {
    id,
    storeId,
    customerName,
    items: lines,
    status,
    createdAt,
    estimatedReadyAt: estimateReadyAt(createdAt, lines),
    internalNotes: '',
  }
}

export function createOrder({ customerName, items, storeId = DEFAULT_STORE_ID }) {
  const order = buildOrder({
    id: nextOrderId++,
    storeId,
    customerName,
    items,
    status: 'received',
    createdAt: new Date(),
  })
  orders.set(order.id, order)
  return order
}

export function findOrder(id) {
  return orders.get(id)
}

export function listOrders(statuses = STATUSES) {
  return [...orders.values()].filter((order) => statuses.includes(order.status))
}

export function canMove(order, status) {
  return NEXT_STATUS[order.status] === status
}

export function moveOrder(order, status) {
  order.status = status
  return order
}

// Test setup: creates an order with the id and status given, for two flat whites,
// so a contract that needs order 42 to be ready can have it.
export function seedOrder({ id, status = 'received', customerName = 'Ana' }) {
  const order = buildOrder({
    id,
    storeId: DEFAULT_STORE_ID,
    customerName,
    items: [{ menuItemId: 'flat-white', quantity: 2 }],
    status,
    createdAt: new Date(),
  })
  orders.set(order.id, order)
  nextOrderId = Math.max(nextOrderId, id + 1)
  return order
}

// Staff and tokens

export function addStaff(username, password) {
  users = users.filter((user) => user.username !== username)
  users.push({ username, password })
}

export function checkCredentials(username, password) {
  return users.some((user) => user.username === username && user.password === password)
}

export function issueToken() {
  const token = randomUUID()
  tokens.add(token)
  return token
}

export function isValidToken(token) {
  return tokens.has(token)
}

// Everything a provider test needs, in one object.
export const store = {
  reset,
  seedOrder,
  addStaff,
  listMenu,
  findStore,
  priceAt,
}
