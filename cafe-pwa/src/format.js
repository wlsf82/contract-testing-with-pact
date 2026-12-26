// Formats a version 2 price, { amount, currency }, in its own currency.
export function formatPrice({ amount, currency }) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Number(amount))
}

export function formatTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) {
    if (name === 'text') node.textContent = value
    else if (name === 'disabled') node.disabled = value
    else node.setAttribute(name, value)
  }
  node.append(...children)
  return node
}
