import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import StarRating from './StarRating';

export default function HeroSlider({ games }) {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  const goTo = useCallback((index) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(index);
      setAnimating(false);
    }, 300);
  }, [animating]);

  useEffect(() => {
    if (!games.length) return;
    const timer = setInterval(() => {
      goTo((current + 1) % games.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [current, games.length, goTo]);

  if (!games.length) return null;

  const game = games[current];

  return (
    <div className="hero-slider">
      <div
        className={`slider-slide ${animating ? 'slide-out' : 'slide-in'}`}
        style={{ '--bg': `url(${game.cover_image || ''})` }}
      >
        <div className="slider-backdrop" />
        <div className="slider-content">
          <div className="slider-text">
            <span className="slider-badge">{game.genre}</span>
            <h1 className="slider-title">{game.title}</h1>
            <p className="slider-desc">{game.description?.slice(0, 130)}...</p>
            <div className="slider-rating">
              <StarRating rating={game.avg_rating || 0} size="md" />
              <span>{game.avg_rating ? `${game.avg_rating} / 5` : 'Be the first to rate'}</span>
            </div>
            <div className="slider-actions">
              <Link to={`/games/${game.id}`} className="btn-primary btn-lg">View Game</Link>
              <Link to="/games" className="btn-secondary btn-lg">Browse All</Link>
            </div>
          </div>
          <div className="slider-cover">
            <img
              src={game.cover_image || 'https://placehold.co/300x400?text=No+Image'}
              alt={game.title}
              onError={(e) => { e.target.src = 'https://placehold.co/300x400?text=No+Image'; }}
            />
          </div>
        </div>
      </div>

      <div className="slider-dots">
        {games.map((_, i) => (
          <button
            key={i}
            className={`slider-dot ${i === current ? 'active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>

      <button className="slider-arrow left" onClick={() => goTo((current - 1 + games.length) % games.length)}>‹</button>
      <button className="slider-arrow right" onClick={() => goTo((current + 1) % games.length)}>›</button>
    </div>
  );
}
