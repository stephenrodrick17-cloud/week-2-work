const express = require('express');
const router = express.Router();

// Test route
router.get('/', (req, res) => {
  res.json({ message: 'Stripe routes initialized' });
});

// Create subscription
router.post('/subscribe', (req, res) => {
  try {
    const { priceId, userId } = req.body;
    
    if (!priceId) {
      return res.status(400).json({ error: 'Price ID required' });
    }

    console.log('💳 Creating subscription for:', userId);
    
    // Mock subscription
    res.json({
      success: true,
      subscription: {
        id: `sub_${Date.now()}`,
        status: 'active',
        plan: priceId.includes('yearly') ? 'pro-yearly' : 'pro-monthly'
      }
    });
  } catch (error) {
    console.error('❌ Subscription error:', error);
    res.status(500).json({ error: 'Subscription failed' });
  }
});

// Webhook for Stripe events
router.post('/webhook', (req, res) => {
  try {
    console.log('🪝 Stripe webhook received');
    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ error: 'Webhook failed' });
  }
});

// Get subscription status
router.get('/status/:userId', (req, res) => {
  try {
    res.json({
      subscription: {
        plan: 'free',
        status: 'active'
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

module.exports = router;
