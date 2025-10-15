# Demo Script - Code Review AI Testing

This directory contains sample code files for testing the Code Review AI system.

## Sample Files

### 1. `sample-code.js` (JavaScript)
A JavaScript file with intentional code quality issues including:
- Use of `var` instead of `const`/`let`
- Missing input validation
- High complexity functions
- Inconsistent return types
- Global variables
- Security vulnerabilities
- Missing error handling

### 2. `sample-code.py` (Python)
A Python file demonstrating various code smells:
- Global variable usage
- Functions with too many parameters
- High cyclomatic complexity
- Missing function implementations
- Poor exception handling
- Security vulnerabilities (SQL injection)
- Duplicate code patterns
- Memory inefficient operations

## How to Test

1. **Start the application** (follow README instructions)
2. **Navigate to the Upload page**
3. **Upload one of these sample files**
4. **Review the AI analysis results**
5. **Check the generated reports**

## Expected Analysis Results

The AI should identify issues such as:
- **High/Medium/Low severity** issues
- **Code complexity** problems
- **Security vulnerabilities**
- **Performance** concerns
- **Maintainability** issues
- **Style** recommendations

## Demo Video Script

1. **Introduction** (30 seconds)
   - Show the dashboard overview
   - Explain the purpose of the tool

2. **File Upload Demo** (2 minutes)
   - Upload `sample-code.js`
   - Show real-time analysis progress
   - Display comprehensive results
   - Highlight key findings

3. **Dashboard Navigation** (1 minute)
   - Show statistics updates
   - Browse recent reviews
   - Demonstrate filtering

4. **Report Management** (1 minute)
   - View detailed report
   - Download functionality
   - Search capabilities

5. **Conclusion** (30 seconds)
   - Summarize key features
   - Mention supported languages
   - Show practical benefits

## Performance Benchmarks

Expected processing times:
- Small files (<100 lines): 2-5 seconds
- Medium files (100-500 lines): 5-15 seconds
- Large files (500+ lines): 15-30 seconds

## Evaluation Criteria

The system will be evaluated on:
- **LLM insight quality**: Accuracy of issue detection
- **Code handling**: Support for multiple languages
- **API design**: RESTful endpoints and error handling
- **Completeness**: Full feature implementation
- **User experience**: Intuitive interface and workflow