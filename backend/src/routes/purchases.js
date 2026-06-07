const express = require('express');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT p.*, b.title as beat_title, b.cover_url as beat_cover, l.name as license_name FROM purchases p LEFT JOIN beats b ON p.beat_id = b.id LEFT JOIN licenses l ON p.license_id = l.id WHERE p.user_id = $1 ORDER BY p.created_at DESC',
      [req.user.id]
    );
    res.json({ purchases: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar compras' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { beat_id, license_id, payment_method, payment_id } = req.body;

    if (!beat_id || !license_id || !payment_method) {
      return res.status(400).json({ error: 'Campos obrigatórios: beat_id, license_id, payment_method' });
    }

    const beatResult = await db.query('SELECT * FROM beats WHERE id = $1', [beat_id]);
    if (beatResult.rows.length === 0) {
      return res.status(404).json({ error: 'Beat não encontrado' });
    }

    const licenseResult = await db.query('SELECT * FROM licenses WHERE id = $1', [license_id]);
    if (licenseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Licença não encontrada' });
    }

    const beat = beatResult.rows[0];
    const license = licenseResult.rows[0];
    const amount = parseFloat(beat.price) * parseFloat(license.price_multiplier);

    const existingExclusive = await db.query(
      'SELECT p.* FROM purchases p JOIN licenses l ON p.license_id = l.id WHERE p.beat_id = $1 AND l.slug = $2',
      [beat_id, 'exclusive-rights']
    );

    if (existingExclusive.rows.length > 0 && license.slug === 'exclusive-rights') {
      return res.status(409).json({ error: 'Este beat já possui direitos exclusivos vendidos' });
    }

    const downloadToken = uuidv4();
    const result = await db.query(
      'INSERT INTO purchases (user_id, beat_id, license_id, amount, payment_method, payment_id, download_token) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [req.user.id, beat_id, license_id, amount, payment_method, payment_id, downloadToken]
    );

    await db.query('UPDATE beats SET downloads_count = downloads_count + 1 WHERE id = $1', [beat_id]);

    if (req.body.cart_item_ids && req.body.cart_item_ids.length > 0) {
      const placeholders = req.body.cart_item_ids.map((_, i) => `$${i + 1}`).join(',');
      await db.query(`DELETE FROM cart_items WHERE id IN (${placeholders}) AND user_id = $${req.body.cart_item_ids.length + 1}`,
        [...req.body.cart_item_ids, req.user.id]);
    }

    res.status(201).json({ purchase: result.rows[0] });
  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Erro ao processar compra' });
  }
});

router.get('/download/:token', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT p.*, b.audio_url, b.title FROM purchases p JOIN beats b ON p.beat_id = b.id WHERE p.download_token = $1 AND p.user_id = $2',
      [req.params.token, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Token de download inválido' });
    }

    res.json({ download: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao processar download' });
  }
});

module.exports = router;
