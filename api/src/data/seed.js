// The Corner Café's seed data. Restarting the API restores all of it.

export const menuItems = [
  { id: 'flat-white', name: 'Flat white', category: 'coffee', available: true },
  { id: 'espresso', name: 'Espresso', category: 'coffee', available: true },
  { id: 'cappuccino', name: 'Cappuccino', category: 'coffee', available: true },
  { id: 'english-breakfast', name: 'English breakfast tea', category: 'tea', available: true },
  { id: 'matcha-latte', name: 'Matcha latte', category: 'tea', available: true },
  { id: 'croissant', name: 'Croissant', category: 'pastry', available: true },
  { id: 'pain-au-chocolat', name: 'Pain au chocolat', category: 'pastry', available: true },
  { id: 'cinnamon-bun', name: 'Cinnamon bun', category: 'pastry', available: false },
]

// Each store has its own currency and its own price for every item.
// Version 1 of the API only ever reads the New York prices, as plain numbers.
export const stores = [
  {
    id: 'nyc',
    name: 'New York',
    currency: 'USD',
    prices: {
      'flat-white': 4.5,
      espresso: 3,
      cappuccino: 4.5,
      'english-breakfast': 3.5,
      'matcha-latte': 5.5,
      croissant: 3.5,
      'pain-au-chocolat': 4,
      'cinnamon-bun': 4.5,
    },
  },
  {
    id: 'madrid',
    name: 'Madrid',
    currency: 'EUR',
    prices: {
      'flat-white': 3.9,
      espresso: 1.6,
      cappuccino: 3.2,
      'english-breakfast': 2.8,
      'matcha-latte': 4.5,
      croissant: 2.2,
      'pain-au-chocolat': 2.5,
      'cinnamon-bun': 3,
    },
  },
  {
    id: 'porto-alegre',
    name: 'Porto Alegre',
    currency: 'BRL',
    prices: {
      'flat-white': 12.9,
      espresso: 7.5,
      cappuccino: 11.9,
      'english-breakfast': 9.9,
      'matcha-latte': 16.9,
      croissant: 9.5,
      'pain-au-chocolat': 11.5,
      'cinnamon-bun': 12,
    },
  },
]

// The store version 1 sells from.
export const DEFAULT_STORE_ID = 'nyc'

export const staff = [{ username: 'barista', password: 'flat-white' }]
