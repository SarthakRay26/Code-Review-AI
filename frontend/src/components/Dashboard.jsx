import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

function Dashboard() {
  const [stats, setStats] = useState({
    totalReviews: 0,
    pendingReviews: 0,
    completedReviews: 0,
    averageScore: 0
  });
  const [recentReviews, setRecentReviews] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/dashboard');
      setStats(response.data.stats);
      setRecentReviews(response.data.recentReviews);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Code Review Dashboard</h2>
        <p>Automated code analysis and improvement suggestions</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FileText className="icon" />
          </div>
          <div className="stat-content">
            <h3>{stats.totalReviews}</h3>
            <p>Total Reviews</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon pending">
            <Clock className="icon" />
          </div>
          <div className="stat-content">
            <h3>{stats.pendingReviews}</h3>
            <p>Pending Reviews</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon completed">
            <CheckCircle className="icon" />
          </div>
          <div className="stat-content">
            <h3>{stats.completedReviews}</h3>
            <p>Completed Reviews</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon score">
            <AlertCircle className="icon" />
          </div>
          <div className="stat-content">
            <h3>{stats.averageScore.toFixed(1)}</h3>
            <p>Average Score</p>
          </div>
        </div>
      </div>

      <div className="recent-reviews">
        <h3>Recent Reviews</h3>
        <div className="reviews-list">
          {recentReviews.length > 0 ? (
            recentReviews.map((review) => (
              <div key={review._id} className="review-item">
                <div className="review-info">
                  <h4>{review.filename}</h4>
                  <p>{review.language}</p>
                  <span className="review-date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className={`review-status ${review.status}`}>
                  {review.status}
                </div>
              </div>
            ))
          ) : (
            <p className="no-reviews">No reviews yet. Upload your first code file to get started!</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;