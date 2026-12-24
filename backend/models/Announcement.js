const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'E‘lon sarlavhasi kiritilishi shart'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'E‘lon matni kiritilishi shart'],
      trim: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetRole: {
      type: String,
      enum: ['all', 'student', 'teacher'],
      default: 'all',
    },
    targetClassId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    priority: {
      type: String,
      enum: ['oddiy', 'muhim'],
      default: 'oddiy',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Announcement', announcementSchema);
