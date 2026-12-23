# ShopLedger

ShopLedger is a small Express app for point-of-sale billing, inventory, customer khata, and invoice reconciliation.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

From the project folder:

```sh
npm ci
npm start
```

Open <http://localhost:3000/>. If port 3000 is already in use, choose another port before starting the server.

PowerShell:

```powershell
$env:PORT = '4318'
$env:ADMIN_KEY = 'replace-with-a-long-random-value'
npm start
```

macOS/Linux:

```sh
PORT=4318 ADMIN_KEY='replace-with-a-long-random-value' npm start
```

The server stays attached to the terminal running `npm start`; leave that terminal open while using the app. Set `ADMIN_KEY` to enable the protected admin export endpoint. Without it, admin export requests are denied.

## Local data

On the first API request, ShopLedger creates `data/db.json` with empty products, orders, customers, settlements, and audit log collections. This file contains application data and is ignored by Git. Back it up separately if you need to preserve local records.

## Tests

```sh
npm test
```

The tests use only Node's built-in test runner and assertion library.
