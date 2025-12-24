const express = require('express');
const { body, validationResult } = require('express-validator');
const QCReport = require('../models/QCReport');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/qc/:orderId
// @desc    Create QC report for an order
// @access  Private (Admin/QC Inspector)
router.post('/:orderId', protect, authorize('admin'), [
  body('checks').isArray({ min: 1 }).withMessage('QC checks are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findById(req.params.orderId).populate('items.product');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.orderStatus !== 'confirmed') {
      return res.status(400).json({ message: 'Order must be confirmed before QC' });
    }

    const { checks, notes, images } = req.body;

    // Calculate score (1 point per passed check)
    const passedChecks = checks.filter(c => c.status === 'pass').length;
    const score = passedChecks;
    const overallStatus = score >= 8 ? 'passed' : 'failed';

    // Create QC report for each product in order
    const qcReports = [];

    for (const item of order.items) {
      const qcReport = await QCReport.create({
        order: order._id,
        product: item.product._id,
        qcInspector: req.user._id,
        checks,
        overallStatus,
        score,
        notes,
        images,
        completedAt: new Date()
      });

      // Update product QC status
      const product = await Product.findById(item.product._id);
      product.qcStatus = overallStatus;
      product.qcReport = qcReport._id;
      product.isAuthentic = overallStatus === 'passed';
      await product.save();

      qcReports.push(qcReport);
    }

    // Update order status
    order.orderStatus = overallStatus === 'passed' ? 'qc_passed' : 'qc_failed';
    order.statusHistory.push({
      status: order.orderStatus,
      note: `QC ${overallStatus}: Score ${score}/10`
    });
    await order.save();

    res.status(201).json({
      message: `QC ${overallStatus}`,
      score,
      qcReports
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/qc/:orderId
// @desc    Get QC report for an order
// @access  Private
router.get('/:orderId', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (order.buyer.toString() !== req.user._id.toString() && 
        order.seller.toString() !== req.user._id.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const qcReports = await QCReport.find({ order: order._id })
      .populate('qcInspector', 'name')
      .populate('product', 'name brand model');

    res.json(qcReports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/qc/checklist
// @desc    Get default 10-point QC checklist
// @access  Private
router.get('/checklist', protect, (req, res) => {
  const checklist = QCReport.getDefaultChecks();
  res.json({ checklist });
});

module.exports = router;






