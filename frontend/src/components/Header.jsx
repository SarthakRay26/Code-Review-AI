import { Link } from 'react-router-dom';
import { FileText, Upload, BarChart3 } from 'lucide-react';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <FileText className="logo-icon" />
          <h1>Code Review AI</h1>
        </div>
        <nav className="nav">
          <Link to="/" className="nav-link">
            <BarChart3 size={20} />
            Dashboard
          </Link>
          <Link to="/upload" className="nav-link">
            <Upload size={20} />
            Upload Code
          </Link>
          <Link to="/reports" className="nav-link">
            <FileText size={20} />
            Reports
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;