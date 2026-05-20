import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const GENRES = ['Action-Adventure', 'Action RPG', 'RPG', 'Roguelike', 'Sandbox', 'Simulation RPG', 'Metroidvania', 'Strategy', 'Sports', 'Horror', 'Puzzle', 'Fighting', 'Shooter'];

export default function AddGame() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', genre: '', platform: '', description: '', cover_image: '', release_year: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user?.isAdmin) {
    return <div className="page"><p className="error">Admin access required.</p></div>;
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/games', {
        ...form,
        release_year: form.release_year ? parseInt(form.release_year) : null,
      });
      navigate(`/games/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add game');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h1>Add New Game</h1>
      <form onSubmit={handleSubmit} className="add-game-form">
        <div className="form-group">
          <label>Title *</label>
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Elden Ring" required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Genre *</label>
            <select name="genre" value={form.genre} onChange={handleChange} required>
              <option value="">Select genre</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Release Year</label>
            <input name="release_year" type="number" value={form.release_year} onChange={handleChange} placeholder="2025" min="1970" max="2030" />
          </div>
        </div>
        <div className="form-group">
          <label>Platform *</label>
          <input name="platform" value={form.platform} onChange={handleChange} placeholder="e.g. PC, PS5, Xbox Series X" required />
        </div>
        <div className="form-group">
          <label>Cover Image URL</label>
          <input name="cover_image" value={form.cover_image} onChange={handleChange} placeholder="https://..." />
          {form.cover_image && (
            <img src={form.cover_image} alt="preview" className="cover-preview"
              onError={(e) => { e.target.style.display = 'none'; }} />
          )}
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Write a short description of the game..." />
        </div>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add Game'}</button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/games')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
