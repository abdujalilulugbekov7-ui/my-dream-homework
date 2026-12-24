const mongoose = require('mongoose');

const scheduleSlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'],
      required: true,
    },
    lessonNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    room: {
      type: String,
      trim: true,
      default: '101-xona',
    },
  },
  { _id: true }
);

const classSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sinf nomi kiritilishi shart'],
      unique: true,
      trim: true,
    },
    gradeLevel: {
      type: Number,
      required: [true, 'Sinf darajasi (1-11) kiritilishi shart'],
      min: 1,
      max: 11,
    },
    academicYear: {
      type: String,
      default: '2026-2027',
      trim: true,
    },
    homeroomTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    schedule: [scheduleSlotSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Class', classSchema);
