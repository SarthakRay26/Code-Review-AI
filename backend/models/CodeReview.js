const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  line: {
    type: Number,
    required: false
  },
  type: {
    type: String,
    enum: ['syntax', 'logic', 'performance', 'security', 'style', 'maintainability'],
    required: true
  }
});

const codeReviewSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  originalCode: {
    type: String,
    required: true
  },
  summary: {
    type: String,
    required: true
  },
  overallScore: {
    type: Number,
    required: true,
    min: 0,
    max: 10
  },
  issues: [issueSchema],
  suggestions: [{
    type: String,
    required: true
  }],
  metrics: {
    linesOfCode: Number,
    complexity: Number,
    maintainabilityIndex: Number,
    duplicateCode: Number
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'completed'
  },
  processingTime: {
    type: Number, // in milliseconds
    required: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
codeReviewSchema.index({ language: 1 });
codeReviewSchema.index({ overallScore: 1 });
codeReviewSchema.index({ createdAt: -1 });
codeReviewSchema.index({ status: 1 });

// Virtual for getting formatted creation date
codeReviewSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Static method to get statistics
codeReviewSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageScore: { $avg: '$overallScore' },
        completedReviews: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        pendingReviews: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        }
      }
    }
  ]);

  return stats[0] || {
    totalReviews: 0,
    averageScore: 0,
    completedReviews: 0,
    pendingReviews: 0
  };
};

module.exports = mongoose.model('CodeReview', codeReviewSchema);