const express = require('express');
const multer = require('multer');
const CodeReview = require('../models/CodeReview');
const codeAnalysisService = require('../services/codeAnalysisService');

console.log('✅ Upload routes loaded with text endpoint');

const router = express.Router();

// Debug middleware to log all requests to this router
router.use((req, res, next) => {
  console.log(`📍 Upload route: ${req.method} ${req.originalUrl}`);
  next();
});

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only text files and common source code extensions
    const allowedMimes = [
      'text/plain',
      'text/javascript',
      'application/javascript',
      'text/x-python',
      'text/x-java-source',
      'text/x-c++src',
      'text/x-csrc',
      'application/x-php',
      'text/x-ruby',
      'text/x-go',
      'text/x-rust'
    ];

    const allowedExtensions = [
      '.js', '.jsx', '.ts', '.tsx', 
      '.py', '.java', '.cpp', '.c', 
      '.php', '.rb', '.go', '.rs',
      '.cs', '.swift', '.kt', '.txt'
    ];

    const fileExtension = '.' + file.originalname.split('.').pop().toLowerCase();
    
    if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload a source code file.'), false);
    }
  }
});

// POST /api/upload - Handle file upload and analysis
router.post('/', upload.single('codeFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { originalname, size, buffer } = req.file;
    const code = buffer.toString('utf-8');

    // Validate file content
    if (!code.trim()) {
      return res.status(400).json({ error: 'File appears to be empty' });
    }

    if (code.length < 10) {
      return res.status(400).json({ error: 'File too small to analyze meaningfully' });
    }

    console.log(`Processing file: ${originalname} (${size} bytes)`);

    const startTime = Date.now();
    
    // Detect programming language
    const language = codeAnalysisService.detectLanguage(originalname, code);
    
    // Analyze the code using AI/LLM
    const analysis = await codeAnalysisService.analyzeCode(code, language, originalname);
    
    const processingTime = Date.now() - startTime;

    // Save to database
    const codeReview = new CodeReview({
      filename: originalname,
      language,
      fileSize: size,
      originalCode: code,
      summary: analysis.summary,
      overallScore: analysis.overallScore,
      issues: analysis.issues,
      suggestions: analysis.suggestions,
      metrics: analysis.metrics,
      status: 'completed',
      processingTime
    });

    await codeReview.save();

    console.log(`Analysis completed for ${originalname} in ${processingTime}ms`);

    // Return analysis results
    res.json({
      id: codeReview._id,
      filename: originalname,
      language,
      originalCode: code,
      summary: analysis.summary,
      overallScore: analysis.overallScore,
      readabilityScore: analysis.readabilityScore,
      modularityScore: analysis.modularityScore,
      bugRiskScore: analysis.bugRiskScore,
      issues: analysis.issues,
      suggestions: analysis.suggestions,
      bestPractices: analysis.bestPractices,
      metrics: analysis.metrics,
      analysisType: analysis.analysisType,
      processingTime
    });

  } catch (error) {
    console.error('Upload/analysis error:', error);
    
    if (error.message.includes('Invalid file type')) {
      return res.status(400).json({ error: error.message });
    }
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
    }
    
    res.status(500).json({ 
      error: 'Failed to process file',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/upload/text - Handle text-based code analysis
router.post('/text', async (req, res) => {
  try {
    const { code, language, filename } = req.body;

    // Validate input
    if (!code || !code.trim()) {
      return res.status(400).json({ error: 'Code content is required' });
    }

    if (!language) {
      return res.status(400).json({ error: 'Programming language is required' });
    }

    if (code.length < 10) {
      return res.status(400).json({ error: 'Code too small to analyze meaningfully' });
    }

    if (code.length > 50000) {
      return res.status(400).json({ error: 'Code too large. Maximum 50,000 characters allowed.' });
    }

    const codeFilename = filename || `code.${getExtensionForLanguage(language)}`;
    console.log(`Processing text input: ${language} (${code.length} characters)`);

    const startTime = Date.now();
    
    // Analyze the code using AI/LLM
    const analysis = await codeAnalysisService.analyzeCode(code, language, codeFilename);
    
    const processingTime = Date.now() - startTime;

    // Save to database
    const codeReview = new CodeReview({
      filename: codeFilename,
      language,
      fileSize: code.length,
      originalCode: code,
      summary: analysis.summary,
      overallScore: analysis.overallScore,
      issues: analysis.issues,
      suggestions: analysis.suggestions,
      metrics: analysis.metrics,
      status: 'completed',
      processingTime
    });

    await codeReview.save();

    console.log(`Text analysis completed for ${language} in ${processingTime}ms`);

    // Return analysis results
    res.json({
      id: codeReview._id,
      filename: codeFilename,
      language,
      originalCode: code,
      summary: analysis.summary,
      overallScore: analysis.overallScore,
      readabilityScore: analysis.readabilityScore,
      modularityScore: analysis.modularityScore,
      bugRiskScore: analysis.bugRiskScore,
      issues: analysis.issues,
      suggestions: analysis.suggestions,
      bestPractices: analysis.bestPractices,
      metrics: analysis.metrics,
      analysisType: analysis.analysisType,
      processingTime
    });

  } catch (error) {
    console.error('Text analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to process code',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Test route to verify router is working
router.get('/test', (req, res) => {
  res.json({ message: 'Upload router is working!', timestamp: new Date().toISOString() });
});

// Helper function to get file extension for language
function getExtensionForLanguage(language) {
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
}

// GET /api/upload/supported-types - Get supported file types
router.get('/supported-types', (req, res) => {
  res.json({
    extensions: [
      '.js', '.jsx', '.ts', '.tsx',
      '.py', '.java', '.cpp', '.c',
      '.php', '.rb', '.go', '.rs',
      '.cs', '.swift', '.kt'
    ],
    languages: [
      'JavaScript', 'TypeScript', 'Python',
      'Java', 'C++', 'C', 'PHP',
      'Ruby', 'Go', 'Rust', 'C#',
      'Swift', 'Kotlin'
    ],
    maxSize: '5MB'
  });
});

module.exports = router;