# DM CREATIONS — Customized Photo Frames & Personalized Gifts

A full-stack luxury e-commerce application for **DM CREATIONS**, built with React, TypeScript, Tailwind CSS, Express, and SQLite (`node:sqlite`), along with a PostgreSQL/Supabase migration schema in [`supabase/schema.sql`](supabase/schema.sql).

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run in development (API + Vite frontend):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

3. **Run in production:**
   ```bash
   npm run build
   npm start
   ```

## Administrator Setup & Store Configuration

- Visit `/admin` on first launch (when no administrator account exists yet) to create your store administrator account securely, or set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`.
- Inside **Admin Dashboard → Inquiries & Settings**, configure your real Business Email, WhatsApp Number, Instagram URL, Studio Address, Hours, and Merchant UPI ID.
- Inside **Admin Dashboard → Products**, edit or replace the initial sample catalog items and starter prices.
- **Online Payment Gateway** activates only when `PAYMENT_GATEWAY_PROVIDER`, `PAYMENT_GATEWAY_KEY_ID`, and `PAYMENT_GATEWAY_KEY_SECRET` are configured in `.env`.
