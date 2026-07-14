const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');
const router = express.Router();

// All routes require authentication
router.use(auth);

// @route   POST /api/payment/momo
// @desc    Create MoMo payment
// @access  Private
router.post('/momo', async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if order belongs to user
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const partnerCode = process.env.MOMO_PARTNER_CODE || 'MOMO';
    const accessKey = process.env.MOMO_ACCESS_KEY || 'F8BBA842ECF85';
    const secretKey = process.env.MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
    const requestId = partnerCode + new Date().getTime();
    const orderInfo = `Thanh toan don hang #${order._id}`;
    const redirectUrl = 'https://your-app.com/success';
    const ipnUrl = 'http://your-backend.com/api/payment/momo/callback';
    const amount = order.totalPrice;
    const extraData = '';

    // Create signature
    const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${order._id}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=payWithMethod`;
    const signature = crypto
      .createHmac('sha256', secretKey)
      .update(rawSignature)
      .digest('hex');

    // Request payload
    const requestBody = {
      partnerCode,
      partnerName: 'E-commerce App',
      storeId: 'MomoTestStore',
      requestId,
      amount,
      orderId: order._id.toString(),
      orderInfo,
      redirectUrl,
      ipnUrl,
      extraData,
      requestType: 'payWithMethod',
      signature
    };

    // For testing, return mock payment URL
    // In production, make actual API call to MoMo
    const paymentUrl = `https://test-payment.momo.vn/v2/gateway/pay?token=TEST_TOKEN&orderId=${order._id}`;

    res.json({
      paymentUrl,
      orderId: order._id,
      amount
    });
  } catch (error) {
    console.error('MoMo payment error:', error);
    res.status(500).json({ message: 'Payment error' });
  }
});

// @route   POST /api/payment/momo/callback
// @desc    MoMo payment callback
// @access  Public
router.post('/momo/callback', async (req, res) => {
  try {
    const { orderId, resultCode, transId } = req.body;

    if (resultCode === 0) {
      // Payment successful
      const order = await Order.findById(orderId);
      
      if (order) {
        order.paymentResult = {
          orderId,
          transactionId: transId,
          status: 'paid'
        };
        order.status = 'processing';
        await order.save();
      }

      res.json({ success: true });
    } else {
      // Payment failed
      const order = await Order.findById(orderId);
      
      if (order) {
        order.paymentResult = {
          orderId,
          status: 'failed'
        };
        await order.save();
      }

      res.json({ success: false });
    }
  } catch (error) {
    console.error('Payment callback error:', error);
    res.status(500).json({ message: 'Callback error' });
  }
});

// @route   POST /api/payment/verify
// @desc    Verify payment
// @access  Private
router.post('/verify', async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      paid: !!order.paymentResult,
      status: order.paymentResult?.status || 'unpaid',
      orderStatus: order.status
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
