const express = require('express');
const CodeReview = require('../models/CodeReview');

const router = express.Router();

// GET /api/reports - Get all reports with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get sorting and filtering options
    const sort = req.query.sort || '-createdAt'; // Default: newest first
    const language = req.query.language;
    const minScore = req.query.minScore;
    const maxScore = req.query.maxScore;

    // Build filter object
    let filter = {};
    if (language && language !== 'all') {
      filter.language = new RegExp(language, 'i');
    }
    if (minScore !== undefined || maxScore !== undefined) {
      filter.overallScore = {};
      if (minScore !== undefined) filter.overallScore.$gte = parseFloat(minScore);
      if (maxScore !== undefined) filter.overallScore.$lte = parseFloat(maxScore);
    }

    // Get reports
    const reports = await CodeReview.find(filter)
      .select('-originalCode') // Exclude large code content
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const total = await CodeReview.countDocuments(filter);
    
    res.json({
      reports,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalReports: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      },
      filters: {
        language,
        minScore,
        maxScore,
        sort
      }
    });

  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// GET /api/reports/:id - Get specific report by ID
router.get('/:id', async (req, res) => {
  try {
    const report = await CodeReview.findById(req.params.id).lean();
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(report);

  } catch (error) {
    console.error('Error fetching report:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid report ID' });
    }
    
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// GET /api/reports/:id/download - Download report as JSON
router.get('/:id/download', async (req, res) => {
  try {
    const report = await CodeReview.findById(req.params.id).lean();
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Format report for download
    const downloadReport = {
      reportId: report._id,
      filename: report.filename,
      language: report.language,
      analysisDate: report.createdAt,
      summary: report.summary,
      overallScore: report.overallScore,
      metrics: report.metrics,
      issues: report.issues,
      suggestions: report.suggestions,
      processingTime: report.processingTime,
      codeLength: report.originalCode.length,
      generatedBy: 'Code Review AI'
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="code-review-${report._id}.json"`);
    res.json(downloadReport);

  } catch (error) {
    console.error('Error downloading report:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid report ID' });
    }
    
    res.status(500).json({ error: 'Failed to download report' });
  }
});

// DELETE /api/reports/:id - Delete a report
router.delete('/:id', async (req, res) => {
  try {
    const report = await CodeReview.findByIdAndDelete(req.params.id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ message: 'Report deleted successfully', deletedId: req.params.id });

  } catch (error) {
    console.error('Error deleting report:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid report ID' });
    }
    
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// GET /api/reports/search/query - Search reports
router.get('/search/query', async (req, res) => {
  try {
    const { q, language, minScore, maxScore } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    // Build search filter
    let filter = {
      $or: [
        { filename: new RegExp(q, 'i') },
        { summary: new RegExp(q, 'i') },
        { 'suggestions': { $elemMatch: { $regex: q, $options: 'i' } } }
      ]
    };

    // Add additional filters
    if (language && language !== 'all') {
      filter.language = new RegExp(language, 'i');
    }
    if (minScore !== undefined || maxScore !== undefined) {
      filter.overallScore = {};
      if (minScore !== undefined) filter.overallScore.$gte = parseFloat(minScore);
      if (maxScore !== undefined) filter.overallScore.$lte = parseFloat(maxScore);
    }

    const reports = await CodeReview.find(filter)
      .select('-originalCode')
      .sort('-createdAt')
      .limit(20)
      .lean();

    res.json({
      query: q,
      results: reports,
      count: reports.length
    });

  } catch (error) {
    console.error('Error searching reports:', error);
    res.status(500).json({ error: 'Failed to search reports' });
  }
});

// GET /api/reports/stats/summary - Get report statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const [
      totalReports,
      languageStats,
      scoreDistribution,
      recentActivity
    ] = await Promise.all([
      // Total reports count
      CodeReview.countDocuments(),
      
      // Reports by language
      CodeReview.aggregate([
        { $group: { _id: '$language', count: { $sum: 1 }, avgScore: { $avg: '$overallScore' } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      
      // Score distribution
      CodeReview.aggregate([
        {
          $bucket: {
            groupBy: '$overallScore',
            boundaries: [0, 2, 4, 6, 8, 10],
            default: 'other',
            output: { count: { $sum: 1 } }
          }
        }
      ]),
      
      // Recent activity (last 30 days)
      CodeReview.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      totalReports,
      languageStats,
      scoreDistribution,
      recentActivity
    });

  } catch (error) {
    console.error('Error fetching report statistics:', error);
    res.status(500).json({ error: 'Failed to fetch report statistics' });
  }
});

module.exports = router;