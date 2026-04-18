const mongoose = require('mongoose');

// ─── Sub-schemas ───────────────────────────────────────────────────────────────
const BulletSchema = new mongoose.Schema({
  text: { type: String, required: true },
  original: String,           // Stores pre-AI version
  aiEnhanced: { type: Boolean, default: false },
  atsScore: Number,
}, { _id: true });

const ExperienceSchema = new mongoose.Schema({
  jobTitle: { type: String, required: true },
  company: { type: String, required: true },
  location: String,
  startDate: { type: String, required: true },
  endDate: String,
  current: { type: Boolean, default: false },
  bullets: [BulletSchema],
}, { _id: true });

const EducationSchema = new mongoose.Schema({
  degree: String,
  institution: String,
  graduationYear: String,
  gpa: String,
  honors: String,
}, { _id: true });

const ProjectSchema = new mongoose.Schema({
  name: String,
  description: String,
  techStack: [String],
  link: String,
  bullets: [BulletSchema],
}, { _id: true });

// ─── Main Resume Schema ────────────────────────────────────────────────────────
const ResumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: { type: String, default: 'My Resume' },

  // Personal Info
  personalInfo: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: String,
    phone: String,
    location: String,
    linkedin: String,
    github: String,
    portfolio: String,
    professionalTitle: String,
  },

  summary: String,
  experience: [ExperienceSchema],
  education: [EducationSchema],
  skills: [String],
  projects: [ProjectSchema],
  certifications: [{ name: String, issuer: String, year: String }],

  // AI & ATS Metadata
  targetJD: String,                     // The raw job description pasted
  extractedKeywords: {
    high: [String],
    med: [String],
    low: [String],
  },
  atsScore: { type: Number, default: 0 },
  atsHistory: [{ score: Number, date: Date }],

  // Template
  template: {
    type: String,
    enum: ['classic', 'modern', 'minimal', 'executive', 'creative'],
    default: 'classic',
  },

  // Meta
  isPublic: { type: Boolean, default: false },
  version: { type: Number, default: 1 },
  versions: [{ data: mongoose.Schema.Types.Mixed, savedAt: Date, label: String }],

}, { timestamps: true });

// Index for fast user → resumes lookup
ResumeSchema.index({ userId: 1, createdAt: -1 });

// ─── Virtuals ─────────────────────────────────────────────────────────────────
ResumeSchema.virtual('fullName').get(function () {
  return `${this.personalInfo.firstName} ${this.personalInfo.lastName}`;
});

// ─── Methods ──────────────────────────────────────────────────────────────────
ResumeSchema.methods.snapshotVersion = function (label) {
  this.versions.push({ data: this.toObject(), savedAt: new Date(), label });
  this.version += 1;
};

ResumeSchema.methods.calculateATS = function () {
  const resumeText = JSON.stringify(this).toLowerCase();
  const allKeywords = [
    ...(this.extractedKeywords.high || []),
    ...(this.extractedKeywords.med || []),
    ...(this.extractedKeywords.low || []),
  ];
  if (!allKeywords.length) return 0;
  const matched = allKeywords.filter((kw) => resumeText.includes(kw.toLowerCase())).length;
  const score = Math.round((matched / allKeywords.length) * 100);
  this.atsScore = score;
  this.atsHistory.push({ score, date: new Date() });
  return score;
};

module.exports = mongoose.model('Resume', ResumeSchema);
