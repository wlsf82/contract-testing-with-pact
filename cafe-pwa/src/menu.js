// The menu screen: the items grouped by category, a basket, and the order button.

import { element, formatPrice } from './format.js'

const SECTIONS = [
  { category: 'coffee', title: 'Coffee' },
  { category: 'tea', title: 'Tea' },
  { category: 'pastry', title: 'Pastry' },
]

export function renderMenu(container, { items, onPlaceOrder }) {
  const basket = new Map()
  let customerName = ''

  const basketView = element('section', { class: 'basket' })

  function add(item) {
    basket.set(item.id, { item, quantity: (basket.get(item.id)?.quantity ?? 0) + 1 })
    renderBasket()
  }

  function remove(itemId) {
    const line = basket.get(itemId)
    if (line.quantity === 1) basket.delete(itemId)
    else line.quantity -= 1
    renderBasket()
  }

  function renderBasket() {
    const lines = [...basket.values()]
    // Every item of a store's menu is priced in the same currency.
    const currency = items[0]?.price.currency
    const amount = lines.reduce((sum, { item, quantity }) => sum + Number(item.price.amount) * quantity, 0)
    const total = { amount: amount.toFixed(2), currency }

    const nameInput = element('input', {
      id: 'customer-name',
      autocomplete: 'given-name',
      value: customerName,
      placeholder: 'Your name',
    })
    const placeButton = element('button', {
      type: 'submit',
      text: lines.length ? `Place order · ${formatPrice(total)}` : 'Place order',
      disabled: lines.length === 0 || customerName.trim() === '',
    })
    nameInput.addEventListener('input', () => {
      customerName = nameInput.value
      placeButton.disabled = lines.length === 0 || customerName.trim() === ''
    })

    const form = element('form', {}, [
      element('label', { for: 'customer-name', text: 'Name for the order' }),
      nameInput,
      placeButton,
    ])
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      placeButton.disabled = true
      onPlaceOrder({
        customerName: customerName.trim(),
        items: lines.map(({ item, quantity }) => ({ menuItemId: item.id, quantity })),
      })
    })

    basketView.replaceChildren(
      element('h2', { text: 'Your order' }),
      lines.length
        ? element(
            'ul',
            {},
            lines.map(({ item, quantity }) => {
              const minus = element('button', { type: 'button', class: 'small', text: '−', 'aria-label': `Remove one ${item.name}` })
              minus.addEventListener('click', () => remove(item.id))
              return element('li', {}, [`${quantity} × ${item.name} `, minus])
            }),
          )
        : element('p', { class: 'muted', text: 'Nothing yet. Tap an item to add it.' }),
      form,
    )
  }

  const sections = SECTIONS.map(({ category, title }) =>
    element('section', { class: 'menu-section' }, [
      element('h2', { text: title }),
      element(
        'ul',
        { class: 'menu' },
        items
          .filter((item) => item.category === category)
          .map((item) => {
            const button = element('button', {
              type: 'button',
              class: 'menu-item',
              disabled: !item.available,
            }, [
              element('span', { text: item.name }),
              element('span', { text: item.available ? formatPrice(item.price) : 'Not today' }),
            ])
            button.addEventListener('click', () => add(item))
            return element('li', {}, [button])
          }),
      ),
    ]),
  )

  renderBasket()
  container.replaceChildren(...sections, basketView)
}
