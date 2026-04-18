# 🔐 ResumeForge Configuration Reference Guide

Quick reference for all required API keys and services.

## 📊 Services Overview

| Service | Status | Purpose | Cost |
|---------|--------|---------|------|
| MongoDB Atlas | **REQUIRED** | Database for all data | FREE tier available |
| Anthropic Claude | **REQUIRED** | AI resume writing | Pay-per-use (~$0.01 per request) |
| Google Gemini | **REQUIRED** | Job description analysis | FREE tier available |
| Stripe | **REQUIRED** | Payment processing | 2.9% + $0.30 per transaction |
| JWT Secret | **REQUIRED** | User authentication | N/A (local only) |

---

## 🗄️ MongoDB Atlas Configuration

**Purpose:** Store all user data, resumes, and project files

**Status:** MANDATORY ⚠️

### Quick Setup (5 minutes)
```bash
1. Visit: https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create cluster → Collections → Create database user
4. Copy connection string
5. Paste into backend/.env → MONGODB_URI
```

### Connection String Format
```
mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/DBNAME?retryWrites=true&w=majority
```

### Environment Variable
```env
MONGODB_URI=mongodb+srv://resumeforge_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/resumeforge?retryWrites=true&w=majority
```

### Pricing
- **Free Tier:** Up to 3 shared M0 clusters, unlimited requests ✅
- **Paid:** Starting at $0.08/hour for M2 clusters

---

## 🤖 Anthropic Claude API Configuration

**Purpose:** Intelligent resume bullet point rewriting and editing

**Status:** MANDATORY ⚠️

### Quick Setup (3 minutes)
```bash
1. Visit: https://console.anthropic.com/
2. Sign up / Log in
3. Go to API Keys
4. Create new key
5. Copy key (starts with sk-ant-)
6. Paste into backend/.env → ANTHROPIC_API_KEY
```

### API Key Format
```
sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Environment Variable
```env
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
```

### Pricing
- **Usage-based:** ~$0.003-0.015 per 1K tokens
- Estimate: $0.01-0.05 per user interaction
- **Free trial:** Some credits included with new account

### Models Used
- Claude 3.5 Sonnet (current recommended)
- For bullet writing and content generation

---

## 🌟 Google Gemini API Configuration

**Purpose:** Fast and affordable job description analysis

**Status:** MANDATORY ⚠️

### Quick Setup (3 minutes)
```bash
1. Visit: https://ai.google.dev/
2. Click "Get API Key"
3. Create new API key in Google AI Studio
4. Copy key (starts with AIza)
5. Paste into backend/.env → GEMINI_API_KEY
```

### API Key Format
```
AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Environment Variable
```env
GEMINI_API_KEY=AIza-YOUR_KEY_HERE
```

### Pricing
- **Free tier:** 60 requests per minute (plenty for most users)
- **Paid:** Usage-based, ~$0.075 per 1M input tokens
- Suitable for all user tiers

### Models Used
- Gemini 1.5 Flash (fast, cheaper)
- For JD analysis and keyword extraction

---

## 💳 Stripe Configuration

**Purpose:** Handle all payments for Pro subscriptions

**Status:** MANDATORY ⚠️

### Quick Setup (5 minutes)
```bash
1. Visit: https://dashboard.stripe.com/
2. Sign up / Log in
3. Go to Developers → API Keys
4. Copy Secret Key (sk_test_...)
5. Create products: "Pro Monthly" ($9.99) and "Pro Yearly" ($99.99)
6. Copy Price IDs for each
7. Set up webhook for /api/stripe/webhook endpoint
8. Copy webhook secret (whsec_...)
9. Paste all into backend/.env and frontend/.env
```

### Required Environment Variables
```env
# Backend
STRIPE_SECRET_KEY=sk_test_YOUR_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET
STRIPE_PRO_MONTHLY_PRICE_ID=price_XXXXXXXXXX
STRIPE_PRO_YEARLY_PRICE_ID=price_XXXXXXXXXX

# Frontend
VITE_STRIPE_PUBLIC_KEY=pk_test_YOUR_KEY
```

### Key Formats
- **Secret Key:** `sk_test_xxxx...` (local) or `sk_live_xxxx...` (production)
- **Public Key:** `pk_test_xxxx...` (local) or `pk_live_xxxx...` (production)
- **Webhook Secret:** `whsec_xxxx...`
- **Price ID:** `price_xxxx...`

### Pricing
- **Transaction fee:** 2.9% + $0.30 per successful charge
- **Free for test transactions** (test mode)
- Monthly fee starts at $0 (pay-as-you-go)

### Setting Up Products
1. Dashboard → Products → Add Product
2. Product 1:
   - Name: "ResumeForge Pro - Monthly"
   - Price: $9.99
   - Billing Period: Monthly
3. Product 2:
   - Name: "ResumeForge Pro - Yearly"
   - Price: $99.99
   - Billing Period: Yearly
4. Copy Price ID from each product

### Setting Up Webhook
1. Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-domain/api/stripe/webhook`
3. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy Signing Secret

---

## 🔑 JWT Secret Configuration

**Purpose:** Sign and verify user authentication tokens

**Status:** MANDATORY ⚠️

### Generate Secure Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Output Example
```
a7f3e9c2d1b8e4a6f9c3d2e1b8a7f6e5c4d3b2a1f9e8d7c6b5a4f3e2d1c0b
```

### Environment Variable
```env
JWT_SECRET=a7f3e9c2d1b8e4a6f9c3d2e1b8a7f6e5c4d3b2a1f9e8d7c6b5a4f3e2d1c0b
```

### Security Notes
- Minimum 32 characters (256 bits minimum)
- Should be random and unique per installation
- Never commit to version control
- Keep secret - never share or expose in logs

---

## 🌐 Frontend API Configuration

**Purpose:** Configure frontend to communicate with backend

**Status:** MANDATORY ⚠️

### Environment Variable
```env
VITE_API_URL=http://localhost:5000
```

### For Production
```env
VITE_API_URL=https://api.yourdomain.com
```

---

## ✅ Verification Commands

### Check MongoDB Connection
```bash
# Look for "✅ MongoDB connected successfully" in backend logs
npm run dev:backend
```

### Test Backend Health
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok","timestamp":"..."}
```

### Test Frontend Loading
```bash
# Open browser to http://localhost:3000
# Should load without API errors
```

---

## 🆘 Common Issues & Solutions

### "Cannot find module" error
- Run: `npm run install-all` to install all dependencies

### Environment variables not loading
- Restart dev server after updating .env
- Ensure .env file is in correct folder (backend/ or frontend/)
- Check for spaces around `=` sign

### MongoDB authentication failed
- Verify username and password in connection string
- Check IP whitelist in MongoDB Atlas → Network Access
- Ensure database user has proper permissions

### Stripe payments failing
- Verify Secret Key in backend
- Verify Public Key in frontend
- Test in Stripe test mode first
- Check webhook setup and logs

### API key validation errors
- Ensure no extra spaces or quotes in .env values
- Copy API keys exactly as provided
- Don't include the example format (e.g., "sk-ant-" is part of key, not separate)

---

## 📚 Documentation Links

- [MongoDB Atlas Documentation](https://docs.mongodb.com/manual/)
- [Anthropic API Documentation](https://docs.anthropic.com)
- [Google Gemini Documentation](https://ai.google.dev/docs)
- [Stripe Documentation](https://stripe.com/docs)

---

## 💾 Backing Up Configuration

**Important:** Keep your .env files safe!

```bash
# Create backup
cp backend/.env backend/.env.backup
cp frontend/.env frontend/.env.backup

# Never commit .env to version control
# It's already in .gitignore
```

---

## 🔄 Updating API Keys

When you need to rotate keys (security best practice):

1. Generate new keys from each service
2. Update .env files
3. Restart both servers: `npm run dev`
4. Verify "All systems operational!" message
5. Test basic functionality

---

✅ **All set!** Your ResumeForge instance is ready with all required services configured.
