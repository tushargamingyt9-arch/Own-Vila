const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getProfile,
  updateProfile,
  followUser,
  searchUsers,
  getSuggestedUsers,
  getFollowers,
  getFollowing,
} = require('../controllers/userController');

router.get('/search', auth, searchUsers);
router.get('/suggested', auth, getSuggestedUsers);
router.get('/profile/:username', auth, getProfile);
router.put('/profile', auth, upload.single('avatar'), updateProfile);
router.post('/follow/:id', auth, followUser);
router.get('/:id/followers', auth, getFollowers);
router.get('/:id/following', auth, getFollowing);

module.exports = router;
