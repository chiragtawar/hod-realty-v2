# HOD Realty v2 — Notifications & Reporting Guide

## 1. Gmail SMTP Setup
1. Enable 2-Step Verification on the dedicated HOD Realty Gmail account.
2. Create a 16-character **App Password** under Google Account → Security → App Passwords.
3. Set `MAIL_ENABLED=true`, `MAIL_USERNAME`, `MAIL_APP_PASSWORD`, and `MAIL_FROM_NAME=HOD Realty`.
4. Verify via **Owner Settings → Reports & Notifications → Send Test Email**.

## 2. Rent Due Reminders
- Scheduled daily at `09:00` (`Asia/Kolkata`) via `RentReminderScheduler`.
- Configurable offsets: 3 days before due date, on due date, 3 days after, 7 days after, with per-property overrides.
- Skips tenants with `outstandingBalance <= 0`.

## 3. Manual WhatsApp & SMS Sharing
- Uses official `https://wa.me/...` Click-to-Chat and `sms:...` deep links with prefilled tenant/due/receipt details and application URLs.
- Logged as `INITIATED` (never falsely marked `DELIVERED`).

## 4. Web Push Notifications (VAPID)
- Configure `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in environment variables.
- Lock-screen push notifications omit sensitive financial amounts and open `/tenant/dues` or `/owner/reports` via `push-sw.js`.

## 5. Reports & Scheduled Delivery
- **Reports Page Sub-tabs:** Overview, Generate Reports, Scheduled Reports, Report History.
- **Formats:** On-screen preview, PDF (`OpenPDF`), Excel (`.xlsx` via `Apache POI`), Print, Email attachment, and manual WhatsApp share.
- **Scheduler:** `ReportSchedulerService` checks due schedules every 15 minutes in `Asia/Kolkata`, enforces recipient property authorization, logs `ReportExecution` delivery attempts (`ACCEPTED_BY_SMTP` vs `FAILED`), and supports manual **Send Now** and **Retry**.
