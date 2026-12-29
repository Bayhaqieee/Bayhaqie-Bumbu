# Bayhaqie Bumbu

Website and owner dashboard for a small spice distributor in East Jakarta: tamarind, rendang and gulai blends, and 18 dry spices. The site is in Indonesian and English. Every order is handled on WhatsApp, so there is no cart and no payment.

![Home page with an open padlock and floating spices](docs/images/beranda.jpg)

| Dry spices | Wholesale | Owner dashboard (sample data) |
|---|---|---|
| ![Animated spice posters](docs/images/rempah.jpg) | ![Wholesale request form](docs/images/grosir.jpg) | ![Shopee sales dashboard](docs/images/dasbor.jpg) |

## What it does

- **Shop pages:** packed products, dry spices, recipes, shipping, wholesale, about and contact. Buttons open WhatsApp with the message already written, including one that asks for real photos of an item.
- **2D animation:** a key opens a padlock, a delivery box unpacks on scroll, a tiger roars, and each dry spice has its own moving poster. The spices are drawn in code, so they bend, split and open.
- **Shipping:** live courier rates from RajaOngkir when a key is set, otherwise estimates with their sources listed.
- **Owner dashboard (`/dasbor`):** daily, monthly and yearly figures read from Shopee. It is behind a password and shows sample data until Shopee is connected.

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The site works without any keys: shipping uses estimates and the dashboard shows sample data.

To turn on the live parts, copy `.env.example` to `.env.local` and follow [docs/setup.md](docs/setup.md).

## Checks

| Command | What it checks |
|---|---|
| `npm run typecheck` | Types |
| `npm run lint` | Code style and React rules |
| `npm test` | Dashboard maths, login tokens, Shopee signing and sync |
| `npm run build && npm run test:e2e` | The real site in Chrome, against a fake Shopee and database |

## Documentation

- [Setup](docs/setup.md): Shopee, Supabase, RajaOngkir and Vercel
- [Dashboard](docs/dashboard.md): where each figure comes from
- [Architecture](docs/architecture.md): how the code is organised
- [Design](docs/design.md): colours, spice drawings and motion
- [Panduan pemilik](docs/panduan-pemilik.md): owner's guide, in Indonesian

## Built with

Next.js 16, React 19, TypeScript, GSAP, anime.js, Supabase and plain CSS.
