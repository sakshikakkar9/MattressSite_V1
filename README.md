# Mattress E-Commerce Platform (User Storefront + Admin Panel)

A high-performance full-stack e-commerce solution for a luxury mattress brand (inspired by emma-sleep.in). Features a tranquil neutral-palette user storefront and a comprehensive dark-themed enterprise logistics administration panel sharing a single PostgreSQL database via Prisma ORM.

---

## Workspace Structure

The project is structured as a pnpm-workspaces monorepo:

```
mattress-ecommerce/
├── apps/
│   ├── storefront/     → Public-facing Next.js user-storefront (port 3000)
│   └── admin/          → Private, JWT middleware protected admin dashboard (port 3001)
├── packages/
│   ├── db/             → Shared Prisma schema, client instance, and database seed
│   └── types/          → Shared TypeScript types and specifications
```

---

## Technical Features

1. **User Storefront**:
   - Clean, serene off-white/beige aesthetic, mimicking emma-sleep.in, adaptive layout.
   - Dynamic landing showcase (featured categories, best sellers, trust USP strip, real verified testimonials).
   - Size/Pricing Option customization: Updating product sizes refreshes prices in real-time.
   - Persistent client-side shopping Cart and Add to Cart drawer logic.
   - Guest and Logged-in checkout flows integrated with a Simulated Stripe sandbox gateway.
   - Tracking invoices, receipt details, and customer shipping destinations.
   - Verified Purchase rating submissions with moderations.

2. **Admin Control Panel**:
   - High-contrast slate/indigo administration metrics dashboard.
   - Credentials-based login and Edge JWT cookie sessions.
   - Obfuscated route middleware: Silent 404 rewrite triggers if unauthenticated users try to reach any path under `/`, hiding the admin panel's existence entirely.
   - Categories and Products Management CRUD including a live **Size Options Matrix Editor**.
   - Multi-part disk-storage image upload API, routing uploads instantly to the storefront's public directory on disk.
   - Orders pipeline inspector and Status Modifiers (PENDING -> PAID -> SHIPPED -> DELIVERED).
   - Star reviews moderator (Approve, Hide, or completely Discard ratings).

---

## Database Schema (Prisma)

- `User` — General user profile (role: customer | admin).
- `Category` — Mattress category configurations.
- `Product` — Core mattress products featuring specs, firmness, materials, and size JSON fields.
- `ProductImage` — Image lists linked to products.
- `Order` — Bookings pipeline status ledger.
- `OrderItem` — Detailed item invoices.
- `Review` — Customer feedback ratings (moderated).

---

## Setup & Local Development

### 1. Prerequisite
Ensure you have `Node.js >= 18` and `pnpm` installed on your machine, alongside an active PostgreSQL server.

### 2. Install Dependencies
Run the following from the root workspace directory:
```bash
pnpm install
```

### 3. Database Migration & Seeding
Create an `.env` file under `packages/db/.env` (or set a global shell env) defining your `DATABASE_URL`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mattress_db"
```

Then run migrations and db push to populate tables:
```bash
# Push schema structure
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mattress_db" pnpm --filter @mattress/db exec prisma db push

# Seed category and product catalog listings
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mattress_db" pnpm --filter @mattress/db exec prisma db seed
```

### 4. Running the Servers
Launch both servers concurrently:
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mattress_db" pnpm dev
```
- **Storefront** is active on: [http://localhost:3000](http://localhost:3000)
- **Admin Control Panel** is active on: [http://localhost:3001](http://localhost:3001)

### 5. Running Production Builds
Compile all assets:
```bash
pnpm build
```

---

## Sandbox Test Credentials

- **Admin Login**:
  - Email: `admin@mattress.com`
  - Password: `admin123`

- **Customer Login**:
  - Email: `john@example.com`
  - Password: `customer123`
