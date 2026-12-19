# MONVE — Multi-Category E-Commerce Platform

**MONVE** is organized as a clean full-stack monorepo separating **`frontend/`** (`React 19`, `Vite 8`, `Tailwind CSS v4`, `React Router`, `Motion for React`, pure JavaScript) and **`backend/`** (zero-dependency Node ESM server scaffold + normalized PostgreSQL schema ready for Express, PostgreSQL, Redis, and payment webhooks).

---

## Project Structure

```text
MONVE/
├── frontend/                  # Vite + React 19 storefront
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/images/     # Studio photography
│       ├── components/        # Reusable UI (Navbar, Footer, HeadlineMarquee, AnnouncementBar, NewsletterBlock, DepthRunwayStage, CartDrawer, ProductModal, ToastHost, ErrorBoundary, etc.)
│       ├── data/              # Catalog data & merchandising metadata
│       ├── pages/             # Route-split pages (ProductDetailPage, WishlistPage, CheckoutPage, OrdersPage, AccountPage, AdminPage, NotFoundPage)
│       ├── utils/             # Cart, commerce, runway logic & unit tests
│       ├── App.jsx
│       ├── index.css          # Theme tokens (--monve-*), marquee & print styles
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
│       └── health.test.js     # Built-in node:test API smoke tests
├── .github/workflows/ci.yml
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

# Run frontend + backend tests
npm test

# Build frontend production bundle (frontend/dist)
npm run build
```

Or work inside either folder directly:
- **Frontend**: `cd frontend && npm install && npm run dev`
- **Backend**: `cd backend && cp .env.example .env && npm run dev`

---

## Storefront Routes

| Route | View |
| --- | --- |
| `/` | Display-only landing page + 3D Depth Runway + headline marquee |
| `/shop`, `/shop/:category` | Open 4:5 catalog grid with filters, search & sorting |
| `/product/:productId` | Product detail page (zoom, size guide, pincode ETA, reviews) |
| `/wishlist` | Saved items & move-to-bag |
| `/checkout` | 3-step checkout with saved addresses & promo codes |
| `/orders`, `/orders/:orderId` | Order history, tracking timeline & printable invoice |
| `/account` | Demo profile, role switcher & address book CRUD |
| `/admin` | Admin ops console — live inventory & order status controls |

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

## Demo Promo Codes
- `MONVE10` — 10% off orders `$200+`
- `WELCOME50` — `$50` off orders `$400+`
- `ARCHIVE15` — 15% off orders `$650+`
- `FREESHIP` — Free shipping on any order
