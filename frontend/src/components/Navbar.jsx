import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout as apiLogout } from '../api';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  const handleLogout = async () => {
    try { await apiLogout(); } catch {}
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span>⚡</span> KnowledgeHub
        </Link>

        <div className="navbar-nav">
          <Link to="/" className={isActive('/')}>Home</Link>
          {isAuthenticated && (
            <>
              <Link to="/create" className={isActive('/create')}>✏️ New Article</Link>
              <Link to="/dashboard" className={isActive('/dashboard')}>My Articles</Link>
            </>
          )}
        </div>

        <div className="nav-spacer" />

        <div className="navbar-nav">
          {isAuthenticated ? (
            <>
              <span className="navbar-user">👤 {user?.username}</span>
              <button onClick={handleLogout} className="btn-nav btn-nav-danger">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-nav btn-nav-outline">Login</Link>
              <Link to="/signup" className="btn-nav btn-nav-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
