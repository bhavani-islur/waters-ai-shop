const express = require('express');
const Payment = require('../models/payment');
const Order = require('../models/Order');
const authenticateToken = require('../middleware/authmiddleware');

const router = express.Router();

router.post('/create-intent', authenticateToken, async (req, res) => {
  try {
    const { orderId, amount } = req.body;

    if (!orderId || !amount) {
      return res.status(400).json({ error: 'Order ID and amount are required' });
    }

    const order = await Order.getOrderDetails(orderId, req.user.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const paymentIntent = await Payment.createPaymentIntent(
      amount,
      'usd',
      {
        orderId: orderId.toString(),
        userId: req.user.id.toString(),
      }
    );

    await Payment.createPaymentRecord({
      orderId,
      userId: req.user.id,
      amount,
      currency: 'usd',
      paymentMethod: 'stripe',
      stripePaymentId: paymentIntent.id,
      status: 'pending',
    });

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: error.message || 'Failed to create payment intent' });
  }
});

router.post('/confirm', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({ error: 'Payment intent ID is required' });
    }

    const paymentIntent = await Payment.confirmPaymentIntent(paymentIntentId);

    const payments = await Payment.getPaymentsByUser(req.user.id);
    const payment = payments.find(p => p.stripe_payment_id === paymentIntentId);

    if (payment && paymentIntent.status === 'succeeded') {
      await Payment.updatePaymentStatus(payment.id, 'completed');
      await Order.updateStatus(payment.order_id, 'processing');
    }

    res.json({
      success: true,
      status: paymentIntent.status,
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

router.get('/order/:orderId', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const payments = await Payment.getPaymentsByOrder(parseInt(orderId));

    res.json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to fetch payment status' });
  }
});

router.get('/my-payments', authenticateToken, async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;
    const payments = await Payment.getPaymentsByUser(
      req.user.id,
      parseInt(limit),
      parseInt(offset)
    );

    res.json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error('Get user payments error:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

module.exports = router;
