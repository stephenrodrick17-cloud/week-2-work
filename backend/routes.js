// routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().notEmpty(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, name } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already in use' });

    const user = await User.create({ email, password, name });
    const token = signToken(user._id);
    res.status(201).json({ token, user: { id: user._id, email, name, plan: user.subscription.plan } });
  } catch (err) { next(err); }
});

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    user.lastLogin = new Date();
    await user.save();
    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, plan: user.subscription.plan } });
  } catch (err) { next(err); }
});

module.exports = router;

// ─────────────────────────────────────────────────────────────────────────────
// routes/resume.js
const resumeRouter = express.Router();
const Resume = require('../models/Resume');
const { protect } = require('../middleware/auth');
const { generatePDF } = require('../services/pdfService');

resumeRouter.use(protect);

resumeRouter.get('/', async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .select('title atsScore template updatedAt personalInfo.firstName personalInfo.lastName')
      .sort('-updatedAt');
    res.json({ resumes });
  } catch (err) { next(err); }
});

resumeRouter.post('/', async (req, res, next) => {
  try {
    if (!req.user.canCreateResume()) {
      return res.status(403).json({ error: 'Free plan allows 1 resume. Upgrade to Pro.', upgradeRequired: true });
    }
    const resume = await Resume.create({ ...req.body, userId: req.user._id });
    req.user.usage.resumeCount += 1;
    await req.user.save();
    res.status(201).json({ resume });
  } catch (err) { next(err); }
});

resumeRouter.get('/:id', async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    res.json({ resume });
  } catch (err) { next(err); }
});

resumeRouter.put('/:id', async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    res.json({ resume });
  } catch (err) { next(err); }
});

resumeRouter.delete('/:id', async (req, res, next) => {
  try {
    await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    req.user.usage.resumeCount = Math.max(0, req.user.usage.resumeCount - 1);
    await req.user.save();
    res.json({ success: true });
  } catch (err) { next(err); }
});

// PDF Export
resumeRouter.get('/:id/pdf', async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    const pdfBuffer = await generatePDF(resume.toObject(), resume.template);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.personalInfo.firstName}_${resume.personalInfo.lastName}_Resume.pdf"`);
    res.send(pdfBuffer);
  } catch (err) { next(err); }
});

module.exports = { authRouter: router, resumeRouter };
