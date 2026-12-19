# MONVE — Multi-Category E-Commerce Platform

**MONVE** is organized as a full-stack monorepo separating **`frontend/`** (`React 19`, `Vite 8`, `Tailwind CSS v4`, `React Router`, `Motion for React`, pure JavaScript) and **`backend/`** (zero-dependency Node.js ESM REST API with `scrypt` auth, HTTP-only cookies, atomic mutex transactions, idempotency keys, signed HMAC webhooks, TTL caching, rate limiting, and normalized PostgreSQL + Redis setup).

---

## Highlights

- **Pure Monochrome Theme & Zero-Flash Switch**: True black/white dark mode (`#000000` / `#ffffff`) and alabaster light mode (`#f7f6f3` / `#0a0a0a`) driven strictly by `--monve-*` CSS tokens. A synchronous pre-paint theme script in `index.html` prevents reload flashes, paired with a synchronized in-place color morph (`html.monve-theme-morph`) and spring-animated `Sun`/`Moon` toggle.
- **Brand Identity & Typography**: Custom static vector crest and optically balanced wordmark (`MonveLogo.jsx`), adaptive dark/light SVG favicon (`public/favicon.svg`), standalone monochrome SVG brand kit (`public/brand/`), and restrained pairing of `Cormorant Garamond` and `Plus Jakarta Sans`.
- **Opening Curtain, Sticky Wipe & Scroll Loader**: GPU-composited `MONVE` zoom-out opening curtain (`IntroCurtain.jsx`) on every fresh load/refresh with `Skip`/`Escape` and `prefers-reduced-motion` support; sticky curtain-wipe division showcase (`EditorialWipeShowcase.jsx`) and exclusive homepage `HeadlineMarquee`; auto-hiding right-edge scroll pill plus `2px` navbar progress bar (`ScrollLoader.jsx`); on-demand RAF + direct DOM updates in the 3D Depth Runway (`DepthRunwayStage.jsx`); and GPU-clipped rounded media containers (`.squircle-media` + `.monve-hover-zoom`) with stationary `ProductModal` cross-slides.
- **Compact Storefront, Compare & Post-Purchase Flows**: Compact 5-column `/shop` grid (`Compact` / `Large` density toggle persisted in `localStorage`), underline category tabs, accessible custom `Sort` listbox, URL-synced filters (`q`, `size`, `max`, `stock`, `sort`), side-by-side product comparison (`CompareDrawer.jsx`, up to 3 pieces), back-in-stock size alerts on out-of-stock PDP sizes, one-click order `Reorder`, and pincode delivery ETA estimates in both PDP and Checkout.
- **Authentication & Role-Based Access**: `/login`, `/signup`, and `/forgot-password` routes supporting Email or 10-digit mobile number with Password or 6-digit OTP verification, resend countdown, password strength scoring, and strict `RequireAuth` gating across shopping, wishlist, checkout, orders, and bag actions. Admin navigation and operations are strictly hidden from guests and customers.
- **Global Retail Navigation**: Logo links home (`/`), with clean department navigation (`Shop`, `Footwear`, `Apparel`, `Audio`, and `Orders` for signed-in accounts).
- **Full-Stack REST API & Concurrency Safety**: Zero-dependency Node.js ESM backend (`backend/`) connected via Vite `/api` proxy and `frontend/src/utils/api.js` (with graceful offline demo fallback when only the frontend is served). Includes `scrypt` + salt password hashing, HS256 JWT in HTTP-only `SameSite=Lax` cookies, CSPRNG 6-digit OTP challenges, strict RBAC (`401`/`403`), sliding-window rate limiting (`429`), serialized atomic checkout transactions with rollback (tested against 10-way concurrent oversell races), `Idempotency-Key` replay protection, server-side integer-cent pricing recalculation, cancel restock, TTL catalog caching with invalidation on inventory updates, and HMAC-verified payment webhooks.
- **CI/CD**: Automated GitHub Actions workflow (`.github/workflows/ci.yml`) running frontend tests (`21`), production build, and backend API tests (`10`) on every push and pull request to `main`.

---

## Project Structure

```text
MONVE/
├── frontend/                  # Vite + React 19 storefront
│   ├── index.html             # Pre-paint theme script & Google Fonts
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg        # Adaptive dark/light SVG favicon
│   │   └── brand/             # Standalone Pure Monochrome SVG logo, mark & wordmark kit
│   └── src/
│       ├── assets/images/     # Studio photography
│       ├── components/        # Navbar, Footer, MonveLogo, IntroCurtain, EditorialWipeShowcase, ScrollLoader, CompareDrawer, HeadlineMarquee, AnnouncementBar, NewsletterBlock, DepthRunwayStage, CartDrawer, ProductModal, ToastHost, ErrorBoundary, etc.
│       ├── data/              # Catalog data & merchandising metadata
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
│   │   ├── schema.sql         # Normalized PostgreSQL schema (integer cents, checks & indexes)
│   │   ├── seed.sql           # Idempotent SQL seed (13 products, coupons & sample inventory)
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

# Start backend scaffold server (http://localhost:4000)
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
| `/` | Public | Opening zoom-out curtain + display-only landing page, sticky wipe showcase, 3D Depth Runway & marquee |
| `/login`, `/signup`, `/forgot-password` | Public | Password & 6-digit OTP sign-in, account creation & password reset |
| `/shop`, `/shop/:category` | Sign-in required | Compact 5-column / Large 3-column catalog grid (`Footwear`, `Apparel`, `Audio`) with URL-synced filters, search, sort & side-by-side compare |
| `/product/:productId` | Sign-in required | Product detail page (zoom, size guide, pincode ETA, back-in-stock size alerts, reviews) |
| `/wishlist` | Sign-in required | Saved items & move-to-bag |
| `/checkout` | Sign-in required | 3-step checkout with saved addresses, delivery ETA & promo codes |
| `/orders`, `/orders/:orderId` | Sign-in required | Order history, tracking timeline, one-click reorder & printable invoice |
| `/account` | Public (prompt if signed out) | Signed-in session profile, sign-out & address book CRUD |
| `/admin` | Admin role only | Operations console — live inventory & order status controls (hidden from guests & customers) |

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

## Planned Backend Architecture

```mermaid
flowchart LR
  Client["MONVE React SPA (frontend/)"] --> API["Node.js REST API (backend/)"]
  API --> Auth["JWT Auth (HTTP-only Cookies) + RBAC"]
  API --> Redis["Redis (Catalog Cache & Rate Limiting)"]
  API --> PG["PostgreSQL (backend/db/schema.sql)"]
  API --> Pay["Stripe / Razorpay (Idempotent Webhooks)"]
```
