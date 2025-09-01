const express = require('express');
const db = require('../db');
const router = express.Router();

// list with simple search/filters
router.get('/', async (req,res)=>{
  try{
    const q = req.query.q || '';
    const page = Number(req.query.page||1);
    const limit = Number(req.query.limit||12);
    const offset = (page-1)*limit;
    let params = [];
    let where = ' WHERE active = 1 ';
    if(q){
      where += ' AND (title LIKE ? OR description LIKE ?) ';
      params.push('%'+q+'%','%'+q+'%');
    }
    const [items] = await db.query('SELECT * FROM products ' + where + ' LIMIT ? OFFSET ?', [...params, limit, offset]);
    const [countR] = await db.query('SELECT COUNT(*) as c FROM products ' + where, params);
    res.json({ items, total: countR[0].c });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

router.get('/:id', async (req,res)=>{
  try{
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if(!rows.length) return res.status(404).end();
    res.json(rows[0]);
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

module.exports = router;
