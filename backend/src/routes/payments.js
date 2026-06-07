const express = require('express');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/create-stripe-intent', authenticate, async (req, res) => {
  try {
    const { beat_id, license_id } = req.body;

    const beat = await db.query('SELECT * FROM beats WHERE id = $1', [beat_id]);
    const license = await db.query('SELECT * FROM licenses WHERE id = $1', [license_id]);

    if (beat.rows.length === 0 || license.rows.length === 0) {
      return res.status(404).json({ error: 'Beat ou licença não encontrada' });
    }

    const amount = Math.round(parseFloat(beat.rows[0].price) * parseFloat(license.rows[0].price_multiplier) * 100);

    if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith('sk_')) {
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        metadata: { beat_id, license_id, user_id: req.user.id },
      });
      return res.json({ clientSecret: paymentIntent.client_secret });
    }

    res.json({ clientSecret: null, amount, message: 'Stripe não configurado - modo de desenvolvimento' });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: 'Erro ao criar pagamento' });
  }
});

router.post('/create-paypal-order', authenticate, async (req, res) => {
  try {
    const { beat_id, license_id } = req.body;

    const beat = await db.query('SELECT * FROM beats WHERE id = $1', [beat_id]);
    const license = await db.query('SELECT * FROM licenses WHERE id = $1', [license_id]);

    if (beat.rows.length === 0 || license.rows.length === 0) {
      return res.status(404).json({ error: 'Beat ou licença não encontrada' });
    }

    const amount = parseFloat(beat.rows[0].price) * parseFloat(license.rows[0].price_multiplier);

    res.json({
      id: `paypal_order_${Date.now()}`,
      amount: amount.toFixed(2),
      currency: 'USD',
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar ordem PayPal' });
  }
});

router.post('/create-mercadopago-preference', authenticate, async (req, res) => {
  try {
    const { beat_id, license_id } = req.body;

    const beat = await db.query('SELECT * FROM beats WHERE id = $1', [beat_id]);
    const license = await db.query('SELECT * FROM licenses WHERE id = $1', [license_id]);

    if (beat.rows.length === 0 || license.rows.length === 0) {
      return res.status(404).json({ error: 'Beat ou licença não encontrada' });
    }

    const amount = parseFloat(beat.rows[0].price) * parseFloat(license.rows[0].price_multiplier);

    res.json({
      id: `mp_pref_${Date.now()}`,
      initPoint: '#',
      amount: amount.toFixed(2),
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar preferência Mercado Pago' });
  }
});

module.exports = router;
