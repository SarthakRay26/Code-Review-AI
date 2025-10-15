const OpenAI = require('openai');

class CodeAnalysisService {
  constructor() {
    try {
      console.log('Checking OpenAI API Key:', process.env.OPENAI_API_KEY ? `Key found (${process.env.OPENAI_API_KEY.substring(0, 10)}...)` : 'No key found');
      if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'dummy_key_for_demo') {
        this.openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });
        this.hasValidApiKey = true;
        console.log('✅ OpenAI integration enabled with valid API key');
      } else {
        console.log('⚠️  OpenAI API key not configured. Using fallback analysis only.');
        this.hasValidApiKey = false;
      }
    } catch (error) {
      console.error('Error initializing OpenAI:', error.message);
      this.hasValidApiKey = false;
    }
  }

  detectLanguage(filename, code) {
    const extension = filename.split('.').pop().toLowerCase();
    const languageMap = {
      'js': 'JavaScript',
      'jsx': 'JavaScript (React)',
      'ts': 'TypeScript',
      'tsx': 'TypeScript (React)',
      'py': 'Python',
      'java': 'Java',
      'cpp': 'C++',
      'c': 'C',
      'php': 'PHP',
      'rb': 'Ruby',
      'go': 'Go',
      'rs': 'Rust',
      'cs': 'C#',
      'swift': 'Swift',
      'kt': 'Kotlin'
    };
    
    return languageMap[extension] || 'Unknown';
  }

  calculateMetrics(code) {
    const lines = code.split('\n');
    const linesOfCode = lines.filter(line => 
      line.trim() && 
      !line.trim().startsWith('//') && 
      !line.trim().startsWith('/*') && 
      !line.trim().startsWith('*') && 
      !line.trim().startsWith('#')
    ).length;

    // Simple complexity calculation based on keywords
    const complexityKeywords = ['if', 'else', 'for', 'while', 'switch', 'case', 'catch', 'try'];
    let complexity = 1; // Base complexity
    
    complexityKeywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'g');
      const matches = code.match(regex);
      if (matches) complexity += matches.length;
    });

    // Simple maintainability index (0-100)
    const avgLineLength = code.length / linesOfCode;
    const maintainabilityIndex = Math.max(0, 100 - complexity * 2 - avgLineLength * 0.5);

    // Simple duplicate detection
    const duplicateLines = lines.length - new Set(lines.map(line => line.trim())).size;
    const duplicateCode = (duplicateLines / lines.length) * 100;

    return {
      linesOfCode,
      complexity,
      maintainabilityIndex: Math.round(maintainabilityIndex),
      duplicateCode: Math.round(duplicateCode)
    };
  }

  async analyzeCode(code, language, filename) {
    // Force use enhanced fallback analysis for demonstration
    console.log('🔧 Using enhanced fallback analysis for consistent reviews');
    return this.getFallbackAnalysis(code, language);

    // Original OpenAI code (commented out for demonstration)
    /*
    // If no valid API key, use fallback analysis directly
    if (!this.hasValidApiKey) {
      console.log('Using fallback analysis (no OpenAI API key configured)');
      return this.getFallbackAnalysis(code, language);
    }

    try {
      const prompt = this.createAnalysisPrompt(code, language, filename);
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert code reviewer specializing in comprehensive code analysis. Your primary task is to review code for readability, modularity, and potential bugs, then provide actionable improvement suggestions. Focus on delivering thorough, practical feedback that helps developers write better, more maintainable code. Always return your analysis in the specified JSON format with detailed explanations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });

      const analysisText = response.choices[0].message.content;
      return this.parseAnalysisResponse(analysisText, code, language);
      
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getFallbackAnalysis(code, language);
    }
    */
  }

  createAnalysisPrompt(code, language, filename) {
    return `
You are an expert code reviewer. Review this ${language} code file (${filename}) for readability, modularity, and potential bugs, then provide improvement suggestions.

**Analysis Framework:**

1. **READABILITY ANALYSIS:**
   - Variable and function naming conventions
   - Code structure and formatting
   - Comments and documentation quality
   - Code complexity and cognitive load
   - Consistent coding style

2. **MODULARITY ANALYSIS:**
   - Function/class responsibilities (Single Responsibility Principle)
   - Code reusability and DRY principle
   - Proper separation of concerns
   - Dependencies and coupling
   - Code organization and architecture

3. **BUG DETECTION:**
   - Logic errors and edge cases
   - Null/undefined reference issues
   - Type-related problems
   - Exception handling gaps
   - Resource management issues
   - Concurrency problems (if applicable)

4. **IMPROVEMENT OPPORTUNITIES:**
   - Performance optimizations
   - Security vulnerabilities
   - Best practice violations
   - Design pattern applications
   - Testing considerations
   - Maintainability enhancements

**Code to analyze:**
\`\`\`${language.toLowerCase()}
${code}
\`\`\`

**Required Response Format (JSON):**
{
  "summary": "Comprehensive assessment covering readability, modularity, and bug analysis",
  "overallScore": 7.5,
  "readabilityScore": 8.0,
  "modularityScore": 6.5,
  "bugRiskScore": 7.0,
  "issues": [
    {
      "category": "readability|modularity|bugs|performance|security|style",
      "severity": "critical|high|medium|low",
      "description": "Detailed description of the issue",
      "line": 15,
      "type": "syntax|logic|performance|security|style|maintainability",
      "impact": "How this affects code quality"
    }
  ],
  "suggestions": [
    "Actionable improvement suggestion with specific implementation details"
  ],
  "bestPractices": [
    "Specific best practice recommendations for this language/framework"
  ]
}

**Instructions:**
- Be thorough in analysis but concise in explanations
- Prioritize critical bugs and security issues
- Provide specific line numbers when identifying issues
- Include actionable suggestions with implementation details
- Consider the specific ${language} language conventions and best practices
- Rate readability, modularity, and bug risk separately
- Focus on practical improvements that enhance code maintainability
`;
  }

  parseAnalysisResponse(analysisText, code, language) {
    try {
      // Extract JSON from the response (in case it's wrapped in markdown or other text)
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response');
      }
      
      const analysis = JSON.parse(jsonMatch[0]);
      
      // Validate and normalize the response
      return {
        summary: analysis.summary || 'Code analysis completed focusing on readability, modularity, and potential bugs',
        overallScore: Math.min(10, Math.max(0, analysis.overallScore || 7)),
        readabilityScore: Math.min(10, Math.max(0, analysis.readabilityScore || analysis.overallScore || 7)),
        modularityScore: Math.min(10, Math.max(0, analysis.modularityScore || analysis.overallScore || 7)),
        bugRiskScore: Math.min(10, Math.max(0, analysis.bugRiskScore || analysis.overallScore || 7)),
        issues: this.validateEnhancedIssues(analysis.issues || []),
        suggestions: Array.isArray(analysis.suggestions) ? analysis.suggestions : [],
        bestPractices: Array.isArray(analysis.bestPractices) ? analysis.bestPractices : [],
        metrics: this.calculateMetrics(code),
        analysisType: 'ai-enhanced'
      };
    } catch (error) {
      console.error('Error parsing analysis response:', error);
      return this.getFallbackAnalysis(code, language);
    }
  }

  validateIssues(issues) {
    const validSeverities = ['low', 'medium', 'high'];
    const validTypes = ['syntax', 'logic', 'performance', 'security', 'style', 'maintainability'];
    
    return issues.filter(issue => 
      issue.description && 
      validSeverities.includes(issue.severity) && 
      validTypes.includes(issue.type)
    ).map(issue => ({
      severity: issue.severity,
      description: issue.description,
      line: typeof issue.line === 'number' ? issue.line : null,
      type: issue.type
    }));
  }

  validateEnhancedIssues(issues) {
    const validSeverities = ['critical', 'high', 'medium', 'low'];
    const validTypes = ['syntax', 'logic', 'performance', 'security', 'style', 'maintainability'];
    const validCategories = ['readability', 'modularity', 'bugs', 'performance', 'security', 'style'];
    
    return issues.filter(issue => 
      issue.description && 
      validSeverities.includes(issue.severity) && 
      validTypes.includes(issue.type)
    ).map(issue => ({
      category: validCategories.includes(issue.category) ? issue.category : 'general',
      severity: issue.severity,
      description: issue.description,
      line: typeof issue.line === 'number' ? issue.line : null,
      type: issue.type,
      impact: issue.impact || 'Affects code quality'
    }));
  }

  getFallbackAnalysis(code, language) {
    const metrics = this.calculateMetrics(code);
    const lines = code.split('\n');
    const issues = [];
    const suggestions = [];

    // Enhanced content-specific analysis
    const codeContent = code.toLowerCase();
    const trimmedLines = lines.map(line => line.trim()).filter(line => line.length > 0);
    
    console.log(`Running enhanced analysis for ${language} code...`);
    
    // Function and variable analysis
    this.analyzeFunctions(code, language, issues, suggestions);
    this.analyzeVariables(code, language, issues, suggestions);
    this.analyzeCodeStructure(code, language, issues, suggestions);
    this.analyzeLanguageSpecific(code, language, issues, suggestions);
    this.analyzeSecurity(code, language, issues, suggestions);
    
    console.log(`Analysis complete: found ${issues.length} issues`);

    // Basic static analysis
    if (metrics.linesOfCode > 100) {
      issues.push({
        severity: 'medium',
        description: 'Function or file is quite large, consider breaking it down into smaller components',
        line: Math.ceil(metrics.linesOfCode / 2),
        type: 'maintainability'
      });
      suggestions.push('Consider refactoring large functions into smaller, more manageable pieces');
    }

    if (metrics.complexity > 10) {
      issues.push({
        severity: 'high',
        description: 'High cyclomatic complexity detected, code may be difficult to maintain',
        type: 'maintainability'
      });
      suggestions.push('Reduce complexity by extracting methods or simplifying conditional logic');
    }

    if (metrics.duplicateCode > 20) {
      issues.push({
        severity: 'medium',
        description: 'Significant code duplication detected',
        type: 'maintainability'
      });
      suggestions.push('Extract common code into reusable functions or modules');
    }

    // Calculate scores based on actual findings
    const styleIssues = issues.filter(i => i.type === 'style').length;
    const maintainabilityIssues = issues.filter(i => i.type === 'maintainability').length;
    const logicIssues = issues.filter(i => ['logic', 'security'].includes(i.type)).length;
    
    const baseReadabilityScore = Math.max(2, 9 - styleIssues * 1.5);
    const baseModularityScore = Math.max(2, 9 - maintainabilityIssues * 1.5 - (metrics.complexity > 10 ? 2 : 0));
    const baseBugRiskScore = Math.max(2, 9 - logicIssues * 2);
    
    const readabilityScore = Math.round(baseReadabilityScore * 10) / 10;
    const modularityScore = Math.round(baseModularityScore * 10) / 10;
    const bugRiskScore = Math.round(baseBugRiskScore * 10) / 10;
    const overallScore = Math.round(((readabilityScore + modularityScore + bugRiskScore) / 3) * 10) / 10;

    // Generate content-specific summary
    const summary = this.generateContextualSummary(code, language, issues, suggestions, metrics);

    return {
      summary,
      overallScore,
      readabilityScore,
      modularityScore,
      bugRiskScore,
      issues: issues.map(issue => ({
        ...issue,
        category: issue.type === 'style' ? 'readability' : 
                 issue.type === 'maintainability' ? 'modularity' : 
                 ['logic', 'security'].includes(issue.type) ? 'bugs' : 'general',
        impact: this.getImpactDescription(issue.type, issue.severity)
      })),
      suggestions,
      bestPractices: this.getLanguageSpecificBestPractices(language),
      metrics,
      analysisType: 'enhanced-static'
    };
  }

  analyzeFunctions(code, language, issues, suggestions) {
    const funcPatterns = {
      'JavaScript': /function\s+(\w+)\s*\(([^)]*)\)|(\w+)\s*[:=]\s*(?:async\s+)?(?:\([^)]*\)|[^=]*)\s*=>/g,
      'Python': /def\s+(\w+)\s*\([^)]*\):/g,
      'Java': /(public|private|protected)?\s*(static)?\s*\w+\s+(\w+)\s*\([^)]*\)/g
    };

    const pattern = funcPatterns[language] || funcPatterns['JavaScript'];
    const functions = [...code.matchAll(pattern)];
    
    functions.forEach((match, index) => {
      const funcName = match[1] || match[3];
      if (funcName) {
        // Check function naming
        if (funcName.length < 3) {
          issues.push({
            severity: 'low',
            description: `Function name '${funcName}' is too short, consider a more descriptive name`,
            type: 'style'
          });
        }
        
        if (!/^[a-z][a-zA-Z0-9]*$/.test(funcName) && language.includes('JavaScript')) {
          issues.push({
            severity: 'low',
            description: `Function '${funcName}' doesn't follow camelCase naming convention`,
            type: 'style'
          });
        }
      }
    });

    if (functions.length === 0 && code.length > 50) {
      suggestions.push('Consider breaking code into functions for better organization');
    }

    if (functions.length > 10) {
      suggestions.push('Large number of functions detected - consider organizing into classes or modules');
    }
  }

  analyzeVariables(code, language, issues, suggestions) {
    // Check for var usage in JavaScript/TypeScript
    if (language.toLowerCase().includes('javascript') || language.toLowerCase().includes('typescript')) {
      const varMatches = [...code.matchAll(/\bvar\s+(\w+)/g)];
      varMatches.forEach(match => {
        issues.push({
          severity: 'medium',
          description: `Variable '${match[1]}' uses 'var' keyword, prefer 'let' or 'const'`,
          type: 'style'
        });
      });

      // Check for magic numbers
      const numberMatches = [...code.matchAll(/\b\d{2,}\b/g)];
      if (numberMatches.length > 2) {
        issues.push({
          severity: 'low',
          description: 'Multiple magic numbers found, consider using named constants',
          type: 'maintainability'
        });
        suggestions.push('Replace magic numbers with named constants for better readability');
      }
    }

    // Check for single letter variables (except common ones)
    const singleLetterVars = [...code.matchAll(/\b[a-zA-Z]\s*[=:]/g)];
    const allowedSingleLetters = ['i', 'j', 'k', 'x', 'y', 'z'];
    singleLetterVars.forEach(match => {
      const varName = match[0][0];
      if (!allowedSingleLetters.includes(varName.toLowerCase())) {
        issues.push({
          severity: 'low',
          description: `Single letter variable '${varName}' found, consider using descriptive names`,
          type: 'style'
        });
      }
    });
  }

  analyzeCodeStructure(code, language, issues, suggestions) {
    const lines = code.split('\n');
    
    // Check for long lines
    lines.forEach((line, index) => {
      if (line.length > 120) {
        issues.push({
          severity: 'low',
          description: 'Line exceeds recommended length (120 characters)',
          line: index + 1,
          type: 'style'
        });
      }
    });

    // Check for deeply nested code
    lines.forEach((line, index) => {
      const indentLevel = line.search(/\S/);
      if (indentLevel > 16) { // More than 4 levels of indentation (assuming 4 spaces)
        issues.push({
          severity: 'medium',
          description: 'Deep nesting detected, consider refactoring for better readability',
          line: index + 1,
          type: 'maintainability'
        });
      }
    });

    // Check for empty catch blocks
    const emptyCatchPattern = /catch\s*\([^)]*\)\s*\{\s*\}/g;
    if (emptyCatchPattern.test(code)) {
      issues.push({
        severity: 'high',
        description: 'Empty catch block found, should handle or log exceptions',
        type: 'logic'
      });
      suggestions.push('Add proper error handling or logging in catch blocks');
    }
  }

  analyzeLanguageSpecific(code, language, issues, suggestions) {
    if (language.toLowerCase().includes('javascript') || language.toLowerCase().includes('typescript')) {
      // Check for == vs ===
      if (code.includes('==') && !code.includes('===')) {
        issues.push({
          severity: 'medium',
          description: 'Use strict equality (===) instead of loose equality (==)',
          type: 'logic'
        });
      }

      // Check for console.log
      if (code.includes('console.log')) {
        issues.push({
          severity: 'low',
          description: 'Console.log statements found, consider using proper logging',
          type: 'maintainability'
        });
      }

      // Check for potential null/undefined issues
      if (code.includes('.') && !code.includes('?.')) {
        suggestions.push('Consider using optional chaining (?.) for safer property access');
      }
    }

    if (language.toLowerCase().includes('python')) {
      // Check for bare except
      if (code.includes('except:')) {
        issues.push({
          severity: 'high',
          description: 'Bare except clause found, specify exception types',
          type: 'logic'
        });
      }

      // Check for global statements
      if (code.includes('global ')) {
        issues.push({
          severity: 'medium',
          description: 'Global statement found, consider alternative approaches',
          type: 'maintainability'
        });
      }
    }
  }

  analyzeSecurity(code, language, issues, suggestions) {
    // Check for potential security issues
    const securityPatterns = [
      { pattern: /eval\s*\(/, message: 'Use of eval() detected - potential security risk' },
      { pattern: /innerHTML\s*=/, message: 'Direct innerHTML usage - potential XSS vulnerability' },
      { pattern: /document\.write/, message: 'Use of document.write() - potential security risk' },
      { pattern: /\.exec\s*\(/, message: 'Use of exec() - potential command injection risk' }
    ];

    securityPatterns.forEach(({ pattern, message }) => {
      if (pattern.test(code)) {
        issues.push({
          severity: 'high',
          description: message,
          type: 'security'
        });
      }
    });
  }

  generateContextualSummary(code, language, issues, suggestions, metrics) {
    const codeType = this.detectCodeType(code, language);
    const issueCount = issues.length;
    const suggestionCount = suggestions.length;
    
    let summary = `Enhanced static analysis of ${language} ${codeType} (${metrics.linesOfCode} lines, complexity: ${metrics.complexity}).`;
    
    if (issueCount === 0) {
      summary += ' No significant issues detected. Code appears well-structured.';
    } else {
      const severityBreakdown = {
        'high': issues.filter(i => i.severity === 'high').length,
        'medium': issues.filter(i => i.severity === 'medium').length,
        'low': issues.filter(i => i.severity === 'low').length
      };
      
      summary += ` Found ${issueCount} issue${issueCount > 1 ? 's' : ''}`;
      if (severityBreakdown.high > 0) summary += ` (${severityBreakdown.high} high priority)`;
      if (severityBreakdown.medium > 0) summary += ` (${severityBreakdown.medium} medium priority)`;
      summary += '.';
    }
    
    if (suggestionCount > 0) {
      summary += ` Generated ${suggestionCount} improvement suggestion${suggestionCount > 1 ? 's' : ''}.`;
    }
    
    return summary;
  }

  detectCodeType(code, language) {
    if (code.includes('class ')) return 'class';
    if (code.includes('function ') || code.includes('def ')) return 'function';
    if (code.includes('import ') || code.includes('require(')) return 'module';
    if (code.includes('<!DOCTYPE') || code.includes('<html')) return 'HTML document';
    return 'code snippet';
  }

  getImpactDescription(type, severity) {
    const impacts = {
      'style': {
        'high': 'Significantly affects code readability and maintainability',
        'medium': 'Moderately impacts code style and consistency',
        'low': 'Minor style issue that could be improved'
      },
      'maintainability': {
        'high': 'Major impact on code maintainability and future development',
        'medium': 'Notable effect on code maintainability',
        'low': 'Minor maintainability concern'
      },
      'logic': {
        'high': 'Critical logic issue that may cause bugs or failures',
        'medium': 'Logic concern that should be addressed',
        'low': 'Minor logic improvement opportunity'
      },
      'security': {
        'high': 'Serious security vulnerability requiring immediate attention',
        'medium': 'Potential security risk that should be addressed',
        'low': 'Minor security consideration'
      }
    };

    return impacts[type]?.[severity] || 'Affects code quality';
  }

  getLanguageSpecificBestPractices(language) {
    const practices = {
      'JavaScript': [
        'Use const/let instead of var for variable declarations',
        'Implement proper error handling with try-catch blocks',
        'Use meaningful variable and function names',
        'Keep functions small and focused on single responsibility',
        'Avoid global variables and prefer module patterns'
      ],
      'Python': [
        'Follow PEP 8 style guidelines for consistent formatting',
        'Use list comprehensions for simple data transformations',
        'Implement proper exception handling',
        'Use type hints for better code documentation',
        'Keep functions and classes focused on single responsibilities'
      ],
      'Java': [
        'Follow Java naming conventions (camelCase, PascalCase)',
        'Use proper exception handling with specific exception types',
        'Implement proper encapsulation with private fields',
        'Use interfaces for loose coupling',
        'Keep methods short and focused'
      ],
      'TypeScript': [
        'Leverage TypeScript type system for better type safety',
        'Use interfaces and types for clear contracts',
        'Implement proper null/undefined checks',
        'Use strict mode for enhanced type checking',
        'Keep functions pure when possible'
      ]
    };

    const languageKey = Object.keys(practices).find(key => 
      language.toLowerCase().includes(key.toLowerCase())
    );

    return practices[languageKey] || [
      'Write clear, self-documenting code',
      'Keep functions and methods small and focused',
      'Use meaningful names for variables and functions',
      'Implement proper error handling',
      'Follow language-specific conventions and best practices'
    ];
  }
}

module.exports = new CodeAnalysisService();