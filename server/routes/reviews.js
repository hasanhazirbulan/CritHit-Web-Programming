const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.get('/', (req, res) => {
  const reviews = db.prepare(`
    SELECT r.*, u.username
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.game_id = ?
    ORDER BY r.created_at DESC
  `).all(req.params.gameId);

  res.json(reviews);
});

router.post('/', authMiddleware, (req, res) => {
  const { rating, body } = req.body;
  const gameId = req.params.gameId;

  if (!rating || !body)
    return res.status(400).json({ error: 'Rating and review body are required' });

  if (rating < 1 || rating > 5)
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });

  const game = db.prepare('SELECT id FROM games WHERE id = ?').get(gameId);
  if (!game) return res.status(404).json({ error: 'Game not found' });

  try {
    const result = db.prepare(
      'INSERT INTO reviews (user_id, game_id, rating, body) VALUES (?, ?, ?, ?)'
    ).run(req.user.id, gameId, rating, body);

    res.status(201).json({ id: result.lastInsertRowid, rating, body, username: req.user.username });
  } catch (err) {
    if (err.message.includes('UNIQUE'))
      res.status(409).json({ error: 'You have already reviewed this game' });
    else
      res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:reviewId', authMiddleware, (req, res) => {
  const { rating, body } = req.body;
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.reviewId);

  if (!review) return res.status(404).json({ error: 'Review not found' });
  if (review.user_id !== req.user.id) return res.status(403).json({ error: 'Not your review' });

  db.prepare(
    'UPDATE reviews SET rating = ?, body = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).run(rating ?? review.rating, body ?? review.body, req.params.reviewId);

  res.json({ message: 'Review updated' });
});

router.delete('/:reviewId', authMiddleware, (req, res) => {
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.reviewId);

  if (!review) return res.status(404).json({ error: 'Review not found' });
  if (review.user_id !== req.user.id) return res.status(403).json({ error: 'Not your review' });

  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.reviewId);
  res.json({ message: 'Review deleted' });
});

module.exports = router;
