# ✅ MANDATORY CONFIGURATION CHECKLIST

## 🚨 CRITICAL: ALL ITEMS MUST BE COMPLETED

App will NOT start without these configurations!

---

## 📋 Configuration Checklist

### ✅ MongoDB Atlas Setup
- [ ] Visit: https://www.mongodb.com/cloud/atlas
- [ ] Create free account
- [ ] Create new cluster
- [ ] Create database user (username & password)
- [ ] Whitelist your IP address (Network Access)
- [ ] Get connection string (Connect → Connect your application)
- [ ] Paste into `backend/.env` under `MONGODB_URI`
- [ ] Format: `mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/DBNAME?retryWrites=true&w=majority`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ Anthropic Claude AI Setup
- [ ] Visit: https://console.anthropic.com/
- [ ] Create account
- [ ] Go to API Keys section
- [ ] Create new API key
- [ ] Key starts with: `sk-ant-`
- [ ] Paste into `backend/.env` under `ANTHROPIC_API_KEY`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ Google Gemini API Setup
- [ ] Visit: https://ai.google.dev/
- [ ] Click "Get API Key" button
- [ ] Create new API key in Google AI Studio
- [ ] Key starts with: `AIza`
- [ ] Paste into `backend/.env` under `GEMINI_API_KEY`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ Stripe Setup - Part 1 (Backend Keys)
- [ ] Visit: https://dashboard.stripe.com/
- [ ] Create account
- [ ] Go to Developers → API Keys
- [ ] Copy Secret Key (starts with `sk_test_` or `sk_live_`)
- [ ] Paste into `backend/.env` under `STRIPE_SECRET_KEY`
- [ ] Go to Developers → Webhooks
- [ ] Add endpoint: `YOUR_SERVER_URL/api/stripe/webhook`
- [ ] Copy Signing Secret (starts with `whsec_`)
- [ ] Paste into `backend/.env` under `STRIPE_WEBHOOK_SECRET`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ Stripe Setup - Part 2 (Create Products & Get Price IDs)
- [ ] In Stripe Dashboard, go to Products
- [ ] Create Product 1:
  - [ ] Name: "ResumeForge Pro - Monthly"
  - [ ] Price: $9.99
  - [ ] Billing period: Monthly
  - [ ] Copy Price ID (format: `price_XXXXX`)
  - [ ] Paste into `backend/.env` under `STRIPE_PRO_MONTHLY_PRICE_ID`
- [ ] Create Product 2:
  - [ ] Name: "ResumeForge Pro - Yearly"
  - [ ] Price: $99.99
  - [ ] Billing period: Yearly
  - [ ] Copy Price ID (format: `price_XXXXX`)
  - [ ] Paste into `backend/.env` under `STRIPE_PRO_YEARLY_PRICE_ID`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ Stripe Setup - Part 3 (Frontend Key)
- [ ] In Stripe Dashboard, go to Developers → API Keys
- [ ] Copy Publishable Key (starts with `pk_test_` or `pk_live_`)
- [ ] Paste into `frontend/.env` under `VITE_STRIPE_PUBLIC_KEY`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ JWT Secret Generation
- [ ] Run this command in terminal:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- [ ] Copy the output (64 character string)
- [ ] Paste into `backend/.env` under `JWT_SECRET`

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

### ✅ Frontend API URL
- [ ] Set `VITE_API_URL=http://localhost:5000` in `frontend/.env`
- [ ] (For production, update to your deployed backend URL)

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

## 🔍 Verification

### Run Validation Script

**Windows:**
```bash
.\validate-env.ps1
```

**Linux/Mac:**
```bash
bash validate-env.sh
```

Should output:
```
✅ MONGODB_URI - Configured
✅ JWT_SECRET - Configured
✅ ANTHROPIC_API_KEY - Configured
✅ GEMINI_API_KEY - Configured
✅ STRIPE_SECRET_KEY - Configured
✅ STRIPE_WEBHOOK_SECRET - Configured
✅ VITE_API_URL - Configured
✅ VITE_STRIPE_PUBLIC_KEY - Configured

✅ All environment variables are properly configured!
```

- [ ] Validation script passes

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

## 🚀 Start the Application

### Start Both Servers
```bash
npm run dev
```

Expected backend output:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
📡 API Base: http://localhost:5000/api
✅ All systems operational!
```

Expected frontend output:
```
➜ Local: http://localhost:3000/
```

- [ ] Backend server started successfully
- [ ] Frontend server started successfully
- [ ] Both show "operational" messages

**Status:** ☐ Not Done | ☐ In Progress | ☐ DONE ✅

---

## 📊 Configuration Summary

| Service | Status | Details |
|---------|--------|---------|
| MongoDB | ☐ | Connection URL in backend/.env |
| JWT Secret | ☐ | 32+ character string in backend/.env |
| Anthropic | ☐ | API key in backend/.env |
| Gemini | ☐ | API key in backend/.env |
| Stripe Secret | ☐ | API key in backend/.env |
| Stripe Webhook | ☐ | Signing secret in backend/.env |
| Stripe Products | ☐ | Monthly & Yearly prices configured |
| Stripe Public | ☐ | Publishable key in frontend/.env |
| Frontend API | ☐ | URL configured in frontend/.env |

---

## ⏱️ Time Estimate

- MongoDB setup: **5 minutes**
- Anthropic API: **3 minutes**
- Gemini API: **3 minutes**
- Stripe setup: **5 minutes**
- JWT secret: **1 minute**
- Validation: **2 minutes**
- **Total: 20-30 minutes**

---

## 🎯 Success Criteria

You're done when:

✅ All items in this checklist are marked DONE  
✅ Validation script shows all configurations OK  
✅ Both servers start with "operational" message  
✅ You can access http://localhost:3000  
✅ No error messages in console  

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Missing env vars" error | Check all .env files have values, restart server |
| MongoDB connection error | Verify URI, check IP whitelist in MongoDB Atlas |
| API key not working | No spaces around `=`, restart server |
| Stripe payment fails | Verify keys match between backend/frontend |
| Validation script fails | Check .env files exist and have values |

---

## 📝 Save This Checklist

Print or bookmark this page for reference!

---

**Created:** April 17, 2026  
**Last Updated:** April 17, 2026  
**Version:** 1.0  
**Status:** Production Ready ✅
