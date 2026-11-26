# Rehman Stores POS

A point-of-sale and shop-management system for a neighbourhood general store: fast counter billing, live stock, customer udhaar (credit), reports and role-based access.

**Author:** Hina Ayoub (Full-Stack Developer)

![Dashboard](PDF/screenshots/02-dashboard.png)
![New Sale](PDF/screenshots/03-new-sale.png)

## Features
- **Fast billing:** search or tap products, change quantity, discount %, GST %, and pay by Cash, UPI, Card or Udhaar
- **Printable receipts** with an auto-generated bill number (`RS-YYMMDD-NNN`)
- **Stock control:** stock reduces after every sale, overselling is blocked, low-stock warning at 5 or fewer
- **Products, categories and inventory** management with restock history
- **Customers and udhaar:** balances update on credit bills and reduce when a payment is received
- **Sales history and reports:** date filters, daily and monthly totals, top items, CSV export
- **Roles:** admin (everything) and cashier (billing only)
- **Bonus:** dark mode and a responsive layout for phone, tablet and desktop

## Tech stack
| Part | Technology |
|---|---|
| Front end | React 19, React Router 7, Vite 8 |
| Back end | Node.js, Express 4 |
| Database | SQLite (better-sqlite3), transactions and constraints |
| Security | bcrypt password hashes, JWT in an httpOnly cookie |

## Demo accounts
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Cashier | `cashier` | `cashier123` |

## How to run it
Requirements: **Node.js 20 or newer** and npm.

```bash
cd Source_Code
npm install
npm run dev
```
Then open **http://localhost:5173** and sign in with a demo account.
The API runs on http://localhost:4000. The database is created and filled with demo data automatically on first start.

Run `npm run dev` **once**. Starting it twice gives a "port 4000 already in use" error.

**Single-port run:**
```bash
npm run build
npm start
```
Then open http://localhost:4000.

**Reset the demo data** (stop the server first):
```bash
npm run db:reset
```

## Billing rules
All money is stored as integer paise. Totals follow: subtotal, then discount, then GST, then total. The server recalculates every bill from its own prices, so the browser cannot change a price. Completed bills cannot be edited, only viewed and reprinted.

## Screenshots
| | |
|---|---|
| ![Login](PDF/screenshots/01-login.png) | ![Receipt](PDF/screenshots/11-receipt.png) |
| ![Products](PDF/screenshots/04-products.png) | ![Reports](PDF/screenshots/08-reports.png) |
| ![Dark mode](PDF/screenshots/13-dashboard-dark.png) | ![Mobile](PDF/screenshots/16-dashboard-mobile.png) |

## Project structure
```
Rehman_Stores_POS_Project/
├── Source_Code/    React client, Express server, SQLite database code
└── PDF/            Project documentation (PDF) and screenshots
```

Full details (architecture, database design, API reference, testing) are in `PDF/Rehman_Stores_POS_Documentation.pdf`.

No API keys or third-party services are used.
