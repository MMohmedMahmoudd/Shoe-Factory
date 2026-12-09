# Abdelrahman Factory

Footwear factory ERP: shoe models and bills of materials, size-run planning, raw materials,
production floor, quality control, finished goods, wholesale orders and piece-rate payroll.

Next.js (App Router) · TypeScript · Tailwind · Supabase · Arabic, right to left · light and dark.
All money is in Egyptian pounds.

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the project's **SQL Editor**, run these files in order:
   1. `supabase/migrations/20261208000001_schema.sql`
   2. `supabase/migrations/20261208000002_functions.sql`
   3. `supabase/migrations/20261208000003_security.sql`
   4. `supabase/migrations/20261209000001_colorway_colors.sql`
   5. `supabase/migrations/20261209000002_size_range.sql`
   6. `supabase/migrations/20261209000003_factory_name.sql`
   7. `supabase/migrations/20261209000004_one_size.sql`
   8. `supabase/migrations/20261210000001_accountant_role.sql` — run it **alone** (a new enum value
      cannot be used in the transaction that adds it)
   9. `supabase/migrations/20261210000002_accounts.sql` — accounts, ledger and expense categories
   10. `supabase/seed.sql` — optional demo data, only on an empty database
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon (publishable) key
   from **Project Settings → API**. Never use the `service_role` key.
4. Start the app:

   ```bash
   npm install
   npm run dev
   ```

5. Open http://localhost:3000 and **create the first account — it becomes the administrator.**
   Do this immediately after setup. Later accounts wait until an administrator activates them
   in **Settings → Users**.

If Supabase email confirmation is on (the default), confirm the email before signing in.

## Roles

Administrators and managers can do everything. Only administrators manage users.

| Role       | Can change                                          |
| ---------- | --------------------------------------------------- |
| production | Models, BOM, colorways, size plans, batches, lines  |
| quality    | Inspections                                         |
| warehouse  | Materials, suppliers, stock, dispatch               |
| sales      | Customers, orders, payments                         |
| payroll    | Employees, daily output, payroll runs               |
| viewer     | Nothing (read only; no payroll or payment data)     |

## Business rules enforced by the database

- Material and finished-goods balances never go below zero. Material stock changes only through
  receipts, issues and batches, each leaving a movement record.
- Launching a batch can issue its materials from the BOM; cancelling it during cutting returns them.
- A batch is completed only after a passed finishing inspection; good pairs enter finished stock.
- An order can be edited only while pending. Dispatch deducts finished stock.
- Payments cannot exceed the order total including VAT.
- A payroll run locks the days it pays, and each day keeps the piece rate it was recorded with.

## Keeping Supabase egress low

- Data is cached for 5 minutes and is not refetched on tab switches. A page left open does not
  update by itself; reload it to see other people's changes.
- A write refetches only what it changes. The groups are in `src/shared/lib/queries.ts`; add a
  new screen there when it reads a table that others write.
- The orders and production screens load every open record and only the most recent closed ones
  (300 rows).

## Deploying to Cloudflare Pages

The build is a static site, so no server or Worker is needed.

- Framework preset: Next.js (Static HTML Export)
- Build command: `npx next build`
- Build output directory: `out`
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. They
  are compiled into the app, so redeploy after changing them.

In Supabase, set **Authentication → URL Configuration → Site URL** to the deployed address.
Row level security is what protects the data, so keep the security migration applied.

## Structure

```
src/
├── app/        routes only; each page renders a feature
├── features/   one folder per business area: components, hooks, services, types
├── shared/     generic UI, hooks and helpers
├── i18n/       the Arabic messages provider
└── messages/   <namespace>/ar.json
supabase/       migrations, demo data, database tests
```

Data flows component → hook → `*.service.ts` → `*.api.ts` → Supabase.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
npm run test:db   # migrations + business rules + row level security, in an in-memory Postgres
```

`design/` holds the original HTML mockups for reference.
