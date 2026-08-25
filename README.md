# Scopecard

A small paid web app for freelancers. Turn a fuzzy Slack or email project request into a one-page brief. The client opens a link and taps Approve. The timestamped yes is the product.

Scopecard is a lightweight scope confirmation. It is not a legal e-sign platform, contract tool, or invoice.

- No accounts or passwords
- Create a brief, then copy a private edit link and a public client link
- One free watermarked brief per browser
- 19 USD, one-time, lifetime via Polar.sh: unlimited briefs, no watermark, PDF, optional logo

## Local run

1. Clone this repository.
2. Copy `.env.example` to `.env.local` and fill in what you have. Polar keys can stay empty.
3. Install dependencies (`bun install` or the Node package manager of your choice).
4. Start the dev server with the `dev` script (`bun run dev` or equivalent).
5. Open http://localhost:3000

Polar keys are optional locally. The app still runs, the $19 CTA still shows, and in development a clearly labeled **Dev: fake Pro unlock** button lets you demo the paid path.

Production-style check: run the `build` script, then the `start` script.

Local briefs persist in SQLite at `data/scopecard.db` (created on first request). That file survives refresh and works from another browser on the same machine. It does **not** survive a Vercel deploy.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `LIBSQL_URL` | Production | libSQL / Turso URL. Local fallback: `file:./data/scopecard.db` (also used if unset). |
| `LIBSQL_AUTH_TOKEN` | Production (Turso) | Turso auth token. |
| `TURSO_DATABASE_URL` | alias | Same as `LIBSQL_URL`. |
| `TURSO_AUTH_TOKEN` | alias | Same as `LIBSQL_AUTH_TOKEN`. |
| `POLAR_ACCESS_TOKEN` | To take payment | Polar organization access token. |
| `POLAR_WEBHOOK_SECRET` | To take payment | Secret used by `@polar-sh/nextjs` `Webhooks()` to verify Polar. |
| `POLAR_PRODUCT_ID` | To take payment | Polar product ID for the $19 lifetime product. Passed to Checkout as `?products=`. |
| `POLAR_SERVER` | Recommended | `sandbox` or `production`. Defaults to `sandbox`. |
| `SUCCESS_URL` | Recommended | Absolute URL Polar redirects to after checkout, for example `https://your-domain.com/success`. Polar appends `checkoutId={CHECKOUT_ID}`. Local default: `http://localhost:3000/success`. If unset on Vercel, `https://$VERCEL_URL/success` is used. |
| `NEXT_PUBLIC_APP_URL` | Optional | Public origin, no trailing slash. |

If Polar env vars are missing, checkout returns you home and webhooks respond 503. Creating and approving briefs still works.

## Polar: create the $19 lifetime product

Use Polar Sandbox first: https://sandbox.polar.sh — production is https://polar.sh

1. Create an organization.
2. Products → New product
   - Name: Scopecard Pro
   - Description: unlimited briefs, no watermark, PDF, optional logo
   - Billing: **one-time purchase** (not recurring)
   - Price: **fixed**, **$19 USD**
   - Visibility: public
3. Copy the product ID into `POLAR_PRODUCT_ID`.
4. Settings → Developers (organization access token)
   - Create a token with checkout and webhook/order scopes
   - Put it in `POLAR_ACCESS_TOKEN`
5. Set `POLAR_SERVER=sandbox` until you switch the same product setup to production.

Checkout is implemented with `@polar-sh/nextjs` `Checkout()` at `GET /checkout`, following Polar’s Next.js guide (https://polar.sh/docs/guides/nextjs) and adapter docs (https://polar.sh/docs/integrate/sdk/adapters/nextjs). The route adds `products=$POLAR_PRODUCT_ID` if the query string omits it.

After payment, Polar sends the buyer to `SUCCESS_URL`. `/success` calls `/api/unlock/confirm`, which verifies the checkout via the Polar SDK (`checkouts.get`) and sets a long-lived Pro cookie. The browser also stores a Pro flag in `localStorage`.

## Polar webhooks

1. Expose the app (production URL, or a public tunnel to localhost:3000 for local tests).
2. Polar organization → Settings → Webhooks → Add endpoint.
3. URL: `https://YOUR-DOMAIN/api/webhook/polar`
4. Subscribe at least to `order.paid` and `order.created`.
5. Copy the signing secret into `POLAR_WEBHOOK_SECRET`.

The handler is `@polar-sh/nextjs` `Webhooks()`. `onOrderPaid` (and paid `onOrderCreated`) records the purchase so `/success` can unlock even if the checkout fetch races the redirect.

## Deploy (Vercel + Turso)

Do **not** rely on SQLite-on-disk in production. Vercel serverless filesystems are ephemeral. A `file:` `LIBSQL_URL` will lose briefs between invocations.

1. Create a Turso database at https://turso.tech (`turso db create scopecard`, then copy the URL and a token).
2. On Vercel, set:
   - `LIBSQL_URL=libsql://…turso.io`
   - `LIBSQL_AUTH_TOKEN=…`
   - `POLAR_ACCESS_TOKEN=…`
   - `POLAR_WEBHOOK_SECRET=…`
   - `POLAR_PRODUCT_ID=…`
   - `POLAR_SERVER=production`
   - `SUCCESS_URL=https://YOUR-DOMAIN/success`
   - `NEXT_PUBLIC_APP_URL=https://YOUR-DOMAIN`
3. Deploy this repository. Schema and the seed example brief (`/b/example`) are created on first request.
4. Point the Polar webhook at `https://YOUR-DOMAIN/api/webhook/polar`.
5. Create the production Polar product (one-time $19) if you tested in sandbox — sandbox IDs do not work in production.

Any hosted libSQL/Turso-compatible store works. The client is `@libsql/client`.

## How a brief works

1. `/new` — project name, client, studio, optional logo URL, deliverables, not included, price (free text), timeline, notes.
2. You receive two copyable links: private edit `/e/[secret-token]` and public client `/b/[slug]`.
3. The client opens the public page (phone-readable letter) and taps Approve. Scopecard stores an ISO timestamp and user agent.
4. After approval the public page shows Confirmed plus the date. The edit page shows status and locks further edits.
5. `/b/[slug]/pdf` downloads a one-page PDF. Free briefs are watermarked on the page and the PDF.

The seeded example is also on the landing page and at `/b/example`.

## Scripts

- `dev` — Next.js App Router dev server (Turbopack)
- `build` — production build (`next build`)
- `start` — serve the production build
- `lint` — ESLint
