const express = require('express');
const { body, query, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticate, requireAdmin, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { genre, bpm_min, bpm_max, price_min, price_max, search, sort, page = 1, limit = 12 } = req.query;

    let sql = 'SELECT b.*, c.name as category_name, c.color as category_color, u.name as producer_name, u.avatar_url as producer_avatar FROM beats b LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN users u ON b.producer_id = u.id WHERE b.is_published = TRUE';
    const params = [];
    let paramIndex = 1;

    if (genre) {
      sql += ` AND b.genre ILIKE $${paramIndex++}`;
      params.push(`%${genre}%`);
    }
    if (bpm_min) {
      sql += ` AND b.bpm >= $${paramIndex++}`;
      params.push(parseInt(bpm_min));
    }
    if (bpm_max) {
      sql += ` AND b.bpm <= $${paramIndex++}`;
      params.push(parseInt(bpm_max));
    }
    if (price_min) {
      sql += ` AND b.price >= $${paramIndex++}`;
      params.push(parseFloat(price_min));
    }
    if (price_max) {
      sql += ` AND b.price <= $${paramIndex++}`;
      params.push(parseFloat(price_max));
    }
    if (search) {
      sql += ` AND (b.title ILIKE $${paramIndex} OR b.tags::text ILIKE $${paramIndex} OR b.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (sort === 'price_asc') sql += ' ORDER BY b.price ASC';
    else if (sort === 'price_desc') sql += ' ORDER BY b.price DESC';
    else if (sort === 'bpm') sql += ' ORDER BY b.bpm ASC';
    else if (sort === 'oldest') sql += ' ORDER BY b.created_at ASC';
    else if (sort === 'popular') sql += ' ORDER BY b.plays_count DESC';
    else sql += ' ORDER BY b.created_at DESC';

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), offset);

    const countResult = await db.query('SELECT COUNT(*) FROM beats WHERE is_published = TRUE');
    const result = await db.query(sql, params);

    res.json({
      beats: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].count),
        totalPages: Math.ceil(parseInt(countResult.rows[0].count) / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get beats error:', error);
    res.status(500).json({ error: 'Erro ao buscar beats' });
  }
});

router.get('/featured', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT b.*, c.name as category_name, c.color as category_color, u.name as producer_name, u.avatar_url as producer_avatar FROM beats b LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN users u ON b.producer_id = u.id WHERE b.is_featured = TRUE AND b.is_published = TRUE ORDER BY b.created_at DESC LIMIT 8'
    );
    res.json({ beats: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar beats em destaque' });
  }
});

router.get('/recent', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT b.*, c.name as category_name, c.color as category_color, u.name as producer_name, u.avatar_url as producer_avatar FROM beats b LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN users u ON b.producer_id = u.id WHERE b.is_published = TRUE ORDER BY b.created_at DESC LIMIT 8'
    );
    res.json({ beats: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar beats recentes' });
  }
});

router.get('/top', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT b.*, c.name as category_name, c.color as category_color, u.name as producer_name, u.avatar_url as producer_avatar FROM beats b LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN users u ON b.producer_id = u.id WHERE b.is_published = TRUE ORDER BY b.plays_count DESC LIMIT 8'
    );
    res.json({ beats: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar beats populares' });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT c.*, COUNT(b.id) as beat_count FROM categories c LEFT JOIN beats b ON b.category_id = c.id AND b.is_published = TRUE GROUP BY c.id ORDER BY c.name'
    );
    res.json({ categories: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

router.get('/licenses', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM licenses ORDER BY price_multiplier ASC');
    res.json({ licenses: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar licenças' });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT b.*, c.name as category_name, c.color as category_color, u.name as producer_name, u.avatar_url as producer_avatar FROM beats b LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN users u ON b.producer_id = u.id WHERE b.id = $1 AND b.is_published = TRUE',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Beat não encontrado' });
    }

    await db.query('UPDATE beats SET plays_count = plays_count + 1 WHERE id = $1', [req.params.id]);

    const reviews = await db.query(
      'SELECT r.*, u.name as user_name, u.avatar_url as user_avatar FROM reviews r LEFT JOIN users u ON r.user_id = u.id WHERE r.beat_id = $1 ORDER BY r.created_at DESC',
      [req.params.id]
    );

    let isFavorited = false;
    if (req.user) {
      const fav = await db.query('SELECT id FROM favorites WHERE user_id = $1 AND beat_id = $2', [req.user.id, req.params.id]);
      isFavorited = fav.rows.length > 0;
    }

    res.json({ beat: result.rows[0], reviews: reviews.rows, isFavorited });
  } catch (error) {
    console.error('Get beat error:', error);
    res.status(500).json({ error: 'Erro ao buscar beat' });
  }
});

router.post('/', authenticate, requireAdmin, upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, genre, bpm, key, price, description, tags, category_id } = req.body;

    if (!title || !genre || !bpm || !price) {
      return res.status(400).json({ error: 'Campos obrigatórios: title, genre, bpm, price' });
    }

    const audioUrl = req.files?.audio?.[0] ? `/uploads/${req.files.audio[0].filename}` : null;
    if (!audioUrl) {
      return res.status(400).json({ error: 'Arquivo de áudio é obrigatório' });
    }

    const coverUrl = req.files?.cover?.[0] ? `/uploads/${req.files.cover[0].filename}` : 'https://via.placeholder.com/300x300';

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const tagArray = tags ? tags.split(',').map(t => t.trim()) : [];
    const result = await db.query(
      'INSERT INTO beats (title, slug, description, genre, bpm, key, price, audio_url, cover_url, tags, category_id, producer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *',
      [title, slug, description, genre, parseInt(bpm), key, parseFloat(price), audioUrl, coverUrl, tagArray, category_id || null, req.user.id]
    );

    res.status(201).json({ beat: result.rows[0] });
  } catch (error) {
    console.error('Create beat error:', error);
    res.status(500).json({ error: 'Erro ao criar beat', details: error.message });
  }
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { title, genre, bpm, key, price, description, tags, category_id, is_featured, is_published } = req.body;

    const result = await db.query(
      'UPDATE beats SET title = COALESCE($1, title), genre = COALESCE($2, genre), bpm = COALESCE($3, bpm), key = COALESCE($4, key), price = COALESCE($5, price), description = COALESCE($6, description), tags = COALESCE($7, tags), category_id = COALESCE($8, category_id), is_featured = COALESCE($9, is_featured), is_published = COALESCE($10, is_published), updated_at = CURRENT_TIMESTAMP WHERE id = $11 RETURNING *',
      [title, genre, bpm ? parseInt(bpm) : null, key, price ? parseFloat(price) : null, description, tags, category_id, is_featured, is_published, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Beat não encontrado' });
    }

    res.json({ beat: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar beat' });
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM beats WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Beat não encontrado' });
    }
    res.json({ message: 'Beat removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover beat' });
  }
});

module.exports = router;
