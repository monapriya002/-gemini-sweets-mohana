# Copilot Instructions for Gemini Sweets

## Project Overview
Full-stack candy/sweets e-commerce system using Next.js 16 (App Router), Firebase Authentication, Neon PostgreSQL, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide React, and Framer Motion.

## Development Guidelines
- Use TypeScript for type safety
- Follow the App Router pattern with route groups: `(public)` for public pages, `admin/(dashboard)` for admin panel
- Use Tailwind CSS for styling with custom candy-themed CSS variables
- Leverage shadcn/ui components for consistent UI
- Use Lucide React for consistent iconography
- Apply Framer Motion for smooth animations
- Firebase client SDK for auth on client, Firebase Admin SDK for token verification on server
- Neon serverless PostgreSQL for all data storage
- JWT sessions via jose stored in httpOnly cookies
- Middleware for route protection and role-based access control

## Project Structure
```
src/
├── app/
│   ├── (public)/        # Public pages (home, shop, cart, contact)
│   ├── admin/
│   │   ├── (dashboard)/ # Admin panel (products, categories, orders, users, messages)
│   │   └── login/       # Admin login
│   ├── api/             # API routes (auth, products, categories, orders, contact, users)
│   ├── login/           # User login
│   ├── register/        # User registration
│   ├── dashboard/       # User dashboard
│   ├── checkout/        # Checkout
│   ├── layout.tsx       # Root layout
│   ├── providers.tsx    # Auth + Cart context providers
│   └── globals.css      # Tailwind + custom CSS variables
├── components/
│   ├── layout/          # Header, Footer, AdminSidebar
│   ├── products/        # ProductCard
│   └── ui/              # shadcn/ui components
├── lib/
│   ├── firebase.ts      # Firebase client init
│   ├── firebase-admin.ts # Firebase Admin init + verifyIdToken
│   ├── db.ts            # Neon DB connection + query helper
│   ├── session.ts       # JWT session create/verify with jose
│   ├── setup-db.ts      # DB table creation + seed script
│   ├── auth-context.tsx  # Auth React context
│   ├── cart-context.tsx  # Cart React context (localStorage)
│   └── utils.ts         # shadcn/ui utility (cn)
├── middleware.ts         # Route protection middleware
public/                   # Static assets
.env.local                # Environment variables (Firebase, Neon, session secret)
```

## Quick Start Commands
- `npm run dev` - Start development server (http://localhost:3000)
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint checks
- Visit `/api/setup` once to initialize database tables

## Key Patterns
- Public pages use candy-themed green/yellow/red colors
- Admin pages use dark gray theme (bg-gray-950, bg-gray-900, border-gray-800)
- All API routes verify session cookies for authenticated endpoints
- Admin routes check `role === 'admin'` in both middleware and API handlers
- Cart uses localStorage via CartContext, synced to UI via React state
- Products support search, category filter, sort, and pagination
- Orders flow: cart → checkout → order + order_items → stock update

## Important Notes
- `.env.local` contains Firebase keys, DATABASE_URL, and SESSION_SECRET
- The `src/lib/utils.ts` file contains utility functions needed by shadcn/ui
- Global styles are in `src/app/globals.css` - includes Tailwind directives and candy-themed CSS variables
- Import aliases use `@/` prefix (e.g., `@/components/ui/button`)
- 17 shadcn/ui components installed (button, card, input, label, table, dialog, select, textarea, badge, sonner, dropdown-menu, separator, tabs, form, avatar, sheet, skeleton)
