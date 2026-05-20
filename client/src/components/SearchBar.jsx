import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(() => {
      api.get('/games', { params: { search: query } })
        .then((res) => setResults(res.data.slice(0, 6)));
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(game) {
    setQuery('');
    setResults([]);
    setOpen(false);
    setFocused(false);
    navigate(`/games/${game.id}`);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && query.trim()) {
      setOpen(false);
      navigate(`/games?search=${encodeURIComponent(query.trim())}`);
    }
    if (e.key === 'Escape') { setOpen(false); setFocused(false); }
  }

  return (
    <div className={`search-bar ${focused ? 'focused' : ''}`} ref={wrapperRef}>
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search games..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => { setFocused(true); setOpen(true); }}
          onKeyDown={handleKeyDown}
          className="search-field"
        />
        {query && (
          <button className="search-clear" onClick={() => { setQuery(''); setResults([]); }}>×</button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="search-dropdown">
          {results.map((game) => (
            <button key={game.id} className="search-result" onClick={() => handleSelect(game)}>
              <img
                src={game.cover_image || 'https://placehold.co/40x54?text=?'}
                alt=""
                className="search-result-img"
                onError={(e) => { e.target.src = 'https://placehold.co/40x54?text=?'; }}
              />
              <div className="search-result-info">
                <span className="search-result-title">{game.title}</span>
                <span className="search-result-meta">{game.genre} · {game.release_year || '—'}</span>
              </div>
              {game.avg_rating && (
                <span className="search-result-rating">⭐ {game.avg_rating}</span>
              )}
            </button>
          ))}
          <button className="search-see-all" onClick={() => { navigate(`/games?search=${encodeURIComponent(query)}`); setOpen(false); }}>
            See all results for "{query}"
          </button>
        </div>
      )}
    </div>
  );
}
