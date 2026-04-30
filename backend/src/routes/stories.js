const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createStory,
  getFeedStories,
  viewStory,
  deleteStory,
  getUserStories,
} = require('../controllers/storyController');

router.post('/', auth, upload.single('media'), createStory);
router.get('/feed', auth, getFeedStories);
router.get('/user/:userId', auth, getUserStories);
router.post('/:id/view', auth, viewStory);
router.delete('/:id', auth, deleteStory);

module.exports = router;
