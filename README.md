# Neurogenx Provider Portal

A self-service portal for healthcare providers to reorder NGX equipment and
supplies, place custom orders, manage their subscription, and access
practice-marketing materials and clinical documents.

> Runs end-to-end with **zero external services** in demo mode (in-memory
> provider, no auth, no DB, simulated checkout). Configure Supabase to flip
> to a real auth + database backend.

---

## Tech stack

| Layer        | Tools                                                          |
| ------------ | -------------------------------------------------------------- |
| **Frontend** | React 18, JavaScript, Vite, React Router                       |
| **Auth**     | Supabase Auth (real) / localStorage (demo)                     |
| **Data**     | Supabase Postgres (real) / in-memory fixtures (demo)           |
| **UI**       | Hand-rolled CSS with design tokens, Lucide icons               |
| **Deploy**   | Netlify-ready (static SPA build via Vite)                      |

## Features

- **Provider dashboard** — order summary stats, recent orders, and quick
  actions for the most common provider workflows.
- **Reorder Supplies** — categorized catalog (electrodes, cables, cart parts,
  supplements) with quantity selection, cart, and a checkout flow.
- **Order History** — searchable, filterable list of past orders with
  expandable line-item detail and tracking numbers.
- **Custom Orders** — request form for non-catalog items.
- **Marketing Materials & Documents** — downloadable resources for the
  practice (forms, brochures, social assets).
- **Account Settings** — practice profile, contact info, subscription status,
  password reset (delegates to Supabase Auth).
- **Demo-mode boundaries** — every paid integration has a clean fallback so
  the portal is runnable end-to-end with one `npm run dev`.

## Quick start

The whole portal runs locally without any external accounts.

```bash
npm install
npm run dev
# → http://localhost:5173
```

Sign in at `/login` with **`demo@neurogenx.com` / `demo123`** to enter the
demo provider profile.

To connect a real Supabase project, copy `.env.example` to `.env.local` and
set:

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your anon key>
```

The portal auto-detects whether real credentials are configured. Without
them, it stays in demo mode and uses `localStorage` for session state.

## Project layout

```
src/
  App.jsx                React Router root + protected route guard
  main.jsx               Vite entry point
  App.css                Design tokens + layout / component styles
  context/
    AuthContext.jsx      Supabase + demo-mode auth (signIn, signOut, profile)
  components/
    Layout.jsx           Sidebar + main content shell
  pages/
    Dashboard.jsx        Provider overview (stats, recent orders, quick actions)
    SuppliesPage.jsx     Catalog + cart + checkout
    OrderHistoryPage.jsx Searchable order history with expandable line items
    CustomOrderPage.jsx  Custom-request form
    MarketingPage.jsx    Marketing materials library
    DocumentsPage.jsx    Clinical documents & forms
    AccountPage.jsx      Practice profile + subscription + security
    LoginPage.jsx        Email/password sign-in
```

## Demo mode details

| Service     | Without credentials                                         | Trigger to switch to real                       |
| ----------- | ----------------------------------------------------------- | ----------------------------------------------- |
| Auth        | localStorage-backed demo user (Dr. Sarah Mitchell)          | Set `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` |
| Database    | In-memory fixtures (catalog, order history are static data) | Same as above; profile/orders persist via Supabase |
| Checkout    | Simulated success alert                                     | Wire `handleCheckout` in `SuppliesPage.jsx` to a backend Stripe Checkout endpoint |

## License

[MIT](./LICENSE) — feel free to use any part of this as a reference.
