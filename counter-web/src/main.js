import { createCounterClient, UnauthorizedError } from './api/client.js'
import { renderBoard } from './board.js'

const REFRESH_EVERY_MS = 3000
const TOKEN_KEY = 'counter-token'

const client = createCounterClient(import.meta.env.VITE_API_URL)

const loginView = document.querySelector('#login')
const loginForm = document.querySelector('#login-form')
const loginError = document.querySelector('#login-error')
const boardView = document.querySelector('#board')
const boardContent = document.querySelector('#board-content')
const boardError = document.querySelector('#board-error')
const logoutButton = document.querySelector('#logout')

let timer

function showLogin(message = '') {
  clearInterval(timer)
  sessionStorage.removeItem(TOKEN_KEY)
  boardView.hidden = true
  loginView.hidden = false
  loginError.textContent = message
  loginForm.elements.username.focus()
}

async function refresh() {
  const token = sessionStorage.getItem(TOKEN_KEY)
  try {
    const orders = await client.getOpenOrders(token)
    boardError.textContent = ''
    renderBoard(boardContent, orders, move)
  } catch (error) {
    if (error instanceof UnauthorizedError) return showLogin('Your session ended. Please log in again.')
    boardError.textContent = 'Could not reach the API. Retrying…'
  }
}

async function move(order, status) {
  const token = sessionStorage.getItem(TOKEN_KEY)
  try {
    await client.updateStatus(token, order.id, status)
    await refresh()
  } catch (error) {
    if (error instanceof UnauthorizedError) return showLogin('Your session ended. Please log in again.')
    boardError.textContent = `Could not move ${order.customerName}'s order. Try again.`
  }
}

function showBoard() {
  loginView.hidden = true
  boardView.hidden = false
  refresh()
  timer = setInterval(refresh, REFRESH_EVERY_MS)
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  const { username, password } = loginForm.elements
  try {
    const token = await client.login(username.value, password.value)
    sessionStorage.setItem(TOKEN_KEY, token)
    loginForm.reset()
    showBoard()
  } catch (error) {
    loginError.textContent = error instanceof UnauthorizedError
      ? 'Wrong username or password.'
      : 'Could not reach the API.'
  }
})

logoutButton.addEventListener('click', () => showLogin())

if (sessionStorage.getItem(TOKEN_KEY)) showBoard()
else showLogin()
