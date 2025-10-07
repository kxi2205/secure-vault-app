# Export/Import Feature Documentation

## Overview

The Export/Import feature allows users to backup their vault data and restore it when needed. This is useful for:
- Creating backups before device changes
- Migrating to a new account
- Disaster recovery
- Syncing across devices manually

## How It Works

### Export Process

1. **Click "Import/Export" button** in the vault header
2. **Click "Export Vault"** button
3. A JSON file is automatically downloaded with name:
   ```
   secure-vault-backup-YYYY-MM-DD.json
   ```

### Export File Format

```json
{
  "version": "1.0",
  "exportedAt": "2025-10-07T12:34:56.789Z",
  "userEmail": "user@example.com",
  "itemCount": 5,
  "items": [
    {
      "id": "abc123",
      "title": "My Gmail",
      "username": "user@gmail.com",
      "password": "MySecretPass123!",
      "url": "https://gmail.com",
      "notes": "Personal email"
    },
    // ... more items
  ]
}
```

### Import Process

1. **Click "Import/Export" button** in the vault header
2. **Click "Import from File"** button
3. **Select your exported JSON file**
4. **Review the confirmation dialog** showing:
   - Number of items to import
   - Export date
   - Warning about existing items
5. **Click OK** to confirm import

### Important Notes

#### Security Warning
- Exported files contain **UNENCRYPTED** passwords
- Store exported files securely
- Delete exported files after use
- Never share exported files via email or cloud storage

#### Import Behavior
- Import **ADDS** items to your vault
- Existing items are **NOT deleted**
- If you import the same file twice, you'll get duplicates
- Each imported item gets a new ID

#### Best Practices
1. Export regularly (weekly/monthly)
2. Store backups in encrypted storage (VeraCrypt, BitLocker)
3. Test imports occasionally to verify backups work
4. Delete old backup files after creating new ones
5. Never store backups on the same device only

## Use Cases

### 1. Device Migration
```
Old Device: Export → secure-vault-backup-2025-10-07.json
New Device: Sign up → Login → Import → Select file
```

### 2. Account Recovery
If you need to recreate your account:
1. Export data from old account
2. Create new account
3. Import data into new account

### 3. Multiple Accounts
You can use export/import to move data between accounts:
- Export from Account A
- Login to Account B
- Import the file

### 4. Disaster Recovery
Regular exports ensure you can recover your data if:
- You forget your master password (create new account)
- Database corruption occurs
- Service disruption happens

## Technical Details

### File Structure
- **Format**: JSON (JavaScript Object Notation)
- **Encoding**: UTF-8
- **Extension**: `.json`
- **Size**: ~1KB per 10 items (approximate)

### Validation
The import process validates:
- ✅ File is valid JSON
- ✅ Contains `version` field
- ✅ Contains `items` array
- ✅ Each item has required fields (title, username, password)

### Error Handling
Common errors and solutions:

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid vault backup file" | Wrong file format | Use exported JSON file |
| "Invalid item structure" | Corrupted file | Use a different backup |
| "Failed to import" | Network/server error | Try again or check connection |

## API Integration

### Export Implementation
```typescript
// Client-side only - no API call needed
await exportVaultData(items, cryptoKey, userEmail);
```

### Import Implementation
```typescript
// 1. Parse file
const data = await importVaultData(file);

// 2. For each item, encrypt and save
for (const item of data.items) {
  const encrypted = await encryptJSON(key, item);
  await fetch("/api/vault", {
    method: "POST",
    body: JSON.stringify(encrypted)
  });
}
```

## Limitations

### Current Limitations
- ❌ No automated backups
- ❌ No cloud sync
- ❌ Files are not encrypted
- ❌ No version control/history
- ❌ No selective import (all or nothing)

### Future Enhancements
- ✨ Encrypt exported files with password
- ✨ Auto-backup on schedule
- ✨ Cloud storage integration
- ✨ Selective import (choose specific items)
- ✨ Merge strategy for duplicates

## Security Considerations

### What's Protected
- ✅ Data encrypted in database (client-side encryption)
- ✅ Data encrypted in transit (HTTPS)
- ✅ Master password never stored

### What's NOT Protected
- ❌ Exported JSON files (plaintext)
- ❌ Files on your device (no encryption)
- ❌ Files in downloads folder (accessible)

### Recommendations
1. **Use disk encryption**: BitLocker (Windows), FileVault (Mac), LUKS (Linux)
2. **Store in encrypted archives**: 7-Zip with password, VeraCrypt container
3. **Use offline storage**: USB drive in safe, not on cloud
4. **Delete after import**: Remove exported files when done
5. **Use temporary files**: Don't keep permanent backups on device

## User Guide

### Step-by-Step: Creating a Backup

1. Open your vault (make sure it's unlocked)
2. Click the "Import/Export" button in the top right
3. In the modal, click "Export Vault"
4. File automatically downloads to your Downloads folder
5. Move the file to secure location immediately
6. Verify the file contains your data (optional)
7. Delete from Downloads folder

### Step-by-Step: Restoring from Backup

1. Login to your account
2. Unlock your vault with master password
3. Click the "Import/Export" button
4. Click "Import from File"
5. Select your backup JSON file
6. Review the confirmation message
7. Click "OK" to import
8. Wait for "Successfully imported X items" message
9. Verify your items are restored
10. Delete the backup file from your computer

## Troubleshooting

### Problem: Export button doesn't work
**Solution**: Make sure you're logged in and vault is unlocked

### Problem: Import shows 0 items
**Solution**: Check the JSON file format matches the expected structure

### Problem: Import adds duplicate items
**Solution**: This is expected behavior. Manually delete duplicates or restore to a fresh account

### Problem: Can't find exported file
**Solution**: Check your browser's Downloads folder (usually `C:\Users\YourName\Downloads`)

### Problem: Imported items don't appear
**Solution**: Refresh the page or unlock vault again

## Code Reference

### Export Function
Located in: `src/lib/exportImport.ts`
```typescript
exportVaultData(items, cryptoKey, userEmail)
```

### Import Function
Located in: `src/lib/exportImport.ts`
```typescript
importVaultData(file)
```

### UI Component
Located in: `src/app/vault/page.tsx`
- Export button handler: `handleExport()`
- Import button handler: `handleImport()`
- Modal: `showImportExport` state

## FAQ

**Q: Are exported files encrypted?**
A: No, they contain plaintext passwords. Store them securely!

**Q: Can I import into a different account?**
A: Yes! Export from one account, login to another, and import.

**Q: Will import delete my existing items?**
A: No, import adds items. Existing items remain untouched.

**Q: Can I export just some items?**
A: Not currently. Export includes all vault items.

**Q: What if I import the same file twice?**
A: You'll get duplicate items. Manually delete duplicates if needed.

**Q: Can I edit the exported JSON file?**
A: Yes, but be careful with the format. Invalid JSON will fail import.

**Q: Is there a file size limit?**
A: No hard limit, but very large files (1000+ items) may be slow.

**Q: Can I share exported files with others?**
A: Not recommended! Files contain unencrypted passwords.

---

**Security Reminder**: Always treat exported files as highly sensitive. Store them encrypted and delete when no longer needed!
