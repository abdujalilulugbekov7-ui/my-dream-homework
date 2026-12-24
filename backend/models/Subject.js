const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Fan nomi kiritilishi shart'],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Fan kodi kiritilishi shart'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    color: {
      type: String,
      default: '#D4AF37',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Subject', subjectSchema);
