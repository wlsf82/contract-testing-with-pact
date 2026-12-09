# counter-web

**Owned by the store systems team.** The desktop web app at the counter, where baristas see the open orders and move each one on.

```bash
npm run dev -w counter-web    # http://localhost:5173
```

It calls the API at `VITE_API_URL`, `http://localhost:4000` by default. Every call goes through [`src/api/client.js`](./src/api/client.js), and nowhere else.

## The screens

### Staff login

A username and a password. A wrong pair shows "Wrong username or password."

### The board

One ticket per open order (`received`, `preparing`, or `ready`), **oldest first**. Each ticket shows:

- the order's number and the **customer's name**, as its title
- its status
- what to make: each item's **quantity and name**
- a button to move it on: **Start preparing** for a received order, **Mark as ready** for one being prepared, and **Hand over** for a ready one, once the customer is at the counter

A collected order leaves the board. The board refreshes every three seconds, so a new order shows up on its own.

When the API refuses the staff token, for example because it restarted and forgot every token, the board goes back to the login screen.
