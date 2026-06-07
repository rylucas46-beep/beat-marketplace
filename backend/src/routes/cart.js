const express = require('express');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT ci.id as cart_item_id, ci.created_at as added_at, b.*, l.name as license_name, l.slug as license_slug, l.price_multiplier FROM cart_items ci JOIN beats b ON ci.beat_id = b.id JOIN licenses l ON ci.license_id = l.id WHERE ci.user_id = $1 ORDER BY ci.created_at DESC',
      [req.user.id]
    );

    const total = result.rows.reduce((sum, item) => sum + parseFloat(item.price) * parseFloat(item.price_multiplier), 0);

    res.json({ cart: result.rows, total });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar carrinho' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { beat_id, license_id } = req.body;

    if (!beat_id || !license_id) {
      return res.status(400).json({ error: 'beat_id e license_id são obrigatórios' });
    }

    const existing = await db.query(
      'SELECT id FROM cart_items WHERE user_id = $1 AND beat_id = $2 AND license_id = $3',
      [req.user.id, beat_id, license_id]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Item já está no carrinho' });
    }

    const result = await db.query(
      'INSERT INTO cart_items (user_id, beat_id, license_id) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, beat_id, license_id]
    );

    res.status(201).json({ item: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao adicionar ao carrinho' });
  }
});

router.delete('/:itemId', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.itemId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item não encontrado no carrinho' });
    }

    res.json({ message: 'Item removido do carrinho' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover item do carrinho' });
  }
});

router.delete('/', authenticate, async (req, res) => {
  try {
    await db.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    res.json({ message: 'Carrinho limpo' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao limpar carrinho' });
  }
});

module.exports = router;
