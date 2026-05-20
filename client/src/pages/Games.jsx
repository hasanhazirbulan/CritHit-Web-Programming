import { useState, useEffect } from 'react';
import api from '../api';
import GameCard from '../components/GameCard';

export default function Games() {
  const [games, setGames] = useState([]);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [loading, setLoading] = useState(true);

  const genres = ['Action-Adventure', 'Action RPG', 'Sandbox', 'RPG', 'Strategy', 'Sports', 'Horror'];

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (genre) params.genre = genre;

    api.get('/games', { params })
      .then((res) => setGames(res.data))
      .finally(() => setLoading(false));
  }, [search, genre]);

  return (
    <div className="page">
      <h1>All Games</h1>
      <div className="filters">
        <input
          type="text"
          placeholder="Search games..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="select-input">
          <option value="">All Genres</option>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="loading">Loading games...</p>
      ) : games.length === 0 ? (
        <p className="empty">No games found.</p>
      ) : (
        <div className="games-grid">
          {games.map((game) => <GameCard key={game.id} game={game} />)}
        </div>
      )}
    </div>
  );
}
