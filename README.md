# GlowCart — Beauty & Skincare Store

**CSC 415: Electronic Commerce Technologies** · University project · B2C e-commerce demonstration

GlowCart is a Next.js 15, React 19, TypeScript and Tailwind CSS e-commerce application with Neon PostgreSQL/Drizzle, secure session authentication, hosted Stripe test checkout, atomic inventory management, coupon validation and role-based admin tools. Contains **32 fictional beauty products** and sample test-only customer data.

## Start locally

1. Install Node.js 20+ and run `npm install`.
2. Copy `.env.example` to `.env.local` and enter a Neon pooled `DATABASE_URL`, `STRIPE_SECRET_KEY=sk_test_...`, `STRIPE_WEBHOOK_SECRET=whsec_...`, `NEXT_PUBLIC_APP_URL=http://localhost:3000`, and a strong `SEED_ADMIN_PASSWORD` (12+ characters).
3. Load env variables for CLI commands, e.g. `set -a; source .env.local; set +a` on macOS/Linux, or use `npx dotenv-cli -e .env.local -- npm run db:migrate` if you install dotenv-cli. The Next dev server reads `.env.local` automatically, but Drizzle CLI and seed scripts do **not** unless exported.
4. Run `npm run db:migrate` then `npm run db:seed`.
5. Run `npm run dev`. Visit http://localhost:3000.
6. Install Stripe CLI and run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` to get the local webhook secret. Update `.env.local` with the returned `whsec_...`, restart the dev server.
7. Place a test order using Stripe test card `4242 4242 4242 4242`, any future expiry/CVC/postal code. **Never enter real card data.**

## Routes

| Path | Feature |
|---|---|
| `/` | Hero, categories, featured, best sellers, newsletter |
| `/shop` | Search, category, skin type, concern, price filters, sort, pagination |
| `/product/[slug]` | Gallery, stock, variants, ingredients, usage, reviews, related products |
| `/cart`, `/checkout` | Guest/user cart, shipping, coupons, Stripe checkout |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Authentication and password reset |
| `/account`, `/wishlist` | Orders, addresses, saved products |
| `/quiz` | Skin type/concern questionnaire |
| `/admin` | Server-restricted management dashboard and analytics |
| `/how-it-works`, `/security` | CSC 415 course concepts and security overview |
| `/about`, `/faq`, `/contact`, `/shipping-returns`, `/privacy`, `/terms` | Information pages |
| `/api/webhooks/stripe` | Stripe signature-verified webhook endpoint |

## Database schema

`users`, `sessions`, `products`, `variants`, `carts`, `cart_items`, `wishlist`, `addresses`, `orders`, `order_items`, `coupons`, `reviews`, `payment_events`, `password_resets`, `newsletters`, `rate_limits`.

Prices are integer minor units (NGN **kobo**); 1 NGN = 100 kobo. Product order names, variants, SKUs, and prices are **snapshotted** at checkout. The UI never sends authoritative prices to the server.

## Seed credentials

- Admin username: value of `SEED_ADMIN_EMAIL` (defaults to `admin@glowcart.test`).
- Admin password: the **value of `SEED_ADMIN_PASSWORD` you supplied** — there is no hardcoded admin secret.
- Demo customer username: `demo.customer@glowcart.test`; password: `DemoCustomer!2026` unless `SEED_DEMO_PASSWORD` is specified. This is **demonstration data** only: replace it or disable it before any production launch.
- Demo coupon codes: `GLOW10`, `WELCOME15`, `SAVE2000`.

## Important payment guarantees

1. API obtains current variant prices, quantities and stock from database, checks coupons, computes VAT/shipping, stores pending order + snapshots, and requests Stripe Checkout session with total in kobo.
2. Payment redirect is NOT payment confirmation. Only a signature-verified Stripe webhook may mark order paid.
3. Webhook event is claimed idempotently in same transaction; order and inventory are locked and stock is decremented conditionally.
4. If stock/coupon becomes unavailable after charge, Stripe refund is requested using a stable idempotency key. If that fails, transaction fails and webhook retries.
5. Customer API queries filter by the authenticated user ID; admin APIs verify role on the server.

## Tests

Run `npm test`, `npm run typecheck`, `npm run build`, and (with a seeded Neon test DB plus dev server) `npx playwright install && npm run test:e2e`. See `TESTING.md` for pending test matrix. A real Stripe test webhook must be exercised using Stripe CLI or Stripe dashboard before demo presentation.

## Deploy

See `DEPLOYMENT.md` for Neon database branches, Vercel project, production environment variables, and Stripe webhook configuration. This educational code is **not certified as production-secure for real transactions**. Use Stripe test keys only.
