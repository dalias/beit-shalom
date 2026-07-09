# Congregation Beit Shalom

A complete website for **Congregation Beit Shalom**, a warm, egalitarian synagogue in Albany, New York. The site handles membership, events and ticketing, lifecycle celebrations, hall rental, donations, and a Judaica gift shop.

**Live site:** https://beit-shalo-7b4f4695-dali254.wix-site-host.com

It is built as a **Wix Headless (managed) Astro** app: the frontend is authored in Astro + React islands and hosted on Wix, while all business logic — commerce, events, memberships, bookings, forms, and content — is powered by **Wix Business Solutions** through the Wix SDK. On managed Astro, authentication is ambient (no client/OAuth wiring in app code); server components and `src/pages/api/*` routes call the SDK directly, and interactive flows run in React islands.

---

## Tech stack

- **[Astro 5](https://astro.build/)** (SSR, `output: "server"`) hosted on Wix via `@wix/astro`
- **React islands** for interactive flows (cart, ticket picker, subscribe, hall calculator, forms)
- **Wix SDK** (`@wix/sdk`) + per-solution packages (see below)
- **Wix CLI** for build & release (`wix build`, `wix release`)

---

## Wix Business Solutions used

| Business solution | SDK package(s) | What it powers | Pages that use it |
|---|---|---|---|
| **Pricing Plans** | `@wix/pricing-plans` | Yearly membership tiers (Individual, Family, Senior) and each member's own subscription status | `/membership`, `/account` |
| **Wix Events** | `@wix/events` (+ `@wix/redirects`) | Community events, free RSVP and paid ticketing, and the seasonal High Holiday seat sales | `/events`, `/events/[slug]`, `/high-holidays`, `/event-confirmation`, home page (upcoming-events preview) |
| **Wix Stores** | `@wix/stores` (+ `@wix/ecom`, `@wix/redirects`) | The Judaica gift-shop catalog **and** the "Ways to Give" donation catalog (Tzedakah, Kiddush sponsorship, Yahrzeit plaque, tribute gift), sharing one cart and secure checkout | `/shop`, `/shop/[slug]`, `/give` |
| **eCommerce** | `@wix/ecom`, `@wix/redirects` | The shared cart, checkout, and hosted-checkout redirect that every Stores/Events purchase completes through | cart API routes, `/shop`, `/give`, ticketed events |
| **Wix Forms** | `@wix/forms` | Lead capture — lifecycle, hall-rental, and tribute inquiries (plus a general contact form) | `/lifecycle`, `/hall`, `/give` |
| **Wix Bookings** | `@wix/bookings` | Consultation services provisioned in the backend (Bar/Bat Mitzvah, Wedding, and Simcha Hall tour). Requests are captured via Wix Forms and scheduled by staff follow-up. | backing `/lifecycle`, `/hall` |
| **Members Area / Members** | `@wix/members` | Member sign-up / log-in / log-out (built-in `/api/auth/*` routes), member-only page gating, and reading the current member | `/account`, `/lifecycle` (gated), `/membership` (subscribe is login-gated), site header |
| **Wix CMS (Wix Data)** | `@wix/data` | Editable content collections — prayer times, news, the Yahrzeit memorial wall, and hall packages/gallery | home page, `/hall`, `/give` |

> Media (images) are resolved through `media` from `@wix/sdk`. Main/list pages receive Wix's automatic SEO tags.

### CMS collections

| Collection | Fields | Rendered on |
|---|---|---|
| `PrayerTimes` | `dayLabel, shacharit, mincha, maariv, candleLighting, notes` | home page (weekly zmanim table) |
| `News` | `title, date, summary, body, category` | home page (Latest News carousel) |
| `HallPackages` | `packageName, description, standardRate, memberRate, capacity, includes` | `/hall` (pricing calculator) |
| `HallGallery` | `title, description, sortOrder, image` | `/hall` (photo gallery) |
| `YahrzeitWall` | `englishName, hebrewName, yahrzeitDate, dedication, section` | `/give` (memorial wall) |

### Forms

| Form | Placed on |
|---|---|
| Lifecycle Event Inquiry | `/lifecycle` |
| Hall Rental Inquiry | `/hall` |
| Tribute Dedication | `/give` |
| Contact Us | provisioned in the backend |

---

## Pages

| Route | Description | Solutions |
|---|---|---|
| `/` | Home — hero, weekly prayer-times calendar, Latest News carousel, upcoming-events preview | CMS, Events |
| `/membership` | Membership portal — benefits and the plans grid with login-gated "Join" | Pricing Plans, Members |
| `/events` | Listing of upcoming events | Events |
| `/events/[slug]` | Event detail with ticket picker (paid) or RSVP (free) | Events, eCommerce |
| `/high-holidays` | Rosh Hashanah & Yom Kippur seat sales for guests/non-members | Events, eCommerce |
| `/event-confirmation` | Post-checkout confirmation | Events |
| `/lifecycle` | **Member-only** — Bar/Bat Mitzvah & wedding info + inquiry form | Members (gate), Forms, Bookings |
| `/hall` | Simcha hall — photo gallery, member/standard pricing calculator, availability note, inquiry form | CMS, Forms, Bookings |
| `/give` | Donation center — Tzedakah, Kiddush sponsorship, Yahrzeit plaque, tribute gifts + tribute form + memorial wall | Stores, eCommerce, Forms, CMS |
| `/shop` | Judaica gift shop grid with cart & checkout | Stores, eCommerce |
| `/shop/[slug]` | Product detail with add-to-cart | Stores, eCommerce |
| `/account` | **Member-only** — welcome, membership status, quick links, log out | Members, Pricing Plans |

### API routes (server-side)

| Route | Purpose |
|---|---|
| `POST /api/forms/submit` | Submit any Wix Form (keyed by field `target`) |
| `POST /api/cart/add`, `GET /api/cart`, `POST /api/cart/checkout` | Cart operations + hosted-checkout redirect (shared visitor session) |
| `POST /api/membership/subscribe` | Login-gated plan order (`createOnlineOrder`) |
| `/api/auth/login`, `/api/auth/logout` | Built-in Wix member auth (provided by `@wix/astro`) |

---

## Project structure

```
src/
├── components/        React islands + Astro partials
│   ├── Header.astro / Footer.astro
│   ├── Storefront.tsx        (grid + cart drawer + checkout)
│   ├── EventRegistration.tsx (ticket picker / RSVP)
│   ├── SubscribePlan.tsx     (membership join)
│   ├── HallCalculator.tsx    (member vs standard rates)
│   └── FormEmbed.tsx         (generic Wix Forms embed)
├── layouts/Layout.astro
├── lib/                wix.ts (media/money helpers), images.ts, catalog.ts
├── pages/              routes above + api/ endpoints
└── styles/global.css   design tokens
```

---

## Getting started

Requires **Node ≥ 20.11** and a logged-in Wix CLI (`npx @wix/cli@latest login`).

```bash
npm install --ignore-scripts   # --ignore-scripts avoids Astro's optional sharp native build
npm run dev                     # local dev server (wix dev)
npm run build                   # production build (wix build)
npm run release                 # publish to Wix hosting (wix release)
```

## Configuration & secrets

- `wix.config.json` links the project to its Wix site (`siteId`) and public OAuth app (`appId`). Both are **public** identifiers.
- The Wix **client secret** and other credentials live only in `.env.local`, which is **git-ignored** and never committed.

## Notes / known limitations

- **Payments** — completing a paid purchase (event tickets, shop, donations, membership dues) requires a premium plan with a connected payment method in the Wix dashboard. Free RSVPs need neither.
- **Storefront category split** — products are split into the gift-shop and donation sets by id in `src/lib/catalog.ts` because Catalog V3's category search filter was not reliably filtering this catalog; new products should be added to the relevant set.
- **Currency** — prices are formatted in USD in the UI; confirm the site's base currency is USD in the Wix dashboard so the hosted checkout matches.
