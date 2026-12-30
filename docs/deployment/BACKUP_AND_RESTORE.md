# HOD Realty v2 — Database Backup & Restore Procedure

## 1. Automated Weekly Backup
- **Default Schedule:** Every Sunday at `02:00` (`Asia/Kolkata`).
- **Mechanism:** `BackupService` validates MongoDB connectivity, runs `mongodump --archive=... --gzip`, encrypts with **AES-256-GCM** using `BACKUP_ENCRYPTION_KEY`, computes a **SHA-256** checksum, and emails the `.archive.gz.enc` archive to authorized backup recipients (keeping the decryption key separate from emails).
- **Attachment Limit Handling:** If the encrypted archive exceeds `20 MB`, email delivery skips the attachment (`SKIPPED_SIZE_LIMIT`) and notifies recipients to download from **Owner Settings → Database Backup & Recovery**.

## 2. Manual Backup
Go to **Owner Portal → Settings → Database Backup & Recovery**:
- **Backup Now:** Runs an immediate encrypted backup.
- **Download Latest:** Downloads the latest `.archive.gz.enc` file.
- **Send Latest:** Emails the latest encrypted backup to configured recipients.

## 3. Database Restoration Procedure (Controlled)
Never overwrite production directly without first validating against a temporary database:

1. **Verify SHA-256 Checksum:**
   ```bash
   shasum -a 256 hod-realty-backup-YYYY-MM-DD-HHmmss.archive.gz.enc
   ```
2. **Decrypt the Archive** (AES-256-GCM, 12-byte prepended IV, SHA-256 key derivation from `BACKUP_ENCRYPTION_KEY`):
   Use the Java/Python verification snippet or `BackupService.decryptAesGcm(...)` to produce `restored.archive.gz`.
3. **Restore to a Temporary Test Database First:**
   ```bash
   mongorestore --uri="mongodb://localhost:27017" --nsFrom="hod_realty.*" --nsTo="hod_realty_restore_test.*" --archive=restored.archive.gz --gzip --drop
   ```
4. **Validate Collections:**
   ```bash
   mongosh hod_realty_restore_test --eval "db.getCollectionNames().forEach(c => print(c + ': ' + db.getCollection(c).countDocuments()))"
   ```
5. **Controlled Production Restore (only after verification & owner approval):**
   Stop the backend (`sudo systemctl stop hod-realty`), run `mongorestore --uri="$MONGODB_URI" --archive=restored.archive.gz --gzip --drop`, then start the backend (`sudo systemctl start hod-realty`).
