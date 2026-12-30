# Setup

Each part works on its own. Without keys the site still runs, with shipping estimates and a sample dashboard.

Put local values in `.env.local`. On Vercel, add them under **Project > Settings > Environment Variables**. Never commit them.

## 1. Owner login

| Variable | Value |
|---|---|
| `SITE_URL` | The site address without a trailing slash, for example `https://bayhaqie-bumbu.vercel.app`. If the address changes, also change `SITE` in [`src/lib/site.ts`](../src/lib/site.ts), which search and sharing links use |
| `DASHBOARD_PASSWORD_1`, `_2`, `_3` | One to three passwords, each at least 12 characters. Any of them opens the dashboard. Shorter ones are ignored |
| `SESSION_SECRET` | At least 32 random characters |
| `CRON_SECRET` | Random text. Vercel sends it with the daily jobs |

If no password is long enough, or the secret is too short, the dashboard stays on sample data. Changing any password signs everyone out.

To make a random value: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## 2. Database

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/schema.sql`](../supabase/schema.sql) and run it once.
3. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (`sb_secret_...`) from the project's settings. The older `SUPABASE_SERVICE_ROLE_KEY` also works. The publishable key is not used.

The secret key can read and write everything, so it is only used on the server.

## 3. Shopee

Create the app first:

1. Sign in at [open.shopee.com](https://open.shopee.com) and open **Console > App Management > App List**.
2. If the console asks for a developer profile, choose **Shopee Seller**, verify the shop's seller account, and pick **Individual Seller** or **Registered Business Seller**. The type can't be changed later. Shopee reviews the profile first.
3. Select **Create App**. For the category choose **Seller In House System**, meaning a system the seller uses for their own shop. Fill in a name, description and logo. For the redirect URL domain, enter the site's address. The test and live apps have separate redirect domains: for a test on your own computer, set the **test** one to `http://localhost:3000`. If they don't match, Shopee answers "The domain of redirect is not consistent with the Redirect URL Domain declared in console".
4. The app starts with **test** keys, which only work with sandbox shops. To get **live** keys, select **Go Live** on the app and submit the form. Shopee reviews it.
5. In the form's **Declaration of IT Assets**, select **IP address(es) unavailable** and give the reason: the site runs on Vercel, whose outgoing IP addresses change. Shopee prefers fixed addresses and may ask for this declaration again from time to time. Don't enter a guessed address. If the dashboard later shows `source_ip_undeclared`, Shopee is refusing calls from undeclared addresses, and the sync needs a server with a fixed IP address.

Labels can differ by country and may change. Shopee decides who qualifies, and individual sellers may be refused in some countries.

Then connect the shop:

1. Copy the live Partner ID and Partner Key from the app's page.
2. Check that the live redirect URL domain matches `SITE_URL`.
3. Set `SHOPEE_PARTNER_ID`, `SHOPEE_PARTNER_KEY` and `SHOPEE_SHOP_ID`. With test keys, set `SHOPEE_ENV=sandbox` and put the test shop's number in `SHOPEE_TEST_SHOP_ID` (**Console > Tools > Test Account-Sandbox**). The dashboard then shows a test label, and product pages show no price. Change it back to `live` with the live keys. The Shop ID is the first number in any product link of the shop: `...-i.SHOPID.ITEMID`. Pasting that whole last part also works.
4. Optional: `SHOPEE_SYNC_FROM=2025-01-01` sets how far back order history goes. The default is 1 January last year. Set it before the first sync; to change it later, delete that shop's row in `shopee_state` and sync again.
5. Open `/dasbor`, sign in, choose **Sambungkan Shopee** and approve with the shop's own seller account, not a main or sub-account.
6. Choose **Perbarui data**. The first run reads the history in steps. If it stops, press it again and it continues where it left off.

After that, Vercel Cron syncs every day at about 01:00 WIB ([`vercel.json`](../vercel.json)).

If the partner key is ever reset, repeat-buyer counts start again, because buyers are stored as codes made with that key.

### Keeping the free database awake

Supabase pauses a free project after about a week without enough database activity. A second daily job, `/api/keep-alive` at about 13:00 WIB, reads every table, so the database stays active even when the Shopee sync fails. It needs `CRON_SECRET`. It can't wake a project that is already paused: restore that one in the Supabase dashboard.

### Access

The app only reads data. It needs access to orders, payments, products, returns, shop information and account health.

### Prices on product pages

A product page shows the Shopee price and stock when the Shopee item's **parent SKU** equals the product ID on this site, such as `asam_kandis`. The IDs are in [`src/lib/data.ts`](../src/lib/data.ts). Items without a matching SKU show no price.

## 4. RajaOngkir (optional)

1. Get a key at [rajaongkir.com](https://rajaongkir.com).
2. Find the sender's ID with the destination search in their API. This is RajaOngkir's own number, not a postcode.
3. Set `RAJAONGKIR_API_KEY` and `RAJAONGKIR_ORIGIN_ID`.

Answers are cached for a day to save quota. If the service fails or the quota runs out, the calculator goes back to estimates.
