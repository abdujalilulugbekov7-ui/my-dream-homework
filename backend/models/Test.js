const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Savol matni kiritilishi shart'],
      trim: true,
    },
    questionType: {
      type: String,
      enum: ['choice', 'text'],
      default: 'choice',
    },
    options: {
      type: [String],
      validate: {
        validator: function (arr) {
          if (this.questionType === 'text') return true;
          return Array.isArray(arr) && arr.length >= 2 && arr.length <= 6;
        },
        message: 'Kamida 2 ta va ko‘pi bilan 6 ta variant bo‘lishi kerak',
      },
      default: [],
    },
    correctOptionIndex: {
      type: Number,
      default: 0,
      min: 0,
    },
    correctText: {
      type: String,
      trim: true,
      default: '',
    },
    points: {
      type: Number,
      default: 10,
      min: 1,
    },
  },
  { _id: true }
);

const testSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Test nomi kiritilishi shart'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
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
    durationMinutes: {
      type: Number,
      default: 20,
      min: 1,
      max: 180,
    },
    deadline: {
      type: Date,
      required: [true, 'Test muddati kiritilishi shart'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Kamida 1 ta savol kiritilishi shart',
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Test', testSchema);
