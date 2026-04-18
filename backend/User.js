const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false,       // Excluded from queries by default
  },
  name: { type: String, required: true },
  avatar: String,

  // ─── Subscription ─────────────────────────────────────────────────────────
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'pro'],
      default: 'free',
    },
    stripeCustomerId: String,
    stripeSubscriptionId: String,
    currentPeriodEnd: Date,
    cancelAtPeriodEnd: { type: Boolean, default: false },
  },

  // ─── Usage Tracking ───────────────────────────────────────────────────────
  usage: {
    resumeCount: { type: Number, default: 0 },
    aiRewritesUsed: { type: Number, default: 0 },
    aiRewritesResetDate: { type: Date, default: Date.now },
    coverLettersGenerated: { type: Number, default: 0 },
  },

  // ─── Auth ─────────────────────────────────────────────────────────────────
  emailVerified: { type: Boolean, default: false },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,

  lastLogin: Date,
}, { timestamps: true });

// ─── Hooks ────────────────────────────────────────────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ─── Methods ──────────────────────────────────────────────────────────────────
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.isPro = function () {
  return (
    this.subscription.plan === 'pro' &&
    this.subscription.currentPeriodEnd > new Date()
  );
};

UserSchema.methods.canCreateResume = function () {
  if (this.isPro()) return true;
  return this.usage.resumeCount < 1;   // Free plan: 1 resume
};

UserSchema.methods.canUseAI = function () {
  if (this.isPro()) return true;
  // Free: 3 AI rewrites per day
  const today = new Date().setHours(0, 0, 0, 0);
  const resetDate = new Date(this.usage.aiRewritesResetDate).setHours(0, 0, 0, 0);
  if (today > resetDate) {
    this.usage.aiRewritesUsed = 0;
    this.usage.aiRewritesResetDate = new Date();
  }
  return this.usage.aiRewritesUsed < 3;
};

module.exports = mongoose.model('User', UserSchema);
