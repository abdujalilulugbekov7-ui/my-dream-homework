const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'F.I.Sh kiritilishi shart'],
      trim: true,
      minlength: [2, 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak'],
      maxlength: [100, 'Ism 100 ta belgidan oshmasligi kerak'],
    },
    email: {
      type: String,
      required: [
        function () {
          return this.role !== 'student';
        },
        'Email kiritilishi shart',
      ],
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (v) {
          if (!v) return this.role === 'student';
          return /^\S+@\S+\.\S+$/.test(v);
        },
        message: 'Email formati noto‘g‘ri',
      },
    },
    loginCode: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]{4}$/, 'Kirish kodi 4 ta harf va raqamdan iborat bo‘lishi kerak'],
    },
    password: {
      type: String,
      required: [
        function () {
          return this.role !== 'student';
        },
        'Parol kiritilishi shart',
      ],
      minlength: [6, 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak'],
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'teacher', 'director'],
      default: 'student',
      required: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    subjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
      },
    ],
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [300, 'Bio 300 ta belgidan oshmasligi kerak'],
      default: '',
    },
    avatarColor: {
      type: String,
      default: '#B91C1C',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.password || !this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password || !candidatePassword) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
