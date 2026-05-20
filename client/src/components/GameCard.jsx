import { Link } from 'react-router-dom';
import StarRating from './StarRating';

export default function GameCard({ game }) {
  return (
    <Link to={`/games/${game.id}`} className="game-card">
      <div className="game-card-image">
        <img
          src={game.cover_image || 'https://placehold.co/300x400?text=No+Image'}
          alt={game.title}
          onError={(e) => { e.target.src = 'https://placehold.co/300x400?text=No+Image'; }}
        />
      </div>
      <div className="game-card-body">
        <h3>{game.title}</h3>
        <span className="badge">{game.genre}</span>
        <div className="card-rating">
          <StarRating rating={game.avg_rating || 0} size="sm" />
          <span>{game.avg_rating ? `${game.avg_rating}/5` : 'No ratings'}</span>
          <span className="review-count">({game.review_count} reviews)</span>
        </div>
        <p className="platform">{game.platform}</p>
      </div>
    </Link>
  );
}
