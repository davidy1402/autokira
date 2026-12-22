# AutoKira

AutoKira is a Malaysia car ownership cost calculator. It compares EV and petrol running costs using your driving, current petrol spend, and household TNB electricity, then shows monthly cost, savings, and 2026 JPJ road tax.

The web app is a client-side Vite + React site. Functional details for the EV and TNB calculations live in [PRODUCT.md](PRODUCT.md). An Expo prototype lives in `mobile/` and is not part of the GitHub Pages deploy.

Published site: https://davidy1402.github.io/autokira/

## Run locally

From the repository root:

```bash
npm install
npm run dev
```

Other package scripts:

- `npm run build` — typecheck and write a production build to `dist/`
- `npm run preview` — serve that production build
- `npm run data:fuel` — refresh weekly Malaysian pump prices from data.gov.my into `src/data/fuelPrice.json`

## Deploy

Pushes to `master` (or `main`) run [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). That GitHub Pages workflow refreshes the JPJ vehicle catalogue and weekly fuel prices, then builds and publishes the site. The same job also runs on a weekly Thursday schedule and a monthly schedule on the 12th.
