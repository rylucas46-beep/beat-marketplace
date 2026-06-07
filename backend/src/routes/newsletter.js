const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');

const router = express.Router();

router.post('/subscribe', [
  body('email').isEmail().withMessage('Email inválido'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    const existing = await db.query('SELECT id FROM newsletter_subscribers WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email já inscrito' });
    }

    await db.query('INSERT INTO newsletter_subscribers (email) VALUES ($1)', [email]);
    res.status(201).json({ message: 'Inscrição realizada com sucesso!' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao realizar inscrição' });
  }
});

router.post('/unsubscribe', [
  body('email').isEmail().withMessage('Email inválido'),
], async (req, res) => {
  try {
    const { email } = req.body;
    const result = await db.query(
      'UPDATE newsletter_subscribers SET is_active = FALSE WHERE email = $1 RETURNING id',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Email não encontrado' });
    }

    res.json({ message: 'Inscrição cancelada' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao cancelar inscrição' });
  }
});

module.exports = router;
