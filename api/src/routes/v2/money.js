// How version 2 writes a price: the amount with exactly two decimals, as a string, and
// the currency of the store.
export function toMoney(amount, currency) {
  return { amount: amount.toFixed(2), currency }
}
