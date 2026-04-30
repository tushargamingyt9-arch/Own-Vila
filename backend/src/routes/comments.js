const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  addComment,
  getComments,
  deleteComment,
  likeComment,
} = require('../controllers/commentController');

router.post('/:postId', auth, addComment);
router.get('/:postId', auth, getComments);
router.delete('/:id', auth, deleteComment);
router.post('/:id/like', auth, likeComment);

module.exports = router;
