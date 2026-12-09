export function formatPrice(amount) {
  return `$${amount.toFixed(2)}`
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
