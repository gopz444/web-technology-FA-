const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Comment = require('../models/Comment');

router.post('/', auth, async (req,res)=>{
  try{
    const {postId, text} = req.body;
    const c = new Comment({post:postId, author:req.user._id, text});
    await c.save();
    res.json(c);
  }catch(err){ res.status(400).json({error:err.message}); }
});

// delete a comment (only author can delete)
router.delete('/:id', auth, async (req,res)=>{
  try{
    // diagnostic logging to help debug delete failures
    console.log('[DELETE comment] id=', req.params.id, 'authHeader=', !!req.headers.authorization);
    const c = await Comment.findById(req.params.id);
    console.log('[DELETE comment] found comment author=', c && c.author, 'req.user=', req.user && req.user._id);
    if(!c) return res.status(404).json({message:'Not found'});
    if(c.author.toString() !== req.user._id.toString()) return res.status(403).json({message:'Forbidden'});
    // use model-level delete to avoid calling document.remove() which may not exist in some environments
    await Comment.deleteOne({_id: c._id});
    console.log('[DELETE comment] deleted', req.params.id);
    return res.json({message:'Deleted'});
  }catch(err){ res.status(400).json({error:err.message}); }
});

// Toggle like on a comment
router.post('/:id/like', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({message: 'Comment not found'});

    const userId = req.user._id.toString();
    const likeIndex = comment.likes.findIndex(id => id.toString() === userId);
    
    if (likeIndex === -1) {
      // Add like
      comment.likes.push(req.user._id);
      comment.likeCount = comment.likes.length;
    } else {
      // Remove like
      comment.likes.splice(likeIndex, 1);
      comment.likeCount = comment.likes.length;
    }
    
    await comment.save();
    res.json({
      liked: likeIndex === -1,
      likeCount: comment.likeCount
    });
  } catch(err) {
    res.status(400).json({error: err.message});
  }
});

module.exports = router;
