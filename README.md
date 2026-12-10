# PaySplit Web App

PaySplit is a responsive fintech frontend for creating salary split rules, managing wallets and beneficiaries, reviewing split runs, and tracking transactions. It consumes the provided PaySplit API; this repository contains no backend or mock payment implementation.

## Requirements

- Node.js 20 or newer
- npm
- Access to the provided PaySplit API

## Setup

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `VITE_API_URL` in `.env.local`:

```text
VITE_API_URL=https://paysplit-be-dev-14573850302.europe-west1.run.app
```

Do not commit real secrets. No secrets are required by the frontend.

## Run

```powershell
npm run dev
```

Open the URL printed by Vite.

## Validation

```powershell
npm run lint
npm test
npm run build
npm run preview
```

## API

The live API contract is stored at `docs/swagger.json`. The typed API client is in `src/api/client.ts`. All money values returned or sent to the API are handled according to the Swagger contract: fixed salary, wallet targets and transaction values use kobo; fixed rule values are converted from Naira to kobo before submission.

## Approach

- React, TypeScript and Vite provide a small typed SPA.
- React Router handles protected application routes and authentication entry points.
- A typed fetch wrapper attaches bearer tokens and normalizes API errors.
- Money utilities use integer/kobo values and avoid floating-point calculations.
- Split-rule validation prevents invalid destinations, out-of-range priorities and over-allocation.
- Loading, empty, error and success states are provided for data screens.
- Accessible labels, native form controls, visible focus states and responsive layouts are used.

## Deployment on Vercel

1. Import this repository in Vercel.
2. Select Vite as the framework preset.
3. Set `VITE_API_URL` to the PaySplit API origin.
4. Deploy.

The included `vercel.json` rewrites SPA routes to `index.html`.

## Project Sources

- API contract: `docs/swagger.json`
- Figma design link: PaySplit project supplied by Talent Nation
- Google Docs role brief and PRD links are external source documents.

## AI and Tool Choice

See `TOOLING.md` for framework, library, testing, deployment and AI-tool choices.
