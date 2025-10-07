# Secure Vault - Password Manager MVP

A privacy-first password manager with client-side encryption, strong password generation, and a clean, bank-like UI.

## Features

- **Client-side encryption**: Your passwords are encrypted in your browser before reaching the server
- **Strong password generator**: Customizable length, character sets, and exclusion rules
- **Search & filter**: Quickly find your saved items
- **Copy with auto-clear**: Passwords automatically clear from clipboard after 15 seconds
- **Export/Import**: Backup your vault data and restore it anytime
- **Admin demo**: Visual proof showing encrypted data in database vs decrypted client view
- **Clean UI**: Bank-inspired design that's fast and easy to navigate
- **Full CRUD**: Create, read, update, and delete vault items

## 🔐 Encryption - Zero Knowledge Architecture

**This app implements TRUE client-side encryption:**

### What Gets Encrypted
✅ **Everything sensitive is encrypted:**
- Passwords
- Usernames
- Titles
- URLs
- Notes

### How It Works
1. **Browser-side encryption**: All encryption happens in your browser using Web Crypto API
2. **Key derivation**: PBKDF2 with 200,000 iterations and SHA-256
3. **Encryption algorithm**: AES-GCM 256-bit with random IVs per item
4. **Zero-knowledge**: The server NEVER sees your plaintext data

### What the Server Stores
❌ **The database contains ONLY:**
```json
{
  "userId": "...",
  "ciphertext": [145, 223, 87, 34, 156, ...],
  "iv": [98, 44, 177, 221, 88, ...]
}
```

**No plaintext titles, usernames, passwords, URLs, or notes are ever stored on the server!**

### Verification
Check the database yourself:
```bash
# MongoDB query
db.vault.find().pretty()
# You'll only see encrypted blobs (ciphertext arrays)
```

Check network requests:
- Open Browser DevTools → Network tab
- Save a password
- Inspect POST request to `/api/vault`
- Only `ciphertext` and `iv` arrays are transmitted

📄 **For complete encryption details, see [ENCRYPTION_EXPLAINED.md](./ENCRYPTION_EXPLAINED.md)**

### 🎯 Live Demo: Client vs Admin View

**See encryption in action!** We've built a demo that visually compares:
- **Client View** (🟣 Purple): What users see after decryption
- **Admin View** (🔴 Red): What server administrators see (only encrypted blobs)

1. Start the app: `npm run dev`
2. Visit `http://localhost:3000` and click **"🔍 Admin Demo"**
3. Login with password: `admin123`
4. See encrypted data that even admins cannot decrypt!

📄 **See [CLIENT_VS_ADMIN_DEMO.md](./CLIENT_VS_ADMIN_DEMO.md) for detailed walkthrough**

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/secure-vault-app.git
   cd secure-vault-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/secure-vault-app
   ```
   
   Or use MongoDB Atlas:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/secure-vault-app?retryWrites=true&w=majority
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

**IMPORTANT: MongoDB Setup**

The app requires MongoDB to be running. You have two options:

**Option A: Use MongoDB Atlas (Recommended - Free)**
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update `.env.local` with your Atlas URI:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/secure-vault-app?retryWrites=true&w=majority
   ```

**Option B: Install MongoDB Locally**
1. Download and install MongoDB Community Edition
2. Start MongoDB service:
   ```powershell
   # Windows
   net start MongoDB
   
   # Or run manually
   mongod --dbpath C:\data\db
   ```
3. Keep the default `.env.local` URI

## Build for Production

```bash
npm run build
npm start
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project" and import your GitHub repository
4. Add environment variable:
   - `MONGODB_URI`: Your MongoDB connection string
5. Click "Deploy"

Your app will be live in minutes!

### Deploy to Netlify

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and sign in
3. Click "Add new site" → "Import an existing project"
4. Connect your GitHub repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
6. Add environment variable:
   - `MONGODB_URI`: Your MongoDB connection string
7. Click "Deploy site"

## Project Structure

```
secure-vault-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts    # Login API
│   │   │   │   └── signup/route.ts   # Signup API
│   │   │   └── vault/route.ts        # Vault CRUD API
│   │   ├── login/page.tsx            # Login page
│   │   ├── signup/page.tsx           # Signup page
│   │   ├── vault/page.tsx            # Vault UI (main app)
│   │   ├── page.tsx                  # Landing page
│   │   ├── layout.tsx                # Root layout
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   └── PasswordGenerator.tsx     # Password generator component
│   ├── context/
│   │   └── AuthContext.tsx           # Auth context provider
│   ├── lib/
│   │   ├── mongodb.ts                # MongoDB client
│   │   └── cryptoClient.ts           # Client-side crypto utilities
│   └── types/
│       └── global.d.ts               # TypeScript declarations
├── .env.local                        # Environment variables (create this)
├── package.json
└── README.md
```

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB
- **Encryption**: Web Crypto API (AES-GCM, PBKDF2)
- **Authentication**: Simple email/password with bcrypt

## Usage Flow

1. **Sign up**: Create an account with email and password
2. **Unlock vault**: Use your password to derive the encryption key
3. **Generate passwords**: Use the built-in generator for strong passwords
4. **Save items**: Add title, username, password, URL, and notes
5. **Search**: Filter items by title, username, or URL
6. **Copy passwords**: One-click copy with automatic clipboard clearing
7. **Edit/Delete**: Manage your vault items easily

## Security Notes

- **Client-side encryption**: All encryption happens in your browser
- **No plaintext storage**: The server never sees your passwords
- **Salt per user**: Each user has a unique salt for key derivation
- **HTTPS required**: Always use HTTPS in production
- **Master password**: Your account password is your encryption key - don't forget it!

## Demo Flow

1. Visit landing page → Click "Get Started"
2. Create account with email/password
3. Auto-redirected to vault (unlock screen)
4. Enter master password to unlock
5. Add new item with password generator
6. Search/filter items
7. Copy password (auto-clears in 15s)
8. Edit or delete items as needed

## Future Enhancements (Optional)

- [ ] 2FA with TOTP
- [ ] Dark mode toggle
- [ ] Encrypted export/import
- [ ] Password strength meter
- [ ] Tags/folders for organization
- [ ] Browser extension

## License

MIT License - feel free to use this for your own projects!

## Troubleshooting

### MongoDB Connection Error

If you see `MongoServerSelectionError: connect ECONNREFUSED`, it means MongoDB is not running or accessible.

**Fix:**
1. **Use MongoDB Atlas** (easiest): Follow the MongoDB Atlas setup steps above and update your `.env.local`
2. **Or start local MongoDB**: 
   - Windows: `net start MongoDB` or run `mongod` manually
   - Restart the dev server after MongoDB is running

---

**Built with Next.js and TypeScript**
