const express = require('express');
const router = express.Router();

// Test route
router.get('/', (req, res) => {
  res.json({ message: 'AI routes initialized' });
});

// Analyze job description
router.post('/analyze-jd', (req, res) => {
  try {
    const { jdText, resumeId } = req.body;
    
    if (!jdText) {
      return res.status(400).json({ error: 'Job description text required' });
    }

    console.log('🔍 Analyzing job description...');
    
    // Mock keyword extraction
    const keywords = {
      high: ['JavaScript', 'React', 'Node.js'],
      med: ['REST APIs', 'PostgreSQL'],
      low: ['Docker', 'AWS']
    };

    res.json({ keywords });
  } catch (error) {
    console.error('❌ Analyze JD error:', error);
    res.status(500).json({ error: 'Failed to analyze job description' });
  }
});

// Rewrite bullets with AI
router.post('/rewrite-bullets', (req, res) => {
  try {
    const { bullets, experienceIndex } = req.body;
    
    if (!bullets) {
      return res.status(400).json({ error: 'Bullets required' });
    }

    console.log('✨ Rewriting bullets with AI...');

    // Mock rewritten bullets
    const rewrittenBullets = bullets.map(bullet => 
      `${bullet} (AI enhanced)`.substring(0, 150)
    );

    res.json({ bullets: rewrittenBullets });
  } catch (error) {
    console.error('❌ Rewrite bullets error:', error);
    res.status(500).json({ error: 'Failed to rewrite bullets' });
  }
});

// Generate professional summary
router.post('/generate-summary', (req, res) => {
  try {
    const { name, title, skills } = req.body;
    
    console.log('📝 Generating professional summary...');

    const summary = `Experienced ${title || 'Professional'} with expertise in ${skills?.slice(0, 3).join(', ') || 'various technologies'}. Dedicated to delivering high-quality solutions and driving innovation.`;

    res.json({ summary });
  } catch (error) {
    console.error('❌ Generate summary error:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

module.exports = router;
