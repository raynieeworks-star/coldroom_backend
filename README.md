# Ice Vault – Cold Room Backend

REST API for **Ice Vault**, a marketplace that lets farmers and fresh-produce traders find, book and manage
cold storage from verified cold-room operators. Built from the *Group 18 user-flow diagrams* and the
*Ice Vault product strategy*. Node.js (ESM) · Express · PostgreSQL · JWT.

## Who uses it

| Role | Signs up | Main jobs |
|---|---|---|
| **farmer** (Farmer / Fresh Produce Trader) | Self-register + verification code | Search facilities, book, pay, track storage, extend, check out, rate, wallet |
| **operator** (Cold Room Operator) | Self-register with facility details, then **platform verification** | Manage facility, pricing, accepted produce, attendants, bookings, occupancy, transactions & revenue |
| **attendant** (Cold Room Attendant) | Register **through an operator's invitation code**, then **operator approval** | Check produce in (count & verify), resolve quantity discrepancies, check produce out |
| **admin** (Platform) | Seeded | Verify facilities, manage users, see KPIs & revenue |

## How the flow diagrams map to the code

| Diagram step | Endpoint(s) |
|---|---|
| Register → Verify Account (all roles) | `POST /auth/register/{farmer\|operator\|attendant}` → `POST /auth/verify` → `POST /auth/login` |
| Existing account? Sign in | `POST /auth/login` (returns `NOT_VERIFIED` / `PENDING_APPROVAL` where the flow says so) |
| Find cold room (location, produce, quantity, dates) | `GET /farmer/facilities/search` → `{ available[], unavailable[] }` with reasons |
| View facility details & pricing | `GET /farmer/facilities/:id` |
| Review booking summary | `POST /farmer/bookings/summary` |
| Proceed to payment / retry on failure | `POST /farmer/bookings` (holds space) → `POST /farmer/bookings/:id/pay` (402 on failure, retry freely) |
| Generate unique booking reference | returned as `reference` (e.g. `IV-7K3M9QXA`) |
| View booking in My Storage / track produce | `GET /farmer/bookings`, `GET /farmer/storage` |
| Attendant: enter/scan reference, booking valid? | `POST /attendant/bookings/verify` (404 `INVALID_BOOKING_CODE`) |
| Count produce, quantity matches? | `POST /attendant/check-in` → CHECKED IN, or **202 + discrepancy** (check-in stays pending) |
| Customer cross-checks quantity | `POST /farmer/discrepancies/:id/respond` `{accept, comment}` |
| Record agreed quantity & resolution | `POST /attendant/discrepancies/:id/resolve` → CHECKED IN |
| Extend storage (capacity check, payment) | `GET /farmer/bookings/:id/extension-quote` → `POST /farmer/bookings/:id/extend` |
| Request check-out / settle outstanding fees | `POST /farmer/bookings/:id/checkout-request` → `POST /farmer/bookings/:id/settle-fees` |
| Verify produce & fees, confirm release | `POST /attendant/check-out` → CHECKED OUT |
| Rate facility | `POST /farmer/bookings/:id/rating` |
| Operator: facility verification (approve / reject + resubmit) | `PATCH /admin/facilities/:id/verification`, then `PUT /operator/facility` resubmits |
| Operator: capacity, pricing, accepted produce, availability | `PUT /operator/facility`, `PUT /operator/facility/produce`, `PATCH /operator/facility/availability` |
| Operator: invite or add attendant, approve | `POST /operator/attendants/invitations`, `POST /operator/attendants`, `PATCH /operator/attendants/:id` |
| Operator: monitor bookings & occupancy | `GET /operator/bookings`, `GET /operator/occupancy` |
| Operator: transactions, refunds, revenue | `GET /operator/transactions`, `GET /operator/reports/revenue` |
| Wallet (non-withdrawable refunds) | `GET /farmer/wallet`; pay with `"method":"wallet"` |
| Notifications, reminders | `GET /notifications`, `scripts/housekeeping.js` |

## Project structure

```
migrations/      001_lookups · 002_users · 003_facilities · 004_bookings · 005_payments_wallet · 006_engagement
scripts/         migrate.js · seed.js · housekeeping.js · e2e-test.js
src/
  config/        env.js (validated env) · db.js (pg pool, transactions)
  middleware/    auth.js (authenticate/authorize) · facility.js · validate.js · error.js
  utils/         AppError · asyncHandler · jwt · pagination · dates · money · reference
  shared/        Logic used by several roles:
                 bookings.service.js  (booking lifecycle, check-in/out, discrepancies, extension)
                 availability.service.js · payments.service.js · notifications.service.js
                 reports.service.js · users.service.js · mailer.js
  modules/       ONE FOLDER PER USER TYPE  (routes · controller · schemas)
    auth/  lookups/  notifications/
    farmer/  attendant/  operator/  admin/
  routes/index.js · app.js · server.js
```

## Quick start

```bash
git clone <repo-url> && cd coldroom-backend
npm install
cp .env.example .env         # set DATABASE_URL and JWT_SECRET
createdb coldroom
npm run setup                # migrations + first admin
npm run dev                  # http://localhost:4000/api/v1/health
npm run test:flow            # (with the API running) walks through every user flow - 52 checks
```
Needs Node 18+ and PostgreSQL 13+. In development, verification codes are printed in the server log and returned
as `devVerificationCode`; in production they are neither logged nor returned (wire up SMS/email in `shared/mailer.js`).

## Business rules implemented

- **Capacity** is checked per day across the whole stay (peak usage), so two non-overlapping bookings can share space. Dates are `YYYY-MM-DD`; the **end date is the check-out day** (not charged).
- **Price** = kg (quantity x unit factor) x days x the facility's per-kg-per-day rate (a per-produce rate overrides the base). The rate is locked at booking time.
- **Payment hold:** an unpaid booking holds space for `BOOKING_HOLD_MINUTES`; `housekeeping.js` marks lapsed holds `expired`.
- **Discrepancy:** counted vs booked kg beyond `QUANTITY_TOLERANCE_PCT` creates a discrepancy; the customer must acknowledge, then the attendant records the agreed quantity. *More* than booked: capacity must exist and the extra fee is due at check-out. *Less*: the difference is refunded to the wallet.
- **Cancellation:** before the start date, full refund to wallet; after it, not allowed (contact the facility).
- **Overstay:** staying past the end date adds fees per kg per day; the attendant cannot release produce until all fees are settled (`402 OUTSTANDING_FEES`).
- **Wallet** is credit-only for refunds/adjustments and spendable on platform services; there is no withdrawal endpoint.
- **Commission:** `PLATFORM_COMMISSION_PCT` is snapshotted on every booking; revenue reports split gross, refunds, commission and operator earnings.

## Assumptions to confirm (the flows are marked "preliminary")

1. One facility per operator (MVP).
2. The refund policy and overstay rule above are proposals.
3. Facility verification is done by a platform **admin** role (not drawn in the flows).
4. Payments run in `mock` mode until a gateway (Paystack/Flutterwave) is wired into `shared/payments.service.js`. Real gateways are asynchronous (redirect + webhook), so add a webhook route when you do.
5. Temperature monitoring is a roadmap item in the product strategy and is not included.

## Git workflow

See [docs/GIT_GUIDE.md](docs/GIT_GUIDE.md).
