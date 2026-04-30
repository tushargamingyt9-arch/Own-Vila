const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markOneAsRead,
} = require('../controllers/notificationController');

router.get('/', auth, getNotifications);
router.put('/read', auth, markAsRead);
router.put('/:id/read', auth, markOneAsRead);

module.exports = router;
