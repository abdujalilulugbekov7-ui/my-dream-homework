const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes by verifying JWT Bearer token.
 */
const protect = async (req, res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Tizimga kirish talab etiladi (token topilmadi)',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'my_dream_homework_super_secret_key_2026');
    const user = await User.findById(decoded.id).populate('classId', 'name gradeLevel').populate('subjects', 'name code color');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Foydalanuvchi topilmadi yoki token yaroqsiz',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Sizning hisobingiz faol emas. Direktor bilan bog‘laning.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token yaroqsiz yoki muddati tugagan',
    });
  }
};

/**
 * Role-based access control middleware.
 * @param  {...string} roles Allowed user roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Ushbu amalni bajarish uchun sizda ruxsat yo‘q',
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
