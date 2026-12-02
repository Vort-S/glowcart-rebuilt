# Deployment — Neon + GitHub + Vercel + Stripe TEST mode

## 1. Prepare the repository

Unzip the project. Open a terminal in `glowcart-rebuilt` (or rename the folder `glowcart`), then:

```bash
npm install
npm run typecheck
npm test
npm run build

git init
git add .
git commit -m "Initial GlowCart CSC 415 store"
```

Create a **private** GitHub repository and push the folder. Do not commit any `.env.local` or secret keys (excluded by `.gitignore`).

## 2. Create Neon databases

1. Create a Neon project with PostgreSQL.
2. Keep `main` for production; create a branch named `development` for preview/development. Use each branch's **pooled** connection string and enable SSL.
3. For local and Preview, use development URL in `DATABASE_URL`; for Vercel Production, use main URL.
4. For migrations, in a terminal with exported `DATABASE_URL`: `npm run db:migrate`.
5. Run `npm run db:seed` on your **development** database with a strong `SEED_ADMIN_PASSWORD` (12+ characters). For production demo, seed the production branch once with a separate strong password, and change/remove sample customer credentials if real public access is possible.

**Important:** The project ships `db/migrations/0000_init.sql` and the Drizzle migration journal. Run migrations only once per branch. `npm run db:generate` can generate subsequent migrations when the Drizzle schema changes; inspect SQL before applying.

## 3. Configure Stripe test mode

1. Create a Stripe account permitted to use the currency configured (`ngn`). If the Stripe test account does not support NGN, adjust currency and pricing logic consistently before testing; never assume currency support.
2. Copy your **secret test key** (`sk_test_...`) to `STRIPE_SECRET_KEY`.
3. For local webhooks run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` then copy `whsec_...` to `STRIPE_WEBHOOK_SECRET`.
4. In Stripe Dashboard **test mode**, add webhook endpoint `https://YOUR-VERCEL-DOMAIN/api/webhooks/stripe` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`. Copy the new endpoint signing secret to the Vercel Production and Preview environment variables as appropriate. A separate Preview domain/webhook may be required.
5. Test card `4242 4242 4242 4242` with future expiration and arbitrary CVC for a success; `4000 0000 0000 0002` for decline. See https://docs.stripe.com/testing.
6. Confirm Stripe webhook attempts return HTTP 200, and verify the order is marked paid **only after a verified webhook**.

## 4. Deploy with Vercel

1. Import your GitHub repo at https://vercel.com/new.
2. Framework preset: Next.js. Root directory: the folder containing `package.json`. Build command: `npm run build`.
3. Add Vercel environment variables for Production and Preview:

| Key | Production | Preview |
|---|---|---|
| `DATABASE_URL` | Neon `main` pooled URL | Neon `development` pooled URL |
| `NEXT_PUBLIC_APP_URL` | `https://your-production-domain` | Preview deployment URL; update for stable Preview domain |
| `STRIPE_SECRET_KEY` | `sk_test_...` (TEST ONLY) | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | webhook secret for production domain | webhook secret for preview domain |
| `RESEND_API_KEY` | optional | optional |
| `EMAIL_FROM` | verified sender when using Resend | verified sender when using Resend |

4. Deploy. Visit storefront, product pages, and admin route. Verify images load.
5. Set up Stripe webhook(s) after the Vercel URL exists and redeploy/restart as needed to apply the webhook signing secret.
6. Keep Stripe in **test mode** for this university project. Real payment activation requires legal/privacy/compliance review, supported currency, fraud monitoring, fulfillment processes, verified production domain and robust operational alerts.

## 5. Run acceptance tests

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Exercise signed payment webhooks, replay an event, attempt to buy the last unit twice, test a bad coupon, and test admin/customer IDOR boundaries. Record outcomes in `TESTING.md`.

## 6. Troubleshooting

- **Database errors:** Check `DATABASE_URL`, SSL, migration completion and Neon branch/database.
- **Store blank/product images missing:** Check seed, the `images.unsplash.com` domain in `next.config.ts`, and remote image availability. External images are examples for coursework.
- **Stripe does not redirect:** Check `STRIPE_SECRET_KEY`, supported test-mode currency, valid hosted session URL and Next server logs.
- **Stripe redirect returns but order stays pending:** Check the webhook endpoint URL, `whsec_...` secret, Stripe test events and `payment_events` DB table. A redirect never marks paid.
- **Resend emails missing:** This project logs only stub email metadata unless `RESEND_API_KEY` and a verified sender domain are configured.
- **Account creation works but admin unavailable:** Use the seed-provided admin email/password. Admin rights are stored in Postgres roles, not editable by users.
- **`db:migrate` can't connect:** Shell-export `.env.local`; Next reads `.env.local` but CLI scripts do not automatically load it.

## Production risks/limitations

Distributed rate limiting uses a Postgres counter and may increase DB load. Tax/shipping estimates are demo-only. Email sending lacks a durable retry queue. Content Security Policy currently allows inline Next scripts and must be tightened with per-request nonces for sensitive production use. Stripe failures, refunds, chargebacks, fulfillment and observability require operational runbooks. Do not treat this student demo as audited merchant infrastructure.
