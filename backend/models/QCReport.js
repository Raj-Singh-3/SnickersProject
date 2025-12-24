const mongoose = require('mongoose');

const qcCheckSchema = new mongoose.Schema({
  checkPoint: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pass', 'fail', 'warning'],
    required: true
  },
  notes: String,
  images: [String]
});

const qcReportSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  qcInspector: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  checks: [qcCheckSchema],
  overallStatus: {
    type: String,
    enum: ['pending', 'in_progress', 'passed', 'failed'],
    default: 'pending'
  },
  score: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  },
  notes: String,
  images: [String],
  completedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Default 10-point QC checklist
qcReportSchema.statics.getDefaultChecks = function() {
  return [
    { checkPoint: 'Box Authenticity', status: 'pending' },
    { checkPoint: 'Shoe Tag & Labeling', status: 'pending' },
    { checkPoint: 'Stitching Quality', status: 'pending' },
    { checkPoint: 'Material Quality', status: 'pending' },
    { checkPoint: 'Logo & Branding', status: 'pending' },
    { checkPoint: 'Sole & Outsole', status: 'pending' },
    { checkPoint: 'Size Tag Verification', status: 'pending' },
    { checkPoint: 'Colorway Accuracy', status: 'pending' },
    { checkPoint: 'Overall Construction', status: 'pending' },
    { checkPoint: 'Packaging & Accessories', status: 'pending' }
  ];
};

module.exports = mongoose.model('QCReport', qcReportSchema);






