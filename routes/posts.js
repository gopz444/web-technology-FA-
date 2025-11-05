const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const multer = require('multer');
const path = require('path');

// multer storage into backend/uploads
const storage = multer.diskStorage({
  destination: function(req,file,cb){
    cb(null, path.join(__dirname, '..', 'uploads'))
  },
  filename: function(req,file,cb){
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.random().toString(36).slice(2,8) + ext;
    cb(null, name);
  }
});
const upload = multer({ storage });

// create post
// create post (supports optional image upload under field name 'image')
router.post('/', auth, upload.single('image'), async (req,res)=>{
  try{
    const {title, content, tags} = req.body;
    const postData = { author:req.user._id, title, content, tags };
    if(req.file){
      // accessible at /uploads/<filename>
      postData.image = '/uploads/' + req.file.filename;
    }
    const p = new Post(postData);
    await p.save();
    res.json(p);
  }catch(err){ res.status(400).json({error:err.message}); }
});

// list posts (basic pagination)
router.get('/', async (req,res)=>{
  const page = parseInt(req.query.page)||1;
  const limit = 10;
  const posts = await Post.find().sort({createdAt:-1}).skip((page-1)*limit).limit(limit).populate('author','username');
  res.json(posts);
});

// get single post with comments
router.get('/:id', async (req,res)=>{
  try{
    const post = await Post.findById(req.params.id).populate('author','username');
    if(!post) return res.status(404).json({message:'Not found'});
    const comments = await Comment.find({post:post._id}).populate('author','username');
    res.json({post, comments});
  }catch(err){ res.status(400).json({error:err.message}); }
});

// like/dislike toggles
router.post('/:id/like', auth, async (req,res)=>{
  try{
    const post = await Post.findById(req.params.id);
    if(!post) return res.status(404).json({message:'Not found'});
    const uid = req.user._id;
    // remove from dislikes
    post.dislikes = post.dislikes.filter(x => x.toString() !== uid.toString());
    if(post.likes.some(x=> x.toString()===uid.toString())){
      post.likes = post.likes.filter(x=> x.toString() !== uid.toString());
    } else {
      post.likes.push(uid);
    }
    await post.save();
    res.json(post);
  }catch(err){ res.status(400).json({error:err.message}); }
});

router.post('/:id/dislike', auth, async (req,res)=>{
  try{
    const post = await Post.findById(req.params.id);
    if(!post) return res.status(404).json({message:'Not found'});
    const uid = req.user._id;
    post.likes = post.likes.filter(x => x.toString() !== uid.toString());
    if(post.dislikes.some(x=> x.toString()===uid.toString())){
      post.dislikes = post.dislikes.filter(x=> x.toString() !== uid.toString());
    } else {
      post.dislikes.push(uid);
    }
    await post.save();
    res.json(post);
  }catch(err){ res.status(400).json({error:err.message}); }
});

module.exports = router;
