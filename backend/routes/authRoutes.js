const express = require('express');
const { body } = require('express-validator');
const {
  login,
  getMe,
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/login',
  [
    body().custom((value, { req }) => {
      const rawCode = req.body.code ?? req.body.loginCode;
      if (rawCode !== undefined && String(rawCode).trim() !== '') {
        const trimmed = String(rawCode).trim().toLowerCase();
        if (!/^[a-z0-9]{4}$/.test(trimmed)) {
          throw new Error('Kirish kodi 4 ta harf va raqamdan iborat bo‘lishi kerak (masalan: p2u5)');
        }
        return true;
      }

      if (!req.body.email || !/^\S+@\S+\.\S+$/.test(String(req.body.email).trim())) {
        throw new Error('To‘g‘ri email manzilini kiriting');
      }
      if (!req.body.password) {
        throw new Error('Parol kiritilishi shart');
      }
      return true;
    }),
  ],
  handleValidation,
  login
);

router.get('/me', protect, getMe);
router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2 }).withMessage('F.I.Sh kamida 2 ta belgidan iborat bo‘lishi kerak'),
  ],
  handleValidation,
  updateProfile
);

module.exports = router;
