# 🎬 Screen Recording Guide

This guide helps you create the 60-90 second demo video required for the assignment.

## Recording Tools

- **Windows**: Xbox Game Bar (Win + G) or OBS Studio
- **Mac**: QuickTime Player or Screen Studio
- **Cross-platform**: OBS Studio (free)

## Recommended Flow (60-90 seconds)

### 1. Landing Page (5 seconds)
- Show homepage with "Secure Vault" title
- Highlight the three main buttons
- Point to "🔍 Admin Demo" button

### 2. Sign Up (10 seconds)
- Click "Get Started Free"
- Fill in email and password quickly
- Show successful account creation

### 3. Generate Password (10 seconds)
- Show the password generator
- Adjust sliders (length, options)
- Click "Generate" to create strong password
- Show copy functionality

### 4. Save to Vault (10 seconds)
- Click "Save to Vault" or add new item
- Fill in:
  - Title: "My Gmail"
  - Username: "test@gmail.com"
  - Password: (use generated password)
  - URL: "https://gmail.com"
- Click "Save"

### 5. View Vault Items (10 seconds)
- Show the saved item in vault
- Demonstrate search/filter
- Click "Copy Password" button
- Show auto-clear message

### 6. Edit & Delete (10 seconds)
- Click "Edit" on an item
- Make a small change
- Click "Update"
- Show "Delete" functionality (optional)

### 7. **Admin Demo - Key Part!** (15-20 seconds)
- Click "🔍 Admin View" button in vault
- Login with `admin123`
- **Show encrypted data:**
  - Point to `ciphertext` array (red highlight)
  - Point to `iv` array
  - Emphasize: "This is what the server sees"
  - Say: "No plaintext visible!"

### 8. Compare Views (10 seconds)
- Click "Client View →" to switch back
- Show decrypted, readable data
- **Contrast**: "Client can read" vs "Admin cannot"

### 9. Closing (5 seconds)
- Show MongoDB Compass or Network tab (optional)
- Display "Zero-Knowledge Architecture" text
- End with homepage

## Script Example

```
"Hi, this is Secure Vault - a password manager with zero-knowledge encryption.

[Sign up screen]
First, I'll create an account with email and password.

[Password generator]
Here's the smart password generator. I can customize length, include symbols, 
and exclude look-alikes.

[Generate and save]
Let me generate a strong password... and save it to my vault along with 
account details.

[Vault view]
Here's my vault with the saved password. I can search, copy passwords - 
they auto-clear after 15 seconds for security.

[Admin demo]
Now here's the interesting part - let me show you what a server 
administrator would see...

[Admin panel]
This is the admin view showing the actual database. Notice - it's all 
encrypted! Just arrays of numbers. The admin cannot read any passwords, 
usernames, or URLs.

[Switch back to client]
But as a client with my master password, I can decrypt and see everything.

[Network tab - optional]
You can verify this yourself - check the network requests or database - 
only encrypted data is transmitted and stored.

This proves true zero-knowledge architecture. Even we cannot access your 
passwords. Thanks for watching!"
```

## Key Points to Show

### ✅ Must Include:
1. Password generation working
2. Save password to vault
3. View saved items
4. Search/filter functionality
5. **Admin panel showing encrypted blobs**
6. **Client view showing decrypted data**
7. Copy password with auto-clear message

### 📌 Nice to Have:
- Edit functionality
- Delete functionality
- Network tab showing encrypted POST
- MongoDB Compass showing database
- Beautiful UI/animations

## Video Quality Tips

### Technical:
- **Resolution**: 1080p minimum
- **Frame rate**: 30fps or higher
- **Audio**: Clear voice (or use subtitles)
- **Length**: Aim for 75 seconds (sweet spot)

### Content:
- **Smooth transitions**: Don't jump around too fast
- **Highlight cursor**: Make it visible and large
- **Zoom in**: When showing encrypted data
- **Use arrows/highlights**: Point to important areas

### Editing:
- **Speed up**: Boring parts (typing, waiting)
- **Slow down**: Important parts (encrypted data view)
- **Add text overlays**: "CLIENT VIEW" vs "ADMIN VIEW"
- **Background music**: Soft, professional (optional)

## Comparison Shot Suggestions

### Split Screen:
```
┌─────────────────┬─────────────────┐
│  CLIENT VIEW    │   ADMIN VIEW    │
│  (Decrypted)    │  (Encrypted)    │
├─────────────────┼─────────────────┤
│ Title: Gmail    │ ciphertext: [..] │
│ User: me@...    │ iv: [98, 44,...]│
│ Pass: Secret!   │ userId: "abc123"│
└─────────────────┴─────────────────┘
```

### Before/After:
Show same item twice:
1. First in Admin view (encrypted)
2. Then in Client view (decrypted)

## File Export

### Recommended Formats:
- **MP4** (H.264 codec) - Universal compatibility
- **WebM** - Smaller file size
- **MOV** - If on Mac

### Upload Platforms:
- YouTube (Unlisted)
- Google Drive
- Dropbox
- Loom (screen recording service)

## Checklist Before Submission

- [ ] Video shows sign up
- [ ] Password generator demonstrated
- [ ] Save to vault shown
- [ ] Search/filter used
- [ ] Copy password with auto-clear message
- [ ] **Admin panel showing encrypted data**
- [ ] **Client view showing decrypted data**
- [ ] Edit or delete functionality
- [ ] Video is 60-90 seconds long
- [ ] Video quality is good (1080p, clear audio)
- [ ] Link is accessible/shareable

## Common Mistakes to Avoid

❌ **Don't:**
- Rush through the admin demo (most important part!)
- Skip showing the encryption proof
- Use a shaky or low-quality recording
- Go over 90 seconds (keep it concise)
- Forget to test the link before submitting

✅ **Do:**
- Rehearse before recording
- Highlight the admin vs client difference clearly
- Keep it smooth and professional
- Add text overlays for clarity
- Test the video link after uploading

## Example Timeline

```
0:00 - Landing page + intro
0:05 - Sign up
0:15 - Password generator
0:25 - Save to vault
0:35 - View vault + search
0:45 - Copy password (auto-clear)
0:55 - Admin view (encrypted data) ⭐ KEY MOMENT
1:10 - Client view comparison
1:20 - Closing remarks
1:25 - End
```

---

**🎥 Pro Tip**: Record multiple takes and keep the best one. Practice the flow 2-3 times before recording for real!

Good luck with your recording! 🚀
