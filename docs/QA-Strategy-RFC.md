## RFC: QA Strategy for the Ninox Sign‑up Flow

### Purpose and Goal
Keep the Ninox public website and sign‑up experience reliable, fast, and conversion‑safe. Focus on what breaks most often (navigation, forms, responsiveness) and catch issues before they hit production. We need a pragmatic, high‑signal QA strategy that keeps this path bullet‑proof while remaining cost‑effective and fast to iterate.

### Objectives
- Protect revenue-critical journeys (visit → engage → sign up) with reliable signal.
- Shift-left to catch issues pre‑merge while keeping prod monitors to detect regressions in real traffic conditions.
- Minimize flakiness and MTTR through robust test design, telemetry, and clear ownership.

References:
- Staging site: [q-www.ninox.com/en](https://q-www.ninox.com/en)
- Production sign‑up: [ninox.com/en/create-account](https://ninox.com/en/create-account)

### Scope
- In: Homepage UX (hero, CTAs, nav, language menu), sign‑up form (rendering, client validation, safe submission), cookie consent, desktop + mobile.
- Out (for PoC): account provisioning, inbox/email verification, billing, admin flows.

## Test Levels (and why)
- Unit: pure logic (validators, formatters). Cheap signal and fast feedback early in dev cycle.
- Component/UI: form fields, cookie banner, header/menu. Catches most UI regressions without full stacks (Using Playwright/ Cypress).
- Integration/API: sign‑up API contract, mapping of backend errors. Stops surprises in E2E.
- E2E (critical paths): Complete user journey from landing page to Account Verification: homepage → CTA → sign‑up. Ensures all parts work together (Using Playwright/ Cypress).
- Prod checks: monitors to detect regressions in live conditions.
- Security: Check for Vulnerabilities (Using OWASP ZAP)
- API Checks: Check for related sign in/ sign up flows using API's (Swagger, Postman)

## What to Test (and why)
- Homepage (staging): hero text, Try for free / Book a demo, Sign in, language switcher. These are the doors into the funnel. [q-www.ninox.com/en](https://q-www.ninox.com/en)
- Sign‑up (production): form appears, email validation errors, non‑destructive submission (random disposable email), confirmation/"still on form" acceptance. Protects conversion without creating real users. [ninox.com/en/create-account](https://ninox.com/en/create-account)
- Responsiveness: open hamburger menu on mobile before asserting nav/CTAs. Real users are mobile.
- Cookie consent: accept if shown so tests can interact.

## When and Where to Run
- On pull request: fast smoke (desktop Chromium only) + unit/component tests. Blocks regressions early.
- On staging deploy: full E2E matrix (Chromium/Firefox/WebKit + mobile). Publish report.
- Nightly: same as staging deploy to catch time‑based/third‑party drifts.
- Production monitors: hourly safe checks of sign‑up page render + client validation + safe submission outcome.

## E2E Architecture
- Tooling: Playwright Test (multi‑browser/devices, trace/screenshot/video on failure).
- Structure: `tests/staging/*`, `tests/production/*`, shared helpers in `tests/utils/*`.
- Selectors: prefer roles/labels first; keep semantic CSS fallbacks.
- Sync: wait for `domcontentloaded`/`networkidle` instead of sleeps.
- Data: random disposable emails; never assert real email delivery in prod.(Use Faker.js)
- Config: one config with device matrix; trace on first retry; HTML + list reporters.

## Flaky Test Management
- Write resilient locators (roles/labels), and centralize patterns in helpers.
- Handle responsive UI explicitly (hamburger openers, cookie acceptance).
- Use soft assertions for interstitials/AB tests (accept multiple valid outcomes).
- Retries only on CI; tag and quarantine repeat offenders; fix before re‑enable.
- Always keep traces/screenshots/videos for failures.

## KPIs (how we measure)
- Build health: pass rate, flake rate (retries), avg duration (CI).
- Conversion guard: time to detect sign‑up issues (from monitor fail), mean time to repair.
- Test quality: number of quarantined tests, time in quarantine, top failure causes.
- Coverage: % of critical paths with at least one E2E and backing unit/component tests.
- Report via CI artifacts + dashboards (e.g., Playwright HTML report published/ MTTR report using Tableau)

## CI/CD
- PR: lint → unit → component → E2E smoke (Chromium desktop).
- Staging: full matrix on deploy; publish report; block promote if red.
- Prod: small monitors with Slack/PagerDuty alerts + links to traces.

## Risks and Mitigations
- Selector churn on marketing pages → role/label‑first selectors + helper wrappers.
- Geo/cookie variance → cookie‑accept helper and geo‑agnostic assertions.
- Anti‑bot protections → realistic UA, throttled actions, no mass account creation.

## Runbook (triage)
1) Reproduce locally with `npx playwright test` and open report.
2) Classify: selector drift, timing, third‑party, product bug, environment.
3) If flaky: improve selectors/sync; otherwise, quarantine test and open fix.
4) Keep monitors minimal and safe; expand only if signal is weak.

## Ownership & Triage
- Each test spec owned by a squad; alerts routed accordingly.
- First response within business hours; on‑call for prod monitors.
- Clear runbook: reproduce locally with Playwright trace viewer, classify root cause (env, data, selector, product), fix or quarantine.

## PoC in this repo
- Staging homepage smoke: `tests/staging/home.spec.js`
- Production sign‑up checks: `tests/production/signup.spec.js`
- Shared helpers: `tests/utils/helpers.js`
- Config: `playwright.config.js`
- Quickstart: see `README.md`

