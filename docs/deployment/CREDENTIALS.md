# HOD Realty v2 — Deployment & Credential Reference

> [!IMPORTANT]
> Never store real passwords, MongoDB connection strings with credentials, private SSH keys, Gmail App Passwords, JWT secrets, VAPID private keys, or backup encryption keys in this Git-tracked file. Store local secrets in `docs/deployment/CREDENTIALS.local.md` (gitignored, `chmod 600`) or in GitHub Actions Secrets / `/opt/hod-realty/.env` on the server.

## 1. Environments & Endpoints
- **Frontend (Cloudflare Pages):** `https://<your-project>.pages.dev` (configured via `APP_FRONTEND_URL`)
- **Backend API (Oracle Cloud Always Free + Nginx HTTPS):** `https://api.<your-domain>`
- **Health Endpoint:** `GET /actuator/health`
- **Swagger UI (disabled in `prod` by default):** `/swagger-ui.html` (`SWAGGER_ENABLED=false`)

## 2. Cloud & Database References
- **Backend Host:** Oracle Cloud Always Free VM (Ubuntu, `systemd` service `hod-realty`, JVM `-Xms256m -Xmx512m`)
- **Database:** MongoDB Atlas M0 Free Tier (512 MB), database name `hod_realty`
- **Frontend Hosting:** Cloudflare Pages (Free Tier, unlimited bandwidth)
- **CI/CD:** GitHub Actions (`.github/workflows/ci-cd.yml`)
- **Email Sender:** Dedicated Gmail account with 2FA + Gmail App Password (`MAIL_USERNAME` / `MAIL_APP_PASSWORD`)

## 3. Environment Variable Reference
See [`.env.example`](../../.env.example) for the complete template:
- `SPRING_PROFILES_ACTIVE=prod`
- `MONGODB_URI`
- `JWT_SECRET`, `JWT_EXPIRATION_MS`
- `CORS_ALLOWED_ORIGINS`, `APP_FRONTEND_URL`
- `MAIL_ENABLED`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_APP_PASSWORD`, `MAIL_FROM_NAME`
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
- `BACKUP_DIR`, `BACKUP_ENCRYPTION_KEY`, `MONGODUMP_PATH`
- `VITE_API_BASE_URL`, `VITE_APP_VERSION`

## 4. Initial Administrator Account
- **Email:** `vikram@hodrealty.in` (Role: `OWNER`)
- **Action Required Before Production:** Change the seeded default password immediately after first login and rotate `JWT_SECRET`.

## 5. Credential Rotation Procedure
1. **JWT Secret:** Generate a new 64-byte base64 secret (`openssl rand -base64 64`), update `/opt/hod-realty/.env`, and restart `hod-realty` (`sudo systemctl restart hod-realty`). Active sessions will re-authenticate cleanly.
2. **MongoDB Atlas Password:** Create a new database user or rotate password in Atlas → update `MONGODB_URI` → restart backend.
3. **Gmail App Password:** Revoke the old App Password in Google Account → Security → App Passwords, generate a new 16-character password, update `MAIL_APP_PASSWORD`, and verify using **Settings → Reports & Notifications → Send Test Email**.
4. **Backup Encryption Key:** Keep a historical record of old `BACKUP_ENCRYPTION_KEY` values in an encrypted password vault so older `.archive.gz.enc` backups remain decryptable.
