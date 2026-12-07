# Juice Shop — UI + API automation

## 1. System under test

**OWASP Juice Shop** is an online juice store: customers register, search products, add them to a basket, check out with an address, delivery method and card, and review their order history.

- Frontend: single-page app (hash routes, e.g. `/#/login`, `/#/basket`).
- Backend: REST API under `/api/*` and `/rest/*`, JWT bearer token after login.
- Runs locally in Docker at `http://localhost:3000`, so every run starts with fresh data. The image is pinned to `bkimminich/juice-shop:v20.5.0` in `docker-compose.yml`; upgrade it on purpose, then re-check this scope.
- Juice Shop is intentionally vulnerable (built for security training). Here it is used only as a stable app for **functional** automation; the hacking challenges are out of scope.

## 2. Test scope by module

| Module | UI | API | E2E |
|---|---|---|---|
| Auth: register, login, logout, forgot password | ✔ | ✔ | ✔ |
| Product: search, product detail, reviews | ✔ | ✔ | ✔ |
| Basket: add, change quantity, remove | ✔ | ✔ | ✔ |
| Checkout: address → delivery → payment → summary → confirmation | ✔ | ✔ | ✔ |
| Order history | ✔ | ✔ | ✔ |
| Saved addresses & payment methods | ✔ | ✔ | |
| Contact / customer feedback (has a captcha) | ✔ | | |

### Out of scope
- Score board, hacking challenges, admin pages.
- Feedback API (`POST /api/Feedbacks`): it requires a captcha; a call without it returned `500` on 2026-12-07. Covered through the UI only.

## 3. E2E flows (hybrid: set up data via API, act and verify on the UI)

| ID | Flow | Setup (API) | Steps & checks (UI) |
|---|---|---|---|
| E2E-01 | New customer buys a product | Register a new user | Login → search → add to basket → checkout (new address, delivery method, new card) → order confirmation shown → order appears in order history |
| E2E-02 | Returning customer checks out with saved data | Register user, save address + card | Login → add product → checkout picks the saved address and card → order confirmed |
| E2E-03 | Basket survives logout/login | Register user, add items to basket | Login → basket shows the items → logout → login → items still there |
| E2E-04 | Review posted on UI is stored | Register user | Login → open product → write review → review visible on UI and returned by `GET /rest/products/{id}/reviews` |
| E2E-05 | Basket total follows quantity | Register user, add 1 item | Change quantity on UI → line total and basket total update |

## 4. UI tests (per page, Page Object Model)

| Page | Positive | Negative / validation |
|---|---|---|
| Login `/#/login` | Valid login → logged in | Wrong password → error message; empty fields → login button disabled |
| Register `/#/register` | Valid form → account created → redirected to login | Invalid email, password too short, passwords do not match |
| Search `/#/search` | Keyword returns matching products | Keyword with no match → empty result |
| Basket `/#/basket` | Change quantity, remove item | Checkout with an empty basket |
| Checkout pages | Add address, pick delivery, add card, place order | Required address/card fields left empty |
| Forgot password `/#/forgot-password` | Correct security answer → password reset | Wrong security answer → error |
| Contact `/#/contact` | Submit feedback with the solved captcha | Wrong captcha → error |

The exact expected messages are written in each test case after checking the app; they are not assumed here.

## 5. API tests

Status codes below were observed on the local instance on 2026-12-07 and are the starting point for assertions.

| Area | Endpoint | Observed |
|---|---|---|
| Auth | `GET /api/SecurityQuestions` | 200 |
| | `POST /api/Users` (register) | 201 |
| | `POST /rest/user/login` valid / invalid | 200 (token + basket id) / 401 |
| | `GET /rest/user/whoami` | 200 |
| Product | `GET /rest/products/search?q=` | 200 |
| | `GET /api/Products/{id}` | 200 |
| | `GET` / `PUT /rest/products/{id}/reviews` | 200 / 201 |
| Basket | `POST /api/BasketItems` | 200 (not 201) |
| | `PUT /api/BasketItems/{id}` | 200 |
| | `GET /rest/basket/{id}` with / without token | 200 / 401 |
| Checkout | `POST /api/Addresss` | 201 |
| | `POST /api/Cards` | 201 |
| | `GET /api/Deliverys` | 200 (3 methods) |
| | `POST /rest/basket/{id}/checkout` | 200, returns `orderConfirmation` |
| Orders | `GET /rest/order-history` | 200 |

Planned checks per endpoint: status code, response schema (contract), business rules (e.g. basket total), and auth (no token / another user's basket).

## 6. Folder structure
    src/pages/      Page Objects
    src/api/        API clients (used for test data setup)
    src/fixtures/   Test fixtures (auth state, clients)
    src/data/       Test data factories
    tests/ui/       UI tests
    tests/api/      API tests
    tests/e2e/      Hybrid flows (setup via API, verify via UI)

## 7. Setup & run
    npm ci
    npx playwright install chromium
    cp .env.example .env
    npm run app:up         # waits until the container is healthy
    npm test               # or: npm run test:smoke / test:ui / test:api
    npm run app:down
