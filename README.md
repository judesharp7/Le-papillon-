# 🦋 Le Papillon — E-Commerce Platform

A premium clothing e-commerce platform inspired by the butterfly's elegance, built with Next.js 14, TypeScript, TailwindCSS, and React Three Fiber.

## Quick Start

```bash
npm install
cp .env.example .env.local
# Fill in your environment variables
npm run dev
```

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/lepapillon
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
NEXT_PUBLIC_WHATSAPP=2349133194677
NEXT_PUBLIC_EMAIL=aniuchennajude@gmail.com
```

## Deploy to Netlify

1. Push to GitHub
2. Connect repo in Netlify dashboard
3. Add environment variables in Netlify → Site Settings → Environment
4. Deploy!

## Project Structure

```
lepapillon/
├── app/                    # Next.js 14 App Router
│   ├── page.tsx            # Homepage
│   ├── layout.tsx          # Root layout
│   ├── api/                # API Route Handlers
│   │   ├── products/       # GET /api/products
│   │   ├── auth/           # NextAuth endpoints
│   │   ├── cart/           # Cart CRUD
│   │   └── orders/         # Order management
│   ├── products/           # Product listing & detail pages
│   ├── cart/               # Cart page
│   ├── checkout/           # Stripe checkout
│   └── orders/             # Order history & tracking
├── components/
│   ├── 3d/                 # React Three Fiber components
│   │   ├── FloatingProducts.tsx
│   │   ├── ProductCanvas.tsx
│   │   └── HeroScene.tsx
│   ├── ui/                 # shadcn/ui components
│   ├── chat/               # Chat widget
│   └── layout/             # Header, Footer, Nav
├── lib/
│   ├── prisma.ts           # Prisma client singleton
│   ├── stripe.ts           # Stripe config
│   ├── auth.ts             # NextAuth config
│   └── utils.ts            # Helpers (generateRef, formatPrice)
├── prisma/
│   └── schema.prisma       # DB schema
├── public/
│   └── models/             # .glb 3D model files
├── styles/
│   └── globals.css
├── netlify/
│   └── functions/          # Long-running Netlify Functions
├── netlify.toml
└── .env.example
```

## Features

- 🦋 Animated hero with floating brand orbs (canvas-based, upgradeable to R3F)
- ⚡ Flash deals with live countdown timers
- 🔍 Real-time search + category filtering
- 🛒 Cart drawer with quantity management
- 📋 Order reference number system (LP-XXXX-XXXX)
- 💬 Chat widget → WhatsApp + Email with auto-filled reference
- 📦 3-step checkout with form validation
- 🌙 Dark glassmorphism design throughout
