# QA Portfolio – Playwright + TypeScript

![Playwright Tests](https://github.com/<your-github-username>/qa-portfolio-playwright/actions/workflows/playwright.yml/badge.svg)

I'm Sopio Pruidze, a Senior QA Engineer with 7 years of experience in fintech/trading, crypto and iGaming products,
covering manual, API, mobile and automated testing. This repository is a small, self-contained sample of how I structure UI and API test automation.

All tests run against **public practice applications** built for test automation:

- UI: [Sauce Demo](https://www.saucedemo.com) (demo credentials are published on the site)
- API: [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html)

## What is covered

| Area | Scenarios | Tags |
| --- | --- | --- |
| Login | Valid login; data-driven negative cases (locked-out user, wrong password, unknown user, empty fields); direct URL access without a session; logout clears the session | `@smoke` `@regression` |
| Inventory | Sorting by name (A–Z, Z–A) and price (low–high, high–low); known `problem_user` defect documented with `test.fail()` | `@smoke` `@regression` |
| Cart | Add/remove items, badge counter, cart contents, persistence after reload | `@smoke` `@regression` |
| Checkout | End-to-end purchase with item price, subtotal, 8% tax and total validation; required-field validation (data-driven) | `@smoke` `@regression` |
| Accessibility | axe-core scan of the login page (WCAG 2.1 A/AA), fails on critical violations, full results attached to the report | `@regression` |
| API – Auth | Token for valid credentials; rejection for invalid credentials | `@api` `@smoke` |
| API – Booking | Full CRUD lifecycle (POST, GET, filter, PUT, PATCH, DELETE, 404 after delete) with typed responses and a runtime shape check | `@api` `@smoke` |
| API – Negative | 404 for unknown id, 403 without/with invalid token (and data unchanged), invalid payload rejected | `@api` `@regression` |

UI tests run on **Chromium**, **Firefox** and a **mobile viewport (Pixel 7)**; API tests run in a separate `api` project.
Total: 72 test executions (21 UI tests x 3 browser projects + 9 API tests).

## Tech stack

- [Playwright Test](https://playwright.dev) 1.58 + TypeScript (strict)
- Page Object Model + custom fixtures
- [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) for accessibility checks
- GitHub Actions CI with HTML report artifact

## Project structure

```
qa-portfolio-playwright/
├── .github/workflows/playwright.yml   # CI: install, type check, run, upload report
├── api/
│   ├── BookingClient.ts               # thin API client for Restful Booker
│   └── types.ts                       # response types + runtime type guard
├── fixtures/
│   └── index.ts                       # page objects, logged-in state, API client, auth token
├── pages/                             # Page Object Model
│   ├── LoginPage.ts
│   ├── HeaderComponent.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── test-data/                         # users, checkout data, booking builder
├── tests/
│   ├── ui/                            # login, inventory, cart, checkout, accessibility
│   └── api/                           # booking API
├── .env.example
├── playwright.config.ts
└── tsconfig.json
```

## How to run

Requires Node.js 20+.

```bash
npm install
npx playwright install chromium firefox   # first time only

npm test                 # all projects
npm run test:smoke       # @smoke only
npm run test:api         # API tests only
npm run test:chromium    # Chromium UI + API (fastest local run)
npm run typecheck        # TypeScript check
npm run report           # open the last HTML report
```

Optional: copy `.env.example` to `.env` to override base URLs or credentials. No real secrets are needed.

### Design notes

- **Locators:** `data-test` attributes via `getByTestId` (configured with `testIdAttribute`), and roles where they make sense. No XPath, no fixed waits.
- **Fixtures:** `loggedInInventory` gives a test a logged-in session; `authToken` creates an API token only for tests that need it.
- **Test data:** kept out of the specs; bookings are generated with unique names so tests can run in parallel.
- **Known defects:** documented with `test.fail()` so the suite stays green and the test flags when the bug is fixed.
- **API quirks are asserted explicitly**, e.g. Restful Booker returns `201` on DELETE and `500` (not `400`) for an invalid payload. Both are commented in the tests.
- **CI:** retries on CI only, trace on first retry, screenshot and video on failure, HTML report uploaded as an artifact.

## How I use AI in QA

I use an AI coding assistant as a pair programmer: to scaffold page objects and test skeletons, to suggest edge cases, and to speed up debugging of failing tests from traces and error logs.
I review, run and own every test. I decide the scenarios, assertions and test data, and nothing is merged that I haven't verified myself.
