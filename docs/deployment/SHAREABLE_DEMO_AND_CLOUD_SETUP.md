# HOD Realty v2 — Shareable App URL & Cloud Database Setup

## 1. Current Status
- **Database:** Running **locally** on your Mac (`mongodb://localhost:27017/hod_realty`), not yet on a cloud server.
- **Application:** Running **locally** on `http://localhost:8080` (unified Spring Boot JAR + PWA frontend).
- Because external cloud accounts (MongoDB Atlas, Oracle Cloud, Cloudflare) require your own signup, email/OTP verification, and credentials, they must be created by you.

---

## 2. Option A: Instant Shareable HTTPS URL From Your Mac (₹0, No Cloud Account Needed)
If you want to share a live HTTPS link **right now** with anyone (on iPhone, Android, Windows, or Mac) so they can open and install the **HOD Realty** PWA launcher while your Mac is running:

1. **Install Cloudflare Tunnel (`cloudflared`) once:**
   ```bash
   brew install cloudflared
   ```
2. **Make sure HOD Realty is running on port `8080`:**
   ```bash
   bash scripts/start.sh
   ```
3. **Start a free HTTPS Quick Tunnel in another terminal:**
   ```bash
   cloudflared tunnel --url http://localhost:8080
   ```
4. `cloudflared` will print a public HTTPS URL like:
   ```text
   https://random-words-here.trycloudflare.com
   ```
5. **Share that URL** with anyone. Because it uses HTTPS, **PWA installation** ("Install HOD Realty" / "Add to Home Screen") works on Android, iPhone, iPad, Windows, and macOS.
   - *Note:* This temporary URL stops working if you close the terminal or put your Mac to sleep, and changes each time you restart `cloudflared`.

---

## 3. Option B: Permanent 24/7 Cloud Database & Public URL (₹0/year)
For a permanent URL that stays online 24/7 even when your Mac is off:

### Step 1: Deploy Database to MongoDB Atlas (Free M0 Tier)
1. Sign up at `https://www.mongodb.com/cloud/atlas` and create a **Free M0** cluster (512 MB).
2. Under **Database Access**, create a database user and save the password.
3. Under **Network Access**, allow your Oracle VM's public IP (or `0.0.0.0/0` temporarily during setup).
4. Copy the connection string (`MONGODB_URI`), e.g.:
   ```text
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/hod_realty?retryWrites=true&w=majority
   ```
5. *(Optional)* Migrate your local data (`Chota Makan PG` & `Suresh Devi PG`) to Atlas:
   ```bash
   mongodump --uri="mongodb://localhost:27017/hod_realty" --archive=local.archive.gz --gzip
   mongorestore --uri="$MONGODB_URI" --archive=local.archive.gz --gzip
   ```

### Step 2: Deploy Backend to Oracle Cloud Always Free VM
1. Create an **Oracle Cloud Free Tier** Ubuntu VM and open ports `80` and `443` in the Security List / `ufw`.
2. Install Java 21, `mongodb-database-tools`, Nginx, and Certbot, then copy `deploy/systemd/hod-realty.service` and `deploy/nginx/hod-realty.conf` as documented in [DEPLOYMENT_AND_PWA_GUIDE.md](./DEPLOYMENT_AND_PWA_GUIDE.md).
3. Put your `MONGODB_URI`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, and `MAIL_*` values in `/opt/hod-realty/.env` and start `sudo systemctl enable --now hod-realty`.

### Step 3: Deploy Frontend to Cloudflare Pages (Permanent Public URL)
1. Connect your GitHub repository in **Cloudflare Pages** (Free tier).
2. Set:
   - **Build command:** `cd frontend && npm ci && npm run build`
   - **Build output directory:** `frontend/dist`
   - **Environment variable:** `VITE_API_BASE_URL=https://api.<your-domain>/api`
3. Cloudflare gives you a permanent HTTPS URL (`https://<project>.pages.dev`) that anyone can open and install as the **HOD Realty** app 24/7.
