# cPanel Storage Architecture for bmtradingplc (`bmtradingplc.com`)

This directory contains production storage and Apache hardening tools for storing all uploaded media files (Safarian & Plywood photos, certificates, and PDF spec sheets) on your **`bmtradingplc.com` cPanel hosting account**.

---

## Option 1: Direct cPanel Node.js App (`CPANEL_STORAGE_MODE="local"` — Recommended)

When running Next.js (`server.js`) directly on **`bmtradingplc.com`** cPanel Node.js App Selector:

1. Keep these values in `.env.production`:
   ```env
   CPANEL_STORAGE_MODE="local"
   CPANEL_UPLOAD_DIRECTORY="./public/assets/uploads"
   CPANEL_PUBLIC_ASSET_BASE_URL="/assets/uploads"
   ```
   *(Or point `CPANEL_UPLOAD_DIRECTORY=/home/<cpanel_user>/bmt_uploads` in cPanel Node.js Environment Variables to keep uploads outside the app folder across redeploys.)*
2. Runtime uploads save directly to disk and are served dynamically via `/assets/uploads/:path*` → `/api/assets/:path*`.

---

## Option 2: Remote cPanel PHP Bridge (`CPANEL_STORAGE_MODE="remote_http"`)

Use this mode if Next.js is hosted on **Vercel / external cloud** while ALL website images and uploaded assets are stored on and served from **`https://bmtradingplc.com/`** cPanel disk:

1. Log in to **cPanel → File Manager** for `bmtradingplc.com` and open **`public_html/`**.
2. Upload `cpanel-storage/bm-cpanel-bridge.php` into **`public_html/bm-cpanel-bridge.php`**.
3. Open `public_html/bm-cpanel-bridge.php` and set `$BRIDGE_SECRET` to match `CPANEL_REMOTE_API_SECRET`.
4. Ensure `public_html/` allows PHP execution and `0755` permissions.
5. **Upload all existing website images to cPanel** with one command from your local workspace (or click **"Sync Website Images to cPanel"** in Admin → **Media & Assets**):
   ```bash
   npm run cpanel:upload-images
   ```
   This uploads all product and company photos into `public_html/assets/uploads/{products,company}/` and verifies `HTTP 200` on every URL (`https://bmtradingplc.com/assets/uploads/...`).
6. Configure your Vercel / external host environment variables:
   ```env
   CPANEL_STORAGE_MODE="remote_http"
   CPANEL_REMOTE_UPLOAD_URL="https://bmtradingplc.com/bm-cpanel-bridge.php"
   CPANEL_REMOTE_API_SECRET="<same-secret-as-bm-cpanel-bridge.php>"
   CPANEL_REMOTE_PUBLIC_BASE_URL="https://bmtradingplc.com/assets/uploads"
   ```
