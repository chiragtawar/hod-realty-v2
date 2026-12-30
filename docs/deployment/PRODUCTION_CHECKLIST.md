# HOD Realty v2 — Production Readiness Checklist

- [x] Production Spring profile (`application-prod.yml`) with compression & timeouts
- [x] Environment-driven `MONGODB_URI`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `MAIL_*`, `BACKUP_*`
- [x] Sliding-window rate limiting on `/api/auth/login`, `/api/auth/otp`, `/api/owner/backup/run`, `/api/owner/settings/test-email`
- [x] GitHub Actions CI/CD workflow (`.github/workflows/ci-cd.yml`)
- [x] Systemd auto-restart unit & Nginx reverse proxy template (`deploy/`)
- [x] Installable PWA (`vite-plugin-pwa`, manifest, maskable/apple icons, `push-sw.js`)
- [x] Scoped IndexedDB offline cache + Offline Banner + Online-Write enforcement
- [x] Gmail SMTP service + Rent Reminder Scheduler + Manual WhatsApp/SMS + Web Push endpoints
- [x] Complete Reporting Module (20 report types, PDF/Excel export, recipients, schedules, history)
- [x] Encrypted MongoDB Backup (`mongodump` + AES-256-GCM + SHA-256) + Restore verification
- [ ] External Cloud Provisioning (requires owner account/credentials):
  - [ ] MongoDB Atlas M0 cluster created & `MONGODB_URI` added
  - [ ] Oracle Cloud Always Free VM provisioned & `hod-realty.service` started
  - [ ] Cloudflare Pages project connected & `VITE_API_BASE_URL` set
  - [ ] Gmail App Password generated & `MAIL_ENABLED=true` set
  - [ ] VAPID keys generated & configured
