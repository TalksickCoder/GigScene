# GigScene — Go out. Know your cost.

Smart door-to-door experience budget planner built for concerts, festivals, college events, road trips, and weekend outings.

## Phase 1 MVP Features
- **Landing Page (`/`):** Hero, interactive sample budget dashboard (*Wakad → Mumbai Indie Concert* & *College Fest Day Out*), and How It Works.
- **Trip Setup Wizard (`/plan`):** 9 experience types, manual start/venue entry with optional geolocation, target budget, and 1-click **Auto-fill Starter Estimates** or **Start Blank**.
- **Saved Trips (`/trips`):** Local browser persistence (`localStorage`) with sample trip restore and delete support.
- **Door-to-Door Journey Planner (`/trips/[id]`):**
  - Separate **Outbound** and **Return** planners with late-night safety reminders and **Copy & Reverse Outbound**.
  - **Cheapest / Balanced / Most Convenient** route comparison tabs.
  - Add, edit, delete, reorder (Up/Down), duplicate, and insert transfer legs + 1-tap quick-add Indian estimates.
- **Food, Tickets, Misc & Buffers:** Essential vs. optional toggles, ticket **Already Paid** tracking, non-judgmental **Impulse Spending Buffer**, and protected **Emergency Reserve**.
- **Budget Dashboard & Analyzer:** Minimum / Expected / Maximum estimates, animated budget meter, smart non-shaming suggestions, weekly savings target, equal group split, and 1-tap copyable summary.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm test      # Run calculation & template unit tests
npm run lint  # Run ESLint
npm run build # Run production TypeScript + Next.js build
```

## Deploying to GitHub & Vercel
1. Create a new empty repository on GitHub (e.g., `gigscene`).
2. Connect and push your local `main` branch:
   ```bash
   git remote add origin https://github.com/<your-username>/gigscene.git
   git push -u origin main
   ```
3. Go to [vercel.com/new](https://vercel.com/new), import your `gigscene` GitHub repository, keep the default Next.js settings, and click **Deploy**.
   *(No environment variables are required for Phase 1.)*
