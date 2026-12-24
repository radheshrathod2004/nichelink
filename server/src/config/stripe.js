const Stripe = require('stripe');

const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

const stripe = isStripeConfigured ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

const PRO_MONTHLY_PRICE_USD = Number(process.env.PRO_MONTHLY_PRICE_USD) || 19;

module.exports = { stripe, isStripeConfigured, PRO_MONTHLY_PRICE_USD };
