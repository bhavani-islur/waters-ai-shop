const {pool} =require('../config/database');
const stripe=require('stripe')(process.env.STRIPE_SECRET_KEY);
class Payment {
  static async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Stripe expects cents
        currency,
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return paymentIntent;
    } catch (error) {
      throw new Error(`Payment intent creation failed: ${error.message}`);
    }
  }

static async confirmPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      throw new Error(`Payment confirmation failed: ${error.message}`);
    }
  }

  static async createPaymentRecord(paymentData) {
    const {
      orderId,
      userId,
      amount,
      currency,
      paymentMethod,
      stripePaymentId,
      status
    } = paymentData;

    const query = `
      INSERT INTO payments (
        order_id, user_id, amount, currency, payment_method, 
        stripe_payment_id, status, created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
      RETURNING *
    `;

    const result = await pool.query(query, [
      orderId, userId, amount, currency, paymentMethod,
      stripePaymentId, status
    ]);

    return result.rows[0];
  }
static async confirmPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      throw new Error(`Payment confirmation failed: ${error.message}`);
    }
  }

  static async createPaymentRecord(paymentData) {
    const {
      orderId,
      userId,
      amount,
      currency,
      paymentMethod,
      stripePaymentId,
      status
    } = paymentData;

    const query = `
      INSERT INTO payments (
        order_id, user_id, amount, currency, payment_method, 
        stripe_payment_id, status, created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
      RETURNING *
    `;

    const result = await pool.query(query, [
      orderId, userId, amount, currency, paymentMethod,
      stripePaymentId, status
    ]);

    return result.rows[0];
  }
static async updatePaymentStatus(paymentId, status, metadata = {}) {
    const query = `
      UPDATE payments 
      SET status = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(query, [
      paymentId, 
      status, 
      JSON.stringify(metadata)
    ]);

    return result.rows[0];
  }
  static async getPaymentsByOrder(orderId) {
    const query = `
      SELECT * FROM payments 
      WHERE order_id = $1 
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [orderId]);
    return result.rows;
  }
  static async getPaymentsByUser(userId, limit = 10, offset = 0) {
    const query = `
      SELECT p.*, o.total_amount as order_total
      FROM payments p
      JOIN orders o ON p.order_id = o.id
      WHERE p.user_id = $1
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

static async processRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
        reason
      });

      return refund;
    } catch (error) {
      throw new Error(`Refund processing failed: ${error.message}`);
    }
  }
}

module.exports = Payment;
