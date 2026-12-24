const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { stripe, isStripeConfigured, PRO_MONTHLY_PRICE_USD } = require('../config/stripe');
const { generateToken } = require('../utils/generateToken');

const router = express.Router();

const upgradeUserToPro = async (userId, stripeCustomerId = null, stripeSubscriptionId = null) => {
  const user = await User.findById(userId);
  if (!user) return null;

  if (user.role !== 'Admin') {
    user.role = 'ProMember';
  }
  user.subscriptionStatus = 'active';
  if (stripeCustomerId) user.stripeCustomerId = stripeCustomerId;
  if (stripeSubscriptionId) user.stripeSubscriptionId = stripeSubscriptionId;
  await user.save();

  return User.findById(user._id)
    .select('-password')
    .populate('joinedCommunities', 'name slug icon accentColor isProOnly category');
};

// GET /api/subscriptions/status
router.get('/status', protect, (req, res) => {
  res.json({
    role: req.user.role,
    subscriptionStatus: req.user.subscriptionStatus,
    hasProAccess: req.user.hasProAccess(),
    stripeMode: isStripeConfigured ? 'stripe_sandbox' : 'local_sandbox_simulator',
    proPriceUsd: PRO_MONTHLY_PRICE_USD,
  });
});

// POST /api/subscriptions/create-checkout-session
router.post('/create-checkout-session', protect, async (req, res, next) => {
  try {
    if (req.user.role === 'Admin') {
      return res.status(400).json({ message: 'Admin accounts already have full access.' });
    }
    if (req.user.hasProAccess()) {
      return res.status(400).json({ message: 'You already have an active Pro membership.' });
    }

    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

    // Real Stripe Sandbox Checkout
    if (isStripeConfigured) {
      let customerId = req.user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: req.user.email,
          name: req.user.name,
          metadata: { userId: req.user._id.toString() },
        });
        customerId = customer.id;
        await User.findByIdAndUpdate(req.user._id, { stripeCustomerId: customerId });
      }

      const lineItem = process.env.STRIPE_PRO_PRICE_ID
        ? { price: process.env.STRIPE_PRO_PRICE_ID, quantity: 1 }
        : {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'NicheLink Pro Membership',
                description:
                  'Unlimited DMs, posting rights, Pro-only Tribes, and Project Match access.',
              },
              unit_amount: PRO_MONTHLY_PRICE_USD * 100,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          };

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer: customerId,
        client_reference_id: req.user._id.toString(),
        line_items: [lineItem],
        success_url: `${clientUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/pricing?canceled=true`,
        metadata: { userId: req.user._id.toString() },
      });

      return res.json({ url: session.url, sessionId: session.id, mode: 'stripe_sandbox' });
    }

    // Built-in local sandbox simulation when STRIPE_SECRET_KEY is not configured
    const simulatedSessionId = `sim_cs_${req.user._id.toString()}_${Date.now()}`;
    res.json({
      url: `${clientUrl}/billing/success?session_id=${simulatedSessionId}&mode=sandbox`,
      sessionId: simulatedSessionId,
      mode: 'local_sandbox_simulator',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/subscriptions/verify-session
router.post('/verify-session', protect, async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ message: 'Missing checkout session ID.' });
    }

    // Local sandbox simulation path
    if (sessionId.startsWith('sim_cs_') && !isStripeConfigured) {
      const updatedUser = await upgradeUserToPro(req.user._id, 'sim_cus_demo', sessionId);
      const token = generateToken(updatedUser._id, updatedUser.role);
      return res.json({
        upgraded: true,
        mode: 'local_sandbox_simulator',
        user: updatedUser,
        token,
      });
    }

    if (!isStripeConfigured) {
      return res.status(400).json({ message: 'Stripe is not configured on this server.' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (
      session.payment_status !== 'paid' &&
      session.status !== 'complete'
    ) {
      return res.status(402).json({ message: 'Payment has not been completed yet.' });
    }

    const userId = session.client_reference_id || session.metadata?.userId;
    if (userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Session does not belong to the signed-in user.' });
    }

    const updatedUser = await upgradeUserToPro(
      req.user._id,
      typeof session.customer === 'string' ? session.customer : session.customer?.id,
      typeof session.subscription === 'string'
        ? session.subscription
        : session.subscription?.id
    );
    const token = generateToken(updatedUser._id, updatedUser.role);

    res.json({ upgraded: true, mode: 'stripe_sandbox', user: updatedUser, token });
  } catch (err) {
    next(err);
  }
});

// POST /api/subscriptions/cancel
router.post('/cancel', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (
      isStripeConfigured &&
      user.stripeSubscriptionId &&
      !user.stripeSubscriptionId.startsWith('sim_')
    ) {
      try {
        await stripe.subscriptions.cancel(user.stripeSubscriptionId);
      } catch (e) {
        console.warn('Stripe cancel warning:', e.message);
      }
    }

    if (user.role !== 'Admin') {
      user.role = 'FreeMember';
    }
    user.subscriptionStatus = 'canceled';
    user.stripeSubscriptionId = null;
    await user.save();

    const refreshed = await User.findById(user._id)
      .select('-password')
      .populate('joinedCommunities', 'name slug icon accentColor isProOnly category');
    const token = generateToken(refreshed._id, refreshed.role);

    res.json({ message: 'Subscription canceled. Reverted to Free tier.', user: refreshed, token });
  } catch (err) {
    next(err);
  }
});

// Exported webhook handler (mounted with express.raw in index.js)
const webhookHandler = async (req, res) => {
  if (!isStripeConfigured || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(200).json({ received: true, mode: 'ignored_unconfigured' });
  }

  let event;
  try {
    const sig = req.headers['stripe-signature'];
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.client_reference_id || session.metadata?.userId;
      if (userId) {
        await upgradeUserToPro(userId, session.customer, session.subscription);
      }
    } else if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object;
      const user = await User.findOne({ stripeSubscriptionId: sub.id });
      if (user && user.role !== 'Admin') {
        user.role = 'FreeMember';
        user.subscriptionStatus = 'canceled';
        user.stripeSubscriptionId = null;
        await user.save();
      }
    }
  } catch (err) {
    console.error('Webhook processing error:', err.message);
  }

  res.json({ received: true });
};

module.exports = { router, webhookHandler };
