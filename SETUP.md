# 🚀 ResumeForge - Complete Setup Guide

This guide will walk you through setting up all required services and API keys to run ResumeForge locally.

## ⚠️ MANDATORY REQUIREMENTS

All of the following services MUST be configured before the app will run:

1. ✅ MongoDB Atlas (Database)
2. ✅ Anthropic Claude API (AI for resume writing)
3. ✅ Google Gemini API (AI for job description analysis)
4. ✅ Stripe API (Payment processing)
5. ✅ JWT Secret (Authentication)

---

## 📋 Step-by-Step Setup

### 1️⃣ MongoDB Atlas Setup (Database) - REQUIRED ✅

MongoDB is used to store all user data and resumes. You MUST set this up.

**Steps:**

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **Sign Up** (free tier available)
3. Create an account with email/password
4. Create a new **Cluster**:
   - Choose **Free Tier** (good for development)
   - Select your preferred region (closest to you)
   - Click **Create**
5. Wait for cluster to be created (5-10 minutes)
6. **Create Database User**:
   - Click **Database Access** → **Add New User**
   - Set username: `resumeforge_user`
   - Set password: (use strong password)
   - Click **Create User**
7. **Get Connection String**:
   - Click **Clusters** → **Connect**
   - Choose **Connect your application**
   - Select driver: **Node.js**
   - Copy the connection string

8. **Update `.env`** file in `/backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://resumeforge_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/resumeforge?retryWrites=true&w=majority
   ```
   Replace `YOUR_PASSWORD` with your actual password and update cluster name if different.

**Verify:**
```bash
npm run dev:backend
# Look for: ✅ MongoDB connected successfully
```

---

### 2️⃣ Anthropic Claude API Setup - REQUIRED ✅

Claude AI is used for writing and rewriting resume bullets with high quality.

**Steps:**

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Click **Get started** or **Sign In**
3. Create account with email
4. Verify email
5. Go to **API Keys** section
6. Click **Create Key**
7. Name it: `resumeforge-dev`
8. Copy the API key (starts with `sk-ant-`)

**Update `.env` in `/backend/.env`:**
```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Test:**
```bash
curl -X POST http://localhost:5000/api/ai/test \
  -H "Content-Type: application/json" \
  -d '{"text":"test"}'
```

---

### 3️⃣ Google Gemini API Setup - REQUIRED ✅

Google Gemini is used for fast and affordable job description analysis.

**Steps:**

1. Go to [Google AI Studio](https://ai.google.dev/)
2. Click **Get API Key** button
3. Select or create a Google Cloud project
4. Click **Create API Key in Google AI Studio**
5. Copy the API key (starts with `AIza`)

**Update `.env` in `/backend/.env`:**
```env
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

### 4️⃣ Stripe API Setup - REQUIRED ✅

Stripe handles all payment processing for the Pro subscription.

**Steps:**

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Click **Sign Up** (free account, only charged on transactions)
3. Create account with business email
4. Verify email
5. In Dashboard, click **Developers** (top right)
6. Click **API Keys** on left sidebar

**Get Keys:**
- **Secret Key** (starts with `sk_test_`): This is sensitive, keep it secret
- **Publishable Key** (starts with `pk_test_`): This is public, safe to share

7. Copy both keys

**Update `.env` files:**

In `/backend/.env`:
```env
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_PRO_MONTHLY_PRICE_ID=price_xxxxxxxxxxxxxxxx
STRIPE_PRO_YEARLY_PRICE_ID=price_xxxxxxxxxxxxxxxx
```

In `/frontend/.env`:
```env
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Set up Price IDs:**
1. In Stripe Dashboard, go to **Products**
2. Create two products:
   - **ResumeForge Pro - Monthly**: $9.99/month
   - **ResumeForge Pro - Yearly**: $99.99/year
3. For each, copy the **Price ID** from the pricing section
4. Update the `.env` files with these Price IDs

---

### 5️⃣ JWT Secret Setup - REQUIRED ✅

JWT Secret is used for user authentication tokens.

**Generate a secure secret:**

Run this in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Update `.env` in `/backend/.env`:**
```env
JWT_SECRET=paste_the_generated_string_here
```

---

## 🔍 Verification Checklist

Before starting the app, verify all settings:

- [ ] MongoDB URI is valid and database exists
- [ ] ANTHROPIC_API_KEY starts with `sk-ant-`
- [ ] GEMINI_API_KEY starts with `AIza`
- [ ] STRIPE_SECRET_KEY starts with `sk_test_`
- [ ] STRIPE_WEBHOOK_SECRET starts with `whsec_`
- [ ] JWT_SECRET is at least 32 characters
- [ ] VITE_STRIPE_PUBLIC_KEY starts with `pk_test_`
- [ ] All .env files are saved

---

## 🚀 Start the Application

Once all environment variables are set:

**Terminal 1 - Backend:**
```bash
npm run dev:backend
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
✅ All systems operational!
```

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
```

Expected output:
```
➜ Local: http://localhost:3000/
```

Or run both together:
```bash
npm run dev
```

---

## 🐛 Troubleshooting

### "MongoDB connection error"
- Check internet connection
- Verify MONGODB_URI is correct
- Check MongoDB user credentials
- Ensure IP address is whitelisted in MongoDB Atlas (Network Access)

### "Missing required environment variables"
- Check all .env files have values
- Verify no typos in variable names
- Restart the server after updating .env

### API keys showing as undefined
- Make sure .env file is in correct folder:
  - Backend: `backend/.env`
  - Frontend: `frontend/.env`
- Restart the dev server after updating .env
- Ensure no spaces around `=` sign

### Stripe payments not working
- Verify Secret Key (backend) and Publishable Key (frontend) match
- Test webhook setup in Stripe Dashboard
- Check for CORS issues in browser console

---

## 📞 Support Resources

- [MongoDB Atlas Help](https://docs.mongodb.com/manual/)
- [Anthropic API Docs](https://docs.anthropic.com)
- [Google Gemini Docs](https://ai.google.dev/docs)
- [Stripe Documentation](https://stripe.com/docs)

---

## ✅ You're All Set!

Once you see "All systems operational!" in the backend logs, your ResumeForge instance is ready to use!

Visit `http://localhost:3000` to access the frontend.

Happy resume building! 🎉
