# Creators.app — Frontend Assignment

Built from the Figma assignment (**01 — Creator Registration & Login** and **Bookings**) using a fully mocked, `localStorage`-persisted API layer so all flows work end-to-end as a static deployment.

## Tech Stack
- **React 19 + TypeScript + Vite 8 + Tailwind CSS v4**
- **shadcn/ui** (latest CLI, **Nova / Radix** preset) + **Sonner** toasts + **Geist** font
- **TanStack Query** (`@tanstack/react-query`) for all async queries, mutations & caching
- **TanStack Router** (`@tanstack/react-router`) for routing
- **React Hook Form** (`react-hook-form` + `@hookform/resolvers` + `zod`) for all forms
- **Zustand** (`zustand`) for global auth session state

## Project Structure

```text
src/
  main.tsx             # QueryClientProvider + Zustand bootstrap + RouterProvider
  router.tsx           # TanStack Router route tree + Sonner Toaster
  types.ts             # Shared domain types
  lib/
    api.ts             # apiFetch entry point (delegates to mockApi.ts)
    mockApi.ts         # localStorage-persisted mock backend (auth, OTP, bookings, availability, public page)
    queryClient.ts     # TanStack Query client
    format.ts          # INR, date & countdown helpers
  store/
    useAuthStore.ts    # Zustand auth session store
  components/
    AppShell.tsx       # Shared sidebar layout + Outlet
    ui/                # CLI-generated shadcn primitives
  screens/
    Auth/              # AuthScreen.tsx, auth.utils.tsx, components/*
    Bookings/          # BookingsScreen.tsx, bookings.utils.tsx, components/*
    Availability/      # AvailabilityScreen.tsx, availability.utils.tsx, components/*
    PublicWebsite/     # PublicWebsiteScreen.tsx, publicWebsite.utils.tsx
    Dashboard/         # DashboardScreen.tsx
    Brands/            # BrandsScreen.tsx
    Wallet/            # WalletScreen.tsx
    Placeholder/       # PlaceholderScreen.tsx, placeholder.utils.tsx
```

## Run Locally

```bash
npm run dev      # http://localhost:5173
npm run build    # Production build in dist/
```

## Demo Credentials
- **Email**: `aanya@creators.app`
- **Password**: `Password123!`
- Or click **"Try Demo Dashboard →"** on `/auth`.

## Static Deployment (Vercel / Netlify)
- **Root Directory**: `./` (default — no subdirectory needed)
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- SPA route fallbacks are preconfigured via `vercel.json` and `public/_redirects`.

> Reset demo data anytime by clearing `creators_app_mock_db_v1` in browser `localStorage`.
