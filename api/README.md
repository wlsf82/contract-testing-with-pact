# cafe-api

**Owned by the API team.** The Corner Café API: the menu, the orders, and the staff login. It is built with [Express](https://expressjs.com/) and keeps everything in memory.

```bash
npm run dev -w api    # restarts on every change to src/
npm start -w api      # no watching
```

It listens on `http://localhost:4000`, or on the port in `PORT`, and prints `Corner Café API listening on http://localhost:4000` once it is up.

## The rules

- Every body, request and response, is JSON.
- On any error, the body is `{ "error": "<message>" }`, with a status code that says what went wrong:
  - `400 Bad Request`: the body is invalid
  - `401 Unauthorized`: the staff token is missing or invalid
  - `404 Not Found`: the order does not exist
  - `409 Conflict`: the order cannot move to that status
- Staff endpoints need an `Authorization: Bearer <token>` header, with a token from `POST /v1/login`.
- Restarting the API restores the menu and forgets every order and token.
- Browsers may call it from the counter (`http://localhost:5173`) and the PWA (`http://localhost:5174`).

## Endpoints

| Method | Path | Staff token? | Success | Errors |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | No | `200` `{ "status": "ok" }` | |
| `POST` | `/v1/login` | No | `200` `{ "token": "<string>" }` | `401` |
| `GET` | `/v1/menu` | No | `200` `{ "items": [MenuItem] }` | |
| `POST` | `/v1/orders` | No | `201` Order, with `Location: /v1/orders/<id>` | `400` |
| `GET` | `/v1/orders/:id` | No | `200` Order | `404` |
| `GET` | `/v1/orders?status=open` | Yes | `200` `{ "orders": [Order] }` | `401` |
| `PATCH` | `/v1/orders/:id` | Yes | `200` Order | `400`, `401`, `404`, `409` |

### `POST /v1/login`

```json
{ "username": "barista", "password": "flat-white" }
```

A wrong username or password is `401 Unauthorized`. Each login issues a new token, valid until the API restarts.

### `POST /v1/orders`

```json
{ "customerName": "Ana", "items": [{ "menuItemId": "flat-white", "quantity": 2 }] }
```

It is `400 Bad Request` when `customerName` is missing or empty, when there are no items, when an item is not on the menu or not available today, or when a quantity is not a whole number of at least 1. A new order is always `received`.

### `GET /v1/orders`

`?status=open` lists the orders not yet collected: `received`, `preparing`, or `ready`. `?status=<status>` lists the orders with that status, and no `status` lists every order. An unknown status is `400 Bad Request`.

### `PATCH /v1/orders/:id`

```json
{ "status": "preparing" }
```

An order only moves forward, one step at a time: `received` to `preparing`, `preparing` to `ready`, and `ready` to `collected`. Any other move is `409 Conflict`. A status that does not exist is `400 Bad Request`.

## Shapes

### MenuItem

```json
{ "id": "flat-white", "name": "Flat white", "category": "coffee", "price": 4.5, "available": true }
```

- `category` is `coffee`, `tea`, or `pastry`.
- `price` is a plain number, in US dollars.
- `available` is `false` for an item the café cannot make today.

### Order

```json
{
  "id": 42,
  "customerName": "Ana",
  "items": [{ "menuItemId": "flat-white", "name": "Flat white", "quantity": 2, "price": 4.5 }],
  "total": 9,
  "status": "preparing",
  "createdAt": "2027-01-15T09:30:00.000Z",
  "estimatedReadyAt": "2027-01-15T09:36:00.000Z",
  "internalNotes": ""
}
```

- `status` is `received`, `preparing`, `ready`, or `collected`.
- `price` is each item's price, and `total` is the sum of price times quantity.
- `createdAt` and `estimatedReadyAt` are ISO 8601 dates with milliseconds, in UTC.
- `estimatedReadyAt` is three minutes per item after `createdAt` (two flat whites are two items), at most fifteen.

## The menu

Eight items: coffee, tea, and pastries, one of them not available today. The data, including each item's price in each of the chain's stores (New York, Madrid, and Porto Alegre), is in [`src/data/seed.js`](./src/data/seed.js). Version 1 of the API sells from New York, in US dollars.
