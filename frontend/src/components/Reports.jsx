import { useState, useEffect } from 'react';
import { FileText, Calendar, Download, Eye } from 'lucide-react';
import axios from 'axios';

function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/reports');
      setReports(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setLoading(false);
    }
  };

  const viewReport = (report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const downloadReport = async (reportId) => {
    try {
      const response = await axios.get(`http://localhost:3001/api/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `code-review-${reportId}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedReport(null);
  };

  if (loading) {
    return (
      <div className="reports-container">
        <div className="loading">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h2>Code Review Reports</h2>
        <p>View and download your previous code analysis reports</p>
      </div>

      {reports.length === 0 ? (
        <div className="no-reports">
          <FileText size={64} className="no-reports-icon" />
          <h3>No reports yet</h3>
          <p>Upload your first code file to generate a review report</p>
        </div>
      ) : (
        <div className="reports-grid">
          {reports.map((report) => (
            <div key={report._id} className="report-card">
              <div className="report-header">
                <FileText className="report-icon" />
                <div className="report-info">
                  <h3>{report.filename}</h3>
                  <p className="report-language">{report.language}</p>
                </div>
              </div>

              <div className="report-metrics">
                <div className="metric">
                  <span className="label">Score:</span>
                  <span className={`score ${getScoreClass(report.overallScore)}`}>
                    {report.overallScore}/10
                  </span>
                </div>
                <div className="metric">
                  <span className="label">Issues:</span>
                  <span className="value">{report.issues?.length || 0}</span>
                </div>
                <div className="metric">
                  <span className="label">Suggestions:</span>
                  <span className="value">{report.suggestions?.length || 0}</span>
                </div>
              </div>

              <div className="report-date">
                <Calendar size={16} />
                <span>{new Date(report.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="report-actions">
                <button 
                  onClick={() => viewReport(report)}
                  className="btn-secondary"
                >
                  <Eye size={16} />
                  View
                </button>
                <button 
                  onClick={() => downloadReport(report._id)}
                  className="btn-primary"
                >
                  <Download size={16} />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Report Modal */}
      {showModal && selectedReport && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedReport.filename}</h3>
              <button onClick={closeModal} className="close-btn">&times;</button>
            </div>

            <div className="modal-body">
              <div className="report-summary">
                <div className="summary-metrics">
                  <div className="metric-item">
                    <span className="label">Language:</span>
                    <span className="value">{selectedReport.language}</span>
                  </div>
                  <div className="metric-item">
                    <span className="label">Overall Score:</span>
                    <span className={`score ${getScoreClass(selectedReport.overallScore)}`}>
                      {selectedReport.overallScore}/10
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="label">Date:</span>
                    <span className="value">{new Date(selectedReport.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="summary-text">
                  <h4>Summary</h4>
                  <p>{selectedReport.summary}</p>
                </div>
              </div>

              {selectedReport.issues && selectedReport.issues.length > 0 && (
                <div className="modal-section">
                  <h4>Issues Found</h4>
                  <ul className="issues-list">
                    {selectedReport.issues.map((issue, index) => (
                      <li key={index} className="issue-item">
                        <span className={`severity ${issue.severity}`}>{issue.severity}</span>
                        <span className="issue-text">{issue.description}</span>
                        {issue.line && <span className="line-number">Line {issue.line}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedReport.suggestions && selectedReport.suggestions.length > 0 && (
                <div className="modal-section">
                  <h4>Improvement Suggestions</h4>
                  <ul className="suggestions-list">
                    {selectedReport.suggestions.map((suggestion, index) => (
                      <li key={index} className="suggestion-item">
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getScoreClass(score) {
  if (score >= 8) return 'excellent';
  if (score >= 6) return 'good';
  if (score >= 4) return 'fair';
  return 'poor';
}

export default Reports;