const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createPost,
  getFeed,
  getExplorePosts,
  getPost,
  likePost,
  savePost,
  deletePost,
  getSavedPosts,
} = require('../controllers/postController');

router.post('/', auth, upload.array('images', 10), createPost);
router.get('/feed', auth, getFeed);
router.get('/explore', auth, getExplorePosts);
router.get('/saved', auth, getSavedPosts);
router.get('/:id', auth, getPost);
router.post('/:id/like', auth, likePost);
router.post('/:id/save', auth, savePost);
router.delete('/:id', auth, deletePost);

module.exports = router;
