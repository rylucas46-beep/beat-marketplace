const express = require('express');
const db = require('../config/database');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', async (req, res) => {
  try {
    const usersCount = await db.query('SELECT COUNT(*) FROM users');
    const beatsCount = await db.query('SELECT COUNT(*) FROM beats');
    const purchasesCount = await db.query('SELECT COUNT(*) FROM purchases');
    const revenueResult = await db.query('SELECT COALESCE(SUM(amount), 0) as total_revenue FROM purchases WHERE status = $1', ['completed']);

    const topBeats = await db.query(
      'SELECT b.title, b.plays_count, b.downloads_count, COUNT(p.id) as sales_count, COALESCE(SUM(p.amount), 0) as revenue FROM beats b LEFT JOIN purchases p ON p.beat_id = b.id GROUP BY b.id ORDER BY revenue DESC LIMIT 10'
    );

    const recentPurchases = await db.query(
      'SELECT p.*, u.name as user_name, b.title as beat_title FROM purchases p JOIN users u ON p.user_id = u.id JOIN beats b ON p.beat_id = b.id ORDER BY p.created_at DESC LIMIT 10'
    );

    const monthlyRevenue = await db.query(
      "SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COALESCE(SUM(amount), 0) as revenue FROM purchases WHERE status = 'completed' GROUP BY month ORDER BY month DESC LIMIT 12"
    );

    res.json({
      stats: {
        totalUsers: parseInt(usersCount.rows[0].count),
        totalBeats: parseInt(beatsCount.rows[0].count),
        totalSales: parseInt(purchasesCount.rows[0].count),
        totalRevenue: parseFloat(revenueResult.rows[0].total_revenue),
      },
      topBeats: topBeats.rows,
      recentPurchases: recentPurchases.rows,
      monthlyRevenue: monthlyRevenue.rows,
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ error: 'Erro ao carregar dashboard' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, role, avatar_url, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ users: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
});

router.get('/all-beats', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT b.*, u.name as producer_name FROM beats b LEFT JOIN users u ON b.producer_id = u.id ORDER BY b.created_at DESC'
    );
    res.json({ beats: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar beats' });
  }
});

router.get('/promotions', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM promotions ORDER BY created_at DESC');
    res.json({ promotions: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar promoções' });
  }
});

router.post('/promotions', async (req, res) => {
  try {
    const { code, discount_percent, valid_until, max_uses } = req.body;
    const result = await db.query(
      'INSERT INTO promotions (code, discount_percent, valid_until, max_uses) VALUES ($1, $2, $3, $4) RETURNING *',
      [code.toUpperCase(), discount_percent, valid_until, max_uses]
    );
    res.status(201).json({ promotion: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar promoção' });
  }
});

router.delete('/promotions/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM promotions WHERE id = $1', [req.params.id]);
    res.json({ message: 'Promoção removida' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover promoção' });
  }
});

module.exports = router;
