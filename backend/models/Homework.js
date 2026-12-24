const mongoose = require('mongoose');

const fileAttachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    mimetype: { type: String, default: '' },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const homeworkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vazifa sarlavhasi kiritilishi shart'],
      trim: true,
      maxlength: [160, 'Sarlavha 160 ta belgidan oshmasligi kerak'],
    },
    description: {
      type: String,
      required: [true, 'Vazifa tavsifi kiritilishi shart'],
      trim: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Sinf tanlanishi shart'],
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Fan tanlanishi shart'],
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    deadline: {
      type: Date,
      required: [true, 'Topshirish muddati kiritilishi shart'],
    },
    maxScore: {
      type: Number,
      default: 100,
      min: [1, 'Maksimal ball kamida 1 bo‘lishi kerak'],
      max: [100, 'Maksimal ball 100 dan oshmasligi kerak'],
    },
    attachment: {
      type: fileAttachmentSchema,
      default: null,
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: '',
    },
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Homework', homeworkSchema);
