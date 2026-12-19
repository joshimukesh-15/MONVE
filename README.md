# MONVE — Multi-Category Luxury E-Commerce Platform

**MONVE** is a multi-category frontend e-commerce storefront selling **Footwear** (runners, sneakers, sports shoes, Chelsea boots, derbies), **Tailored Apparel** (overcoats, technical jackets, cargo trousers, heavyweight hoodies, merino knitwear), and **Studio Acoustics** (planar headphones & desktop DAC/amplifiers).

Built in **pure JavaScript** (`React 19`, `Vite 8`, `Tailwind CSS v4`, `React Router`, `Motion for React`) with **zero TypeScript**, code-split routes, unit tests, and GitHub Actions CI.

---

## Key Features

### Storefront & Discovery
- **Display-Only Editorial Landing (`/`)**: Caldern-inspired **3D Depth Runway Stage** with diagonal depth-of-field recession, synchronized vertical object rail, pointer tilt, drag & Shift+wheel scrubbing, vertical odometer counter (`01`–`13`), and division filtering.
- **Main Shop (`/shop`, `/shop/shoes`, `/shop/clothes`, `/shop/audio`)**:
  - Multi-facet filters (**Category**, **Size**, **Max Price slider**, **In Stock Only**) + sorting (`Featured`, `Price: Low–High`, `Price: High–Low`, `Top Rated`).
  - Debounced search bar (`200ms`) with live thumbnail suggestions and persisted recent searches.
  - Active removable filter chips, low-stock badges, wishlist toggles, quick zoom modal (`Image View`), and **Recently Viewed** strip.
- **Full Product Detail Page (`/product/:productId`)**:
  - `1.5× Detail` spring zoom & pointer pan gallery.
  - **Per-size stock tracking** (`In stock`, `Only 1–2 left`, `Out of stock` disables add-to-bag).
  - Interactive **Size Guide** modal (EU/US/UK/cm footwear & apparel tables).
  - **Pincode Delivery ETA** estimator (metro express / tier-1 air / international + COD eligibility).
  - **Ratings & Reviews** with 5★–1★ distribution bars, verified-purchase tags, and live review composer.
  - **Complete the Look** cross-category pairings.

### Cart, Checkout & Order Lifecycle
- **Slide-Over Bag Drawer**: Live free-shipping progress bar (`$300` threshold), **Save for Later → Wishlist**, and **Coupon Engine** (`MONVE10`, `WELCOME50`, `ARCHIVE15`, `FREESHIP`).
- **Wishlist (`/wishlist`)**: Persistent save-for-later grid with one-click **Move to Bag**.
- **3-Step Checkout (`/checkout`)**: Saved Address Book selection/CRUD, demo payment options (`Card`, `UPI / Razorpay`, `Cash on Delivery`), and idempotency double-submit guard.
- **Orders & Tracking (`/orders`, `/orders/:orderId`)**: Status filter, shipment timeline (`Placed → Packed → Shipped → Delivered`), live **Advance Status** simulator, Cancel/Return actions, and `@media print` printable invoice.

### Operations, Resilience & Design System
- **Admin Ops Dashboard (`/admin`)**: KPI strip, **Revenue by Division** bar chart, live **per-size inventory editor** (syncs immediately with `/shop` and `/product/:id`), and inline order status management.
- **Account & Address Book (`/account`)**: Demo `Customer / Admin` role view switcher + full Address Book CRUD (shared with `/checkout`).
- **Resilience**: Global `<ErrorBoundary>`, auto-dismissing **Toast notifications**, and dedicated **404 page**.
- **Dual Theme System**:
  - **Dark Mode**: Zero-tint neutral surfaces (`#000000`, `#0b0b0b`, `#ffffff`, `#a8a8a8`) with olive-sage accent/CTA (`#95a47b` / `#a7b58f`).
  - **Light Mode**: Warm stone (`#f4f3ee`), crisp white cards (`#ffffff`), ink (`#14150f`), and olive moss accent/CTA (`#3f4a2f` / `#4a5538`).
- **Squircle Geometry**: Consistent `corner-shape: squircle` radii across cards, image frames, inputs, and buttons.

---

## Route Map

| Route | View |
| --- | --- |
| `/` | Display-only editorial landing + 3D Depth Runway |
| `/shop`, `/shop/:category` | Main catalog with filters, search & sorting |
| `/product/:productId` | Full Product Detail Page (lazy-loaded) |
| `/wishlist` | Saved items & Move to Bag (lazy-loaded) |
| `/checkout` | 3-step checkout with saved addresses & promos (lazy-loaded) |
| `/orders`, `/orders/:orderId` | Order history, tracking & printable invoice (lazy-loaded) |
| `/account` | Demo profile, role switcher & address book CRUD (lazy-loaded) |
| `/admin` | Admin Ops dashboard — live stock & orders (lazy-loaded) |

---

## Planned Backend Architecture (Next Phase)

The frontend state contracts (`cart`, `inventoryOverrides`, `orders`, `addresses`, `reviews`) are isolated cleanly in `src/utils/commerce.js` and `src/utils/cart.js` to swap directly into a production backend:

```mermaid
flowchart LR
  Client["MONVE React SPA (Vite)"] --> API["Node.js / Express REST API"]
  API --> Auth["JWT Auth (HTTP-only Cookies) + RBAC"]
  API --> Redis["Redis (Catalog Cache & Rate Limiting)"]
  API --> PG["PostgreSQL (Products, Variants, Stock, Orders)"]
  API --> Pay["Stripe / Razorpay (Idempotent Webhooks)"]
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev

# Run unit tests (cart, coupons, filters, pincode, orders, admin metrics, 3D runway)
npm test

# Build production bundle
npm run build
```

## Demo Promo Codes
- `MONVE10` — 10% off orders `$200+`
- `WELCOME50` — `$50` off orders `$400+`
- `ARCHIVE15` — 15% off orders `$650+`
- `FREESHIP` — Complimentary express courier on any order
