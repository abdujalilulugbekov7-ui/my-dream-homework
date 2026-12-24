const express = require('express');
const { body } = require('express-validator');
const {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getAnnouncements);
router.post(
  '/',
  authorize('teacher', 'director'),
  [
    body('title').trim().notEmpty().withMessage('E‘lon sarlavhasi kiritilishi shart'),
    body('content').trim().notEmpty().withMessage('E‘lon matni kiritilishi shart'),
  ],
  handleValidation,
  createAnnouncement
);
router.delete('/:id', authorize('teacher', 'director'), deleteAnnouncement);

module.exports = router;
