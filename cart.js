const express = require('express');
const auth = require('../middlewares/auth');
const db = require('../db');
const router = express.Router();
router.use(auth);

router.get('/', async (req,res)=>{
  try{
    const userId = req.user.id;
    let [cartRows] = await db.query('SELECT * FROM carts WHERE user_id = ?', [userId]);
    let cart = cartRows[0];
    if(!cart){
      const [ins] = await db.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
      cart = { id: ins.insertId, user_id: userId };
    }
    const [items] = await db.query('SELECT ci.*, p.title, p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.cart_id = ?', [cart.id]);
    res.json({ cart, items });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

router.post('/items', async (req,res)=>{
  try{
    const userId = req.user.id;
    const { productId, qty } = req.body;
    let [cartRows] = await db.query('SELECT * FROM carts WHERE user_id = ?', [userId]);
    let cart = cartRows[0];
    if(!cart){
      const [ins] = await db.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
      cart = { id: ins.insertId, user_id: userId };
    }
    const [prodRows] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
    const product = prodRows[0];
    if(!product) return res.status(404).json({ error:'product' });
    const [exist] = await db.query('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?', [cart.id, productId]);
    if(exist.length){
      await db.query('UPDATE cart_items SET qty = qty + ? WHERE id = ?', [qty, exist[0].id]);
      return res.json({ ok:true });
    }
    await db.query('INSERT INTO cart_items (cart_id, product_id, qty, unit_price) VALUES (?, ?, ?, ?)', [cart.id, productId, qty, product.price]);
    res.json({ ok:true });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

module.exports = router;
