# 📖 ResumeForge Documentation Index

## 🚀 Getting Started

Choose your starting point:

### 👤 First Time Setup?
Start here: **[SETUP.md](./SETUP.md)**
- Step-by-step guide for all required services
- Copy-paste instructions for each API
- Verification checklist

### 🔍 Quick Reference?
Check this: **[CONFIGURATION.md](./CONFIGURATION.md)**
- All configuration options
- Service pricing
- Common troubleshooting

### 📚 Project Overview?
Read this: **[README.md](./README.md)**
- Project architecture
- Technology stack
- Available commands

---

## ✅ Environment Configuration Status

### MANDATORY (App will not start without these)
✅ MongoDB Atlas - **REQUIRED**
✅ Anthropic Claude API - **REQUIRED**
✅ Google Gemini API - **REQUIRED**
✅ Stripe Payment API - **REQUIRED**
✅ JWT Secret - **REQUIRED**
✅ Stripe Public Key - **REQUIRED** (for frontend)

### OPTIONAL
❌ Cloudinary - For file uploads (currently optional)

---

## 📋 Configuration Checklist

Before running the application:

### Backend Setup (`backend/.env`)
- [ ] MONGODB_URI - MongoDB connection string
- [ ] JWT_SECRET - Authentication secret (32+ chars)
- [ ] ANTHROPIC_API_KEY - Claude API key
- [ ] GEMINI_API_KEY - Google Gemini API key
- [ ] STRIPE_SECRET_KEY - Stripe secret key
- [ ] STRIPE_WEBHOOK_SECRET - Stripe webhook secret
- [ ] STRIPE_PRO_MONTHLY_PRICE_ID - Monthly plan price ID
- [ ] STRIPE_PRO_YEARLY_PRICE_ID - Yearly plan price ID

### Frontend Setup (`frontend/.env`)
- [ ] VITE_API_URL - Backend API URL (default: http://localhost:5000)
- [ ] VITE_STRIPE_PUBLIC_KEY - Stripe publishable key

### Verify Configuration
```bash
# Windows
.\validate-env.ps1

# Linux/Mac
bash validate-env.sh
```

---

## 🔧 Quick Commands

```bash
# Install all dependencies
npm run install-all

# Start both servers (development)
npm run dev

# Start backend only
npm run dev:backend

# Start frontend only
npm run dev:frontend

# Validate environment setup
npm run validate-env  # (after adding it to root package.json scripts)
```

---

## 🌐 Access Points

Once running:

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | React App UI |
| Backend API | http://localhost:5000 | REST API Server |
| Health Check | http://localhost:5000/health | API Status |
| API Docs | http://localhost:5000/api | Available Endpoints |

---

## 📊 Service Costs

Free/Low Cost Setup:

| Service | Free Tier | Cost |
|---------|-----------|------|
| MongoDB | 3 clusters, unlimited data | FREE up to 3 clusters |
| Anthropic Claude | 100k tokens free trial | ~$0.01/request after |
| Google Gemini | 60 requests/min | FREE demo tier |
| Stripe | Free for testing | 2.9% + $0.30 per transaction |
| **Total Cost** | **FREE** for development | **~$0-5/month at launch** |

---

## 🚨 Important Security Notes

1. **Never commit `.env` files** - Already in .gitignore
2. **Keep API keys secret** - Don't share or expose
3. **Use strong JWT secret** - 32+ random characters
4. **Enable Stripe webhook verification** - Required for payments
5. **Whitelist IP in MongoDB** - Restrict access to your servers
6. **Use environment variables** - Never hardcode secrets

---

## 🆘 Getting Help

### Troubleshooting

1. **"Cannot find module" errors**
   → Run: `npm run install-all`

2. **"Missing environment variables" errors**
   → Follow: [SETUP.md](./SETUP.md)

3. **"MongoDB connection failed"**
   → Check: [CONFIGURATION.md](./CONFIGURATION.md) - MongoDB section

4. **"API key not working"**
   → Restart server after updating .env
   → Verify key format in [CONFIGURATION.md](./CONFIGURATION.md)

### Still Issues?

1. Check the relevant documentation file
2. Verify all environment variables are set
3. Ensure all services are accessible (not blocked by firewall)
4. Check browser console for frontend errors
5. Check terminal for backend errors

---

## 📞 Documentation Files

### Primary Documentation
- `README.md` - Project overview and architecture
- `SETUP.md` - Step-by-step setup for all services
- `CONFIGURATION.md` - Configuration reference guide
- `INDEX.md` - This file (documentation index)

### Quick Reference
- `backend/.env.example` - Backend environment template
- `frontend/.env.example` - Frontend environment template

### Validation Scripts
- `validate-env.ps1` - Windows validation
- `validate-env.sh` - Linux/Mac validation

---

## 🎯 Next Steps

1. **First time?** → Start with [SETUP.md](./SETUP.md)
2. **Need quick reference?** → Check [CONFIGURATION.md](./CONFIGURATION.md)
3. **Ready to start?** → Run `npm run dev`
4. **Something broken?** → Check troubleshooting section

---

## ✨ Features Available

Once configured, you can:

✅ Create and edit resumes with AI assistance
✅ Analyze job descriptions for keyword matching
✅ Generate AI-powered cover letters
✅ Export resumes as PDF
✅ Subscribe to Pro plan for advanced features
✅ Track resume versions and changes
✅ Calculate ATS (Applicant Tracking System) score

---

## 📝 License

MIT © 2026 Zaalima Development

---

## 🆕 Updated: April 17, 2026

**Latest Changes:**
- Made all external services MANDATORY (no optional mode)
- Added comprehensive validation scripts
- Added detailed setup guides for all APIs
- Added configuration reference documentation
- Enhanced error messages and logging

---

**Last Updated:** April 17, 2026
**Status:** Production Ready ✅
**Configuration:** All Mandatory ⚠️
