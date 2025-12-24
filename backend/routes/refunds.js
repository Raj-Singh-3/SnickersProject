const express = require('express');
const { body, validationResult } = require('express-validator');
const Refund = require('../models/Refund');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/refunds
// @desc    Request a refund
// @access  Private (Buyer)
router.post('/', protect, [
  body('order').notEmpty().withMessage('Order ID is required'),
  body('reason').isIn(['defective', 'wrong_item', 'not_as_described', 'size_issue', 'quality_issue', 'other']).withMessage('Valid reason is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('images').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findById(req.body.order);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({ message: 'Order must be delivered to request refund' });
    }

    // Check if refund already exists
    const existingRefund = await Refund.findOne({ order: order._id, status: { $in: ['pending', 'approved'] } });
    if (existingRefund) {
      return res.status(400).json({ message: 'Refund request already exists for this order' });
    }

    const refund = await Refund.create({
      order: order._id,
      user: req.user._id,
      reason: req.body.reason,
      description: req.body.description,
      amount: order.total,
      images: req.body.images || []
    });

    // Update order status
    order.orderStatus = 'returned';
    order.statusHistory.push({
      status: 'returned',
      note: 'Refund requested'
    });
    await order.save();

    res.status(201).json(refund);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/refunds
// @desc    Get refunds (user's refunds or all for admin)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    
    if (req.user.role !== 'admin') {
      filter.user = req.user._id;
    }

    const refunds = await Refund.find(filter)
      .populate('order', 'orderNumber total')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(refunds);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/refunds/:id
// @desc    Get single refund
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const refund = await Refund.findById(req.params.id)
      .populate('order')
      .populate('user', 'name email');

    if (!refund) {
      return res.status(404).json({ message: 'Refund not found' });
    }

    if (refund.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(refund);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/refunds/:id/approve
// @desc    Approve refund
// @access  Private (Admin)
router.put('/:id/approve', protect, authorize('admin'), [
  body('refundId').optional()
], async (req, res) => {
  try {
    const refund = await Refund.findById(req.params.id);

    if (!refund) {
      return res.status(404).json({ message: 'Refund not found' });
    }

    if (refund.status !== 'pending') {
      return res.status(400).json({ message: 'Refund is not pending' });
    }

    refund.status = 'approved';
    refund.adminNotes = req.body.adminNotes || 'Refund approved';
    if (req.body.refundId) {
      refund.refundId = req.body.refundId;
    }
    await refund.save();

    // Update order payment status
    const order = await Order.findById(refund.order);
    order.paymentStatus = 'refunded';
    order.statusHistory.push({
      status: 'returned',
      note: 'Refund approved and processed'
    });
    await order.save();

    res.json(refund);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/refunds/:id/reject
// @desc    Reject refund
// @access  Private (Admin)
router.put('/:id/reject', protect, authorize('admin'), [
  body('adminNotes').notEmpty().withMessage('Rejection reason is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const refund = await Refund.findById(req.params.id);

    if (!refund) {
      return res.status(404).json({ message: 'Refund not found' });
    }

    if (refund.status !== 'pending') {
      return res.status(400).json({ message: 'Refund is not pending' });
    }

    refund.status = 'rejected';
    refund.adminNotes = req.body.adminNotes;
    await refund.save();

    // Update order status back
    const order = await Order.findById(refund.order);
    order.orderStatus = 'delivered';
    order.statusHistory.push({
      status: 'delivered',
      note: 'Refund request rejected'
    });
    await order.save();

    res.json(refund);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;






