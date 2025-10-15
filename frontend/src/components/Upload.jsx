import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, FileText, Loader, CheckCircle, XCircle, Code, Edit3 } from 'lucide-react';
import axios from 'axios';

function Upload() {
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, success, error
  const [uploadedFile, setUploadedFile] = useState(null);
  const [reviewResult, setReviewResult] = useState(null);
  const [inputMethod, setInputMethod] = useState('file'); // file, text
  const [codeInput, setCodeInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('JavaScript');
  const [filename, setFilename] = useState('');

  const supportedLanguages = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 
    'PHP', 'Ruby', 'Go', 'Rust', 'C#', 'Swift', 'Kotlin'
  ];

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      handleFileUpload(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.php', '.rb', '.go', '.rs'],
      'application/javascript': ['.js'],
      'text/javascript': ['.js'],
      'application/typescript': ['.ts'],
      'text/x-python': ['.py'],
      'text/x-java-source': ['.java'],
      'text/x-c++src': ['.cpp'],
      'text/x-csrc': ['.c'],
      'application/x-php': ['.php'],
      'text/x-ruby': ['.rb'],
      'text/x-go': ['.go'],
      'text/x-rust': ['.rs']
    },
    multiple: false
  });

  const handleFileUpload = async (file) => {
    setUploadStatus('uploading');
    const formData = new FormData();
    formData.append('codeFile', file);

    try {
      const response = await axios.post('http://localhost:3001/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setReviewResult(response.data);
      setUploadStatus('success');
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
    }
  };

  const handleTextAnalysis = async () => {
    if (!codeInput.trim()) {
      alert('Please enter some code to analyze');
      return;
    }

    setUploadStatus('uploading');
    
    try {
      const response = await axios.post('http://localhost:3001/api/upload/text', {
        code: codeInput,
        language: selectedLanguage,
        filename: filename || `code.${getExtensionForLanguage(selectedLanguage)}`
      });

      setReviewResult(response.data);
      setUploadStatus('success');
    } catch (error) {
      console.error('Text analysis error:', error);
      setUploadStatus('error');
    }
  };

  const getExtensionForLanguage = (language) => {
    const extensionMap = {
      'JavaScript': 'js',
      'TypeScript': 'ts',
      'Python': 'py',
      'Java': 'java',
      'C++': 'cpp',
      'C': 'c',
      'PHP': 'php',
      'Ruby': 'rb',
      'Go': 'go',
      'Rust': 'rs',
      'C#': 'cs',
      'Swift': 'swift',
      'Kotlin': 'kt'
    };
    return extensionMap[language] || 'txt';
  };

  const resetUpload = () => {
    setUploadStatus('idle');
    setUploadedFile(null);
    setReviewResult(null);
    setCodeInput('');
    setFilename('');
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <h2>Code Review Analysis</h2>
        <p>Upload files or paste code directly for automated analysis and improvement suggestions</p>
        
        <div className="input-method-toggle">
          <button 
            className={`toggle-btn ${inputMethod === 'file' ? 'active' : ''}`}
            onClick={() => setInputMethod('file')}
          >
            <UploadIcon size={16} />
            Upload File
          </button>
          <button 
            className={`toggle-btn ${inputMethod === 'text' ? 'active' : ''}`}
            onClick={() => setInputMethod('text')}
          >
            <Code size={16} />
            Paste Code
          </button>
        </div>
      </div>

      {uploadStatus === 'idle' && inputMethod === 'file' && (
        <div className="upload-container">
          <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
            <input {...getInputProps()} />
            <div className="dropzone-content">
              <UploadIcon className="upload-icon" size={48} />
              <h3>Drop your code file here</h3>
              <p>or click to select a file</p>
              <div className="supported-formats">
                <p>Supported formats:</p>
                <span>.js .jsx .ts .tsx .py .java .cpp .c .php .rb .go .rs</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadStatus === 'idle' && inputMethod === 'text' && (
        <div className="text-input-container">
          <div className="text-input-header">
            <div className="input-controls">
              <div className="control-group">
                <label htmlFor="language-select">Language:</label>
                <select 
                  id="language-select"
                  value={selectedLanguage} 
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="language-select"
                >
                  {supportedLanguages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>
              
              <div className="control-group">
                <label htmlFor="filename-input">Filename (optional):</label>
                <input
                  id="filename-input"
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder={`code.${getExtensionForLanguage(selectedLanguage)}`}
                  className="filename-input"
                />
              </div>
            </div>
          </div>
          
          <div className="code-input-area">
            <label htmlFor="code-textarea">Paste your code here:</label>
            <textarea
              id="code-textarea"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={`Paste your ${selectedLanguage} code here...`}
              className="code-textarea"
              rows={15}
            />
            <div className="code-input-info">
              <span>Characters: {codeInput.length} / 50,000</span>
              <span>Lines: {codeInput.split('\n').length}</span>
            </div>
          </div>
          
          <button 
            onClick={handleTextAnalysis}
            className="analyze-btn"
            disabled={!codeInput.trim()}
          >
            <Edit3 size={16} />
            Analyze Code
          </button>
        </div>
      )}

      {uploadStatus === 'uploading' && (
        <div className="upload-status uploading">
          <Loader className="spinner" size={48} />
          <h3>Analyzing your code...</h3>
          <p>Please wait while our AI reviews your code</p>
        </div>
      )}

      {uploadStatus === 'success' && reviewResult && (
        <div className="upload-status success">
          <CheckCircle className="success-icon" size={48} />
          <h3>Review Complete!</h3>
          
          <div className="review-summary">
            <div className="file-info">
              <FileText size={24} />
              <div>
                <h4>{uploadedFile ? uploadedFile.name : reviewResult.filename}</h4>
                <p>Language: {reviewResult.language}</p>
                <p>Size: {uploadedFile ? (uploadedFile.size / 1024).toFixed(2) + ' KB' : (reviewResult.fileSize ? `${reviewResult.fileSize} characters` : 'Text input')}</p>
              </div>
            </div>

            <div className="review-metrics">
              <div className="metric">
                <span className="label">Overall Score:</span>
                <span className="value">{reviewResult.overallScore}/10</span>
              </div>
              {reviewResult.readabilityScore && (
                <div className="metric">
                  <span className="label">Readability:</span>
                  <span className="value">{reviewResult.readabilityScore}/10</span>
                </div>
              )}
              {reviewResult.modularityScore && (
                <div className="metric">
                  <span className="label">Modularity:</span>
                  <span className="value">{reviewResult.modularityScore}/10</span>
                </div>
              )}
              {reviewResult.bugRiskScore && (
                <div className="metric">
                  <span className="label">Bug Risk:</span>
                  <span className="value">{reviewResult.bugRiskScore}/10</span>
                </div>
              )}
              <div className="metric">
                <span className="label">Issues Found:</span>
                <span className="value">{reviewResult.issues?.length || 0}</span>
              </div>
              <div className="metric">
                <span className="label">Suggestions:</span>
                <span className="value">{reviewResult.suggestions?.length || 0}</span>
              </div>
            </div>

            <div className="review-content">
              {reviewResult.analysisType && (
                <div className={`analysis-type ${reviewResult.analysisType}`}>
                  {reviewResult.analysisType === 'ai-enhanced' ? '🤖 AI-Enhanced Analysis' : '⚡ Static Analysis'}
                </div>
              )}
              
              <div className="section">
                <h4>Summary</h4>
                <p>{reviewResult.summary}</p>
              </div>

              {reviewResult.issues && reviewResult.issues.length > 0 && (
                <div className="section">
                  <h4>Issues Found ({reviewResult.issues.length})</h4>
                  <ul className="issues-list">
                    {reviewResult.issues.map((issue, index) => (
                      <li key={index} className="issue-item enhanced">
                        <div className="issue-header">
                          <span className={`severity ${issue.severity}`}>{issue.severity}</span>
                          {issue.category && <span className={`category ${issue.category}`}>{issue.category}</span>}
                          {issue.line && <span className="line-number">Line {issue.line}</span>}
                        </div>
                        <div className="issue-content">
                          <span className="issue-text">{issue.description}</span>
                          {issue.impact && <span className="issue-impact">{issue.impact}</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {reviewResult.suggestions && reviewResult.suggestions.length > 0 && (
                <div className="section">
                  <h4>Improvement Suggestions ({reviewResult.suggestions.length})</h4>
                  <ul className="suggestions-list">
                    {reviewResult.suggestions.map((suggestion, index) => (
                      <li key={index} className="suggestion-item">
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {reviewResult.bestPractices && reviewResult.bestPractices.length > 0 && (
                <div className="section">
                  <h4>Best Practices Recommendations</h4>
                  <ul className="best-practices-list">
                    {reviewResult.bestPractices.map((practice, index) => (
                      <li key={index} className="best-practice-item">
                        {practice}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {reviewResult.originalCode && (
              <div className="section">
                <h4>Code Analysis View</h4>
                <div className="code-viewer-container">
                  <div className="code-viewer-header">
                    <span className="code-filename">{reviewResult.filename}</span>
                    <span className="code-language">{reviewResult.language}</span>
                  </div>
                  <div className="code-viewer">
                    <CodeViewer 
                      code={reviewResult.originalCode} 
                      issues={reviewResult.issues}
                      language={reviewResult.language}
                    />
                  </div>
                </div>
              </div>
            )}

            <button onClick={resetUpload} className="btn-primary">
              {inputMethod === 'file' ? 'Upload Another File' : 'Analyze More Code'}
            </button>
          </div>
        </div>
      )}

      {uploadStatus === 'error' && (
        <div className="upload-status error">
          <XCircle className="error-icon" size={48} />
          <h3>Upload Failed</h3>
          <p>There was an error processing your file. Please try again.</p>
          <button onClick={resetUpload} className="btn-primary">
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

// CodeViewer component to display code with highlighted issues
function CodeViewer({ code, issues, language }) {
  const lines = code.split('\n');
  
  const getIssuesForLine = (lineNumber) => {
    return issues?.filter(issue => issue.line === lineNumber) || [];
  };

  const getLineClass = (lineNumber) => {
    const lineIssues = getIssuesForLine(lineNumber);
    if (lineIssues.length === 0) return 'code-line';
    
    const highestSeverity = lineIssues.reduce((max, issue) => {
      const severityOrder = { 'low': 1, 'medium': 2, 'high': 3, 'critical': 4 };
      return severityOrder[issue.severity] > severityOrder[max] ? issue.severity : max;
    }, 'low');
    
    return `code-line has-issue ${highestSeverity}`;
  };

  return (
    <div className="code-display">
      <div className="line-numbers">
        {lines.map((_, index) => (
          <div key={index} className="line-number">
            {index + 1}
          </div>
        ))}
      </div>
      <div className="code-content">
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const lineIssues = getIssuesForLine(lineNumber);
          
          return (
            <div key={index} className="code-line-container">
              <div className={getLineClass(lineNumber)}>
                <code>{line || ' '}</code>
                {lineIssues.length > 0 && (
                  <div className="issue-indicator">
                    {lineIssues.map((issue, issueIndex) => (
                      <div key={issueIndex} className={`issue-tooltip ${issue.severity}`}>
                        <strong>{issue.severity.toUpperCase()}</strong>: {issue.description}
                        {issue.impact && <div className="issue-impact-tooltip">{issue.impact}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Upload;