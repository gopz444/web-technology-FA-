const jwt = require('jsonwebtoken');
const User = require('../models/User');
const SECRET = process.env.JWT_SECRET || 'change_this_secret';

module.exports = async (req, res, next) => {
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({message:'Missing auth header'});
  const token = header.split(' ')[1];
  try{
    const payload = jwt.verify(token, SECRET);
    req.user = await User.findById(payload.id).select('-password');
    next();
  }catch(err){
    return res.status(401).json({message:'Invalid token'});
  }
};
