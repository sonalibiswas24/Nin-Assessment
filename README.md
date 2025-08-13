# Ninox E2E Tests (PoC)

JavaScript Playwright tests covering staging homepage smoke checks and production sign‑up flow (non‑destructive).

## Quickstart

- Install deps and browsers:
  - `npm i`
  - `npx playwright install`
- Run all tests: `npm test`
- Only staging: `npm run test:staging`
- Only sign‑up (prod): `npm run test:signup`
- Open report: `npm run report`

## Structure
- `tests/staging/home.spec.js` — homepage smoke for `https://q-www.ninox.com/en`
- `tests/production/signup.spec.js` — sign‑up UX for `https://ninox.com/en/create-account`
- `tests/utils/helpers.js` — resilient helpers (cookies, mobile menu, waits)
- `playwright.config.js` — multi‑device, tracing on first retry
- `docs/QA-Strategy-RFC.md` — strategy proposal
- `docs/Test-Cases-Coverage.md` — comprehensive test case documentation
- `docs/Lead-QA-Engineer-Strategic-Initiatives.md` — strategic quality engineering initiatives and leadership approach

## References
- Staging: https://q-www.ninox.com/en
- Sign‑up: https://ninox.com/en/create-account