# FAEI — Field Activity & Engagement Intelligence

A cross-industry field visit intelligence platform replacing spreadsheet-based visit tracking with AI-powered pattern analysis, conversion prediction, and automated reporting.

## Setup

```bash
npm install
cp .env.example .env.local
# Add your VITE_ANTHROPIC_API_KEY to .env.local
npm run dev
```

## Features

- **Visit Pipeline** — Scheduled → In Progress → Completed → Follow-Up → Closed Won/Lost
- **Multi-Workflow** — Sales, Field Service, Healthcare, Real Estate, Compliance, Retail
- **AI Intelligence Layer** — Conversion probability, visit pattern analysis, route optimization
- **Active BI Dashboard** — KPIs, alerts, activity charts, at-risk account flags
- **Account Management** — Risk scoring, visit history, engagement tracking
- **Exports** — CSV and PDF report generation

## Architecture

```
src/
  types/          # TypeScript interfaces
  utils/          # Pure helper functions (dates, export, data)
  services/       # Business logic (storage, AI API)
  hooks/          # Custom React hooks
  components/     # Reusable UI components
  pages/          # Route-level page components
```

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Recharts
- Lucide React Icons
- Anthropic Claude API (AI features)

## Deployment (Vercel)

1. Push to GitHub
2. Import repo in Vercel
3. Set `VITE_ANTHROPIC_API_KEY` in Vercel environment variables
4. Deploy

> **Note:** For production, proxy Anthropic API calls through a serverless function to keep your API key server-side.

## Monetization

- Freemium: up to 3 users, 50 visits/month
- Starter $29/user/month: unlimited visits, basic AI
- Pro $59/user/month: full AI intelligence, custom workflows
- Enterprise $99/user/month: CRM integrations, white-label, SSO
