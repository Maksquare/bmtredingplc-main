# bmtradingplc — Official Portal (`https://bmtradingplc.com`)

Corporate catalog, engineering quote wizard, and operations portal for **bmtradingplc** (Safarian boards `03mm`–`12mm` & structural Plywood `16mm` / `18mm Special Product`), operating from **Central Ethiopia, Silte Zone/ስልጤ ዞን, Werabe City** and **Addis Ababa, Ayer Tena, Shamo Tower, 3rd Floor**.

---

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Local environment settings live in `.env` (gitignored; copy from `.env.example` on a fresh machine).

---

## Production Build & cPanel Packaging (`bmtradingplc.com`)

```bash
npx tsc --noEmit
npm run lint
npm run build
```

`npm run build` compiles with `next build --webpack` and executes `scripts/prepare-standalone.mjs` (`postbuild`), producing `.next/standalone/` with:
- Copied static assets (`.next/standalone/.next/static` and `.next/standalone/public`)
- Writable upload folders inside `.next/standalone/public/assets/uploads/` (served dynamically via `/assets/uploads/:path*` → `/api/assets/:path*`)
- Zero-dependency `.env*` loader (`__BMTRADING_STANDALONE_ENV_LOADER__`) and `HOSTNAME=0.0.0.0` injected into `.next/standalone/server.js`
- Copied `.env.production` (`https://bmtradingplc.com`, `CPANEL_STORAGE_MODE="local"`, gitignored)

### Deploying `.next/standalone/` to cPanel (`bmtradingplc.com`)

1. Set your real `SMTP_PASSWORD` (and optional `ADMIN_ACCESS_PASSWORD`) in `.env.production` and run `npm run build`.
2. Package the **contents inside** `.next/standalone/`:
   ```powershell
   tar.exe -a -cf "$HOME\Desktop\bmtrading-cpanel.zip" -C .next\standalone server.js package.json .next .env.production node_modules public
   ```
3. In **cPanel → File Manager**, open **Settings** (top-right gear) → check **Show Hidden Files (dotfiles)** → **Save**. Upload and extract `bmtrading-cpanel.zip` into your Node app root (e.g., `/home/<cpanel_user>/bmtradingplc`).
4. In **cPanel → Setup Node.js App**:
   - **Node.js version**: `20.x` or `22.x` LTS
   - **Application mode**: `Production`
   - **Application root**: `/home/<cpanel_user>/bmtradingplc`
   - **Application URL**: `bmtradingplc.com`
   - **Application startup file**: `server.js`
   - **Environment variables (Optional)**: `CPANEL_UPLOAD_DIRECTORY=/home/<cpanel_user>/bmt_uploads` to preserve uploads outside the app folder across redeploys.
   - Click **Restart**. *(Do not run "NPM Install" — `node_modules` is already bundled inside `.next/standalone`.)*
5. **Hybrid / Vercel Mode (Optional)**: If deploying frontend on Vercel instead of cPanel Node.js, upload `cpanel-storage/bm-cpanel-bridge.php` to `public_html/bm-cpanel-bridge.php` on `bmtradingplc.com` and set `CPANEL_STORAGE_MODE="remote_http"`. See [cpanel-storage/README.md](cpanel-storage/README.md).
