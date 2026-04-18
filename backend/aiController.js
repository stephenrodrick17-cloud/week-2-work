const Resume = require('../models/Resume');
const {
  analyzeJobDescription,
  rewriteBullets,
  rewriteSingleBullet,
  generateSummary,
  generateCoverLetter,
  calculateATSScore,
} = require('../services/aiService');

// ─── POST /api/ai/analyze-jd ──────────────────────────────────────────────────
exports.analyzeJD = async (req, res, next) => {
  try {
    const { jdText, resumeId } = req.body;
    if (!jdText?.trim()) return res.status(400).json({ error: 'Job description is required' });

    const keywords = await analyzeJobDescription(jdText);

    // Optionally attach to a resume
    if (resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
      if (resume) {
        resume.targetJD = jdText;
        resume.extractedKeywords = keywords;
        const resumeText = JSON.stringify(resume);
        const atsResult = calculateATSScore(resumeText, keywords);
        resume.atsScore = atsResult.score;
        resume.atsHistory.push({ score: atsResult.score, date: new Date() });
        await resume.save();
      }
    }

    res.json({ success: true, keywords });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/ai/rewrite-bullets ─────────────────────────────────────────────
exports.rewriteAllBullets = async (req, res, next) => {
  try {
    const { bullets, keywords, jobTitle, resumeId, experienceIndex } = req.body;

    // Enforce free tier limit
    if (!req.user.isPro() && !req.user.canUseAI()) {
      return res.status(403).json({
        error: 'Free daily AI limit reached. Upgrade to Pro for unlimited rewrites.',
        upgradeRequired: true,
      });
    }

    const rewritten = await rewriteBullets(bullets, keywords, jobTitle);

    // Save back to resume if IDs provided
    if (resumeId !== undefined && experienceIndex !== undefined) {
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
      if (resume && resume.experience[experienceIndex]) {
        resume.experience[experienceIndex].bullets = rewritten;
        const resumeText = JSON.stringify(resume);
        const atsResult = calculateATSScore(resumeText, resume.extractedKeywords);
        resume.atsScore = atsResult.score;
        await resume.save();
      }
    }

    // Increment usage
    req.user.usage.aiRewritesUsed += 1;
    await req.user.save();

    res.json({ success: true, bullets: rewritten });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/ai/rewrite-bullet ─────────────────────────────────────────────
exports.rewriteSingleBullet = async (req, res, next) => {
  try {
    const { bullet, keywords, style } = req.body;

    if (!req.user.isPro() && !req.user.canUseAI()) {
      return res.status(403).json({ error: 'AI limit reached.', upgradeRequired: true });
    }

    const result = await rewriteSingleBullet(bullet, keywords, style);
    req.user.usage.aiRewritesUsed += 1;
    await req.user.save();

    res.json({ success: true, bullet: result });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/ai/generate-summary ────────────────────────────────────────────
exports.generateSummary = async (req, res, next) => {
  try {
    const { resumeId, keywords } = req.body;
    const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });

    const summary = await generateSummary(resume, keywords || resume.extractedKeywords);
    resume.summary = summary;
    await resume.save();

    res.json({ success: true, summary });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/ai/cover-letter (Pro) ──────────────────────────────────────────
exports.generateCoverLetter = async (req, res, next) => {
  try {
    if (!req.user.isPro()) {
      return res.status(403).json({ error: 'Cover letters require a Pro subscription.', upgradeRequired: true });
    }

    const { resumeId, jdText, companyName } = req.body;
    const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });

    const coverLetter = await generateCoverLetter(resume, jdText || resume.targetJD, companyName);
    req.user.usage.coverLettersGenerated += 1;
    await req.user.save();

    res.json({ success: true, coverLetter });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/ai/ats-score ────────────────────────────────────────────────────
exports.calculateATS = async (req, res, next) => {
  try {
    const { resumeId } = req.body;
    const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    if (!resume.extractedKeywords?.high?.length) {
      return res.status(400).json({ error: 'No keywords found. Run JD analysis first.' });
    }

    const resumeText = JSON.stringify(resume);
    const atsResult = calculateATSScore(resumeText, resume.extractedKeywords);
    resume.atsScore = atsResult.score;
    resume.atsHistory.push({ score: atsResult.score, date: new Date() });
    await resume.save();

    res.json({ success: true, ...atsResult });
  } catch (err) {
    next(err);
  }
};
