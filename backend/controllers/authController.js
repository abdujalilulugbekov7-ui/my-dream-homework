const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'my_dream_homework_super_secret_key_2026', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email || null,
  loginCode: user.loginCode || null,
  role: user.role,
  classId: user.classId,
  subjects: user.subjects,
  phone: user.phone,
  bio: user.bio,
  avatarColor: user.avatarColor,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

exports.login = async (req, res, next) => {
  try {
    const { email, password, code, loginCode } = req.body;
    const rawCode = code ?? loginCode;
    let user = null;

    if (rawCode !== undefined && String(rawCode).trim() !== '') {
      const normalizedCode = String(rawCode).toLowerCase().trim();
      if (!/^[a-z0-9]{4}$/.test(normalizedCode)) {
        return res.status(400).json({
          success: false,
          message: 'Kirish kodi 4 ta harf va raqamdan iborat bo‘lishi kerak (masalan: p2u5)',
        });
      }

      user = await User.findOne({ loginCode: normalizedCode, role: 'student' })
        .populate('classId', 'name gradeLevel')
        .populate('subjects', 'name code color');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Kirish kodi noto‘g‘ri',
        });
      }
    } else {
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'O‘qituvchi va direktor uchun email va parol kiritilishi shart',
        });
      }

      user = await User.findOne({ email: String(email).toLowerCase().trim() })
        .select('+password')
        .populate('classId', 'name gradeLevel')
        .populate('subjects', 'name code color');

      if (user && user.role === 'student') {
        return res.status(403).json({
          success: false,
          message: 'O‘quvchilar faqat 4 xonali kod orqali kirishi mumkin',
        });
      }

      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({
          success: false,
          message: 'Email yoki parol noto‘g‘ri',
        });
      }
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Hisobingiz faol emas. Maktab direktori bilan bog‘laning.',
      });
    }

    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false,
    });
    res.json({
      success: true,
      user: formatUser(req.user),
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, bio, avatarColor, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (avatarColor) user.avatarColor = avatarColor;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Parolni o‘zgartirish uchun joriy parolni kiriting',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Joriy parol noto‘g‘ri',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    const updated = await User.findById(user._id)
      .populate('classId', 'name gradeLevel')
      .populate('subjects', 'name code color');

    res.json({
      success: true,
      message: 'Profil ma’lumotlari yangilandi',
      user: formatUser(updated),
    });
  } catch (error) {
    next(error);
  }
};
