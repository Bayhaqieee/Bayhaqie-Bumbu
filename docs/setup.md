# Setup

Each part works on its own. Without keys the site still runs, with shipping estimates and a sample dashboard.

Put local values in `.env.local`. On Vercel, add them under **Project > Settings > Environment Variables**. Never commit them.

## 1. Owner login

| Variable | Value |
|---|---|
| `SITE_URL` | The site address without a trailing slash, for example `https://bayhaqie-bumbu.vercel.app` |
| `DASHBOARD_PASSWORD_1`, `_2`, `_3` | One to three passwords, each at least 12 characters. Any of them opens the dashboard. Shorter ones are ignored |
| `SESSION_SECRET` | At least 32 random characters |
| `CRON_SECRET` | Random text. Vercel sends it with the daily sync |

If no password is long enough, or the secret is too short, the dashboard stays on sample data. Changing any password signs everyone out.

To make a random value: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## 2. Database

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/schema.sql`](../supabase/schema.sql) and run it once.
3. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (`sb_secret_...`) from the project's settings. The older `SUPABASE_SERVICE_ROLE_KEY` also works. The publishable key is not used.

The secret key can read and write everything, so it is only used on the server.

## 3. Shopee

1. At [open.shopee.com](https://open.shopee.com), open the app and copy its Partner ID and Partner Key.
2. Add the site's domain to the app's redirect URLs.
3. Set `SHOPEE_PARTNER_ID`, `SHOPEE_PARTNER_KEY` and `SHOPEE_SHOP_ID`. Use `SHOPEE_ENV=sandbox` for a test app. The Shop ID is the first number in any product link of the shop: `...-i.SHOPID.ITEMID`.
4. Optional: `SHOPEE_SYNC_FROM=2025-01-01` sets how far back order history goes. The default is 1 January last year.
5. Open `/dasbor`, sign in, choose **Sambungkan Shopee** and approve with the seller account.
6. Choose **Perbarui data**. The first run reads the history in steps. If it stops, press it again and it continues where it left off.

After that, Vercel Cron syncs every day at about 01:00 WIB ([`vercel.json`](../vercel.json)).

The app only reads data. It needs access to orders, payments, products, returns, shop information and account health.

### Prices on product pages

A product page shows the Shopee price and stock when the Shopee item's **parent SKU** equals the product ID on this site, such as `asam_kandis`. The IDs are in [`src/lib/data.ts`](../src/lib/data.ts). Items without a matching SKU show no price.

## 4. RajaOngkir (optional)

1. Get a key at [rajaongkir.com](https://rajaongkir.com).
2. Find the ID of the sender's district with the destination search in their API.
3. Set `RAJAONGKIR_API_KEY` and `RAJAONGKIR_ORIGIN_ID`.

Answers are cached for a day to save quota. If the service fails or the quota runs out, the calculator goes back to estimates.
