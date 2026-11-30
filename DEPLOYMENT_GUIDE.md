# Deployment Guide — GIFT Autonomous Digital Campus

## 1. Local Development

```bash
npm install
npm run dev
```

## 2. Production Build

```bash
npm run lint
npm run build
npm run preview
```

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Framework Preset:** `Vite`

## 3. GitHub Synchronization

- Production branch: `main`
- Excluded from Git via `.gitignore`: `node_modules/`, `dist/`, `.vercel/`, `.env`, `.env.*` (except `.env.example`), `*.log`.
- Never commit live credentials, API tokens, or `.env.local` files.

## 4. Vercel Deployment & SPA Routing

The repository includes `vercel.json` configured for Vite SPA routing and security headers:
- Rewrites all routes `/(.*)` to `/index.html` so direct navigation and browser refreshes never return `404`.
- Sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

### Automatic Deployments
When the Vercel project is linked to the GitHub repository, every push to `main` automatically triggers a production Vercel deployment, and feature branches/PRs generate preview deployments.

### Environment Variables on Vercel
To enable live Supabase authentication on Vercel:
1. Open **Vercel Project → Settings → Environment Variables**.
2. Add `VITE_SUPABASE_URL` (your Supabase Project URL).
3. Add `VITE_SUPABASE_ANON_KEY` (your Supabase Publishable/Anon Key).
4. **Never** add `SUPABASE_SERVICE_ROLE_KEY` with a `VITE_` prefix.
5. Trigger a redeploy so Vite bundles the public environment variables.
