# GitHub Push Instructions

## After Creating Your GitHub Repository

Run these commands in PowerShell (replace YOUR_USERNAME with your actual GitHub username):

```powershell
# 1. Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/secure-vault-app.git

# 2. Rename branch to main (GitHub's default)
git branch -M main

# 3. Push to GitHub
git push -u origin main
```

## If You Get Authentication Errors

### Option 1: HTTPS with Personal Access Token
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token (classic)
3. Select scope: `repo` (full control of private repositories)
4. Copy the token
5. When pushing, use token as password

### Option 2: SSH (Recommended)
1. Check if you have SSH key:
   ```powershell
   cat ~/.ssh/id_rsa.pub
   ```

2. If not, generate one:
   ```powershell
   ssh-keygen -t rsa -b 4096 -C "your_email@example.com"
   ```

3. Copy SSH key to clipboard:
   ```powershell
   cat ~/.ssh/id_rsa.pub | clip
   ```

4. Add to GitHub:
   - Go to GitHub → Settings → SSH and GPG keys
   - Click "New SSH key"
   - Paste your key
   - Save

5. Change remote to SSH:
   ```powershell
   git remote set-url origin git@github.com:YOUR_USERNAME/secure-vault-app.git
   ```

## Verify Push Successful

After pushing, check:
1. Go to your GitHub repository URL
2. You should see all your files
3. README.md should be displayed on the main page

## Next Step: Deploy to Vercel

Once pushed to GitHub, you can deploy:
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Import your repository
5. Add environment variable: `MONGODB_URI`
6. Deploy!

Your live URL will be: `https://your-project-name.vercel.app`
