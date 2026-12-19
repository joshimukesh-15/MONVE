# MONVE — Multi-Category E-Commerce Platform

**MONVE** is organized as a clean full-stack monorepo separating **`frontend/`** (`React 19`, `Vite 8`, `Tailwind CSS v4`, `React Router`, `Motion for React`, pure JavaScript) and **`backend/`** (zero-dependency Node ESM server scaffold + normalized PostgreSQL schema ready for Express, PostgreSQL, Redis, and payment webhooks).

---

## Highlights

- **Brand Identity & Typography**: Custom static vector crest and optically balanced wordmark (`MonveLogo.jsx`), adaptive dark/light SVG favicon (`public/favicon.svg`), standalone SVG brand kit (`public/brand/`), and restrained pairing of `Cormorant Garamond` and `Plus Jakarta Sans`.
- **Opening Curtain & Smooth Interactions**: GPU-composited `MONVE` zoom-out opening curtain (`IntroCurtain.jsx`) on every fresh load/refresh with `Skip`/`Escape` and `prefers-reduced-motion` support; on-demand RAF + direct DOM updates in the 3D Depth Runway (`DepthRunwayStage.jsx`); and stationary `ProductModal` frame with smooth inner image/detail cross-slides.
- **Zero-Flash Dual Theme**: Synchronous pre-paint theme script in `index.html` prevents reload flashes, paired with a synchronized in-place Dark/Light color morph (`html.monve-theme-morph`) and spring-animated `Sun`/`Moon` toggle — keeping content 100% visible throughout the switch.
- **Authentication & Role-Based Access**: `/login`, `/signup`, and `/forgot-password` routes supporting Email or 10-digit mobile number with Password or 6-digit OTP verification, resend countdown, password strength scoring, and strict `RequireAuth` gating across shopping, wishlist, checkout, orders, and bag actions. Admin navigation and operations are strictly hidden from guests and customers.
- **Global Retail Navigation**: Logo links home (`/`), with clean department navigation (`Shop`, `Footwear`, `Apparel`, `Audio`, and `Orders` for signed-in accounts).
- **CI/CD**: Automated GitHub Actions workflow (`.github/workflows/ci.yml`) running frontend tests, production build, and backend smoke tests on every push and pull request to `main`.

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
│   │   └── brand/             # Standalone Loden SVG logo, mark & wordmark kit
│   └── src/
│       ├── assets/images/     # Studio photography
│       ├── components/        # Navbar, Footer, MonveLogo, IntroCurtain, HeadlineMarquee, AnnouncementBar, NewsletterBlock, DepthRunwayStage, CartDrawer, ProductModal, ToastHost, ErrorBoundary, etc.
│       ├── data/              # Catalog data & merchandising metadata
│       ├── pages/             # Route-split pages (AuthPage, ProductDetailPage, WishlistPage, CheckoutPage, OrdersPage, AccountPage, AdminPage, NotFoundPage)
│       ├── utils/             # Auth, cart, commerce, runway logic & unit tests (21 tests)
│       ├── App.jsx            # Routing, RequireAuth, session & theme morph
│       ├── index.css          # Loden theme tokens (--monve-*), intro, marquee & print styles
│       └── main.jsx
├── backend/                   # Node.js API scaffold & database schema
│   ├── .env.example
│   ├── package.json
│   ├── db/
│   │   ├── schema.sql         # Normalized PostgreSQL schema
│   │   └── migrations/
│   ├── src/
│   │   ├── config/env.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/            # health.routes.js, index.js
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js             # HTTP server factory (CORS + router)
│   │   └── server.js          # Entrypoint
│   └── tests/
│       └── health.test.js     # Built-in node:test API smoke tests (2 tests)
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

# Run frontend + backend tests (21 frontend + 2 backend)
npm test

# Build frontend production bundle (frontend/dist)
npm run build
```

Or work inside either folder directly:
- **Frontend**: `cd frontend && npm install && npm run dev`
- **Backend**: `cd backend && cp .env.example .env && npm run dev`

---

## Storefront Routes

| Route | Access | View |
| --- | --- | --- |
| `/` | Public | Opening zoom-out curtain + display-only landing page, 3D Depth Runway & marquee |
| `/login`, `/signup`, `/forgot-password` | Public | Password & 6-digit OTP sign-in, account creation & password reset |
| `/shop`, `/shop/:category` | Sign-in required | Open 4:5 catalog grid (`Footwear`, `Apparel`, `Audio`) with filters, search & sorting |
| `/product/:productId` | Sign-in required | Product detail page (zoom, size guide, pincode ETA, reviews) |
| `/wishlist` | Sign-in required | Saved items & move-to-bag |
| `/checkout` | Sign-in required | 3-step checkout with saved addresses & promo codes |
| `/orders`, `/orders/:orderId` | Sign-in required | Order history, tracking timeline & printable invoice |
| `/account` | Public (prompt if signed out) | Signed-in session profile, sign-out & address book CRUD |
| `/admin` | Admin role only | Operations console — live inventory & order status controls (hidden from guests & customers) |

---

## Demo Credentials & Promo Codes

> Frontend demo auth stores hashed credentials and session state locally in browser storage (`localStorage` / `sessionStorage`) pending backend JWT cookie integration.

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
