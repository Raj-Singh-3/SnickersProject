const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filters and search
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('brand').optional(),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('size').optional().isFloat(),
  query('condition').optional(),
  query('search').optional()
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    // Build filter - show active products (authenticated or pending QC)
    const filter = { 
      isActive: true,
      $or: [
        { isAuthentic: true },
        { qcStatus: { $in: ['pending', 'in_progress'] } }
      ]
    };
    
    if (req.query.brand) filter.brand = req.query.brand;
    if (req.query.size) filter.size = parseFloat(req.query.size);
    if (req.query.condition) filter.condition = req.query.condition;
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice);
    }

    // Search
    let query = Product.find(filter).populate('seller', 'name sellerInfo.verified');

    if (req.query.search) {
      query = Product.find({
        ...filter,
        $text: { $search: req.query.search }
      }).populate('seller', 'name sellerInfo.verified');
    }

    const products = await query
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/products/compare
// @desc    Compare prices for same product across sellers
// @access  Public
router.get('/compare', [
  query('brand').notEmpty().withMessage('Brand is required'),
  query('model').notEmpty().withMessage('Model is required'),
  query('size').optional().isFloat()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { brand, model, size } = req.query;
    const filter = {
      brand,
      model: new RegExp(model, 'i'),
      isActive: true,
      $or: [
        { isAuthentic: true },
        { qcStatus: { $in: ['pending', 'in_progress'] } }
      ]
    };

    if (size) filter.size = parseFloat(size);

    const products = await Product.find(filter)
      .populate('seller', 'name sellerInfo.verified')
      .sort({ price: 1 })
      .limit(20);

    res.json({
      comparison: {
        brand,
        model,
        size: size || 'all',
        count: products.length,
        priceRange: {
          min: products.length > 0 ? Math.min(...products.map(p => p.price)) : 0,
          max: products.length > 0 ? Math.max(...products.map(p => p.price)) : 0,
          average: products.length > 0 
            ? products.reduce((sum, p) => sum + p.price, 0) / products.length 
            : 0
        },
        products
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name sellerInfo.verified email')
      .populate('qcReport');

    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment views
    product.views += 1;
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/products
// @desc    Create a new product
// @access  Private (Seller)
router.post('/', protect, authorize('seller', 'admin'), [
  body('name').notEmpty().withMessage('Product name is required'),
  body('brand').notEmpty().withMessage('Brand is required'),
  body('model').notEmpty().withMessage('Model is required'),
  body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
  body('size').isFloat().withMessage('Size is required'),
  body('condition').isIn(['Deadstock', 'New', 'Like New', 'Used', 'Fair']).withMessage('Valid condition is required'),
  body('colorway').notEmpty().withMessage('Colorway is required'),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const productData = {
      ...req.body,
      seller: req.user._id,
      qcStatus: 'pending'
    };

    const product = await Product.create(productData);

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Seller/Owner)
router.put('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user is seller or admin
    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(product, req.body);
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (Seller/Owner)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    product.isActive = false;
    await product.save();

    res.json({ message: 'Product deactivated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

