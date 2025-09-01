const express = require('express');
const auth = require('../middlewares/auth');
const db = require('../db');
const router = express.Router();
router.use(auth);

router.post('/create', async (req,res)=>{
  try{
    const userId = req.user.id;
    const { address } = req.body;
    const [cartRows] = await db.query('SELECT * FROM carts WHERE user_id = ?', [userId]);
    const cart = cartRows[0];
    if(!cart) return res.status(400).json({ error:'no cart' });
    const [items] = await db.query('SELECT * FROM cart_items WHERE cart_id = ?', [cart.id]);
    if(!items.length) return res.status(400).json({ error:'empty' });
    let amount = 0;
    for(const it of items) amount += it.unit_price * it.qty;
    const tax = Math.round(amount * 0.05);
    const shipping = amount > 1000 ? 0 : 50;
    const total = amount + tax + shipping;
    // For quick testing: mark PAID and decrement stock
    const [resIns] = await db.query('INSERT INTO orders (user_id, amount, tax, shipping, total, status, address, payment_provider) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [userId, amount, tax, shipping, total, 'PAID', JSON.stringify(address || {}), 'mock']);
    const orderId = resIns.insertId;
    for(const it of items){
      await db.query('INSERT INTO order_items (order_id, product_id, qty, unit_price) VALUES (?, ?, ?, ?)', [orderId, it.product_id, it.qty, it.unit_price]);
      await db.query('UPDATE products SET stock = stock - ? WHERE id = ?', [it.qty, it.product_id]);
    }
    await db.query('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
    res.json({ orderId });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

router.get('/my', async (req,res)=>{
  try{
    const userId = req.user.id;
    const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    res.json({ orders });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

module.exports = router;
