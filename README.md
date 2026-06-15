# CaseFlow AI — Legal Document Intelligence

A full-stack web application for law firms to upload, analyze, and summarize
medical records and legal documents using AI.

---

## What It Does

- Upload PDFs or paste text (medical records, case files, legal docs)
- AI extracts: dates, names, events, care details
- Generates: timeline, case summary, legal review flags
- Saves every case to a database per user login
- Download a text report for any case

---

## Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | React + React Router    |
| Backend    | Node.js + Express       |
| Database   | PostgreSQL (Supabase)   |
| AI         | Claude (Anthropic API)  |
| PDF Parse  | pdf-parse               |
| Auth       | JWT (jsonwebtoken)      |
| Hosting    | Vercel (FE) + Railway (BE) |

---

## Local Development Setup

### Step 1 — Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Step 2 — Set up Supabase (free database)

1. Go to https://supabase.com and create a free account
2. Create a new project
3. Go to Settings → Database → Connection String → URI
4. Copy the connection string

### Step 3 — Get your API keys

**Anthropic API Key:**
1. Go to https://console.anthropic.com
2. Create an API key
3. Copy it

**JWT Secret:**
Run this in terminal to generate one:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Step 4 — Configure backend environment

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in:
```
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
JWT_SECRET=your-generated-secret
ANTHROPIC_API_KEY=sk-ant-...
FRONTEND_URL=http://localhost:3000
```

### Step 5 — Run locally

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# Runs on http://localhost:4000

# Terminal 2 — Frontend
cd frontend
npm start
# Runs on http://localhost:3000
```

Open http://localhost:3000 — register an account and start analyzing.

---

## Deploying to Production

### Backend → Railway (free tier)

1. Go to https://railway.app
2. "New Project" → "Deploy from GitHub repo" → select this repo
3. Set root directory to `/backend`
4. Add all environment variables from your `.env`
5. Add one more: `NODE_ENV=production`
6. Railway gives you a URL like: `https://caseflow-backend.railway.app`

### Frontend → Vercel (free)

1. Go to https://vercel.com
2. "New Project" → import from GitHub
3. Set root directory to `/frontend`
4. Add environment variable:
   - `REACT_APP_API_URL` = `https://caseflow-backend.railway.app/api`
5. Deploy — Vercel gives you a URL like: `https://caseflow-ai.vercel.app`

### Update backend CORS

In your Railway environment variables, update:
```
FRONTEND_URL=https://caseflow-ai.vercel.app
```

---

## Project Structure

```
caseflow/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── db.js              # PostgreSQL connection + schema
│   ├── middleware/
│   │   └── auth.js        # JWT token verification
│   ├── routes/
│   │   ├── auth.js        # Register, login, /me
│   │   ├── analyze.js     # PDF upload + Claude analysis
│   │   └── cases.js       # CRUD for saved cases
│   └── .env.example
│
└── frontend/
    └── src/
        ├── App.jsx                    # Routing
        ├── hooks/useAuth.js           # Auth context
        ├── utils/api.js               # All API calls
        └── pages/
            ├── LoginPage.jsx          # Login + register
            ├── DashboardPage.jsx      # Case list + stats
            ├── AnalyzePage.jsx        # Upload + analyze
            └── CasePage.jsx           # Full case results
```

---

## API Reference

| Method | Endpoint           | Auth | Description               |
|--------|--------------------|------|---------------------------|
| POST   | /api/auth/register | No   | Create account            |
| POST   | /api/auth/login    | No   | Get JWT token             |
| GET    | /api/auth/me       | Yes  | Get current user          |
| POST   | /api/analyze       | Yes  | Upload + analyze docs     |
| GET    | /api/cases         | Yes  | List all cases            |
| GET    | /api/cases/:id     | Yes  | Get one case              |
| PATCH  | /api/cases/:id     | Yes  | Update title/status       |
| DELETE | /api/cases/:id     | Yes  | Delete case               |

---

## Selling This to Law Firms

**Pricing suggestion:**
- $199/month per firm (unlimited cases)
- $299/month for firms > 5 attorneys
- Free 14-day trial

**Your pitch:**
"This tool reduces 8 hours of document review to 15 minutes.
At $400/hr attorney billing rates, that's $3,200 saved per case.
You pay $199/month."

**Where to find clients:**
- Georgia State Bar Association member directory
- Atlanta legal networking events
- Cold email to personal injury / medical malpractice firms
  (they deal with the most medical records)

---

## Legal Disclaimer (include in your app)

CaseFlow AI is a document organization and summarization tool.
It does not provide legal advice. All AI-generated summaries must be
independently verified by qualified legal counsel before use in
any legal proceeding.

---

Built by a Georgia Tech / Kennesaw State software engineering graduate.
"# caseflowai" 
