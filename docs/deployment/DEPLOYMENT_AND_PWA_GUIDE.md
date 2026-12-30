# HOD Realty v2 — Complete Deployment & PWA Guide

## 1. Architecture & Target Cost (₹0/year)
```text
Installed PWA / Browser (Cloudflare Pages - ₹0/yr, Free SSL)
          │
          ▼ HTTPS API
Spring Boot 3.3.4 / Java 21 (Oracle Cloud Always Free VM - ₹0/yr)
          │
          ▼ TLS
MongoDB Atlas M0 Free Tier (512 MB - ₹0/yr)
```
- **Free-Tier Limits:**
  - **Oracle Cloud Always Free:** 1–4 OCPU (ARM Ampere or AMD Micro), 1 GB–24 GB RAM. Configured JVM `-Xms256m -Xmx512m` fits comfortably.
  - **MongoDB Atlas M0:** 512 MB storage, shared RAM, max 500 connections. Restrict Network Access to the Oracle VM's static public IP.
  - **Cloudflare Pages:** Free unlimited bandwidth, automatic HTTPS, instant rollbacks.
  - **Gmail SMTP:** Up to ~500 emails/day on standard Gmail accounts.

## 2. Backend Deployment (Oracle Cloud Always Free)
1. Install Java 21, `mongodb-database-tools` (`mongodump` / `mongorestore`), and Nginx on Ubuntu.
2. Copy `deploy/systemd/hod-realty.service` to `/etc/systemd/system/hod-realty.service`.
3. Create `/opt/hod-realty/.env` from `.env.example` with production secrets (`chmod 600 /opt/hod-realty/.env`).
4. Copy `deploy/nginx/hod-realty.conf` to `/etc/nginx/sites-available/hod-realty` and enable TLS via Certbot (`sudo certbot --nginx -d api.yourdomain.com`).
5. Enable auto-restart & start:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now hod-realty
   curl -fsS http://127.0.0.1:8080/actuator/health
   ```

## 3. Frontend Deployment (Cloudflare Pages)
1. Connect GitHub repository to Cloudflare Pages or use `.github/workflows/ci-cd.yml`.
2. Build command: `cd frontend && npm ci && npm run build`
3. Output directory: `frontend/dist`
4. Environment variables: `VITE_API_BASE_URL=https://api.yourdomain.com/api`, `VITE_APP_VERSION=2.1.0`.

## 4. PWA Installation Instructions
- **Android (Chrome):** Open the app URL → tap **Install App** on the login banner or Settings → Application, or Chrome menu (⋮) → **Install app**.
- **iPhone / iPad (Safari):** Open the app URL in Safari → tap **Share** → **Add to Home Screen** → **Add**.
- **Windows / macOS (Chrome / Edge):** Click the **Install** icon in the address bar or use **Install App** on the login screen.

## 5. Offline-Readable, Online-Write Architecture
- **Cached for Offline Read:** Dashboard summaries, properties, rooms, active tenants, recent collections, and tenant profile/dues/history/electricity/deposit (stored in per-user/per-org namespaced IndexedDB with 7-day retention).
- **Online Required:** Payment collection, tenant/property/room edits, meter readings, bill generation, reminders, and backups are blocked while offline so financial writes are never queued blindly.
- **Security:** Offline IndexedDB namespaces are cleared automatically on logout.

## 6. PWA Automatic Updates & Version Management
- **Semantic Versioning (`MAJOR.MINOR.PATCH`):**
  - `MAJOR`: Breaking API or schema changes.
  - `MINOR`: New features.
  - `PATCH`: Bug fixes.
- **Release Metadata (`frontend/public/version.json`):**
  Contains `version`, `buildNumber`, `releaseDate`, `minimumSupportedVersion`, `criticalUpdate`, and `releaseNotes`. GitHub Actions injects `VITE_APP_VERSION` and `VITE_BUILD_NUMBER` into `version.json` on each build.
- **Cache Headers:**
  - `frontend/public/_headers` (Cloudflare Pages) and `PwaCacheHeaderFilter.java` (Spring Boot) serve `/index.html`, `/sw.js`, `/registerSW.js`, `/push-sw.js`, `/version.json`, and `/manifest.webmanifest` with `Cache-Control: no-cache, no-store, must-revalidate` so outdated shells are never pinned.
  - `/assets/*` hashed bundles are cached with `immutable` (`max-age=31536000`), while Workbox `cleanupOutdatedCaches: true` removes obsolete caches automatically.
- **Update Detection & Safe Rollout:**
  - `PwaUpdateProvider` checks for Service Worker & `/version.json` updates on startup, foreground return (`visibilitychange`), internet reconnection (`online`), every 30 minutes, and via **Check for Updates** in Owner Settings / Tenant Profile.
  - Users see a compact **"New Update Available"** banner with **Update Now** and **Later** (no reinstall required; auth tokens, themes, and compatible IndexedDB data are preserved).
  - **Transaction Protection:** Active payment submissions (`RecordCollectionModal`) mark `transactionBusy = true` so reloads never interrupt financial transactions.
  - **Critical Updates:** Setting `"criticalUpdate": true` or bumping `minimumSupportedVersion` enforces an update banner without a **Later** button once active transactions complete.

## 7. Rollback Procedure
- **Backend:** Update `/opt/hod-realty/current.jar` symlink to the previous release JAR in `/opt/hod-realty/releases/` and run `sudo systemctl restart hod-realty`.
- **Frontend:** Re-promote the previous deployment in Cloudflare Pages dashboard (instant). Installed PWAs will automatically pick up the promoted version on next update check.
