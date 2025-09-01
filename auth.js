const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
require('dotenv').config();
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

router.post('/register', async (req,res)=>{
  try{
    const { name, email, password } = req.body;
    if(!email || !password) return res.status(400).json({ error:'email+password required' });
    const [rows] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if(rows.length) return res.status(409).json({ error:'Email exists' });
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query('INSERT INTO users (name,email,password_hash) VALUES (?, ?, ?)', [name, email, hash]);
    res.json({ id: result.insertId, email });
  }catch(e){
    console.error(e); res.status(500).json({ error:'server' });
  }
});

router.post('/login', async (req,res)=>{
  try{
    const { email, password } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if(!user) return res.status(401).json({ error:'Invalid' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if(!ok) return res.status(401).json({ error:'Invalid' });
    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

module.exports = router;
