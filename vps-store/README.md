## OrbitCloud VPS – Automated VPS Sales With UPI Payments

Production-ready VPS storefront powered by Next.js App Router, Prisma, SQLite, and Razorpay UPI.

- Marketing site with dynamic plan cards, features, FAQs, and lead sections.
- Checkout flow with plan selection, billing cycle toggle, customer details form, and Razorpay checkout for UPI, cards, and net-banking.
- Payment verification endpoint + Razorpay webhook handling to sync paid/failed statuses automatically.
- Admin console with authentication, plan management (CRUD), order tracking, manual status overrides, and internal notes.

---

## 1. Prerequisites

- Node.js 18.18+ / 20+
- npm 9+
- Razorpay account (test or live) with API keys + webhook secret

Optional: replace SQLite with Postgres/MySQL by updating `DATABASE_URL` and running migrations again.

---

## 2. Environment Variables

Copy `.env.example` and fill real values:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Prisma datasource (defaults to SQLite file) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay REST API credentials |
| `RAZORPAY_WEBHOOK_SECRET` | Secret configured on Razorpay dashboard for webhooks |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials for admin console login |
| `ADMIN_SESSION_SECRET` | Random 32+ char string to sign session tokens |
| `ADMIN_SESSION_DURATION_MS` | Optional; overrides default 12h admin session |

---

## 3. Install & Bootstrap

```bash
npm install
npx prisma migrate dev      # creates SQLite schema
npm run db:seed             # loads sample VPS plans
npm run dev                 # starts http://localhost:3000
```

You can open `npx prisma studio` in another terminal to inspect plans and orders visually.

---

## 4. Razorpay Integration Checklist

1. Create Razorpay test keys → set `RAZORPAY_KEY_ID/SECRET`.
2. In Razorpay dashboard, add webhook URL pointing to:
   - `https://<your-domain>/api/payments/webhook`
   - Events: `payment.captured`, `payment.failed`, `order.paid`, `order.payment.failed`
   - Secret must match `RAZORPAY_WEBHOOK_SECRET`
3. For UPI QR/Intent on checkout ensure autopay is enabled in Razorpay settings if required.
4. Deploy behind HTTPS so Razorpay script loads without warnings.

---

## 5. Admin Console

- Visit `/admin/login`
- Sign in with `ADMIN_EMAIL` + `ADMIN_PASSWORD`
- `/admin` dashboard shows revenue, recent orders
- `/admin/plans` provides full CRUD and toggle to hide/show plans
- `/admin/orders` lets you search, filter, change statuses, and append internal notes

All admin routes are protected by middleware reading the signed cookie `admin-auth`.

---

## 6. Code Structure Highlights

- `src/app/(public)/*` – marketing pages, checkout, thank-you screens
- `src/app/(admin)/admin/(dashboard)/*` – authenticated admin UX
- `src/app/api/*` – plan/order/payment REST endpoints + Razorpay webhook
- `src/lib/*` – Prisma singleton, authentication helpers, Razorpay client, zod validators
- `prisma/*` – schema, migrations, seed script

---

## 7. Useful Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` / `npm run start` | Production build + serve |
| `npm run lint` | ESLint (Next.js config) |
| `npm run prisma:migrate` | Create/apply new migrations |
| `npm run db:seed` | Populate VPS plans (uses `tsx`) |

---

## 8. Deployment Notes

- For production, point `DATABASE_URL` to a managed Postgres/MySQL instance.
- Configure environment variables on the hosting provider (Vercel, Render, Fly, etc.).
- Ensure webhook URL is publicly reachable and secured via HTTPS.
- Schedule periodic jobs if you need to reconcile Razorpay settlements beyond webhooks.
- Consider adding rate limiting (middleware) and audit logging for admin endpoints before going live.

---

Happy shipping! 🚀 Feel free to tailor the UI copy, plan data, and provisioning hooks to your infrastructure. Let the SRE/onboarding team wire real provisioning scripts inside the `/api/orders` flow once payment is marked `PAID`.
