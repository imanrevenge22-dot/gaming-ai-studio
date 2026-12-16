# EmiX.VI — Next.js rebuild

This app is intentionally isolated in `emix-next/` so the existing GitHub Pages site remains untouched.

## Local development

```bash
npm install
npm run dev
```

## Vercel

Import the GitHub repository and set **Root Directory** to `emix-next`.
Framework preset: Next.js. Build command: `npm run build`.

## Environment variables

Add these in Vercel only after confirming the Supabase project configuration:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never add a Supabase service-role key to client-side code.

The existing HTML site, Supabase schema, storage, and Telegram bot are not modified by this scaffold.
