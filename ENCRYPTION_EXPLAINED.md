# 🔐 Encryption Implementation

## Overview
This application implements **zero-knowledge, client-side encryption** for all vault data. The server **never** has access to plaintext passwords, usernames, or any sensitive information.

## How It Works

### 1. **User Registration** (`src/app/api/auth/signup/route.ts`)
- User provides email + master password
- Server generates a random **cryptoSalt** (16 bytes) for the user
- Master password is hashed with bcrypt and stored (for authentication only)
- **cryptoSalt** is stored in the database and returned to client

### 2. **Key Derivation** (`src/lib/cryptoClient.ts`)
- Client receives cryptoSalt from server
- Uses **PBKDF2** with 200,000 iterations and SHA-256 to derive encryption key
- Formula: `AES-GCM-256 key = PBKDF2(masterPassword, cryptoSalt, 200000, SHA-256)`
- This key **never leaves the browser** and is stored only in memory

### 3. **Encrypting Vault Items** (`src/app/vault/page.tsx`)
When user saves a password:
```typescript
// Client-side only
const encrypted = await encryptJSON(cryptoKey, {
  title: "My Account",
  username: "user@example.com", 
  password: "SecretPass123!",
  url: "https://example.com",
  notes: "Some notes"
});
// Returns: { ciphertext: [array of numbers], iv: [array of numbers] }
```

**What gets sent to server:**
- ✅ `ciphertext`: Encrypted blob (unreadable without the key)
- ✅ `iv`: Initialization vector (public, needed for decryption)
- ❌ NO plaintext title, username, password, url, or notes

### 4. **Database Storage** (`src/app/api/vault/route.ts`)
MongoDB stores:
```json
{
  "_id": "ObjectId",
  "userId": "user123",
  "ciphertext": [145, 223, 87, 34, ...],
  "iv": [98, 44, 177, 221, ...],
  "createdAt": "2025-10-07T...",
  "updatedAt": "2025-10-07T..."
}
```
**No plaintext data is stored!** ✅

### 5. **Decrypting Vault Items** (`src/app/vault/page.tsx`)
When user unlocks vault:
```typescript
// Client derives key from master password
const key = await deriveKeyFromPassword(masterPassword, user.cryptoSalt);

// Fetch encrypted items from server
const items = await fetch("/api/vault");

// Decrypt each item client-side
for (const item of items) {
  const plaintext = await decryptToJSON(key, item.iv, item.ciphertext);
  // Now we have: { title, username, password, url, notes }
}
```

## Security Features

### ✅ **Zero-Knowledge Architecture**
- Server cannot read your passwords
- Even database administrators cannot decrypt your data
- Only you (with master password) can decrypt

### ✅ **Strong Encryption**
- **Algorithm**: AES-GCM-256 (industry standard)
- **Key Derivation**: PBKDF2 with 200,000 iterations (protects against brute force)
- **Random IVs**: Each encryption uses a unique initialization vector

### ✅ **No Plaintext Transmission**
- All encryption happens in the browser
- Network requests only contain encrypted blobs
- TLS/HTTPS provides additional transport security

### ✅ **Secure Session Management**
- Master password never sent to server after registration
- cryptoSalt is public (not secret) - needed for key derivation
- Session only stores user ID, not encryption keys

## Verification

### Check Database (MongoDB)
```bash
# Connect to your MongoDB
db.vault.find().pretty()

# You'll see:
{
  "_id": ObjectId("..."),
  "userId": "...",
  "ciphertext": [145, 223, 87, 34, 156, ...],  // ← Encrypted!
  "iv": [98, 44, 177, 221, 88, ...]            // ← Public IV
}
```

### Check Network Requests (Browser DevTools)
1. Open Browser DevTools → Network tab
2. Save a password in vault
3. Look at POST request to `/api/vault`
4. Request payload shows only:
   ```json
   {
     "ciphertext": [numbers...],
     "iv": [numbers...]
   }
   ```
   **No plaintext visible!** ✅

## Why This Approach?

### Web Crypto API
- Built into all modern browsers
- Hardware-accelerated
- Audited and battle-tested
- No external dependencies needed

### PBKDF2 with 200k Iterations
- Makes brute-force attacks computationally expensive
- Standard recommended by OWASP
- Takes ~100ms on modern hardware (acceptable UX)

### AES-GCM-256
- Authenticated encryption (prevents tampering)
- 256-bit keys (quantum-resistant for now)
- Used by Signal, WhatsApp, TLS 1.3

## Trade-offs

### ❌ **No Server-Side Search**
- Since data is encrypted, server can't search it
- Search happens client-side after decryption
- All items must be loaded and decrypted first

### ❌ **Password Recovery Impossible**
- If user forgets master password, data is permanently lost
- This is intentional - no backdoors!
- Could add recovery keys as optional feature

### ✅ **Benefits Outweigh Costs**
- True privacy: even hosting provider can't read data
- Compliance: GDPR-friendly (we don't have access to data)
- Trust: open source code can be audited

## Flow Diagram

```
┌─────────────┐
│   Browser   │
│             │
│ 1. Generate │──────┐
│    Password │      │
└─────────────┘      │
                     ▼
┌─────────────────────────────────┐
│ 2. User enters Master Password  │
│    + derives AES-GCM key        │
│    (PBKDF2 + cryptoSalt)        │
└─────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────┐
│ 3. Encrypt vault item           │
│    { title, username, password, │
│      url, notes }               │
│    ↓                            │
│    { ciphertext[], iv[] }       │
└─────────────────────────────────┘
                     │
                     ▼ HTTPS
┌─────────────────────────────────┐
│ 4. Server stores encrypted blob │
│    MongoDB: { ciphertext, iv }  │
│    ✅ No plaintext stored!       │
└─────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────┐
│ 5. User requests vault items    │
│    Server returns encrypted data│
└─────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────┐
│ 6. Client decrypts with key     │
│    Shows plaintext only in      │
│    browser memory (not stored)  │
└─────────────────────────────────┘
```

## Acceptance Criteria ✅

- ✅ **Encrypted blobs in DB**: Only `ciphertext` and `iv` arrays stored
- ✅ **Encrypted in network**: POST/PUT requests contain no plaintext
- ✅ **Client-side only**: All encryption/decryption in browser
- ✅ **Zero-knowledge**: Server cannot decrypt user data
- ✅ **Industry standard**: AES-GCM-256 + PBKDF2 (200k iterations)

---

**Questions?** Check the code:
- Crypto utils: `src/lib/cryptoClient.ts`
- Encryption in action: `src/app/vault/page.tsx` (saveItem function)
- Server storage: `src/app/api/vault/route.ts` (POST/PUT routes)
