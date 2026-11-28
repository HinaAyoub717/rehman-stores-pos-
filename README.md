# Rehman Stores POS

**Author:** Hina Ayoub (Full-Stack Developer)

A complete, single-shop Point of Sale system for a neighbourhood general store:
fast billing, live stock control, customer credit (udhaar), sales reporting and
role-based access for an owner/admin and cashiers.

Built with **React + Vite** on the front end and **Express + SQLite** on the back end.

---

## 1. What it does

### Billing
- Search or scan a product, tap it into the current bill.
- Increase/decrease quantity, remove a line, clear the bill.
- Discount % and GST % (GST defaults to the rate saved in Settings).
- Payment: **Cash, UPI, Card or Udhaar** (udhaar requires a customer).
- Amounts always follow: **subtotal → discount → GST → total**, shown in ₹.
- Automatic bill numbers in the form `RS-YYMMDD-NNN`.
- Completing a bill saves the sale + items, **reduces stock** and writes a stock
  movement in one database transaction.
- A sale can never push stock below zero — the server checks and answers `409`
  before anything is written.
- Printable 80 mm-style receipt; completed bills are view/reprint only.

### Catalogue & stock
- Products: name, category, barcode, price, stock. Unique active name, soft delete.
- Categories: create/rename/delete (blocked while products use them).
- Inventory: stock value, low-stock alert at **≤ 5 units**, restock with note,
  and a movement history (opening stock / sale / restock / adjustment).

### Customers & udhaar
- Customer list with outstanding balance.
- Add/edit customer; delete blocked while an udhaar balance exists.
- "Receive payment" records a cash/UPI/card payment against the balance and keeps
  a payment history.

### Insights
- Dashboard: today's sales, bill count, items sold, average bill, low-stock list,
  last 7 days chart, payment split, top items, recent bills.
- Sales history: date range, payment filter, text search, pagination, totals.
- Reports: range presets, daily & monthly tables, payment split, top items,
  CSV export (UTF-8 with BOM so Excel opens it correctly).

### Admin & security
- Two roles: **admin** (everything) and **cashier** (New Sale + receipts only).
- Passwords hashed with bcrypt; login issues a signed JWT stored in an
  **httpOnly cookie** (never in localStorage).
- Every protected request re-checks the user in the database, so deactivating an
  account takes effect immediately.
- Guard rails: the last active admin cannot be demoted/deleted; you cannot
  demote, deactivate or delete yourself.
- Settings page controls shop name, address, phone, GSTIN, default GST % and the
  receipt footer, with a live receipt preview.

### Bonus
- Dark mode, remembered in `localStorage`.
- Responsive layout for desktop, tablet and phone (sidebar collapses to a drawer).
- Print stylesheet that prints only the receipt.

---

## 2. Tech stack

| Layer     | Choice                                             |
|-----------|----------------------------------------------------|
| Front end | React 19, React Router 7, Vite 8                   |
| Back end  | Node.js, Express 4                                 |
| Database  | SQLite via `better-sqlite3` (WAL mode, FKs on)     |
| Auth      | bcryptjs hashes + JSON Web Token in httpOnly cookie|
| Styling   | Hand-written CSS design system (no UI framework)   |
| Money     | Integer **paise** everywhere, formatted as ₹ in UI |

No external APIs, no payment gateway, no paid services. Everything runs offline
on one machine.

---

## 3. Folder structure

```
Rehman_Stores_POS_Project/
|-- Source_Code/
|   |-- client/                 # React app
|   |   |-- index.html
|   |   |-- public/favicon.svg
|   |   `-- src/
|   |       |-- api.js          # fetch wrapper + CSV download
|   |       |-- App.jsx         # routes
|   |       |-- main.jsx
|   |       |-- components/     # layout, icons, modal, shared UI, route guard
|   |       |-- context/        # auth, theme, toasts
|   |       |-- pages/          # 14 screens
|   |       |-- styles/global.css
|   |       `-- utils/format.js
|   |-- server/                 # Express API
|   |   |-- index.js            # app wiring, security headers, static serving
|   |   |-- db.js               # schema + seed trigger
|   |   |-- seed.js             # demo catalogue, customers, 21 days of bills
|   |   |-- reset.js            # delete the database file
|   |   |-- lib/                # auth, errors, money, settings, validation
|   |   |-- routes/             # one router per resource
|   |   `-- services/saleService.js
|   |-- package.json
|   |-- vite.config.js
|   |-- .env.example
|   `-- README.md
`-- PDF/
    |-- Rehman_Stores_POS_Documentation.html   # open → Print → Save as PDF
    `-- screenshots/
```

---

## 4. Run it

Requirements: **Node.js 20 or newer** (developed on Node 24) and npm.

```bash
cd Source_Code
npm install
npm run dev
```

- UI: <http://localhost:5173>
- API: <http://localhost:4000>

`npm run dev` runs the API (`node --watch`) and Vite together. Vite proxies
`/api` to port 4000, so there is no CORS setup to worry about.

### Demo accounts

| Role    | Username | Password    |
|---------|----------|-------------|
| Admin   | `admin`   | `admin123`  |
| Cashier | `cashier` | `cashier123`|

The first run creates the database and seeds demo data (27 products, 6
categories, 4 customers, ~21 days of bills). The login screen also shows these
hints.

### Production-style run (one port)

```bash
npm run build      # builds client into Source_Code/dist
npm start          # Express serves the API and the built UI on :4000
```

### Reset the demo data

Stop the server, then:

```bash
npm run db:reset   # deletes server/pos.db*
npm run dev        # next start re-creates + re-seeds
```

### Before zipping for submission

- Exclude `node_modules/` (it is large and machine-specific) — `.gitignore` already lists it.
- Keep `dist/` if you want a reviewer to run `npm start` immediately; otherwise they run
  `npm run build` once.
- Exclude `server/pos.db*` so the reviewer sees a clean auto-seeded demo (or keep it to ship
  the exact demo data).
- Never include a real `.env` or any secret. No API keys exist in this project.

---

## 5. Environment variables (all optional)

Copy `.env.example` to `.env` (or set them in your shell). Node's `--env-file`
is not used automatically; export them or use your process manager.

| Variable       | Default                              | Purpose                                   |
|----------------|--------------------------------------|-------------------------------------------|
| `PORT`         | `4000`                               | API/static server port                    |
| `JWT_SECRET`   | dev fallback constant                | **Set this in any real deployment**       |
| `COOKIE_SECURE`| `false`                              | `true` behind HTTPS (Secure cookie)       |
| `DB_FILE`      | `server/pos.db`                      | SQLite file path                          |

Keep secrets out of the repository — `.gitignore` already excludes `.env` and
the database files. No API keys are required by this project.

---

## 6. How money is handled

- Prices, totals and balances are stored as **integer paise** (`₹285.00` → `28500`).
- The server computes: `discount = round(subtotal × d%)`,
  `gst = round((subtotal − discount) × g%)`, `total = subtotal − discount + gst`.
  The UI previews the same formula, and the server recomputes it on save, so a
  tampered client cannot change what is charged.
- Sales store a snapshot (product name + price at the time of sale), so renaming
  or repricing a product never rewrites old bills.

---

## 7. API at a glance

All routes are JSON. Everything under `/api` requires a valid session and
returns `401` otherwise, except the health, public shop and auth routes.

| Method & path                    | Who    | What                                  |
|----------------------------------|--------|---------------------------------------|
| `POST /api/auth/login`           | public | Sign in, sets `rs_token` cookie       |
| `GET  /api/auth/me`              | public | Current user (or 401)                 |
| `POST /api/auth/logout`          | public | Clear cookie                          |
| `GET  /api/public/shop`          | public | Shop name/address + default GST       |
| `GET  /api/dashboard`            | admin  | Today + 7-day + low-stock summary     |
| `GET/POST/PUT/DELETE /api/products` | admin | Product CRUD (soft delete)         |
| `GET/POST/PUT/DELETE /api/categories` | admin | Category CRUD, delete guard     |
| `GET /api/inventory`             | admin  | Stock list, summary, low filter       |
| `POST /api/inventory/:id/restock`| admin  | Add stock + movement                  |
| `GET /api/inventory/:id/movements` | admin | Last movements                      |
| `GET/POST /api/customers`        | auth   | List/search, add (cashier allowed)    |
| `PUT/DELETE /api/customers/:id`  | admin  | Edit / delete (blocked if udhaar)     |
| `GET/POST /api/customers/:id/payments` | admin | Payment history / record payment |
| `POST /api/sales`                | auth   | Create a bill (transactional)         |
| `GET /api/sales`                 | admin  | History with filters + pagination     |
| `GET /api/sales/:id`             | auth   | One bill with items (receipt)         |
| `GET /api/reports/overview`      | admin  | Range summary, daily, monthly, tops   |
| `GET /api/reports/sales.csv`     | admin  | CSV export                            |
| `GET/PUT /api/settings`          | admin  | Shop settings                         |
| `GET/POST/PUT/DELETE /api/users` | admin  | User admin with guard rails           |

Errors are always `{ "message": "..." }` with a meaningful status code
(`400` bad input, `401` not signed in, `403` wrong role, `404` missing,
`409` conflict such as not enough stock).

---

## 8. Screens

Login · Dashboard · New Sale · Receipt · Products · Add/Edit Product · Categories ·
Inventory · Customers & Udhaar · Sales History · Reports · Settings · Users · 404.

`PDF/screenshots/` holds captures of the running app.

---

## 9. Things this project deliberately does not do

- No real payment gateway (Cash/UPI/Card are recorded as payment *methods* only).
- No multi-shop/tenant support; it is one shop, one database.
- No GST filing or e-invoice integration.
- Completed bills cannot be edited or deleted from the UI or API (view/reprint only),
  matching the brief.

---

## 10. Troubleshooting

| Symptom | Fix |
|---|---|
| `better-sqlite3` install fails on Windows | Install "Desktop development with C++" from Visual Studio Build Tools, then `npm install` again (prebuilt binaries usually avoid this). |
| Port 4000 or 5173 busy | Set `PORT=4100` (and update `vite.config.js` proxy) or stop the other process. |
| UI loads but API calls fail | Make sure `npm run dev` (both processes) is running, or that `npm start` was used after `npm run build`. |
| Want a clean demo again | Stop the server, `npm run db:reset`, start again. |
| Receipt prints the whole page | Use the **Print receipt** button; the print stylesheet hides everything except the receipt. |
| CSV opens as one column in Excel | It is saved with a UTF-8 BOM; open directly from Excel's file picker, not a text preview. |
