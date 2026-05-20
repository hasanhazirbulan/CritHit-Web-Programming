import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const GENRES = ['Action-Adventure', 'Action RPG', 'RPG', 'Roguelike', 'Sandbox', 'Simulation RPG', 'Metroidvania', 'Strategy', 'Sports', 'Horror', 'Puzzle', 'Fighting', 'Shooter'];

export default function EditGame() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user?.isAdmin) return;
    api.get(`/games/${id}`).then((res) => {
      const g = res.data;
      setForm({
        title: g.title || '',
        genre: g.genre || '',
        platform: g.platform || '',
        description: g.description || '',
        cover_image: g.cover_image || '',
        release_year: g.release_year || '',
      });
    });
  }, [id, user]);

  if (!user?.isAdmin) return <div className="page"><p className="error">Admin access required.</p></div>;
  if (!form) return <p className="loading">Loading...</p>;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.put(`/games/${id}`, {
        ...form,
        release_year: form.release_year ? parseInt(form.release_year) : null,
      });
      navigate(`/games/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update game');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this game and all its reviews? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/games/${id}`);
      navigate('/games');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete game');
      setDeleting(false);
    }
  }

  return (
    <div className="page">
      <div className="edit-game-header">
        <h1>Edit Game</h1>
        <button onClick={handleDelete} className="btn-danger" disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete Game'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="add-game-form">
        <div className="form-group">
          <label>Title *</label>
          <input name="title" value={form.title} onChange={handleChange} required />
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
            <input name="release_year" type="number" value={form.release_year} onChange={handleChange} min="1970" max="2030" />
          </div>
        </div>
        <div className="form-group">
          <label>Platform *</label>
          <input name="platform" value={form.platform} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Cover Image URL</label>
          <input name="cover_image" value={form.cover_image} onChange={handleChange} placeholder="https://..." />
          {form.cover_image && (
            <img
              src={form.cover_image} alt="preview" className="cover-preview"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          )}
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={4} />
        </div>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
          <button type="button" className="btn-secondary" onClick={() => navigate(`/games/${id}`)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
