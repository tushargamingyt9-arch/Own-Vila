const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
} = require('../controllers/messageController');

router.get('/conversations', auth, getConversations);
router.get('/conversations/:userId', auth, getOrCreateConversation);
router.get('/:conversationId', auth, getMessages);
router.post('/:conversationId', auth, upload.single('image'), sendMessage);

module.exports = router;
