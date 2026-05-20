import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SearchBar from './SearchBar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">🎮</span>CritHit
      </Link>
      <div className="navbar-center">
        <SearchBar />
      </div>
      <div className="navbar-links">
        <Link to="/games">Browse</Link>
        {user ? (
          <>
            {user.isAdmin && (
              <Link to="/add-game" className="btn-primary btn-sm">+ Add Game</Link>
            )}
            <Link to="/profile">My Profile</Link>
            <button onClick={handleLogout} className="btn-link">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
