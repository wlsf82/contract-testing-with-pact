# Contract Testing with Pact: the Corner Café

Sample project of the [Contract Testing with Pact](https://talkingabouttesting.school/courses/contract-testing-with-pact) course from the [Talking About Testing School](https://talkingabouttesting.school).

The **Corner Café** is a small coffee chain with one API and two apps that use it, all in this repository. Each folder plays a different team:

| Folder | Pacticipant | What it is |
| --- | --- | --- |
| [`api/`](./api) | `cafe-api` | The provider: the menu, the orders, and the staff login. Express, all data in memory |
| [`counter-web/`](./counter-web) | `counter-web` | A desktop web app at the counter: the board of open orders, for baristas |
| [`cafe-pwa/`](./cafe-pwa) | `cafe-pwa` | An installable progressive web app (PWA) for customers: menu, order, and order tracking |

Each folder has its own README, written from that team's point of view. Together, they are the specification.

> This repository holds no Pact, no test runner, and no tests on purpose. During the course, you add all of them yourself.

## Requirements

- [git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 22.12 or newer, and npm
- [Docker](https://www.docker.com/), only for the Pact Broker
- Chrome or Edge, to install the PWA

## Installing and running

At the root of the repository:

```bash
npm install
npm run dev
```

`npm run dev` starts the API and both apps at once. When the terminal prints `Corner Café API listening on http://localhost:4000`, followed by the two Vite dev servers, everything is up:

| App | Address |
| --- | --- |
| `cafe-api` | http://localhost:4000 |
| `counter-web` | http://localhost:5173 |
| `cafe-pwa` | http://localhost:5174 |

To run one of them alone, use npm's `--workspace` option (`-w` for short), for example `npm run dev -w api`.

The API keeps everything in memory: restarting it restores the menu and forgets every order and token.

The apps call the API at `http://localhost:4000`. To point them somewhere else, set `VITE_API_URL` before starting them.

## Staff credentials

The counter needs a staff login:

| Username | Password |
| --- | --- |
| `barista` | `flat-white` |

They are not really secret, but treat them as if they were: they never belong in a contract.

## Installing the PWA

### On your computer

Open http://localhost:5174 in Chrome or Edge, and click the install icon at the right end of the address bar, or open the browser menu and choose **Install Corner Café**. `localhost` counts as a secure origin, so no certificate is needed.

### On an Android phone

A phone reaching your computer by its network address is not on a secure origin, so the browser would not install the app or run its service worker. Forward the ports over USB instead, so the phone opens the app on its own `localhost`:

1. On the phone, turn on [USB debugging](https://developer.android.com/studio/debug/dev-options) and connect it to your computer with a USB cable.
2. On your computer, open `chrome://inspect/#devices` in Chrome, click **Port forwarding**, and add two rules: `5174` to `localhost:5174`, and `4000` to `localhost:4000`. Tick **Enable port forwarding**.
3. With `npm run dev` running, open `http://localhost:5174` in Chrome on the phone, and choose **Install app** (or **Add to Home screen**) from its menu.

## The Pact Broker

[`docker-compose.yml`](./docker-compose.yml) runs a Pact Broker on your machine, with no authentication and its data in a Docker volume:

```bash
docker compose up -d      # start it, at http://localhost:9292
docker compose down       # stop it, keeping its data
docker compose down -v    # stop it, and forget everything it knows
```

The broker's command-line tool reads its address from the environment:

```bash
export PACT_BROKER_BASE_URL=http://localhost:9292
```

## Pretending to deploy

Nothing in the course is deployed for real. [`scripts/fake-deploy.mjs`](./scripts/fake-deploy.mjs) prints what a deploy would do, and exits successfully:

```bash
node scripts/fake-deploy.mjs cafe-api 9f2c1e4 production
# Deployed cafe-api 9f2c1e4 to production
```

## Versions

The course was built with these versions:

| Tool | Version |
| --- | --- |
| Express | 5.3.0 |
| Vite | 8.4.2 |
| concurrently (runs `npm run dev`) | 10.1.0 |
| Pact Broker image | `pactfoundation/pact-broker:3.2.0-pactbroker2.124.0` |
| Pact JS, added in the course | 17.1.4 |
| Vitest, added in the course | 5.1.2 |
| Pact broker CLI, added in the course | `@pact-foundation/pact-cli` 19.0.1 |

## License

[MIT](./LICENSE)

___

This is a course by the [**Talking About Testing School**](https://talkingabouttesting.school).
