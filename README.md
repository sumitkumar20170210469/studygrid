# StudyGrid

Indian educational learning platform built with React, Vite, TypeScript, Tailwind CSS, and Firebase (Firestore & Google Auth).

## Run Locally

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

Useful checks:

```bash
npm run lint   # TypeScript type-check (tsc --noEmit)
npm run build  # Production build to dist/
```

## Environment Variables

Copy `.env.example` to `.env` if overriding defaults locally. Never commit `.env` files or secrets.

- `VITE_DATA_PROVIDER`: `auto` (default), `firebase`, `supabase`, or `local`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_DATABASE_ID`: Optional Firebase client overrides (defaults come from `firebase-applet-config.json`)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`: Optional Supabase configuration (writes require verified admin sign-in and Row Level Security on `studygrid_collections`)
- `VITE_ADSENSE_CLIENT_ID`: Optional Google AdSense publisher ID (`ca-pub-...`, also configurable in the Admin Dashboard)
- `APP_URL`: Canonical deployment URL

## Deploy Notes

1. Build the production bundle with `npm run build` (`dist/`).
2. Deploy `firestore.rules` to your Firebase project whenever rules change.
3. `firebase.json` configures Firebase Hosting rewrites and security headers (including CSP compatible with Firebase Auth/Firestore, Google Fonts, Google Drive/NCERT embeds, and AdSense).
4. Before launching on a custom domain, replace the preview URL in `index.html`, `public/robots.txt`, and `public/sitemap.xml` (marked with `TODO: replace with real domain when purchased`).
