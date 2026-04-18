const express = require('express');
const router = express.Router();

// In-memory resume store (replace with database later)
const resumes = new Map();
let resumeIdCounter = 1;

// Mock authentication middleware
const authenticateUser = (req, res, next) => {
  // For now, just assign a userId
  req.userId = req.headers['x-user-id'] || '1';
  next();
};

router.use(authenticateUser);

// Get all resumes for current user
router.get('/', (req, res) => {
  try {
    console.log('📄 Fetching resumes for user:', req.userId);
    const userResumes = Array.from(resumes.values()).filter(r => r.userId === req.userId);
    console.log(`✅ Found ${userResumes.length} resumes`);
    res.json({ resumes: userResumes });
  } catch (error) {
    console.error('❌ Fetch resumes error:', error);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
});

// Get single resume
router.get('/:id', (req, res) => {
  try {
    const resume = resumes.get(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    if (resume.userId !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    res.json({ resume });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
});

// Create new resume
router.post('/', (req, res) => {
  try {
    console.log('✨ Creating new resume for user:', req.userId);
    const { title, personalInfo, summary } = req.body;
    
    const id = `resume_${resumeIdCounter++}`;
    const resume = {
      _id: id,
      userId: req.userId,
      title: title || 'My Resume',
      personalInfo: personalInfo || {},
      summary: summary || '',
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      template: 'classic',
      targetJD: '',
      extractedKeywords: { high: [], med: [], low: [] },
      atsScore: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    resumes.set(id, resume);
    console.log('✅ Resume created:', id);
    res.status(201).json({ resume });
  } catch (error) {
    console.error('❌ Create resume error:', error);
    res.status(500).json({ error: 'Failed to create resume' });
  }
});

// Update resume
router.put('/:id', (req, res) => {
  try {
    console.log('📝 Updating resume:', req.params.id);
    const resume = resumes.get(req.params.id);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    if (resume.userId !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = {
      ...resume,
      ...req.body,
      _id: resume._id,
      userId: resume.userId,
      createdAt: resume.createdAt,
      updatedAt: new Date()
    };

    resumes.set(req.params.id, updated);
    console.log('✅ Resume updated:', req.params.id);
    res.json({ resume: updated });
  } catch (error) {
    console.error('❌ Update resume error:', error);
    res.status(500).json({ error: 'Failed to update resume' });
  }
});

// Delete resume
router.delete('/:id', (req, res) => {
  try {
    console.log('🗑️  Deleting resume:', req.params.id);
    const resume = resumes.get(req.params.id);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    if (resume.userId !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    resumes.delete(req.params.id);
    console.log('✅ Resume deleted:', req.params.id);
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('❌ Delete resume error:', error);
    res.status(500).json({ error: 'Failed to delete resume' });
  }
});

module.exports = router;
