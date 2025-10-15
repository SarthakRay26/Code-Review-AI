const express = require('express');
const CodeReview = require('../models/CodeReview');

const router = express.Router();

// GET /api/dashboard - Get dashboard statistics and recent reviews
router.get('/', async (req, res) => {
  try {
    // Get overall statistics
    const stats = await CodeReview.getStats();
    
    // Get recent reviews (last 10)
    const recentReviews = await CodeReview.find()
      .select('filename language overallScore status createdAt')
      .sort('-createdAt')
      .limit(10)
      .lean();

    // Get language breakdown
    const languageBreakdown = await CodeReview.aggregate([
      {
        $group: {
          _id: '$language',
          count: { $sum: 1 },
          avgScore: { $avg: '$overallScore' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Get issue severity breakdown
    const issueBreakdown = await CodeReview.aggregate([
      { $unwind: '$issues' },
      {
        $group: {
          _id: '$issues.severity',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get daily activity for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailyActivity = await CodeReview.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          avgScore: { $avg: '$overallScore' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Calculate trends
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentCount = await CodeReview.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    const previousWeekStart = new Date();
    previousWeekStart.setDate(previousWeekStart.getDate() - 14);
    const previousWeekEnd = new Date();
    previousWeekEnd.setDate(previousWeekEnd.getDate() - 7);
    
    const previousWeekCount = await CodeReview.countDocuments({
      createdAt: { $gte: previousWeekStart, $lt: previousWeekEnd }
    });

    const weeklyTrend = previousWeekCount > 0 
      ? ((recentCount - previousWeekCount) / previousWeekCount * 100).toFixed(1)
      : recentCount > 0 ? 100 : 0;

    res.json({
      stats: {
        ...stats,
        weeklyTrend: parseFloat(weeklyTrend)
      },
      recentReviews,
      languageBreakdown,
      issueBreakdown,
      dailyActivity,
      summary: {
        totalFiles: stats.totalReviews,
        avgProcessingTime: recentReviews.length > 0 
          ? Math.round(recentReviews.reduce((sum, r) => sum + (r.processingTime || 0), 0) / recentReviews.length)
          : 0,
        topLanguage: languageBreakdown.length > 0 ? languageBreakdown[0]._id : 'N/A',
        qualityTrend: stats.averageScore >= 7 ? 'good' : stats.averageScore >= 5 ? 'fair' : 'needs_improvement'
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// GET /api/dashboard/analytics - Get detailed analytics
router.get('/analytics', async (req, res) => {
  try {
    const timeframe = req.query.timeframe || '30d'; // 7d, 30d, 90d, 1y
    
    let dateFilter = {};
    const now = new Date();
    
    switch (timeframe) {
      case '7d':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case '30d':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
        break;
      case '90d':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) } };
        break;
      case '1y':
        dateFilter = { createdAt: { $gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) } };
        break;
    }

    const [
      timeSeriesData,
      languageMetrics,
      qualityMetrics,
      issueTypes
    ] = await Promise.all([
      // Time series data for charts
      CodeReview.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: {
              $dateToString: { 
                format: timeframe === '7d' ? '%Y-%m-%d' : '%Y-%m',
                date: '$createdAt'
              }
            },
            reviewCount: { $sum: 1 },
            avgScore: { $avg: '$overallScore' },
            avgComplexity: { $avg: '$metrics.complexity' },
            totalIssues: { $sum: { $size: '$issues' } }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // Language-specific metrics
      CodeReview.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$language',
            count: { $sum: 1 },
            avgScore: { $avg: '$overallScore' },
            avgComplexity: { $avg: '$metrics.complexity' },
            avgLinesOfCode: { $avg: '$metrics.linesOfCode' },
            totalIssues: { $sum: { $size: '$issues' } }
          }
        },
        { $sort: { count: -1 } }
      ]),

      // Quality score distribution
      CodeReview.aggregate([
        { $match: dateFilter },
        {
          $bucket: {
            groupBy: '$overallScore',
            boundaries: [0, 3, 5, 7, 8.5, 10],
            default: 'other',
            output: {
              count: { $sum: 1 },
              files: { $push: '$filename' }
            }
          }
        }
      ]),

      // Issue type breakdown
      CodeReview.aggregate([
        { $match: dateFilter },
        { $unwind: '$issues' },
        {
          $group: {
            _id: {
              type: '$issues.type',
              severity: '$issues.severity'
            },
            count: { $sum: 1 }
          }
        },
        {
          $group: {
            _id: '$_id.type',
            total: { $sum: '$count' },
            severityBreakdown: {
              $push: {
                severity: '$_id.severity',
                count: '$count'
              }
            }
          }
        },
        { $sort: { total: -1 } }
      ])
    ]);

    res.json({
      timeframe,
      timeSeriesData,
      languageMetrics,
      qualityMetrics,
      issueTypes,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics data' });
  }
});

module.exports = router;