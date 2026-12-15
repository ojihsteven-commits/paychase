# Paychase

**Run your business. Get paid. Grow.** An offline-first web app (PWA) for Nigerian small businesses: who owes you and how much, receipts and invoices, reminders on WhatsApp/SMS, and — on paid plans — catalogue, quotations, sales history, stock, staff logins and Paystack payments.

Live app (GitHub Pages): https://ojihsteven-commits.github.io/paychase/

## Layout
| Path | What it is |
|---|---|
| `index.html` | The whole app, built from `source/` (this is what GitHub Pages serves) |
| `sw.js` | Offline cache — bump `CACHE` on every release |
| `manifest.webmanifest`, `icon*` | Install to home screen |
| `source/0-qr.js` | QR code generator (Kazuhiko Arase, MIT licence) |
| `source/1-core.js` … `4-actions.js` | Free notebook: ledger, views, sale/payment flows, receipts, backup |
| `source/5-pro.js` | Plans, catalogue, quotations, sales history, stock, desktop sidebar |
| `source/6-cloud.js` | Accounts, sync, team/roles, commissions, Paystack links |
| `source/app.css` | All styles |
| `supabase/functions/` | Edge Functions: `payreq-create`, `pay`, `paystack-webhook`, `subscribe` |

## Build
```
python3 source/build.py      # writes index.html
```
Then bump the cache name in `sw.js`, commit and push. GitHub Pages redeploys in about a minute.

## Backend
Supabase project `paychase` (eu-west-2). Database schema, row-level security and RPCs live in the project's migrations. Secrets (Paystack secret key) are Edge Function secrets — never in this repository. The publishable key in `6-cloud.js` is safe to be public.

## Money rules
Amounts are whole kobo integers. Records are append-only; balances are always derived. Total sales = paid + still owing. A payment counts only when the owner confirms it, or when Paystack's verified webhook does.
