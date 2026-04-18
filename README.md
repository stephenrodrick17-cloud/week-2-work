# ResumeForge - AI-Powered Resume Builder 🚀

A full-stack MERN + AI SaaS application for building, optimizing, and managing resumes with AI assistance.

## ⚠️ CRITICAL: MANDATORY CONFIGURATION REQUIRED

**This application REQUIRES all of the following services before it can run:**

| ✅ Service | Purpose | Setup Time |
|-----------|---------|-----------|
| **MongoDB Atlas** | Database (stores all user data) | 5 min |
| **Anthropic Claude API** | AI resume writing | 3 min |
| **Google Gemini API** | Job description analysis | 3 min |
| **Stripe** | Payment processing | 5 min |
| **JWT Secret** | User authentication | 1 min |

### 🚀 Start Here: [SETUP.md](./SETUP.md)

Complete step-by-step setup guide for all required services (15 minutes total)

### 📋 Quick Reference: [CONFIGURATION.md](./CONFIGURATION.md)

Detailed configuration options and pricing for each service

---

## 📁 Project Structure

```
resumeforge/
├── frontend/                 # React.js + Vite (Port 3000)
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── store/           # Redux state management
│   │   ├── App.jsx          # Main app component
│   │   ├── main.jsx         # Entry point
│   │   └── modules.css      # Global styles
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── .env                 # Frontend environment variables
│
├── backend/                  # Node.js + Express (Port 5000)
│   ├── server.js            # Express server entry point
│   ├── routes/              # API route handlers
│   ├── models/              # Database schemas
│   ├── aiService.js         # AI integration (Claude, Gemini)
│   ├── pdfService.js        # PDF generation
│   ├── package.json
│   ├── .env                 # Backend environment variables
│   └── Dockerfile           # Docker configuration
│
├── package.json             # Root monorepo configuration
├── README.md               # This file
└── .gitignore
```

## 🚀 Quick Start

### ⚠️ Prerequisites (ALL MANDATORY)

Before starting, ensure you have:

1. ✅ **Node.js >= 16.0.0** - [Download here](https://nodejs.org/)
2. ✅ **npm >= 8.0.0** - Comes with Node.js
3. ✅ **MongoDB Atlas Account** - FREE tier [Create here](https://www.mongodb.com/cloud/atlas)
4. ✅ **Anthropic API Key** - [Get here](https://console.anthropic.com/)
5. ✅ **Google Gemini API Key** - [Get here](https://ai.google.dev/)
6. ✅ **Stripe Account** - [Create here](https://stripe.com/)

**⏱️ Total setup time: ~15-20 minutes**

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

   Or manually:
   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   cd backend && npm install && cd ..

   # Install frontend dependencies
   cd frontend && npm install && cd ..
   ```

### 📝 Environment Setup - MANDATORY

**You MUST configure these files before the app will run:**

#### Backend (`backend/.env`) - ALL REQUIRED:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# MANDATORY - MongoDB connection string
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/DBNAME?retryWrites=true&w=majority

# MANDATORY - Authentication
JWT_SECRET=your_32_character_random_string_here

# MANDATORY - AI Services
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# MANDATORY - Payments
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_PRO_MONTHLY_PRICE_ID=price_xxxxxxxxxxxxxxxx
STRIPE_PRO_YEARLY_PRICE_ID=price_xxxxxxxxxxxxxxxx
```

#### Frontend (`frontend/.env`) - ALL REQUIRED:
```env
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### ✅ Verification

Before running, verify your configuration:

```bash
# Windows
.\validate-env.ps1

# Linux/Mac
bash validate-env.sh
```

You should see:
```
✅ All environment variables are properly configured!
```

### Running the Project

**Development Mode (Both servers):**
```bash
npm run dev
```

**Backend Only (Port 5000):**
```bash
npm run dev:backend
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📡 API Base: http://localhost:5000/api
✅ All systems operational!
```

**Frontend Only (Port 3000):**
```bash
npm run dev:frontend
```

Health check: **http://localhost:5000/health**

**Frontend Only (Port 3000):**
```bash
npm run dev:frontend
```

**Production Build:**
```bash
npm run build
npm start
```

## 🔌 API Endpoints

All API routes are prefixed with `/api`:

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND (React.js + Vite)                                     │
│  • Split-screen editor (form left, live preview right)          │
│  • Redux Toolkit + Redux Persist (state + auth)                 │
│  • Server-Sent Events for AI streaming responses                │
│  • Stripe.js for payment UI                                     │
└──────────────────────┬──────────────────────────────────────────┘
                       │ REST API / SSE
┌──────────────────────▼──────────────────────────────────────────┐
│  BACKEND (Node.js + Express)                                    │
│  • JWT authentication middleware                                │
│  • AI orchestration (Claude & Gemini)                           │
│  • Puppeteer PDF generation service                             │
│  • Stripe webhook handler                                       │
│  • Rate limiting (free tier enforcement)                        │
└──────────┬──────────────────┬───────────────────────────────────┘
           │                  │
┌──────────▼──────┐  ┌────────▼────────────────────────────────┐
│  MongoDB Atlas  │  │  External APIs                          │
│  • Resume docs  │  │  • Anthropic Claude (bullet rewriting)  │
│  • User + subs  │  │  • Google Gemini 1.5 Flash (JD analysis)│
│  • Vector index │  │  • Stripe (payments + webhooks)         │
└─────────────────┘  └─────────────────────────────────────────┘
```

## 🛠️ Technology Stack

### Frontend
- React 18
- Vite
- React Router
- Redux Toolkit
- React Hot Toast
- Stripe.js

### Backend
- Node.js
- Express
- MongoDB + Mongoose
- JWT Authentication
- Anthropic Claude AI
- Google Gemini AI
- Stripe Payments
- Puppeteer PDF

## 📝 API Routes

- **POST /api/auth/login** - User login
- **POST /api/auth/register** - User registration
- **GET /api/resume** - List resumes
- **POST /api/resume** - Create resume
- **POST /api/ai/analyze-jd** - Analyze job description
- **POST /api/pdf/export** - Generate PDF
- **POST /api/stripe/checkout** - Stripe checkout
│   │   └── User.js                # User + subscription + usage tracking
│   ├── routes/
│   │   └── routes.js              # Auth + Resume + AI + Stripe routes
│   ├── middleware/
│   │   └── auth.js                # JWT protect + requirePro guards
│   └── services/
│       ├── aiService.js           # Claude + Gemini AI logic
│       └── pdfService.js          # Puppeteer HTML→PDF renderer
│
└── frontend/
    └── src/
        ├── App.jsx                # Router + protected routes
        ├── store/
        │   ├── index.js           # Redux store + persist config
        │   ├── resumeSlice.js     # Resume state + async thunks
        │   └── authSlice.js       # Auth state (inside AuthPages.jsx)
        ├── pages/
        │   ├── EditorPage.jsx     # Split-screen resume builder
        │   ├── DashboardPage.jsx  # Resume list + stats
        │   ├── PricingPage.jsx    # Stripe upgrade flow
        │   └── AuthPages.jsx      # Login + Register
        ├── components/
        │   ├── Editor/
        │   │   ├── PersonalInfoForm.jsx
        │   │   ├── ExperienceForm.jsx
        │   │   ├── EducationAndSkillsForms.jsx
        │   │   └── JDAnalyzer.jsx
        │   └── Preview/
        │       └── ResumePreview.jsx
        └── services/
            └── api.js             # Axios + JWT interceptor
```

---

## Week-by-Week Implementation

### Week 1 — The Builder Core
**Goal:** Data entry → live preview

- [x] MongoDB Resume schema (Education, Experience, Skills, Projects)
- [x] Redux state management (resumeSlice with all CRUD reducers)
- [x] Split-screen UI — form left, live preview right
- [x] All form components (Personal, Experience, Education, Skills)
- [x] Auto-save with 2s debounce
- [ ] Drag-and-drop bullet reordering (use `@dnd-kit/core`)
- [ ] Resume version history sidebar

**Verification:** Full round-trip: fill form → preview updates live → save to MongoDB → reload persists.

### Week 2 — AI Writer & Optimization
**Goal:** The "Magic" button

- [x] JD Analyzer: Gemini 1.5 Flash extracts tiered keywords
- [x] ATS Score: weighted keyword matching with visual progress bar
- [x] Bullet Rewriter: Claude rewrites with JD keyword injection
- [x] Summary Generator: AI writes professional summary from resume data
- [x] Free tier enforcement (3 rewrites/day)
- [ ] SSE streaming: stream bullet rewrites token-by-token
- [ ] Single bullet rewrite endpoint + UI button per bullet

**Verification:** Upload a JD → get keywords → ATS score changes → click "AI Rewrite" → bullets update with keywords highlighted in preview.

### Week 3 — PDF Generation & Payment
**Goal:** The Product

- [x] Puppeteer backend service: HTML template → pixel-perfect A4 PDF
- [x] 5 color themes (Classic, Modern, Minimal, Executive, Creative)
- [x] Stripe Checkout session creation
- [x] Stripe webhook handler (checkout.completed → upgrade user)
- [x] Pro feature gating (unlimited resumes, cover letters, templates)
- [ ] Stripe billing portal integration
- [ ] Invoice email on successful payment

**Verification:** Free user hits limit → Stripe Checkout opens → payment completes → webhook fires → user.subscription.plan becomes "pro" → premium features unlock immediately.

### Week 4 — Final Polish
**Goal:** Delivery

- [x] Cover Letter Generator (Pro, Gemini)
- [x] User Dashboard with stats and resume grid
- [ ] Cover Letter dedicated editor UI
- [ ] Resume PDF page boundary detection (avoid cutting across sections)
- [ ] Mobile-responsive editor (drawer panels)
- [ ] Email verification on register
- [ ] Admin dashboard (usage metrics, revenue)

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- Docker + Docker Compose (for MongoDB)
- Stripe CLI (for webhook testing)

### 1. Clone and configure
```bash
git clone <repo>
cd resumeforge

# Backend env
cp backend/.env.example backend/.env
# Fill in: MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY, GEMINI_API_KEY, STRIPE_*

# Frontend env
echo "REACT_APP_API_URL=http://localhost:5000/api" > frontend/.env
```

### 2. Start with Docker Compose
```bash
docker-compose up -d
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# MongoDB:  localhost:27017
```

### 3. Or start manually
```bash
# Terminal 1: Backend
cd backend && npm install && npm run dev

# Terminal 2: Frontend
cd frontend && npm install && npm start
```

### 4. Test Stripe webhooks locally
```bash
stripe login
stripe listen --forward-to localhost:5000/api/stripe/webhook
# Copy the webhook secret into backend/.env as STRIPE_WEBHOOK_SECRET
```

---

## Key API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Get JWT token |
| GET | `/api/resume` | JWT | List user resumes |
| POST | `/api/resume` | JWT | Create resume |
| PUT | `/api/resume/:id` | JWT | Update resume |
| GET | `/api/resume/:id/pdf` | JWT | Download PDF |
| POST | `/api/ai/analyze-jd` | JWT | Extract JD keywords |
| POST | `/api/ai/rewrite-bullets` | JWT | AI rewrite bullets |
| POST | `/api/ai/generate-summary` | JWT | AI write summary |
| POST | `/api/ai/cover-letter` | JWT + Pro | Generate cover letter |
| POST | `/api/stripe/create-checkout` | JWT | Start Stripe Checkout |
| POST | `/api/stripe/webhook` | Stripe sig | Handle payment events |

---

## MongoDB Atlas Setup

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Add a database user and whitelist your IP
3. Copy the connection string to `MONGODB_URI` in `.env`
4. Indexes are created automatically by Mongoose schema definitions

For vector search (future RAG features):
```javascript
// In Atlas UI: Create Search Index on resumes collection
{
  "mappings": {
    "dynamic": true,
    "fields": {
      "embedding": {
        "dimensions": 1536,
        "similarity": "cosine",
        "type": "knnVector"
      }
    }
  }
}
```

---

## Deployment

### Backend → Railway / Render
```bash
# Set all env vars in platform dashboard
# Puppeteer requires: --no-sandbox flag (already in pdfService.js)
```

### Frontend → Vercel
```bash
cd frontend
vercel --prod
# Set REACT_APP_API_URL=https://your-backend.railway.app/api
```

### MongoDB → Atlas (Free M0 tier for dev, M10+ for prod)

---

## Subscription Plans

| Feature | Free | Pro (₹499/mo) |
|---------|------|----------------|
| Resumes | 1 | Unlimited |
| AI rewrites | 3/day | Unlimited |
| Templates | 1 | 12 |
| Cover letters | ✗ | ✓ |
| Version history | ✗ | ✓ |
| Dashboard | ✓ | ✓ |
| PDF export | ✓ | ✓ |
| ATS scoring | ✓ | ✓ |

---

## License
Confidential — Zaalima Development Pvt. Ltd. © 2025

---

## 🚨 IMPORTANT: Mandatory Configuration

### Status: ✅ ALL SERVICES REQUIRED

**The application WILL NOT START without all of these configured:**

✅ **MongoDB Atlas** - For storing all user data and resumes  
✅ **Anthropic Claude API** - For AI-powered resume writing  
✅ **Google Gemini API** - For job description analysis  
✅ **Stripe** - For payment processing  
✅ **JWT Secret** - For user authentication  

### 📋 Complete Setup Documentation

Follow this in order:

1. **[SETUP.md](./SETUP.md)** - Step-by-step guide for all services (15 min)
2. **[CONFIGURATION.md](./CONFIGURATION.md)** - Reference for all API keys and pricing
3. **[validate-env.ps1](./validate-env.ps1)** or **[validate-env.sh](./validate-env.sh)** - Verify all configs

### ✅ Verification Checklist

Before running `npm run dev`, ensure:

- [ ] Copied `.env` files from `.env.example`
- [ ] Added MongoDB connection string to `backend/.env`
- [ ] Generated JWT secret and added to `backend/.env`
- [ ] Got Anthropic API key from console.anthropic.com
- [ ] Got Gemini API key from ai.google.dev
- [ ] Got Stripe keys from stripe.com/dashboard
- [ ] Ran validation script and saw: "✅ All environment variables are properly configured!"

### 🆘 If App Won't Start

**Error: "Missing required environment variables"**
→ Check [SETUP.md](./SETUP.md) and fill in all values in `.env` files

**Error: "MongoDB connection error"**
→ Verify MongoDB URI in `backend/.env` and whitelist IP in MongoDB Atlas

**Error: "API key not working"**
→ Ensure no spaces around `=` in `.env` files, then restart server

### 📚 Additional Documentation

- `INDEX.md` - Complete documentation index
- `backend/.env.example` - Backend environment template with descriptions
- `frontend/.env.example` - Frontend environment template with descriptions

---

**Last Updated:** April 17, 2026  
**Status:** Ready for Development ✅  
**Configuration:** All Mandatory ⚠️  
**Setup Time:** 15-20 minutes

