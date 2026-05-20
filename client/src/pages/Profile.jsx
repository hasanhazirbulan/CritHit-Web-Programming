import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/users/me').then((res) => setProfile(res.data));
  }, [user]);

  if (!profile) return <p className="loading">Loading profile...</p>;

  return (
    <div className="page">
      <div className="profile-header">
        <div className="avatar">{profile.username[0].toUpperCase()}</div>
        <div>
          <h1>{profile.username}</h1>
          <p className="text-muted">{profile.email}</p>
          <p className="text-muted">Member since {new Date(profile.created_at).toLocaleDateString()}</p>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} className="btn-secondary">Logout</button>
      </div>

      <h2>My Reviews ({profile.reviews.length})</h2>
      {profile.reviews.length === 0 ? (
        <p className="empty">You haven't written any reviews yet. <Link to="/games">Browse games</Link></p>
      ) : (
        <div className="reviews-list">
          {profile.reviews.map((review) => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <Link to={`/games/${review.game_id}`} className="game-link">
                  <strong>{review.game_title}</strong>
                </Link>
                <StarRating rating={review.rating} size="sm" />
                <span className="review-date">{new Date(review.created_at).toLocaleDateString()}</span>
              </div>
              <p className="review-body">{review.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
