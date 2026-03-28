# Gemini Sweets - Fix Tasks

## Completed
- [x] Fix `src/lib/db.ts` - Replace broken tagged template literal hack with proper `.query()` method
- [x] Add error details to API routes (register, categories, products, setup)
- [x] Verify all API endpoints return proper errors instead of 500
- [x] Add admin seeding to `/api/setup` route (Firebase Admin SDK approach)
- [x] Fix admin login - auto-create admin DB record on first login for `geminisweets@admin.com`

## Admin Login Setup
- Admin email: `geminisweets@admin.com`
- Admin password: `GeminiSweets@mdu`
- Flow: Firebase Auth login → token verification → auto-create admin record in DB (if not exists) → session created
- The `/api/auth/login` route now auto-creates the admin user in the database on first login

## Notes
- Firebase Admin SDK service account key (`FIREBASE_SERVICE_ACCOUNT_KEY`) is not configured in Vercel
- Token verification works using project ID fallback
- Admin user auto-creation bypasses the need for Firebase Admin SDK user creation
