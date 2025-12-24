const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private (Buyer)
router.post('/', protect, [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product').notEmpty().withMessage('Product ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shippingAddress').optional().isObject().withMessage('Shipping address must be an object'),
  body('shippingAddress.street').optional().notEmpty().withMessage('Street address is required'),
  body('shippingAddress.city').optional().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').optional().notEmpty().withMessage('State is required'),
  body('shippingAddress.zipCode').optional().notEmpty().withMessage('ZIP code is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { items, shippingAddress, paymentMethod } = req.body;

    // Validate products and calculate totals
    let subtotal = 0;
    const orderItems = [];
    let sellerId = null;

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product || !product.isActive) {
        return res.status(400).json({ message: `Product ${item.product} not found or inactive` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      // Allow purchase even if QC is pending - QC will happen after order confirmation

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      });

      // Get seller from first product
      if (!sellerId) {
        // Handle seller if it's an ObjectId or an object
        if (product.seller && typeof product.seller === 'object' && product.seller._id) {
          sellerId = product.seller._id;
        } else if (product.seller) {
          sellerId = product.seller;
        }
      }

      // Update stock
      product.stock -= item.quantity;
      await product.save();
    }

    if (!sellerId) {
      return res.status(400).json({ message: 'Could not determine seller from products' });
    }

    const shipping = 500; // Fixed shipping cost (in cents/paise)
    const tax = subtotal * 0.18; // 18% GST
    const total = subtotal + shipping + tax;

    // Validate shipping address
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }
    
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode) {
      return res.status(400).json({ 
        message: 'Complete shipping address is required',
        required: ['street', 'city', 'state', 'zipCode'],
        received: shippingAddress
      });
    }

    // Generate unique order number
    let orderNumber;
    let isUnique = false;
    let attempts = 0;
    
    while (!isUnique && attempts < 10) {
      orderNumber = `SNK${Date.now()}${Math.floor(Math.random() * 10000)}`;
      const existing = await Order.findOne({ orderNumber });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }
    
    if (!isUnique) {
      // Fallback with more randomness
      orderNumber = `SNK${Date.now()}${Math.floor(Math.random() * 100000)}`;
    }

    // Create order
    const orderData = {
      orderNumber,
      buyer: req.user._id,
      seller: sellerId,
      items: orderItems,
      subtotal,
      shipping,
      tax,
      total,
      paymentMethod: paymentMethod || 'razorpay',
      shippingAddress: {
        street: shippingAddress.street || '',
        city: shippingAddress.city || '',
        state: shippingAddress.state || '',
        zipCode: shippingAddress.zipCode || '',
        country: shippingAddress.country || 'India',
        phone: shippingAddress.phone || ''
      },
      statusHistory: [{
        status: 'pending',
        note: 'Order placed'
      }]
    };

    const order = await Order.create(orderData);

    res.status(201).json(order);
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    
    if (req.user.role === 'buyer') {
      filter.buyer = req.user._id;
    } else if (req.user.role === 'seller') {
      filter.seller = req.user._id;
    }

    const orders = await Order.find(filter)
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .populate('items.product', 'name brand model images')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order with tracking
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const orderId = req.params.id;
    
    // Basic validation
    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    const order = await Order.findById(orderId)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone')
      .populate('items.product', 'name brand model images size colorway');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization - handle both populated and non-populated buyer/seller
    let buyerId, sellerId;
    
    if (order.buyer && typeof order.buyer === 'object' && order.buyer._id) {
      buyerId = order.buyer._id.toString();
    } else if (order.buyer) {
      buyerId = order.buyer.toString();
    }
    
    if (order.seller && typeof order.seller === 'object' && order.seller._id) {
      sellerId = order.seller._id.toString();
    } else if (order.seller) {
      sellerId = order.seller.toString();
    }
    
    const userId = req.user._id.toString();

    if (buyerId !== userId && sellerId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid order ID format' });
    }
    
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Seller/Admin)
router.put('/:id/status', protect, [
  body('status').notEmpty().withMessage('Status is required'),
  body('note').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (order.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status, note, tracking } = req.body;

    order.orderStatus = status;
    if (tracking) {
      order.tracking = tracking;
    }
    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`
    });

    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/orders/:id/payment
// @desc    Update payment status
// @access  Private
router.put('/:id/payment', protect, [
  body('paymentStatus').isIn(['paid', 'failed', 'refunded']).withMessage('Invalid payment status'),
  body('paymentId').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization - handle both ObjectId and string comparison
    const buyerId = order.buyer._id ? order.buyer._id.toString() : order.buyer.toString();
    const userId = req.user._id.toString();

    if (buyerId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    order.paymentStatus = req.body.paymentStatus;
    if (req.body.paymentId) {
      order.paymentId = req.body.paymentId;
    }

    if (req.body.paymentStatus === 'paid') {
      order.orderStatus = 'confirmed';
      order.statusHistory.push({
        status: 'confirmed',
        note: 'Payment received, order confirmed'
      });
    }

    await order.save();

    // Populate and return the updated order
    const updatedOrder = await Order.findById(order._id)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone')
      .populate('items.product', 'name brand model images size colorway');

    res.json(updatedOrder);
  } catch (error) {
    console.error('Payment update error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

module.exports = router;


