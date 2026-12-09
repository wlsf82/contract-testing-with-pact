# cafe-pwa

**Owned by the mobile team.** The Corner Café's app for customers: browse the menu, place an order, and follow it until it is ready. It is a progressive web app (PWA), so it can be installed on a phone or a computer.

```bash
npm run dev -w cafe-pwa    # http://localhost:5174
```

It calls the API at `VITE_API_URL`, `http://localhost:4000` by default. Every call goes through [`src/api/client.js`](./src/api/client.js), and nowhere else. To install it, see the root [README](../README.md#installing-the-pwa).

## The screens

### The menu

- The items are grouped under three headings: **Coffee**, **Tea**, and **Pastry**.
- Each item shows its **name** and its **price**.
- An item that is not available today is greyed out, says "Not today", and cannot be added.
- Tapping an item adds it to the order. The order lists each item with its quantity.
- **Place order** stays disabled until the order has at least one item and a name.

### The order tracker

After placing an order, the app follows it:

- a progress bar with four steps: **Received**, **Preparing**, **Ready**, and **Collected**
- when it should be ready, or "Your order is ready! Pick it up at the counter." once it is
- the order's **total**

Until the order is collected, the app asks the API for it every five seconds. An order the API does not know, such as an old link, shows "We could not find that order".

## Offline and versions

The service worker, [`sw.js`](./sw.js), keeps a copy of the app itself (the app shell) so the installed app can open with a slow network. It **never** stores API responses: what you see always comes from the API.

Its cache is named after the app's version. An installed copy keeps running the version it has until its user opens it again, so several versions of the app can be in use at the same time.
