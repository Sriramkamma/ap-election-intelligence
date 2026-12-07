# AP Report (English) — Election Results Dashboard

An English React + Vite + Tailwind CSS election results dashboard modeled on `apreport.online/#urban` (Municipal, Results 2026, MPTC / ZPTC, Past Results 2014–2024, individual urban body division breakdowns, dark mode, and live counting demo — without the News section).

## Run Locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

### Option 1: GitHub + Vercel Dashboard (Recommended)
1. Push this folder to a new GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Vercel auto-detects **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Click **Deploy**.

### Option 2: Vercel CLI
```bash
npm install -g vercel
vercel --prod
```
