const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:beatId', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT r.*, u.name as user_name, u.avatar_url as user_avatar FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.beat_id = $1 ORDER BY r.created_at DESC',
      [req.params.beatId]
    );
    res.json({ reviews: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar avaliações' });
  }
});

router.post('/', authenticate, [
  body('beat_id').notEmpty(),
  body('rating').isInt({ min: 1, max: 5 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { beat_id, rating, comment } = req.body;

    const existing = await db.query(
      'SELECT id FROM reviews WHERE user_id = $1 AND beat_id = $2',
      [req.user.id, beat_id]
    );

    if (existing.rows.length > 0) {
      const result = await db.query(
        'UPDATE reviews SET rating = $1, comment = $2 WHERE user_id = $3 AND beat_id = $4 RETURNING *',
        [rating, comment, req.user.id, beat_id]
      );
      return res.json({ review: result.rows[0] });
    }

    const result = await db.query(
      'INSERT INTO reviews (user_id, beat_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, beat_id, rating, comment]
    );

    res.status(201).json({ review: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar avaliação' });
  }
});

module.exports = router;
