# Code Review AI 🔍

An intelligent code review platform built with the MERN stack that provides automated code analysis, bug detection, and improvement suggestions using AI.

## 🚀 Features

- **Automated Code Analysis**: Upload files or paste code directly for instant analysis
- **AI-Powered Reviews**: Comprehensive analysis covering readability, modularity, and bug detection
- **Multi-Language Support**: JavaScript, TypeScript, Python, Java, C++, and more
- **Detailed Reports**: View analysis history with downloadable reports
- **Interactive Dashboard**: Track your code quality metrics over time
- **Real-time Feedback**: Get instant suggestions for code improvement

## 🛠️ Tech Stack

### Frontend
- **React** with Vite for fast development
- **Modern CSS** with Glass Morphism design
- **Responsive Design** for all devices
- **Lucide React** for beautiful icons

### Backend
- **Node.js** with Express.js
- **MongoDB** for data storage
- **OpenAI GPT-3.5** for AI analysis
- **Enhanced Static Analysis** as fallback

### Key Features
- File upload with drag-and-drop
- Text input for direct code pasting
- Comprehensive error handling
- Rate limiting and security middleware
- Enhanced code analysis with multiple detection layers

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- OpenAI API key (optional, has fallback analysis)

### 1. Clone the Repository
```bash
git clone https://github.com/SarthakRay26/Code-Review-AI.git
cd Code-Review-AI
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file
echo "MONGODB_URI=mongodb://localhost:27017/code-review-ai" > .env
echo "OPENAI_API_KEY=your_openai_api_key_here" >> .env
echo "PORT=3001" >> .env
echo "FRONTEND_URL=http://localhost:5173" >> .env
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Start the Application
```bash
# Start backend (from backend directory)
npm run dev

# Start frontend (from frontend directory)
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## 🎯 Usage

1. **Upload Code**: Choose between file upload or direct text input
2. **Select Language**: Pick your programming language for optimized analysis
3. **Get Analysis**: Receive detailed feedback on:
   - Code readability and style
   - Modular design patterns
   - Potential bugs and security issues
   - Performance improvements
   - Best practices recommendations

4. **View Reports**: Access your analysis history in the Reports section
5. **Track Progress**: Monitor your code quality metrics in the Dashboard

## 🔧 API Endpoints

- `POST /api/upload` - Upload and analyze code files
- `POST /api/upload/text` - Analyze code from text input
- `GET /api/reports` - Retrieve analysis reports
- `GET /api/dashboard` - Get dashboard statistics
- `GET /api/health` - Health check endpoint

## 🎨 Design Features

- **Glass Morphism UI** with modern gradients
- **Responsive Design** that works on all devices
- **Smooth Animations** and hover effects
- **Intuitive Navigation** between upload methods
- **Professional Color Scheme** with excellent contrast

## 🔒 Security Features

- Rate limiting to prevent abuse
- Input validation and sanitization
- Secure file upload handling
- CORS protection
- Helmet.js security headers

## 🚧 Development

### Project Structure
```
Code-Review-AI/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic
│   └── server.js        # Express server
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   └── App.jsx      # Main application
│   └── public/          # Static assets
└── README.md
```

### Available Scripts

#### Backend
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server

#### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Sarthak Ray**
- GitHub: [@SarthakRay26](https://github.com/SarthakRay26)

## 🙏 Acknowledgments

- OpenAI for GPT-3.5 API
- React and Node.js communities
- All contributors and testers

---

⭐ Star this repository if you found it helpful!
