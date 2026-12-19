# MONVE — Multi-Category Full-Stack E-Commerce Platform

**MONVE** is a full-stack monorepo separating **`frontend/`** (`React 19`, `Vite 8`, `Tailwind CSS v4`, `React Router`, `Motion for React`, pure JavaScript) and **`backend/`** (zero-dependency Node.js ESM REST API with `scrypt` authentication, HTTP-only cookies, serialized atomic checkout transactions, `Idempotency-Key` replay safety, signed HMAC webhooks, TTL catalog caching, rate limiting, and a normalized PostgreSQL + Redis deployment stack).

The catalog spans **20 products across 4 departments** — **Footwear** (5), **Apparel** (5), **Audio** (3), and **Gaming & Consoles** (7) — styled in a calm Pure Monochrome system with zero external runtime dependencies on the server.

---

## Highlights

- **Pure Monochrome Theme & Zero-Flash Switch**: True black/white dark mode (`#000000` / `#ffffff`) and alabaster light mode (`#f7f6f3` / `#0a0a0a`) driven strictly by `--monve-*` CSS tokens. A synchronous pre-paint script in `index.html` prevents reload flashes, paired with a synchronized in-place color morph (`html.monve-theme-morph`) and spring-animated `Sun`/`Moon` toggle.
- **Four-Department Catalog (20 Items)**:
  - **Footwear (5)**: Italian calfskin runners, Chelsea boots, derbies, court sneakers, and carbon-plate sport shoes.
  - **Apparel (5)**: 620 gsm wool overcoat, Japanese cotton-nylon jacket, extra-fine merino knit, articulated cargos, and 520 gsm zip hoodie.
  - **Audio (3)**: Planar magnetic wireless/open-back headphones and Class-A desktop DAC/amp.
  - **Gaming & Consoles (7)**: PlayStation 5 Slim, PlayStation 5 Pro, Xbox Series X, Xbox Series S, DualSense Edge Controller, Xbox Elite Series 2, and 2TB PCIe Gen4 NVMe SSD — all paired with matching monochrome studio photography.
- **Brand Identity & Motion Language**:
  - Custom static vector crest and optically balanced wordmark (`MonveLogo.jsx`), adaptive dark/light SVG favicon (`public/favicon.svg`), and standalone monochrome SVG brand kit (`public/brand/`).
  - GPU-composited `MONVE` zoom-out opening curtain (`IntroCurtain.jsx`), sticky curtain-wipe showcase (`EditorialWipeShowcase.jsx`), exclusive homepage `HeadlineMarquee`, and on-demand RAF 3D Depth Runway (`DepthRunwayStage.jsx`).
  - **Tactile Action Motion (`ActionMotion.jsx`)**: `WishlistHeartButton` (spring pop + single expanding monochrome hairline ring on save), `RollingNumber` (directional vertical odometer roll for quantity steppers, live totals, and navbar counters), `AddToBagLabel` / `AnimatedCheckmark` (SVG `pathLength` stroke-drawn confirmation beat), `EmptyBagMotion` (Flipkart-inspired floating monochrome tote with dropping parcel outline), `OrderSuccessBadge`, animated bag item enter/remove rows, and a navbar `ShoppingBag` spring bump — all honoring `prefers-reduced-motion`.
  - **Home-Only Footer & Legal Sections**: Primary navbar starts with **`Home`** (`/`, with `/home` and `/landing` redirecting canonically to `/`). Newsletter (`Letters from the atelier`), `Footer`, **FAQ** accordion (`LandingFaqSection.jsx`), **Privacy Policy**, and **Terms & Conditions** modals appear exclusively on Home (`/`), keeping all shopping and account routes uncluttered.
  - GPU-clipped rounded media containers (`.squircle-media` + `.monve-hover-zoom`) preventing Chromium corner flashes on hover.
- **Compact Storefront, Compare & Post-Purchase Flows**: Compact 5-column `/shop` grid (`4 × 5` on desktop) with a `Compact` / `Large` density toggle persisted in `localStorage`, underline category tabs, accessible custom `Sort` listbox, URL-synced filters (`q`, `size`, `max`, `stock`, `sort`, slider range `$100`–`$800`), side-by-side product comparison (`CompareDrawer.jsx`, up to 3 pieces), back-in-stock size alerts on out-of-stock PDP sizes, one-click order `Reorder`, and pincode delivery ETA estimates in both PDP and Checkout.
- **Authentication & Role-Based Access**: `/login`, `/signup`, and `/forgot-password` routes supporting Email or 10-digit mobile number with Password or 6-digit OTP verification, resend countdown, password strength scoring, and strict `RequireAuth` gating across shopping, wishlist, checkout, orders, and bag actions. Admin navigation and operations are strictly hidden from guests and customers.
- **Full-Stack REST API & Concurrency Safety**: Connected via Vite `/api` proxy and `frontend/src/utils/api.js` (with graceful offline demo fallback when the frontend runs standalone). Features `scrypt` + per-user salt hashing, HS256 JWT in HTTP-only `SameSite=Lax` cookies, CSPRNG OTP challenges, strict RBAC (`401`/`403`), sliding-window rate limiting (`429`), serialized atomic checkout transactions with automatic rollback, `Idempotency-Key` replay protection, authoritative server-side integer-cent pricing, atomic cancel restock, TTL catalog caching with invalidation on inventory updates, and HMAC-verified payment webhooks.
- **CI/CD**: Automated GitHub Actions workflow (`.github/workflows/ci.yml`) running frontend tests (`21`), production build, and backend API tests (`10`) on every push and pull request to `main`.

---

## System Architecture

```mermaid
flowchart LR
  Browser["Browser (React 19 SPA)"] --> Proxy["Vite /api Proxy (dev :3000)"]
  Proxy --> API["Node.js REST API (:4000)"]
  API --> RL["Sliding-Window Rate Limiter"]
  API --> Auth["HTTP-Only Cookie JWT + RBAC"]
  API --> Cache["TTL Catalog Cache (Redis-ready)"]
  API --> TX["Atomic Tx Store (PG mutex / rollback)"]
  API --> WH["HMAC Payment Webhook Verifier"]
  TX --> PG["PostgreSQL 16 (docker-compose)"]
  Cache -.-> Redis["Redis 7 (docker-compose)"]
```

### Atomic Checkout & Payment Webhook Sequence

```mermaid
sequenceDiagram
  participant Client as React Checkout
  participant API as POST /api/orders
  participant TX as Atomic Transaction
  participant Cache as Catalog TTL Cache
  participant WH as Payment Webhook

  Client->>API: Items + Address + Coupon + Idempotency-Key
  API->>TX: Acquire FIFO mutex lock + snapshot state
  alt Key already processed
    TX-->>API: Replay cached order (replayed: true)
  else Fresh checkout
    TX->>TX: Lookup authoritative DB priceCents per SKU
    TX->>TX: Decrement inventory atomically
    alt Any variant out of stock
      TX-->>TX: Rollback snapshot (zero partial writes)
      TX-->>API: 409 INSUFFICIENT_STOCK
    else All variants reserved
      TX->>TX: Recalculate subtotal, coupon & shipping in cents
      TX->>TX: Persist order + save Idempotency-Key
      TX-->>API: 201 Created (server-verified totals)
      API->>Cache: Invalidate catalog:* prefix
    end
  end
  API-->>Client: Order JSON + X-Idempotency-Replayed header
  WH->>API: POST /api/webhooks/payments (Stripe-Signature)
  API->>API: Verify HMAC-SHA256 (timingSafeEqual) + dedupe eventId
```

### Database Schema (`backend/db/schema.sql`)

```mermaid
erDiagram
  users ||--o{ addresses : owns
  users ||--o{ orders : places
  users ||--o{ wishlist_items : saves
  users ||--o{ reviews : writes
  products ||--o{ product_variants : has
  product_variants ||--|| inventory : tracks
  products ||--o{ reviews : receives
  products ||--o{ restock_alerts : notifies
  products ||--o{ wishlist_items : referenced_in
  orders ||--o{ order_items : contains
  products ||--o{ order_items : snapshots
  orders ||--o{ payment_webhook_events : updates
  coupons ||--o{ carts : applies_to
```

---

## Project Structure

```text
MONVE/
├── frontend/                  # Vite 8 + React 19 storefront
│   ├── index.html             # Pre-paint theme script & Google Fonts
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js         # /api -> http://localhost:4000 dev proxy
│   ├── public/
│   │   ├── favicon.svg        # Adaptive dark/light SVG favicon
│   │   └── brand/             # Standalone Pure Monochrome SVG logo, mark & wordmark kit
│   └── src/
│       ├── assets/images/     # Studio photography (footwear, apparel, audio, gaming)
│       ├── components/        # ActionMotion, LandingFaqSection, Navbar, Footer, MonveLogo, IntroCurtain, EditorialWipeShowcase, CompareDrawer, HeadlineMarquee, AnnouncementBar, NewsletterBlock, DepthRunwayStage, CartDrawer, ProductModal, ToastHost, ErrorBoundary, etc.
│       ├── data/              # 20-item catalog & merchandising specs (catalog.js)
│       ├── pages/             # Route-split pages (AuthPage, ProductDetailPage, WishlistPage, CheckoutPage, OrdersPage, AccountPage, AdminPage, NotFoundPage)
│       ├── utils/             # Auth, API client, cart, commerce, runway logic & unit tests (21 tests)
│       ├── App.jsx            # Routing, RequireAuth, API sync, reorder handler, session & theme morph
│       ├── index.css          # Pure Monochrome tokens (--monve-*), clip-safe radii, intro, marquee & print styles
│       └── main.jsx
├── backend/                   # Zero-dependency Node.js ESM REST API & PostgreSQL schema
│   ├── .env.example
│   ├── docker-compose.yml     # Local PostgreSQL 16 + Redis 7 services
│   ├── package.json
│   ├── db/
│   │   ├── schema.sql         # Normalized PostgreSQL schema (4 categories, integer cents, checks & indexes)
│   │   ├── seed.sql           # Idempotent SQL seed (20 products, coupons & sample inventory)
│   │   └── migrations/
│   ├── src/
│   │   ├── config/env.js
│   │   ├── db/                # seedData.js, memoryStore.js (atomic tx mutex), postgresStore.js adapter stub
│   │   ├── controllers/       # auth, catalog, commerce, account, admin, webhook controllers
│   │   ├── middleware/        # HTTP-only cookie / Bearer JWT auth, RBAC & sliding-window rate limiter
│   │   ├── routes/            # Declarative route table & health endpoint
│   │   ├── services/          # Business logic (auth, catalog, checkout, account, admin)
│   │   ├── utils/             # crypto (scrypt/JWT/HMAC), pricing, TTL cache, HTTP & AppError helpers
│   │   ├── app.js             # Testable HTTP server factory (CORS + credentials + router)
│   │   └── server.js          # Entrypoint with graceful SIGINT/SIGTERM shutdown
│   └── tests/                 # node:test suites (10 tests: auth, RBAC, cache, concurrency, rollback, webhooks)
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── .gitignore
├── package.json               # Root workspace scripts
└── README.md
```

---

## Getting Started

Run commands directly from the repo root:

```bash
# Start frontend dev server (http://localhost:3000)
npm run dev

# Start backend API server (http://localhost:4000)
npm run dev:backend

# Run frontend + backend tests (21 frontend + 10 backend)
npm test

# Build frontend production bundle (frontend/dist)
npm run build

# Optional: start PostgreSQL 16 + Redis 7 via Docker Compose
docker compose -f backend/docker-compose.yml up -d
```

For full-stack local development, run `npm run dev:backend` (`:4000`) and `npm run dev` (`:3000`) in separate terminals. Vite proxies `/api/*` straight to `http://localhost:4000` so HTTP-only cookies work on the same origin. If only the frontend is running, the storefront falls back cleanly to local demo mode.

---

## Storefront Routes

| Route | Access | View |
| --- | --- | --- |
| `/` | Public | Opening zoom-out curtain + display-only landing page, sticky wipe showcase (5 chapters), 3D Depth Runway & marquee |
| `/login`, `/signup`, `/forgot-password` | Public | Password & 6-digit OTP sign-in, account creation & password reset |
| `/shop`, `/shop/:category` | Sign-in required | Compact 5-column / Large 3-column catalog grid (`Footwear`, `Apparel`, `Audio`, `Gaming`) with URL-synced filters, search, sort & side-by-side compare |
| `/product/:productId` | Sign-in required | Product detail page (zoom, size guide, pincode ETA, back-in-stock size alerts, animated wishlist & add-to-bag, reviews) |
| `/wishlist` | Sign-in required | Saved items & move-to-bag |
| `/checkout` | Sign-in required | 3-step checkout with saved addresses, delivery ETA & promo codes |
| `/orders`, `/orders/:orderId` | Sign-in required | Order history, tracking timeline, one-click reorder & printable invoice |
| `/account` | Public (prompt if signed out) | Signed-in session profile, sign-out & address book CRUD |
| `/admin` | Admin role only | Operations console — live inventory, order statuses & 4-division revenue chart (hidden from guests & customers) |

---

## REST API Reference

| Method & Endpoint | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Service health, store mode & TTL cache stats |
| `POST /api/auth/register` | Public (rate-limited) | Create customer account (`scrypt` hash, forced `customer` role, sets HTTP-only cookie) |
| `POST /api/auth/login` | Public (rate-limited) | Email or 10-digit phone + password sign-in (sets HTTP-only cookie) |
| `POST /api/auth/logout` | Public | Clears HTTP-only session cookie |
| `GET /api/auth/me` | Required | Returns authenticated session profile |
| `POST /api/auth/otp/request` | Public (rate-limited) | Issues CSPRNG 6-digit OTP challenge (5 min TTL) |
| `POST /api/auth/otp/verify` | Public (rate-limited) | Verifies OTP (max 5 attempts) and sets session cookie |
| `POST /api/auth/password/reset` | Public (rate-limited) | Resets password after valid OTP check |
| `GET /api/products` | Public (cached) | Filter/search/sort across all 20 products (`category`, `q`, `size`, `maxPrice`, `inStock`, `sort`) |
| `GET /api/products/:productId` | Public (cached) | Product details, reviews & `completeLook` items |
| `POST /api/products/:productId/reviews` | Required | Submits review (`verified: true` only for non-cancelled buyers) |
| `POST /api/products/:productId/restock-alerts` | Public | Registers deduplicated back-in-stock email alert |
| `POST /api/coupons/quote` | Public | Validates coupon & returns server-side discount quote |
| `GET /api/wishlist`, `POST /api/wishlist/toggle` | Required | User wishlist read & toggle |
| `GET/POST /api/addresses`, `PATCH .../default`, `DELETE .../:id` | Required | Shipping address book CRUD |
| `GET /api/orders`, `GET /api/orders/:orderId` | Required | User order history (or all orders for admin) |
| `POST /api/orders` | Required | Atomic checkout (`Idempotency-Key`, stock lock, rollback, server-side totals) |
| `POST /api/orders/:orderId/cancel` | Required | Cancels `Placed`/`Packed` order and restocks items atomically |
| `POST /api/orders/:orderId/return` | Required | Requests return on a `Delivered` order |
| `POST /api/webhooks/payments` | HMAC Signature | Verifies `Stripe-Signature` (`t=...,v1=...`) and updates payment status idempotently |
| `GET /api/admin/metrics`, `GET /api/admin/restock-alerts` | Admin only | Revenue by division, stock alerts & cache metrics |
| `PATCH /api/admin/inventory/:productId` | Admin only | Updates variant/scalar stock and invalidates `catalog:*` cache |
| `PATCH /api/admin/orders/:orderId/status` | Admin only | Transitions order shipment status |

---

## Demo Credentials & Promo Codes

> When `npm run dev:backend` is running, authentication uses `scrypt` password hashes and HTTP-only `SameSite=Lax` JWT cookies. When the frontend runs standalone without the API, demo auth falls back locally in browser storage.

- **Customer**: `aarav@monve.studio` / `Monve@123` *(or mobile `9820144102`, or OTP tab)*
- **Admin**: `admin@monve.studio` / `Admin@123` *(or mobile `9811122004`)*

**Promo Codes**:
- `MONVE10` — 10% off orders `$200+`
- `WELCOME50` — `$50` off orders `$400+`
- `ARCHIVE15` — 15% off orders `$650+`
- `FREESHIP` — Free shipping on any order

---

## Test Coverage (`npm test` — 31 Tests)

- **Frontend (`21` tests, `node:test`)**: auth validation/strength, cart merges/totals, coupon rules, multi-facet filtering/sorting, per-size stock, pincode ETA, wishlist/recently-viewed/rating helpers, order lifecycle, admin metrics, and 3D runway math.
- **Backend (`10` tests, `node:test`)**: mass-assignment & `scrypt` signup, cookie auth/OTP/reset/RBAC (`401`/`403`), auth rate limiting (`429`), TTL cache invalidation (`MISS → HIT → MISS`), verified-purchase reviews, **10-way concurrent Size `43` checkout race test** (`1 × 201`, `9 × 409`), multi-item rollback, `Idempotency-Key` replay, spoofed-price defense, cancel restock, HMAC webhook signature + duplicate replay guard, and the `20`-item / `7`-item `gaming` catalog query.
