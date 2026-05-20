const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', (req, res) => {
  const { genre, platform, search } = req.query;
  let query = `
    SELECT g.*, ROUND(AVG(r.rating), 1) as avg_rating, COUNT(r.id) as review_count
    FROM games g
    LEFT JOIN reviews r ON g.id = r.game_id
  `;
  const conditions = [];
  const params = [];

  if (genre) { conditions.push('g.genre = ?'); params.push(genre); }
  if (platform) { conditions.push('g.platform LIKE ?'); params.push(`%${platform}%`); }
  if (search) { conditions.push('g.title LIKE ?'); params.push(`%${search}%`); }

  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' GROUP BY g.id ORDER BY avg_rating DESC';

  res.json(db.prepare(query).all(...params));
});

router.get('/:id', (req, res) => {
  const game = db.prepare(`
    SELECT g.*, ROUND(AVG(r.rating), 1) as avg_rating, COUNT(r.id) as review_count
    FROM games g
    LEFT JOIN reviews r ON g.id = r.game_id
    WHERE g.id = ?
    GROUP BY g.id
  `).get(req.params.id);

  if (!game) return res.status(404).json({ error: 'Game not found' });
  res.json(game);
});

router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { title, genre, platform, description, cover_image, release_year } = req.body;
  if (!title || !genre || !platform)
    return res.status(400).json({ error: 'Title, genre, and platform are required' });

  const result = db.prepare(
    'INSERT INTO games (title, genre, platform, description, cover_image, release_year) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(title, genre, platform, description || null, cover_image || null, release_year || null);

  res.status(201).json({ id: result.lastInsertRowid, title, genre, platform });
});

router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { title, genre, platform, description, cover_image, release_year } = req.body;
  const game = db.prepare('SELECT id FROM games WHERE id = ?').get(req.params.id);
  if (!game) return res.status(404).json({ error: 'Game not found' });

  db.prepare(`
    UPDATE games SET title=?, genre=?, platform=?, description=?, cover_image=?, release_year=?
    WHERE id=?
  `).run(
    title, genre, platform,
    description || null, cover_image || null,
    release_year ? parseInt(release_year) : null,
    req.params.id
  );

  res.json({ message: 'Game updated' });
});

router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const game = db.prepare('SELECT id FROM games WHERE id = ?').get(req.params.id);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  db.prepare('DELETE FROM games WHERE id = ?').run(req.params.id);
  res.json({ message: 'Game deleted' });
});

module.exports = router;
