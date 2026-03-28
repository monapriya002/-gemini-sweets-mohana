# Gemini Sweets - Full-Stack Candy Sales System

A full-stack candy/sweets e-commerce web application built with Next.js (App Router), Firebase Authentication, and Neon PostgreSQL.

## 📦 Tech Stack

- **[Next.js 16](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe development
- **[Tailwind CSS v4](https://tailwindcss.com/)** - Utility-first CSS framework
- **[shadcn/ui](https://ui.shadcn.com/)** - Accessible UI component library
- **[Lucide React](https://lucide.dev/)** - Beautiful icon library
- **[Framer Motion](https://www.framer.com/motion/)** - Animation library
- **[Firebase](https://firebase.google.com/)** - Authentication (Client + Admin SDK)
- **[Neon PostgreSQL](https://neon.tech/)** - Serverless database
- **[jose](https://github.com/panva/jose)** - JWT session management

## 🏗️ Architecture

### Route Structure (30 routes)

**Public Pages** (`/(public)/`)
- `/` - Home page with hero, features, categories, about
- `/shop` - Product catalog with search, filter, sort, pagination
- `/shop/[id]` - Product detail with related products
- `/cart` - Shopping cart with quantity controls
- `/contact` - Contact form

**Auth Pages**
- `/login` - User login (Firebase Auth)
- `/register` - User registration
- `/admin/login` - Admin login (dark theme, role-verified)

**User Dashboard**
- `/dashboard` - Profile management + order history
- `/checkout` - Order placement with address & payment

**Admin Dashboard** (`/admin/(dashboard)/`)
- `/admin` - Stats overview (products, orders, users, revenue)
- `/admin/products` - CRUD product management
- `/admin/categories` - CRUD category management
- `/admin/orders` - Order management with status updates
- `/admin/users` - User management with role control
- `/admin/messages` - Contact message inbox

**API Routes** (16 endpoints)
- `/api/setup` - Database initialization
- `/api/auth/*` - Register, login, logout, me, profile
- `/api/products/*` - CRUD with search/filter/sort/paginate
- `/api/categories/*` - CRUD
- `/api/orders/*` - Create, list, detail, status update
- `/api/contact/*` - Submit, list, mark read, delete
- `/api/users` - List, role update, delete
- `/api/admin/stats` - Dashboard analytics

## 🚀 Getting Started

### Development Server

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/page.tsx`. The page auto-updates as you edit the file.

### Available Scripts

```bash
# Development
npm run dev

# Production build
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

## 📁 Project Structure

```
src/
├── app/              # Next.js App Router
│   ├── layout.tsx    # Root layout
│   ├── page.tsx      # Home page
│   └── globals.css   # Global styles
├── components/       # Reusable React components
├── lib/
│   └── utils.ts      # Utility functions for shadcn/ui
└── styles/           # Additional styles

public/               # Static assets
.github/              # GitHub configuration
```

## 🎨 Using Components

### shadcn/ui Components

Add new shadcn/ui components:

```bash
npx shadcn@latest add [component-name]
```

Example:
```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
```

### Lucide React Icons

Use icons in your components:

```tsx
import { Heart, Star, Menu } from 'lucide-react';

export default function Home() {
  return (
    <div>
      <Heart size={24} />
      <Star size={24} />
      <Menu size={24} />
    </div>
  );
}
```

### Framer Motion Animations

Add animations to your components:

```tsx
import { motion } from 'framer-motion';

export default function AnimatedBox() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1 }}
    >
      Animated Content
    </motion.div>
  );
}
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Lucide React Icons](https://lucide.dev/)
- [Framer Motion Documentation](https://www.framer.com/motion/)

## 🌐 Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
