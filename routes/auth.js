const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SECRET = process.env.JWT_SECRET || 'change_this_secret';

// register
router.post('/register', async (req, res)=>{
  try{
    const {username, email, password} = req.body;
    const user = new User({username, email, password});
    await user.save();
    res.json({message:'User created'});
  }catch(err){
    res.status(400).json({error:err.message});
  }
});

// login
router.post('/login', async (req, res)=>{
  try{
    console.log('[Login] Request body:', req.body);
    const {email, password} = req.body;
    const user = await User.findOne({email});
    console.log('[Login] User found:', user ? 'Yes' : 'No');
    
    if(!user) {
      console.log('[Login] Failed: User not found');
      return res.status(400).json({message:'Invalid credentials'});
    }
    
    const matched = await user.comparePassword(password);
    console.log('[Login] Password match:', matched ? 'Yes' : 'No');
    
    if(!matched) {
      console.log('[Login] Failed: Password mismatch');
      return res.status(400).json({message:'Invalid credentials'});
    }
    
    const token = jwt.sign({id:user._id}, SECRET, {expiresIn:'7d'});
    console.log('[Login] Success: Token generated for user', user.email);
    res.json({token, user:{id:user._id, username:user.username, email:user.email}});
  }catch(err){
    console.error('[Login] Error:', err);
    res.status(500).json({error:err.message});
  }
});

// health / ping
router.get('/ping', (req, res) => {
  res.json({ok: true, message: 'pong'});
});

module.exports = router;
