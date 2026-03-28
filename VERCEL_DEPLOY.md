# Vercel Deployment Guide

## Prerequisites
- Vercel account (sign up at https://vercel.com)
- Firebase project configured
- Neon database set up

## Steps to Deploy

### 1. Prepare for Deployment
Make sure you've updated the `.gitignore` to allow `.env.example`:
```
bash
# Already done - see .gitignore
```

### 2. Push Your Code to GitHub
```
bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 3. Deploy on Vercel
1. Go to https://vercel.com and sign in
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. In the "Environment Variables" section, add all variables from `.env.example`:

**Required Variables:**
| Variable | Description |
|----------|-------------|
| `SESSION_SECRET` | Random string for JWT signing (generate one!) |
| `DATABASE_URL` | Neon connection string (格式: `postgresql://user:pass@host.neon.tech/db?sslmode=require`) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API Key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase App ID |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Firebase Measurement ID (optional) |
| `FIREBASE_PROJECT_ID` | Your Firebase Project ID |

5. Click "Deploy"

### 4. After Deployment
- Visit your deployed site at `https://your-project.vercel.app`
- Set up your database by visiting `/api/setup` once

### 5. Verify Environment Variables in Vercel
Go to your project settings in Vercel dashboard and ensure all environment variables are properly set.

## Troubleshooting

### Database Connection Issues
- Make sure `DATABASE_URL` includes `?sslmode=require`
- Check Neon dashboard to ensure your project is active

### Firebase Issues
- Verify all Firebase variables are correct
- For Firebase Admin, ensure either `FIREBASE_PROJECT_ID` or `FIREBASE_SERVICE_ACCOUNT_KEY` is set

### Build Errors
- Ensure you're using Node.js 18+ (Vercel defaults to latest LTS)
- Check the build logs in Vercel dashboard for specific errors
