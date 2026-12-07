# Restful-booker — API automation

## 1. System under test

**Restful-booker** is a hotel booking REST API: create, read, update, partially update and delete bookings, with a token for write operations.

- URL: https://restful-booker.herokuapp.com (public and shared).
- Auth: `POST /auth` returns a token, sent as `Cookie: token=<token>`; Basic auth (`admin` / `password123`) also works for update and delete.
- Because the site is public, the suite runs `GET /ping` first and stops if it is not `201`. Workers are limited to 2.

## 2. Test scope

| Folder | What is tested |
|---|---|
| `tests/auth` | Valid credentials → token; wrong credentials → no token |
| `tests/crud` | Create, get by id, filter by name/dates, full update, partial update, delete |
| `tests/contract` | Response schema of booking, booking list, auth (validated with `zod`) |
| `tests/negative` | Update/delete without auth, invalid payload, unknown id, invalid filter values |

### Lifecycle flow (end-to-end through the API)
`POST /auth` → `POST /booking` → `GET /booking/{id}` → `PUT` → `PATCH` → `DELETE` → `GET /booking/{id}` returns 404.

## 3. Observed behaviour (2026-12-07)

| Request | Observed |
|---|---|
| `GET /ping` | 201 |
| `POST /auth` valid | 200, `{"token": "..."}` |
| `POST /auth` wrong password | **200**, `{"reason":"Bad credentials"}` |
| `POST /booking` valid | 200, returns `bookingid` + `booking` |
| `POST /booking` missing fields | **500** Internal Server Error |
| `GET /booking/{id}` | 200 |
| `GET /booking?firstname=&lastname=` | 200, list of `{bookingid}` |
| `PUT /booking/{id}` without auth | 403 |
| `PUT` with Basic auth / `PATCH` with token cookie | 200 |
| `DELETE /booking/{id}` with token | **201** |
| `GET` a deleted booking | 404 |

Rows in **bold** differ from common REST conventions. Restful-booker publishes no formal spec here, so the tests assert the observed behaviour and the report lists these as "worth confirming", not as defects.

## 4. Folder structure
    src/clients/      API clients (booking, auth)
    src/schemas/      Response schemas for contract tests
    src/data/         Test data factories
    tests/auth/       Token / auth tests
    tests/crud/       Create / read / update / partial update / delete
    tests/contract/   Response schema validation
    tests/negative/   Invalid input, missing auth, not found

## 5. Setup & run
    npm ci
    cp .env.example .env
    npm test               # global setup aborts the suite if GET /ping is not 201
