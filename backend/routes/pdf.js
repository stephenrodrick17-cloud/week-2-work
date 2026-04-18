const express = require('express');
const router = express.Router();

// Test route
router.get('/', (req, res) => {
  res.json({ message: 'PDF routes initialized' });
});

// Generate PDF from resume
router.get('/:resumeId/pdf', (req, res) => {
  try {
    console.log('📄 Generating PDF for resume:', req.params.resumeId);
    
    // Mock PDF generation
    const mockPDF = Buffer.from('Mock PDF Content');
    
    res.set('Content-Type', 'application/pdf');
    res.set('Content-Disposition', 'attachment; filename="resume.pdf"');
    res.send(mockPDF);
  } catch (error) {
    console.error('❌ PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Download resume
router.post('/:resumeId/download', (req, res) => {
  try {
    console.log('⬇️  Downloading resume:', req.params.resumeId);
    res.json({ message: 'Download started' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to download resume' });
  }
});

module.exports = router;
