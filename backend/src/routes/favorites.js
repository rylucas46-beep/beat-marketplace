const express = require('express');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT b.*, f.created_at as favorited_at, c.name as category_name, u.name as producer_name FROM favorites f JOIN beats b ON f.beat_id = b.id LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN users u ON b.producer_id = u.id WHERE f.user_id = $1 ORDER BY f.created_at DESC',
      [req.user.id]
    );
    res.json({ favorites: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar favoritos' });
  }
});

router.post('/:beatId', authenticate, async (req, res) => {
  try {
    const beatResult = await db.query('SELECT id FROM beats WHERE id = $1', [req.params.beatId]);
    if (beatResult.rows.length === 0) {
      return res.status(404).json({ error: 'Beat não encontrado' });
    }

    const existing = await db.query(
      'SELECT id FROM favorites WHERE user_id = $1 AND beat_id = $2',
      [req.user.id, req.params.beatId]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Beat já está nos favoritos' });
    }

    await db.query(
      'INSERT INTO favorites (user_id, beat_id) VALUES ($1, $2)',
      [req.user.id, req.params.beatId]
    );

    await db.query('UPDATE beats SET likes_count = likes_count + 1 WHERE id = $1', [req.params.beatId]);

    res.status(201).json({ message: 'Adicionado aos favoritos' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao adicionar favorito' });
  }
});

router.delete('/:beatId', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM favorites WHERE user_id = $1 AND beat_id = $2 RETURNING id',
      [req.user.id, req.params.beatId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Favorito não encontrado' });
    }

    await db.query('UPDATE beats SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = $1', [req.params.beatId]);

    res.json({ message: 'Removido dos favoritos' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover favorito' });
  }
});

module.exports = router;
