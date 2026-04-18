const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

const PRICE_IDS = {
  pro_monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
  pro_yearly:  process.env.STRIPE_PRO_YEARLY_PRICE_ID,
};

// ─── POST /api/stripe/create-checkout ─────────────────────────────────────────
exports.createCheckoutSession = async (req, res, next) => {
  try {
    const { plan = 'pro_monthly' } = req.body;
    const user = req.user;

    // Get or create Stripe customer
    let customerId = user.subscription.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user._id.toString() },
      });
      customerId = customer.id;
      user.subscription.stripeCustomerId = customerId;
      await user.save();
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: PRICE_IDS[plan], quantity: 1 }],
      success_url: `${process.env.CLIENT_URL}/dashboard?upgrade=success`,
      cancel_url: `${process.env.CLIENT_URL}/pricing?upgrade=cancelled`,
      subscription_data: {
        metadata: { userId: user._id.toString() },
      },
      allow_promotion_codes: true,
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/stripe/webhook ──────────────────────────────────────────────────
exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        await handleCheckoutCompleted(session);
        break;
      }
      case 'customer.subscription.updated': {
        await handleSubscriptionUpdated(event.data.object);
        break;
      }
      case 'customer.subscription.deleted': {
        await handleSubscriptionDeleted(event.data.object);
        break;
      }
      case 'invoice.payment_failed': {
        await handlePaymentFailed(event.data.object);
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook handler error:', err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

// ─── Webhook Handlers ─────────────────────────────────────────────────────────
async function handleCheckoutCompleted(session) {
  const userId = session.metadata?.userId || session.subscription_data?.metadata?.userId;
  if (!userId) return;

  const subscription = await stripe.subscriptions.retrieve(session.subscription);

  await User.findByIdAndUpdate(userId, {
    'subscription.plan': 'pro',
    'subscription.stripeSubscriptionId': subscription.id,
    'subscription.currentPeriodEnd': new Date(subscription.current_period_end * 1000),
    'subscription.cancelAtPeriodEnd': false,
  });

  console.log(`✅ Pro activated for user ${userId}`);
}

async function handleSubscriptionUpdated(subscription) {
  const user = await User.findOne({ 'subscription.stripeSubscriptionId': subscription.id });
  if (!user) return;

  user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
  user.subscription.cancelAtPeriodEnd = subscription.cancel_at_period_end;
  user.subscription.plan = subscription.status === 'active' ? 'pro' : 'free';
  await user.save();
}

async function handleSubscriptionDeleted(subscription) {
  const user = await User.findOne({ 'subscription.stripeSubscriptionId': subscription.id });
  if (!user) return;

  user.subscription.plan = 'free';
  user.subscription.stripeSubscriptionId = null;
  await user.save();
  console.log(`⚠️ Subscription cancelled for ${user.email}`);
}

async function handlePaymentFailed(invoice) {
  const user = await User.findOne({ 'subscription.stripeCustomerId': invoice.customer });
  if (!user) return;
  console.log(`❌ Payment failed for ${user.email}`);
  // TODO: Send email notification
}

// ─── POST /api/stripe/cancel ───────────────────────────────────────────────────
exports.cancelSubscription = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.subscription.stripeSubscriptionId) {
      return res.status(400).json({ error: 'No active subscription found' });
    }

    await stripe.subscriptions.update(user.subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    user.subscription.cancelAtPeriodEnd = true;
    await user.save();

    res.json({ success: true, message: 'Subscription will cancel at period end' });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/stripe/portal ────────────────────────────────────────────────────
exports.createPortalSession = async (req, res, next) => {
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: req.user.subscription.stripeCustomerId,
      return_url: `${process.env.CLIENT_URL}/dashboard`,
    });
    res.json({ url: session.url });
  } catch (err) {
    next(err);
  }
};
