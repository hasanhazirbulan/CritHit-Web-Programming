import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import GameCard from '../components/GameCard';

export default function GameDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [game, setGame] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState('');
  const [editRating, setEditRating] = useState(0);

  useEffect(() => {
    api.get(`/games/${id}`).then((res) => {
      setGame(res.data);
      api.get('/games', { params: { genre: res.data.genre } }).then((r) => {
        setSimilar(r.data.filter((g) => g.id !== parseInt(id)).slice(0, 4));
      });
    });
    loadReviews();
  }, [id]);

  function loadReviews() {
    api.get(`/games/${id}/reviews`).then((res) => setReviews(res.data));
  }

  function refreshGame() {
    api.get(`/games/${id}`).then((res) => setGame(res.data));
  }

  async function submitReview(e) {
    e.preventDefault();
    setError('');
    if (!rating) return setError('Please select a star rating.');
    if (!body.trim()) return setError('Please write a review.');
    try {
      await api.post(`/games/${id}/reviews`, { rating, body });
      setRating(0);
      setBody('');
      loadReviews();
      refreshGame();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review');
    }
  }

  async function deleteReview(reviewId) {
    await api.delete(`/games/${id}/reviews/${reviewId}`);
    loadReviews();
    refreshGame();
  }

  async function saveEdit(reviewId) {
    await api.put(`/games/${id}/reviews/${reviewId}`, { rating: editRating, body: editBody });
    setEditingId(null);
    loadReviews();
    refreshGame();
  }

  const userReview = reviews.find((r) => r.user_id === user?.id);

  if (!game) return <p className="loading">Loading...</p>;

  return (
    <div className="page game-detail">
      <div className="game-hero">
        <img
          src={game.cover_image || 'https://placehold.co/300x400?text=No+Image'}
          alt={game.title}
          className="game-cover"
          onError={(e) => { e.target.src = 'https://placehold.co/300x400?text=No+Image'; }}
        />
        <div className="game-info">
          <div className="game-title-row">
            <h1>{game.title}</h1>
            {user?.isAdmin && (
              <Link to={`/edit-game/${id}`} className="btn-secondary btn-sm">✏️ Edit Game</Link>
            )}
          </div>
          <div className="game-meta">
            <span className="badge">{game.genre}</span>
            <span className="platform">{game.platform}</span>
            {game.release_year && <span>{game.release_year}</span>}
          </div>
          <div className="game-rating-big">
            <StarRating rating={game.avg_rating || 0} size="lg" />
            <span className="rating-text">
              {game.avg_rating ? `${game.avg_rating} / 5` : 'No ratings yet'}
            </span>
            <span className="review-count">({game.review_count} reviews)</span>
          </div>
          <p className="game-description">{game.description}</p>
        </div>
      </div>

      <div className="reviews-section">
        <h2>Reviews</h2>

        {user && !userReview && (
          <form onSubmit={submitReview} className="review-form">
            <h3>Write a Review</h3>
            <StarRating rating={rating} onRate={setRating} size="lg" />
            <textarea
              placeholder="Share your thoughts about this game..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
            />
            {error && <p className="error">{error}</p>}
            <button type="submit" className="btn-primary">Submit Review</button>
          </form>
        )}

        {!user && (
          <p className="login-prompt">
            <a href="/login">Log in</a> to write a review.
          </p>
        )}

        <div className="reviews-list">
          {reviews.length === 0 ? (
            <p className="empty">No reviews yet. Be the first!</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="review-card">
                {editingId === review.id ? (
                  <div className="edit-form">
                    <StarRating rating={editRating} onRate={setEditRating} size="md" />
                    <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={3} />
                    <div className="edit-actions">
                      <button onClick={() => saveEdit(review.id)} className="btn-primary">Save</button>
                      <button onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="review-header">
                      <strong>{review.username}</strong>
                      <StarRating rating={review.rating} size="sm" />
                      <span className="review-date">{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="review-body">{review.body}</p>
                    {user?.id === review.user_id && (
                      <div className="review-actions">
                        <button
                          onClick={() => { setEditingId(review.id); setEditBody(review.body); setEditRating(review.rating); }}
                          className="btn-secondary btn-sm"
                        >Edit</button>
                        <button onClick={() => deleteReview(review.id)} className="btn-danger btn-sm">Delete</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <div className="similar-section">
          <h2>Similar Games</h2>
          <div className="games-grid">
            {similar.map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </div>
      )}
    </div>
  );
}
