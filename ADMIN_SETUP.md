# Private Owner Dashboard Setup

`/admin` is now **owner-only**. Nobody can view traffic, orders, units sold, revenue, COGS,
gross profit or collection curation unless they sign in with your **email + phone number + password**.

Security model:
- Credentials are checked **server-side only** in `app/api/admin/login/route.ts` against
  environment variables. No password, hash or bypass flag is shipped to the browser.
- Passwords use `scrypt` (`salt:derivedKey`) with constant-time comparison; sessions are
  HMAC-SHA256 signed, `httpOnly`, `SameSite=Lax`, `Secure` in production, valid for 7 days.
- Login is throttled (8 attempts / 15 minutes per IP).
- `/api/admin/analytics` returns `401` without a valid owner session.
- `/admin` is a server component that renders the login screen until the cookie verifies.
- `middleware.ts` blocks cross-origin state-changing API requests and marks `/admin` responses
  `no-store` / `noindex`; `next.config.js` sets CSP and other security headers on all routes.
- `POST /api/products` requires the verified owner session or a NextAuth `ADMIN` role;
  `GET /api/orders` requires authentication and scopes results to the signed-in customer
  (or the owner); order prices are always recomputed from the database.
- Contact links (`NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_EMAIL`) are read from environment
  variables only; no personal contact details are hardcoded as fallbacks.

## 1. Generate your password hash

```bash
npx tsx scripts/admin-hash.ts "your-strong-unique-password"
```

Copy the printed `salt:hash` value. You may also use `ADMIN_PASSWORD` temporarily, but
`ADMIN_PASSWORD_HASH` is strongly recommended.

## 2. Set Vercel environment variables

Vercel Dashboard → `le-papillion-ng` → Settings → Environment Variables → add for **Production**:

| Variable | Value |
| --- | --- |
| `ADMIN_EMAIL` | Your email (e.g. `aniuchennajude@gmail.com`) |
| `ADMIN_PHONE` | Your phone (e.g. `+2349133194677` — formatting/spaces don't matter) |
| `ADMIN_PASSWORD_HASH` | The `salt:hash` from step 1 |
| `ADMIN_SESSION_SECRET` | A long random string (`openssl rand -hex 32`) |
| `DATABASE_URL` | Your PostgreSQL connection string (for live traffic + order stats) |

Redeploy after adding variables (or push any commit to `main`).

## 3. Enable live traffic, orders and gross profit

Live Postgres is provisioned through the Neon Vercel Marketplace integration
(`le-papillon-db`, connected to `le-papillion-ng`). `DATABASE_URL` uses the
non-pooling endpoint for Prisma compatibility. The schema has been pushed and the
Nigerian catalogue seeded; to reapply manually:

```bash
npm run db:push && npm run db:seed
```

- `PageView` rows are written by `POST /api/traffic` on each storefront page view
  (anonymous `lp_visitor` cookie; `/admin` and `/api` are excluded).
- `Order` / `OrderItem` rows feed orders, products bought, revenue and recent orders.
- `Product.costPrice` (seeded at 58% of retail; editable) drives:
  **Gross Profit = Revenue − (costPrice × quantity)**, with a 42% margin fallback for
  products without a recorded cost price.
- Until `DATABASE_URL` is set, the dashboard clearly shows **Preview data** so you can
  inspect the layout without mistaking sample numbers for real sales.

## 4. Sign in

Visit `https://le-papillion-ng.vercel.app/admin`, enter your email, phone and password.
Use **Sign out** in the top bar to end the session.
