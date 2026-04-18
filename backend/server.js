require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
const aiRoutes = require('./routes/ai');
const pdfRoutes = require('./routes/pdf');
const stripeRoutes = require('./routes/stripe');

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet());

// Allow requests from localhost on any port (for development)
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests from localhost on any port
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(morgan('dev'));

// Stripe webhooks need raw body
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Rate Limiting ─────────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message: { error: 'AI rate limit reached. Upgrade to Pro for unlimited rewrites.' }
});

app.use('/api', apiLimiter);
app.use('/api/ai', aiLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/stripe', stripeRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ─── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ─── Environment Validation ──────────────────────────────────────────────────
const requiredEnvVars = [
  'JWT_SECRET',
  'GEMINI_API_KEY'
];

const optionalEnvVars = ['MONGODB_URI', 'ANTHROPIC_API_KEY', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'];
const missingVars = requiredEnvVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
  console.error('\n❌ ERROR: Missing required environment variables:');
  console.error(missingVars.map(v => `   - ${v}`).join('\n'));
  console.error('\n📌 Please update your .env file with required values.\n');
  process.exit(1);
}

console.log('\n⚙️  Environment Status:');
requiredEnvVars.forEach(v => console.log(`   ✅ ${v}: Configured`));
optionalEnvVars.forEach(v => {
  if (process.env[v]) console.log(`   ✅ ${v}: Configured`);
  else console.log(`   ⏭️  ${v}: Skipped (optional)`);
});

// ─── MongoDB Connection (Optional) ────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
    console.log(`📡 API Base: http://localhost:${PORT}/api`);
    console.log(`\n✅ All systems operational!\n`);
  });
};

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10
    })
    .then(() => {
      console.log('\n✅ MongoDB connected successfully');
      startServer();
    })
    .catch((err) => {
      console.error('\n⚠️  MongoDB Connection Warning:');
      console.error(`   ${err.message}`);
      console.error('   Starting server without database support...\n');
      startServer();
    });
} else {
  console.log('\n⏭️  MongoDB not configured - skipping database connection');
  console.log('   (Server will start without persistence)\n');
  startServer();
}

module.exports = app;
