# CSC 415 Requirements Coverage — GlowCart

| Requirement | Implementation |
|---|---|
| Home hero, featured, best sellers, categories, skin concern, testimonials/newsletter | `app/page.tsx`, `components/newsletter.tsx` (testimonials represented by approved reviews on product pages) |
| Product categories and 32 seeded products | `db/seed.ts`, `app/shop/page.tsx` |
| Search, filters, sorting, pagination | `lib/catalog.ts`, `components/catalog-filters.tsx` |
| Product details, variants, ingredients, stock, reviews, related products | `app/product/[slug]/page.tsx`, `components/product-purchase.tsx`, `components/review-form.tsx` |
| Guest cart and merge on login | `lib/auth.ts`, `app/api/cart/route.ts`, `components/cart-client.tsx` |
| Wishlist | `app/api/wishlist/route.ts`, `components/product-card.tsx`, `components/account-client.tsx` |
| Checkout shipping, coupon and tax | `app/api/checkout/route.ts`, `lib/money.ts`, `components/checkout-form.tsx` |
| Hosted Stripe test checkout, signed webhook, safe refunds | `lib/stripe.ts`, `app/api/webhooks/stripe/route.ts` |
| Secure customer accounts and password resets | `app/api/auth/**`, `lib/auth.ts`, `components/auth-form.tsx` |
| Saved addresses, user-scoped order history | `app/api/addresses/route.ts`, `app/api/orders/route.ts` |
| Verified-purchaser reviews and moderation | `app/api/reviews/route.ts`, `app/api/admin/[resource]/route.ts` |
| Skincare quiz | `app/quiz/page.tsx`, `components/quiz-client.tsx` |
| Promotions with minimum spend, expiry and usage limits | `db/schema.ts`, `lib/money.ts`, checkout/webhook routes |
| About, FAQ, contact, shipping, privacy, terms, security | `app/{about,faq,contact,shipping-returns,privacy,terms,security}` |
| Admin metrics, inventory alert, top sellers | `app/api/admin/stats/route.ts`, `components/admin-dashboard.tsx` |
| Admin products, variants, orders, users, reviews, coupons | `app/api/admin/[resource]/route.ts`, dashboard UI |
| Server-side role, order ownership and input checks | `lib/auth.ts`, `lib/http.ts`, `lib/validation.ts`, all API routes |
| Integer prices, trusted totals, order snapshots, atomic inventory | `db/schema.ts`, `lib/money.ts`, checkout and webhook routes |
| Drizzle migrations, Neon data, seed | `db/migrations/`, `db/schema.ts`, `db/seed.ts` |
| Unit / Playwright test files | `tests/`, `e2e/`, `vitest.config.ts`, `playwright.config.ts` |
| Project business model, payment, fulfillment, security | `app/how-it-works/page.tsx` |
| Deployment and testing instructions | `README.md`, `DEPLOYMENT.md`, `TESTING.md` |

## Known caveats

- University demonstration. Some automated tests and live-service integration verification remain pending until deployed and configured.
- Stripe test-only; verify supported currency for your Stripe account.
- Admin order changes enforce forward fulfillment state, and Stripe refunds (not direct creation of paid orders).
- Shipping and tax examples are illustrative, not formal Nigerian tax or logistics guidance.
- Testimonial-style social proof is from seeded sample reviews and displayed as reviews on relevant product detail pages, not a separate testimonial slider.
