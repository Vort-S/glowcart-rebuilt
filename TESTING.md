# TESTING — GlowCart CSC 415

**Status: Test suite included; NOT all tests executed in this packaging environment.** No npm dependencies or Neon/Stripe credentials were available here. Do not present the pending cases below as passing.

Run `npm install`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` against a configured Neon development database. For payment/webhook cases, additionally use signed Stripe test-mode events.

| Test | Expected result | Actual result | Status |
|---|---|---|---|
| Homepage | Hero, categories, featured products render | Not executed with server | Pending |
| Catalog search/filter/sort/pagination | Correct matching products and counts | Not executed with DB | Pending |
| Product variants, image gallery, stock | Prices and stock match variant | Not executed with DB | Pending |
| Guest cart add/update/remove | Cookie persists cart, quantities validated | Not executed with DB | Pending |
| Login merges guest cart | Existing cart quantities merge within cap | Not executed with DB | Pending |
| Customer registration/authentication | Hashed password, secure session cookie | Not executed with DB | Pending |
| Password reset | One-hour token and session invalidation | Not executed with email | Pending |
| Account orders/addresses | Customer sees only their data | Not executed with DB | Pending |
| Verified review | Only paid purchasers can submit, approval required | Not executed with DB | Pending |
| Wishlist and quiz | Favorites persist, quiz filters catalog | Not executed with DB | Pending |
| Coupon expiry/usage/minimum | Invalid coupon rejected | Unit tests written; not executed | Pending |
| Price tampering | Checkout ignores client prices | API accepts no total/price fields | Code review only |
| Negative quantity/invalid address | Validation rejects malformed values | Unit tests written; not executed | Pending |
| Successful Stripe payment | Pending → paid after signed webhook, stock decreased | Not executed with Stripe | Pending |
| Payment declined/cancelled | No paid status and no stock deduction | Not executed with Stripe | Pending |
| Webhook replay | No double-stock deduction | Not executed with Stripe | Pending |
| Overselling race | Concurrent confirmations cannot oversell | Not executed with database | Pending |
| Refund on insufficient stock/coupon | Stripe refund idempotent, order refunded | Not executed with Stripe | Pending |
| SQL injection/XSS probes | No query interpolation or unsafe output | Manual static code review only | Code review only |
| Order IDOR | Other customers cannot read order details | Query scoped by authenticated user | Code review only |
| Admin RBAC | Customer API returns 403 for admin routes | Not executed end-to-end | Pending |
| Responsive layouts | Phone/tablet/desktop usable | Playwright spec written; not executed | Pending |
| TypeScript syntax/import audit | No parse errors or missing local files | 71 TS/TSX/JS modules parsed, local imports resolved | Passed (static only) |
| Standalone price calculation | Integer totals match expected | Example calculation passed independently | Passed (standalone) |
| Next.js full build | Successful production build | npm install unavailable in packaging environment | Pending |

## Local test commands

```bash
npm run typecheck
npm test
npm run build
npx playwright install
npm run test:e2e
```

## Recommended manual checks before demonstration

1. Create customer; log out; log in. Add items as guest, then confirm they merge into account cart.
2. Browse a category, change sorting, choose a variant and adjust quantity in cart.
3. Use `GLOW10`, then an invalid code. Confirm the final payable total is shown in Stripe test checkout.
4. Complete Stripe test card `4242 4242 4242 4242` with an actual test webhook; verify paid status and inventory decrement.
5. Replay a signed event and confirm no duplicate stock deduction.
6. Attempt `/api/admin/products` as guest and customer; verify 403.
7. Attempt to retrieve another customer's order by ID via `/api/orders?id=...`; verify no records leak.
8. Verify shipping/returns/privacy/security pages, mobile nav, labels, accessible keyboard use, and loading/empty states.

Actual production verification requires running these cases and recording results before submission.
