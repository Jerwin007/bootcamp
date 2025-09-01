const express = require('express');
const db = require('../db');
const auth = require('../middlewares/auth');
const router = express.Router();

// simple admin guard
router.use(auth, async (req,res,next)=>{
  if(req.user.role !== 'admin') return res.status(403).json({ error:'forbidden' });
  next();
});

router.post('/products', async (req,res)=>{
  try{
    const body = req.body;
    const [r] = await db.query('INSERT INTO products (title, slug, description, price, stock, brand, images) VALUES (?, ?, ?, ?, ?, ?, ?)', [body.title, body.slug, body.description, body.price||0, body.stock||0, body.brand||'', body.images||'']);
    res.json({ id: r.insertId });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

router.patch('/products/:id', async (req,res)=>{
  try{
    await db.query('UPDATE products SET ? WHERE id = ?', [req.body, req.params.id]);
    res.json({ ok:true });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

router.get('/orders', async (req,res)=>{
  try{
    const [orders] = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json({ orders });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

module.exports = router;
